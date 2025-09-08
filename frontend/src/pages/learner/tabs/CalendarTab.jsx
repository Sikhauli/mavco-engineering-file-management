import React from 'react';
import { FiChevronRight } from 'react-icons/fi';

const CalendarTab = () => {
  const events = [
    { id: 1, title: 'Math Test', date: '2025-08-15', type: 'test' },
    { id: 2, title: 'Project Due', date: '2025-08-20', type: 'assignment' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Calendar</h2>
      
      <div className="grid grid-cols-7 gap-1 mb-3 text-xs">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
          <div key={day} className="text-center font-medium text-gray-500 py-1">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 31 }).map((_, i) => (
          <div 
            key={i} 
            className={`h-12 border border-gray-100 p-1 text-xs ${
              i % 7 === 0 || i % 7 === 6 ? 'bg-gray-50' : ''
            }`}
          >
            <div className="flex justify-between">
              <span className={`inline-block h-4 w-4 text-center ${
                events.some(e => e.date === `2023-11-${i+1}`) ? 'font-bold text-gray-800' : 'text-gray-500'
              }`}>
                {i+1}
              </span>
              {events.some(e => e.date === `2023-11-${i+1}`) && (
                <span className="h-1 w-1 rounded-full bg-green-500"></span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Upcoming Events</h3>
        <div className="space-y-2">
          {events.map((event) => (
            <div key={event.id} className="flex items-center p-2 border border-gray-100 rounded-lg">
              <div className={`h-2 w-2 rounded-full mr-2 ${
                event.type === 'test' ? 'bg-red-500' : 'bg-blue-500'
              }`}></div>
              <div className="flex-1">
                <div className="text-xs font-medium">{event.title}</div>
                <div className="text-xxs text-gray-500">{event.date}</div>
              </div>
              <FiChevronRight className="text-gray-400" size={12} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarTab;