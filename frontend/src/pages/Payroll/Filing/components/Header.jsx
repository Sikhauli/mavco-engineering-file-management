import React from 'react';

const Header = ({ selectedYear, onYearChange, onRefresh, activeTab, onTabChange, tabs }) => {

  const previous_two_years = [selectedYear - 1, selectedYear - 2]
  const years = [...previous_two_years, selectedYear];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center">
            <div className="p-1.5 bg-green-50 rounded-md">
              <span className="text-sm">🏛️</span>
            </div>
            <div className="ml-3">
              <h2 className="text-sm font-bold text-gray-900">SARS eFiling</h2>
              <p className="text-xs text-gray-600">
                Manage tax submissions and certificates
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
            className="block w-full sm:w-auto pl-2 pr-8 py-1.5 text-xs text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          
          <button
            onClick={onRefresh}
            className="w-full sm:w-auto inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mt-4 border-b border-gray-200">
        <nav className="-mb-px flex space-x-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-xs ${
                activeTab === tab.id
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-1 text-xs">{tab.icon}</span>
              <span className='text-green-500 text-xs'>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Header;