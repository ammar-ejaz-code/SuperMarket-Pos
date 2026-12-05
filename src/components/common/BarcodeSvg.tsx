"use client";

import React from "react";

interface BarcodeSvgProps {
  value: string;
  width?: number;
  height?: number;
  showText?: boolean;
  className?: string;
}

export function BarcodeSvg({
  value,
  width = 180,
  height = 50,
  showText = true,
  className = "",
}: BarcodeSvgProps) {
  // Deterministic bar widths pattern based on char codes
  const generateBars = (text: string) => {
    const bars: { x: number; w: number }[] = [];
    let currentX = 10;
    const barWidths = [1, 2, 1.5, 2.5, 3];

    // Start quiet zone & guard
    bars.push({ x: currentX, w: 2 });
    currentX += 4;
    bars.push({ x: currentX, w: 1.5 });
    currentX += 3.5;

    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      const w1 = barWidths[code % 5];
      const w2 = barWidths[(code * 3) % 5];
      bars.push({ x: currentX, w: w1 });
      currentX += w1 + 1.5;
      bars.push({ x: currentX, w: w2 });
      currentX += w2 + 2;
    }

    // Stop guard
    bars.push({ x: currentX, w: 2 });
    currentX += 4;
    bars.push({ x: currentX, w: 1 });
    currentX += 10;

    return { bars, totalWidth: currentX };
  };

  const { bars, totalWidth } = generateBars(value || "12345678");

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        style={{ width: `${width}px`, height: `${height}px` }}
        className="overflow-visible"
      >
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={height}
            fill="currentColor"
          />
        ))}
      </svg>
      {showText && (
        <span className="font-mono text-xs tracking-widest text-slate-700 mt-1">
          {value}
        </span>
      )}
    </div>
  );
}
