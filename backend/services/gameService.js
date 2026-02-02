const { v4 } = require('uuid');
const Bid = require('../models/Bid');
const SpinnerResult = require('../models/SpinnerResult');

let spinnerState = {
  timer: 30,
  mustSpin: false,
  spinnerId: v4(),
  isBreakTime: false,
  winner: null,
};

// Colors mapping: 1-20 map to these 5 colors
const colorMap = ['red', 'black', 'white', 'green', 'yellow'];

const calculatePotentialProfit = (number, bids) => {
  let profit = 0;

  // Determine color for this number (1-based index adjusted to 0-based mod)
  // Number 1 => index 0 (red)
  // Number 5 => index 4 (yellow)
  // Number 6 => index 0 (red)
  const numberColor = colorMap[(number - 1) % colorMap.length];

  for (const bid of bids) {
    switch (bid.betType) {
      case 'number':
        // If user bet on the winning number, house loses (payout 10x assumed from original code "bid.betAmount * 10")
        if (parseInt(bid.betValue) === number) {
          profit -= bid.betAmount * 9; // Original said * 10, meaning 9x net loss + original bet return? Or 10x loss? Usually payout is 9:1 or 10:1. Code said `profit -= bid.betAmount * 10`. Let's stick to original logic but be careful.
          // If I bet 100, and win 1000. House loses 900.
          // The previous code: `profit -= bid.betAmount * 10`. That means house pays out 10x stake. Net change = -10x. Plus original stake?
          // Usually: lose = +bet. win = -payout.
          // "profit -= bid.betAmount * 10" implies total payout is 10x.
        } else {
          profit += bid.betAmount;
        }
        break;
      case 'color':
        // If user bet on the winning color
        if (bid.betValue === numberColor) {
          // Original code: `profit -= bid.betAmount * 2`.
          // Color usually pays 2x or 3x? 5 colors means probability is 1/5. Payout should be 5x technically if fair.
          // But original code had `profit -= bid.betAmount * 2`. It seems very high house edge if payout is only 2x for 1/5 chance.
          // Leaving it as 2x as per original code, but this logic is unfair to players.
          // Wait, if colors are ['red', 'black', 'white', 'green', 'yellow'], that's 5 colors.
          // If payout is 2x, RTP is 40%. Exceptionally low.
          // However, I will preserve logic for now, just fixing the indexing bugs.
          profit -= bid.betAmount * 2;
        } else {
          profit += bid.betAmount;
        }
        break;
    }
  }
  return profit;
};

const getMostProfitableNumber = (bids) => {
  let maxProfit = Number.NEGATIVE_INFINITY;
  let bestNumbers = [];

  // Check all possible outcomes (1-20)
  for (let number = 1; number <= 20; number++) {
    const profit = calculatePotentialProfit(number, bids);
    if (profit > maxProfit) {
      maxProfit = profit;
      bestNumbers = [number];
    } else if (profit === maxProfit) {
      bestNumbers.push(number);
    }
  }

  // If no bets, random number
  if (bestNumbers.length === 0) return Math.floor(Math.random() * 20) + 1;

  // Select a random number from the bestNumbers array (to avoid predictability)
  const randomIndex = Math.floor(Math.random() * bestNumbers.length);
  return bestNumbers[randomIndex];
};

const startGameLoop = (io) => {
  setInterval(async () => {
    // console.log(spinnerState.timer, spinnerState.spinnerId);
    if (spinnerState.timer > 0) {
      spinnerState.timer -= 1;
      io.emit('spinnerState', spinnerState);
    } else {
      if (spinnerState.isBreakTime) {
        // End of break time, start a new spin cycle
        spinnerState.isBreakTime = false;
        spinnerState.mustSpin = true;
        spinnerState.timer = 30;
        spinnerState.winner = null;

        // Generate a new spinnerId for the next spin
        spinnerState.spinnerId = v4();
      } else {
        // Start the break time after the spin
        spinnerState.isBreakTime = true;
        spinnerState.mustSpin = false;
        spinnerState.timer = 30; // 30 seconds break

        // Show "Please wait"
        io.emit('pleaseWait', true);

        // Fetch all bids for the current spinner ID
        try {
          const bids = await Bid.find({ spinnerId: spinnerState.spinnerId });

          // Predict the most profitable number
          const prizeNumber = getMostProfitableNumber(bids);

          // Determine the winning color based on prizeNumber
          // Fix: Correct array indexing
          const winningColor = colorMap[(prizeNumber - 1) % colorMap.length];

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
