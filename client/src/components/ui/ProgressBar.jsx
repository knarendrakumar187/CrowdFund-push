import React, { useEffect, useState } from 'react';

const ProgressBar = ({ percent }) => {
  const [width, setWidth] = useState(0);
  const clampedPercent = Math.min(Math.max(percent, 0), 100);

  useEffect(() => {
    // Slight delay for animation effect on mount
    const timer = setTimeout(() => {
      setWidth(clampedPercent);
    }, 100);
    return () => clearTimeout(timer);
  }, [clampedPercent]);

  return (
    <div className="w-full">
      <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ease-out ${clampedPercent >= 100 ? 'bg-green-500' : 'bg-primary-600'}`}
          style={{ width: `${width}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
