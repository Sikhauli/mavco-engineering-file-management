// components/ProgressBar.jsx
const ProgressBar = ({ label, value, max, color = 'emerald' }) => {
    const percentage = Math.min((value / max) * 100, 100);
    
    const colorClasses = {
      emerald: 'bg-emerald-600',
      blue: 'bg-blue-600',
      purple: 'bg-purple-600',
      pink: 'bg-pink-600',
      indigo: 'bg-indigo-600'
    };
    
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-xxs">
          <span className="text-slate-500">{label}</span>
          <span className="text-slate-700 font-medium">{value}/{max} days</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5">
          <div 
            className={`${colorClasses[color]} h-1.5 rounded-full transition-all duration-300`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };