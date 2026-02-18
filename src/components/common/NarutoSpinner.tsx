"use client";

interface NarutoSpinnerProps {
  size?: number;
  className?: string;
}

// 手裏剣型ローディングスピナー
export function NarutoSpinner({ size = 40, className = "" }: NarutoSpinnerProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className="animate-shuriken"
      >
        {/* 手裏剣の4つの刃 */}
        <g fill="currentColor" opacity="0.9">
          {/* 上の刃 */}
          <path d="M50 10 L60 45 L50 50 L40 45 Z" />
          {/* 右の刃 */}
          <path d="M90 50 L55 60 L50 50 L55 40 Z" />
          {/* 下の刃 */}
          <path d="M50 90 L40 55 L50 50 L60 55 Z" />
          {/* 左の刃 */}
          <path d="M10 50 L45 40 L50 50 L45 60 Z" />
        </g>
        {/* 中心の円 */}
        <circle cx="50" cy="50" r="6" fill="currentColor" />
        <circle cx="50" cy="50" r="3" fill="var(--background)" />
      </svg>
    </div>
  );
}
