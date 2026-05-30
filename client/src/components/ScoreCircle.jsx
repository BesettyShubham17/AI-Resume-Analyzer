import { useEffect, useState } from 'react';

const ScoreCircle = ({ score, size = 160, strokeWidth = 10, color = '#10B981' }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = (s) => {
    if (s >= 80) return '#06B6D4';
    if (s >= 60) return '#10B981';
    if (s >= 40) return '#FFB800';
    return '#FF4F4F';
  };

  const scoreColor = color === '#10B981' ? getColor(score) : color;

  return (
    <div className="score-circle" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          className="track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className="progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={scoreColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 8px ${scoreColor}40)`,
            transition: 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-3xl font-bold"
          style={{ color: scoreColor }}
        >
          {animatedScore}
        </span>
        <span className="text-xs text-text-muted mt-1">ATS Score</span>
      </div>
    </div>
  );
};

export default ScoreCircle;
