  // Timer display
  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const Timer = ({ timer, timeUp }) => (
    <div className={`px-3 py-1 rounded-lg text-sm font-medium ${
      timeUp ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
    }`}>
      Time: {formatTime(timer)}
    </div>
  );

  export default Timer;
