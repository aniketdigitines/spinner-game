import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export const useSocket = () => {
  const socketRef = useRef();
  const [isConnected, setIsConnected] = useState(false);
  const [spinnerState, setSpinnerState] = useState({
    timer: 0,
    mustSpin: false,
    spinnerId: null,
    isBreakTime: false,
    winner: null,
  });
  const [winner, setWinner] = useState(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('Socket connected');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('spinnerState', (data) => {
      setSpinnerState(data);
    });

    socketRef.current.on('winnerAnnounced', (data) => {
      setWinner(data);
      // Could trigger a confetti or toast here
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  // eslint-disable-next-line react-hooks/refs
  return { socket: socketRef.current, isConnected, spinnerState, winner };
};
