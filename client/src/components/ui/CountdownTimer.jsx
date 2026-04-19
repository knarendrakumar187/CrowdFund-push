import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ deadline }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(deadline) - new Date();

      if (difference <= 0) {
        return 'Campaign ended';
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);

      if (days > 0) {
        return `${days} days ${hours} hours left`;
      }
      return `${hours} hours ${minutes} mins left`;
    };

    setTimeLeft(calculateTimeLeft());
    const filter = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000); // update every minute

    return () => clearInterval(filter);
  }, [deadline]);

  return <span className="font-medium text-gray-700">{timeLeft}</span>;
};

export default CountdownTimer;
