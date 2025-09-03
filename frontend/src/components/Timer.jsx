  // Timer display
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hrs = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const mins = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const Timer = ({ timer, timeUp }) => (
    <div className={`px-3 py-1 rounded-lg text-sm font-medium ${
      timeUp ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
    }`}>
      Time: {formatTime(timer)}
    </div>
  );

  export default Timer;
