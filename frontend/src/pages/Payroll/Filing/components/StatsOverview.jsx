import React from 'react';
import { CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

const StatsOverview = ({ periods = [] }) => {
  const stats = [
    {
      name: 'Filed',
      value: periods.filter(p => p.status === 'generated').length,
      icon: CheckCircleIcon,
      color: 'green'
    },
    {
      name: 'Pending',
      value: periods.filter(p => p.status === 'pending').length,
      icon: ClockIcon,
      color: 'yellow'
    },
    {
      name: 'Total Periods',
      value: periods.length,
      icon: null,
      color: 'gray'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      green: 'bg-green-100 text-green-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      gray: 'bg-gray-100 text-gray-600'
    };
    return colors[color];
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map((stat) => (
        <div key={stat.name} className="bg-white overflow-hidden shadow-xs rounded-lg border border-gray-200">
          <div className="p-3">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`h-7 w-7 rounded-md flex items-center justify-center ${getColorClasses(stat.color)}`}>
                  {stat.icon ? (
                    <stat.icon className="h-3.5 w-3.5" />
                  ) : (
                    <span className="text-xs">📅</span>
                  )}
                </div>
              </div>
              <div className="ml-2">
                <dt className="text-xs font-medium text-gray-500 truncate">{stat.name}</dt>
                <dd className="text-sm font-semibold text-gray-900">{stat.value}</dd>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsOverview;