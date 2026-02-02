import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { Wheel } from 'react-custom-roulette';
import io from 'socket.io-client';
import { Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import './RouletteWheel.css';
import useDebounce from '../hooks/useDebounce';
import {
  BASE_URL,
  getUser,
  updateWallet,
  placeBid,
  cancelBid,
  getBidsForSpinner,
  saveWinner,
} from '../lib/api';

import SideMenu from './SideMenu';

const socket = io(BASE_URL);

const RouletteWheel = () => {
  const [mustSpin, setMustSpin] = useState(false);
  const [prizeNumber, setPrizeNumber] = useState(0);
  const [prizeColor, setPrizeColor] = useState(0);
  const [bids, setBids] = useState([]);
  const [selectedBid, setSelectedBid] = useState(null);
  const [wheelStopped, setWheelStopped] = useState(false);
  const [amount, setAmount] = useState(0);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [breakTimer, setBreakTimer] = useState(45);
  const [isBreakTime, setIsBreakTime] = useState(false);
  const [spinnerId, setSpinnerId] = useState('');
  const [winDialogVisible, setWinDialogVisible] = useState(false);
  const [showBalloon, setShowBalloon] = useState(false);
  const [lossDialogVisible, setLossDialogVisible] = useState(false);
  const navigate = useNavigate();
  const bidsRef = useRef(bids);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }

    const decodedToken = jwtDecode(token);
    const userId = decodedToken.username;

    const fetchUserAndBids = async () => {
      try {
        const userData = await getUser(userId);
        setUser(userData);

        const userBids = await getBidsForSpinner(spinnerId, userData._id);
        setBids(userBids);
        bidsRef.current = userBids;
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchUserAndBids();
  }, [navigate, spinnerId]);

  useEffect(() => {
    socket.on('pleaseWait', (showWaitMessage) => {
      if (showWaitMessage) {
        // alert('Please wait, calculating the winner...');
      }
    });

    return () => {
      socket.off('pleaseWait');
    };
  }, []);

  useEffect(() => {
    if (!isBreakTime && timer === 0) {
      handleSpinClick();
    }
  }, [timer, isBreakTime]);

  useEffect(() => {
    socket.on('winnerAnnounced', (data) => {
      // Check if user won
      const userHasWinningBid = bidsRef.current.some(
        (bid) =>
          (bid.betType === 'number' &&
            bid.betValue ==
              (data.prizeNumber?.prizeNumber ?? data.prizeNumber)) ||
          (bid.betType === 'color' && bid.betValue === data?.winningColor),
      );

      if (userHasWinningBid) {
        setWinDialogVisible(true); // Show win dialog
        setShowBalloon(true); // Trigger balloon animation
        setTimeout(() => setShowBalloon(false), 5000); // Hide balloons after 5 seconds
      } else {
        setLossDialogVisible(true); // Show loss dialog if no winning bid
      }
      setPrizeNumber(data.prizeNumber);
      setPrizeColor(data.winningColor);
      // Optionally, update the UI to display the winner
    });

    return () => {
      socket.off('winnerAnnounced');
    };
  }, [bids]);

  useEffect(() => {
    socket.on('spinnerState', (state) => {
      setSpinnerId(state.spinnerId);
      setTimer(state.timer);
      if (state.isBreakTime) {
        setBreakTimer(state.timer);
      }
      setIsBreakTime(state.isBreakTime);
    });

    return () => {
      socket.off('spinnerState');
    };
  }, []);

  const getColor = useCallback((index) => {
    const colors = ['red', 'black', 'white', 'green', 'yellow'];
    return colors[index % colors.length];
  }, []);

  const getTextColor = useCallback((bgColor) => {
    if (bgColor === 'black') {
      return 'white';
    }
    return 'black';
  }, []);

  const data = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const bgColor = getColor(i);
        return {
          option: (i + 1).toString(),
          style: {
            backgroundColor: bgColor,
            textColor: getTextColor(bgColor),
          },
        };
      }),
    [getColor, getTextColor],
  );

  const handleBid = useDebounce(async (type, value, amount) => {
    if (user.walletBalance < amount) {
      alert('Insufficient funds');
      return;
    }

    try {
      setLoading(true);
      const newBid = await placeBid({
        userId: user._id,
        spinnerId,
        betType: type,
        betValue: value,
        betAmount: amount,
      });
      await updateWallet(user._id, -amount);
      setUser((prevUser) => ({
        ...prevUser,
        walletBalance: prevUser.walletBalance - amount,
      }));
      setBids([...bids, newBid]);
      bidsRef.current = [...bids, newBid];
      setSelectedBid(null);
    } catch (error) {
      console.error('Error placing bid:', error);
    } finally {
      setLoading(false);
    }
  }, 500);

  const handleCancelBid = useDebounce(async (bidId) => {
    try {
      setLoading(true);
      const bidToCancel = bids.find((bid) => bid._id === bidId);
      await cancelBid(bidId);
      if (bidToCancel) {
        await updateWallet(user._id, bidToCancel.betAmount);
        setUser((prevUser) => ({
          ...prevUser,
          walletBalance: prevUser.walletBalance + bidToCancel.betAmount,
        }));
      }
      setBids(bids.filter((bid) => bid._id !== bidId));
      bidsRef.current = bids.filter((bid) => bid._id !== bidId);
    } catch (error) {
      console.error('Error cancelling bid:', error);
    } finally {
      setLoading(false);
    }
  }, 500);

  const handleSpinClick = useCallback(() => {
    setWinDialogVisible(false);
    setLossDialogVisible(false);
    setWheelStopped(false);
    socket.on('winnerAnnounced', (data) => {
      setPrizeNumber(data.prizeNumber);
      setPrizeColor(data.winningColor);
      setMustSpin(true); // Start the spin after receiving the winner
    });

    return () => {
      socket.off('winnerAnnounced');
    };
  }, []);

  const handleStopSpinning = useCallback(async () => {
    setMustSpin(false);
    setWheelStopped(true);

    // Ensure prizeNumber is set correctly
    // This should be based on actual results from the spinning process
    // Await saveWinner if it needs to be called to save results

    // Fetch updated bids if necessary
    const userBids = await getBidsForSpinner(spinnerId, user._id);
    setBids(userBids);
    bidsRef.current = userBids;
  }, [spinnerId, user]);

  const openBidPopup = useCallback((type, value) => {
    setSelectedBid({ type, value });
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    navigate('/');
  }, [navigate]);

  // Calculate the user's winnings based on the result
  const calculateUserWinnings = (prizeNumber, bids) => {
    let totalWinnings = 0;
    const colorMap = ['red', 'black', 'white', 'green', 'yellow']; // Color mapping

    for (const bid of bids) {
      if (bid.betType === 'number' && parseInt(bid.betValue) === prizeNumber) {
        // If the user bet on the correct number, they win 10x their bet amount
        totalWinnings += bid.betAmount * 10;
      } else if (
        bid.betType === 'color' &&
        bid.betValue === colorMap[(prizeNumber - 1) % colorMap.length]
      ) {
        // If the user bet on the correct color, they win 2x their bet amount
        totalWinnings += bid.betAmount * 2;
      }
    }

    return totalWinnings;
  };

  // Example: use the calculated winnings in your component
  const userWinnings = useMemo(
    () => calculateUserWinnings(prizeNumber, bids),
    [prizeNumber, bids],
  );

  const MemoizedWheel = React.useMemo(
    () => (
      <Wheel
        mustStartSpinning={mustSpin}
        prizeNumber={prizeNumber - 1}
        data={data}
        onStopSpinning={handleStopSpinning}
        backgroundColors={['#3e3e3e', '#df3428']}
        textColors={['#ffffff']}
        outerBorderColor="#ccc"
        outerBorderWidth={10}
        innerRadius={30}
        radiusLineColor="#ddd"
        radiusLineWidth={5}
        fontSize={15}
      />
    ),
    [mustSpin, prizeNumber, data, handleStopSpinning],
  );

  const toggleMenu = () => {
    setMenuVisible((prev) => !prev);
  };
  return (
    <div className="roulette-container">
      {/* Hamburger Menu Icon */}
      <SideMenu menuVisible={menuVisible} toggleMenu={toggleMenu} />

      <div className="wallet-balance">
        <h3>Wallet Balance: ${user?.walletBalance.toFixed(2)}</h3>
      </div>
      {wheelStopped && isBreakTime && (
        <div className="result-container-top">
          <h2>
            Winning Number:{' '}
            <span className="winning-number">{prizeNumber}</span>
          </h2>
          <h2>
            Winning Color:{' '}
            <span
              className="winning-color"
              style={{
                backgroundColor: getColor(prizeNumber - 1),
                padding: '5px',
                borderRadius: '5px',
                color: getTextColor(getColor(prizeNumber - 1)),
              }}
            >
              {getColor(prizeNumber - 1)}
            </span>
          </h2>
        </div>
      )}

      <div className="timer">
        {isBreakTime ? (
          <h2>Next Spin in: {breakTimer}s</h2>
        ) : (
          <h2>Time Remaining: {timer}s</h2>
        )}
      </div>
      <div className="result-container">{MemoizedWheel}</div>
      <div className="bidding-section">
        {/* Number Bidding Section */}
        <div className="bid-container">
          <h3>Place Bet on Number</h3>

          <div className="grid-container">
            {Array.from({ length: 20 }, (_, i) => {
              const bid = bids.find(
                (bid) => bid.betType === 'number' && bid.betValue == i + 1,
              );
              return (
                <div
                  key={i}
                  className={`grid-item ${isBreakTime ? 'greyed-out' : bids.some((bid) => bid.betType === 'number' && bid.betValue == i + 1) ? 'greyed-out-light' : ''}`}
                  onClick={() =>
                    !isBreakTime && !bid && openBidPopup('number', i + 1)
                  }
                >
                  <span className="grid-number">{!bid && i + 1}</span>
                  {bid && (
                    <div className="bid-info">
                      <span className="amount">${bid.betAmount}</span>
                      {!isBreakTime && (
                        <button
                          className="close-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelBid(bid._id);
                          }}
                          disabled={loading}
                        >
                          ✖
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Color Bidding Section */}
        <div className="bid-container">
          <h3>Place Bet on Color</h3>
          <div className="grid-container">
            {['red', 'black', 'white', 'green', 'yellow'].map(
              (color, index) => {
                const bid = bids.find(
                  (bid) => bid.betType === 'color' && bid.betValue === color,
                );
                return (
                  <div
                    key={index}
                    className={`grid-item ${isBreakTime ? 'greyed-out' : bids.some((bid) => bid.betType === 'color' && bid.betValue === color) ? 'greyed-out-light' : ''}`}
                    style={{
                      backgroundColor: color,
                      color: getTextColor(color),
                    }}
                    onClick={() =>
                      !isBreakTime && !bid && openBidPopup('color', color)
                    }
                  >
                    {bid && (
                      <div className="bid-info">
                        <span className="bid-amount">${bid.betAmount}</span>
                        {!isBreakTime && (
                          <button
                            className="bid-amount close-button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelBid(bid._id);
                            }}
                            disabled={loading}
                          >
                            ✖
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              },
            )}
          </div>
        </div>
      </div>

      {selectedBid && !isBreakTime && (
        <div className="popup">
          <div className="popup-content">
            <h3>
              Enter Amount for {selectedBid.type} {selectedBid.value}
            </h3>
            <input
              type="text"
              placeholder="Amount"
              value={amount}
              onChange={(e) => {
                const value = e.target.value;

                // Replace any non-digit characters
                const sanitizedValue = value.replace(/[^0-9]/g, '');

                // Ensure the value is at least 1
                setAmount(
                  sanitizedValue === ''
                    ? ''
                    : Math.max(1, parseInt(sanitizedValue)),
                );
              }}
              className="input-field"
            />

            <button
              className="bid-button"
              onClick={() =>
                handleBid(selectedBid.type, selectedBid.value, amount)
              }
              disabled={loading}
            >
              Place Bid
            </button>
            <button
              className="cancel-button"
              onClick={() => setSelectedBid(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Render Win Dialog */}

      {winDialogVisible && isBreakTime && wheelStopped && (
        <div className="win-dialog">
          <h2>🎉 Congratulations, You Won! 🎉</h2>

          {/* Display if the user won by number */}
          {bids.some(
            (bid) => bid.betType === 'number' && bid.betValue == prizeNumber,
          ) && (
            <p>
              Your bet on the winning number <strong>{prizeNumber}</strong>{' '}
              matched!
            </p>
          )}

          {/* Display if the user won by color */}
          {bids.some(
            (bid) =>
              bid.betType === 'color' &&
              bid.betValue === getColor(prizeNumber - 1),
          ) && (
            <p>
              Your bet on the winning color{' '}
              <strong>{getColor(prizeNumber - 1)}</strong> matched!
            </p>
          )}

          {/* Show if the user won both number and color */}
          {bids.some(
            (bid) =>
              bid.betType === 'number' &&
              bid.betValue == prizeNumber &&
              bid.betType === 'color' &&
              bid.betValue === getColor(prizeNumber - 1),
          ) && (
            <p>
              You bet on both the winning number <strong>{prizeNumber}</strong>{' '}
              and color <strong>{getColor(prizeNumber - 1)}</strong>!
            </p>
          )}

          {/* Display the winnings */}
          <h3>Your Total Winnings: ${userWinnings}</h3>

          <button onClick={() => setWinDialogVisible(false)}>Close</button>
        </div>
      )}

      {/* Render Loss Dialog */}
      {lossDialogVisible && bids.length > 0 && isBreakTime && wheelStopped && (
        <div className="loss-dialog">
          <h2>Oh no, bad luck!</h2>
          <p>You didn’t win this time.</p>
          <h3>Your Bets:</h3>
          <ul>
            {bids.map((bid) => (
              <li key={bid._id}>
                {bid.betType === 'number'
                  ? `Number: ${bid.betValue}`
                  : `Color: ${bid.betValue}`}
              </li>
            ))}
          </ul>
          <p>Try again in the next round! You might get lucky!</p>
          <button onClick={() => setLossDialogVisible(false)}>Close</button>
        </div>
      )}

      {/* Render Balloon Animation */}
      {winDialogVisible && isBreakTime && wheelStopped && (
        <div className="balloon-animation">🎈🎉🎈🎉🎈</div>
      )}
      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default React.memo(RouletteWheel);
