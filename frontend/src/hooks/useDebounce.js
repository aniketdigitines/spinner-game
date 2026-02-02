import { useRef } from 'react';

const useDebounce = (callback, delay) => {
  const timer = useRef(null);

  return (...args) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => callback(...args), delay);
  };
};

export default useDebounce;
