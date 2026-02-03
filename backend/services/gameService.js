const { v4 } = require('uuid');
const Bid = require('../models/Bid');
const SpinnerResult = require('../models/SpinnerResult');
const User = require('../models/User');

let spinnerState = {
  timer: 30, // Betting time
  mustSpin: false,
  spinnerId: v4(),
  isBreakTime: false, // True during spinning/result phase
  winner: null,
};

// Colors mapping: 1-10 map to these 5 colors
const colorMap = ['red', 'black', 'white', 'green', 'yellow'];

const calculatePotentialProfit = (number, bids) => {
  let profit = 0;

  // Determine color for this number (1-based index adjusted to 0-based mod)
  const numberColor = colorMap[(number - 1) % colorMap.length];

  for (const bid of bids) {
    if (bid.betType === 'number') {
      if (parseInt(bid.betValue) === number) {
        profit -= bid.betAmount * 9;
      } else {
        profit += bid.betAmount;
      }
    } else if (bid.betType === 'color') {
      if (bid.betValue === numberColor) {
        profit -= bid.betAmount * 2;
      } else {
        profit += bid.betAmount;
      }
    }
  }
  return profit;
};
// ... existing code ...
const getMostProfitableNumber = (bids) => {
  let maxProfit = Number.NEGATIVE_INFINITY;
  let bestNumbers = [];

  // Check all possible outcomes (1-10)
  for (let number = 1; number <= 10; number++) {
    const profit = calculatePotentialProfit(number, bids);
    if (profit > maxProfit) {
      maxProfit = profit;
      bestNumbers = [number];
    } else if (profit === maxProfit) {
      bestNumbers.push(number);
    }
  }

  // If no bets, random number
  if (bestNumbers.length === 0) return Math.floor(Math.random() * 10) + 1;

  // Select a random number from the bestNumbers array (to avoid predictability)
  const randomIndex = Math.floor(Math.random() * bestNumbers.length);
  return bestNumbers[randomIndex];
};

const processPayouts = async (prizeNumber, winningColor, spinnerId) => {
  try {
    const bids = await Bid.find({ spinnerId });

    for (const bid of bids) {
      let winAmount = 0;

      if (bid.betType === 'number') {
        if (parseInt(bid.betValue) === prizeNumber) {
          winAmount = bid.betAmount * 9;
        }
      } else if (bid.betType === 'color') {
        if (bid.betValue === winningColor) {
          winAmount = bid.betAmount * 2;
        }
      }

      if (winAmount > 0) {
        await User.findByIdAndUpdate(bid.userId, {
          $inc: { walletBalance: winAmount },
        });
        console.log(`User ${bid.userId} won ${winAmount}`);
      }
    }
  } catch (error) {
    console.error('Error processing payouts:', error);
  }
};

const startGameLoop = (io) => {
  setInterval(async () => {
    // console.log(spinnerState.timer, spinnerState.spinnerId);
    if (spinnerState.timer > 0) {
      spinnerState.timer -= 1;
      io.emit('spinnerState', spinnerState);
    } else {
      if (spinnerState.isBreakTime) {
        // End of Spinning/Result Phase -> Start New Betting Round
        spinnerState.isBreakTime = false;
        spinnerState.mustSpin = false;
        spinnerState.timer = 30; // 30s Betting
        spinnerState.winner = null;

        // Generate a new spinnerId for the next spin
        spinnerState.spinnerId = v4();
      } else {
        // End of Betting Phase -> Start Spinning/Result Phase
        spinnerState.isBreakTime = true;
        spinnerState.mustSpin = true; // Trigger spin on frontend
        spinnerState.timer = 10; // 10s for Spin animation + Result display

        // Show "Please wait"
        io.emit('pleaseWait', true);

        // Fetch all bids for the current spinner ID
        try {
          const bids = await Bid.find({ spinnerId: spinnerState.spinnerId });

          // Predict the most profitable number (1-10)
          const prizeNumber = getMostProfitableNumber(bids);

          // Determine the winning color based on prizeNumber
          const winningColor = colorMap[(prizeNumber - 1) % colorMap.length];

          // Process Payouts
          await processPayouts(
            prizeNumber,
            winningColor,
            spinnerState.spinnerId,
          );

          // Update the spinnerState with the winner number and color
          spinnerState.winner = { prizeNumber, winningColor };

          // Save the winner and spinner ID to the database
          const spinnerResult = new SpinnerResult({
            spinnerId: spinnerState.spinnerId,
            winner: prizeNumber,
            winningColor,
          });
          await spinnerResult.save();
          console.log('Spinner result saved:', prizeNumber, winningColor);

          // Broadcast winner info
          io.emit('winnerAnnounced', { prizeNumber, winningColor });
        } catch (err) {
          console.error('Error in game loop:', err);
        }

        // Hide "Please wait"
        io.emit('pleaseWait', false);
      }
      io.emit('spinnerState', spinnerState);
    }
  }, 1000);
};

const getSpinnerState = () => spinnerState;

const handleConnection = (socket) => {
  console.log('New client connected');

  // Send current spinner state and winner info to the new client
  socket.emit('spinnerState', spinnerState);
  if (spinnerState.winner !== null) {
    socket.emit('winnerAnnounced', {
      prizeNumber: spinnerState.winner.prizeNumber,
      winningColor: spinnerState.winner.winningColor,
    });
  }

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
};

module.exports = { startGameLoop, getSpinnerState, handleConnection };
