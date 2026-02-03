import React, { useEffect, useState } from 'react';

// New numbers 1-10
const NUMBERS = Array.from({ length: 10 }, (_, i) => i + 1);

// Color mapping (matches backend)
const COLOR_MAP = ['red', 'black', 'white', 'green', 'yellow'];

const getColorForNumber = (num) => {
  return COLOR_MAP[(num - 1) % COLOR_MAP.length];
};

const getHexColor = (colorName) => {
  switch (colorName) {
    case 'red':
      return '#dc2626'; // Red-600
    case 'black':
      return '#0f172a'; // Slate-900
    case 'white':
      return '#f1f5f9'; // Slate-100
    case 'green':
      return '#16a34a'; // Green-600
    case 'yellow':
      return '#ca8a04'; // Yellow-600
    default:
      return '#cbd5e1';
  }
};

export default function Spinner({ winner, isSpinning, startTimer }) {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (winner && isSpinning) {
      // 1-10 numbers. 360 / 10 = 36 degrees per slice.
      const sliceAngle = 360 / 10;
      const targetIndex = winner.prizeNumber - 1;

      // Random spins (at least 8 full rotations)
      const extraSpins = 360 * 8;

      // Calculate target position
      // Slice N center is at (Index * 36) + 18 degrees.
      // Target Rotation aligns this center to Top (0 deg).
      const targetAngle = targetIndex * sliceAngle + sliceAngle / 2;

      setRotation((prev) => {
        const currentMod = prev % 360;
        const nextBase = prev - currentMod + extraSpins;
        const finalAdjustment = 360 - targetAngle;
        return nextBase + finalAdjustment;
      });
    }
  }, [winner, isSpinning]);

  return (
    <div className="relative w-[320px] h-80 mx-auto my-12 group">
      {/* Outer Glow Ring */}
      <div
        className={`absolute inset-0 rounded-full blur-xl opacity-40 transition-colors duration-1000 ${
          isSpinning ? 'bg-indigo-500' : 'bg-slate-700'
        }`}
      ></div>

      {/* Pointer - Casino Style */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 w-12 h-14 filter drop-shadow-xl">
        <div className="w-4 h-12 bg-linear-to-b from-yellow-400 to-yellow-600 mx-auto rounded-b-md relative">
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-10 border-l-transparent border-t-14 border-t-yellow-600 border-r-10 border-r-transparent"></div>
        </div>
      </div>

      {/* Wheel Container */}
      <div
        className="w-full h-full rounded-full border border-white shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative transition-transform cubic-bezier(0.15, 0, 0.15, 1)"
        style={{
          transform: `rotate(${rotation}deg)`,
          transitionDuration: isSpinning ? '10s' : '0s', // 10s spin time
        }}
      >
        {/* Conic Gradient for 10 slices */}
        <div
          className="w-full h-full"
          style={{
            background: `conic-gradient(
                            from 0deg,
                            ${getHexColor(getColorForNumber(1))} 0deg 36deg,
                            ${getHexColor(getColorForNumber(2))} 36deg 72deg,
                            ${getHexColor(getColorForNumber(3))} 72deg 108deg,
                            ${getHexColor(getColorForNumber(4))} 108deg 144deg,
                            ${getHexColor(getColorForNumber(5))} 144deg 180deg,
                            ${getHexColor(getColorForNumber(6))} 180deg 216deg,
                            ${getHexColor(getColorForNumber(7))} 216deg 252deg,
                            ${getHexColor(getColorForNumber(8))} 252deg 288deg,
                            ${getHexColor(getColorForNumber(9))} 288deg 324deg,
                            ${getHexColor(getColorForNumber(10))} 324deg 360deg
                        )`,
          }}
        />

        {/* Numbers Overlay */}
        {NUMBERS.map((num) => {
          const angle = (num - 1) * 36 + 18; // center of slice
          return (
            <div
              key={num}
              className="absolute top-0 left-1/2 -ml-px h-1/2 origin-bottom flex justify-center pt-4"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div
                className="font-black text-xl text-white drop-shadow-md"
                style={{ transform: `rotate(180deg)` }}
              >
                {num}
              </div>
            </div>
          );
        })}

        {/* Inner Bezel/Cap */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-linear-to-br from-slate-700 to-slate-900 rounded-full flex items-center justify-center border-4 border-slate-800 shadow-inner z-10">
          <div className="w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center">
            <div className="text-[10px] font-bold text-slate-500 tracking-widest">
              SPIN
            </div>
          </div>
        </div>
      </div>

      {/* Stand (Visual only) */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-32 h-4 bg-slate-800 rounded-[100%] blur-sm -z-10"></div>
    </div>
  );
}
