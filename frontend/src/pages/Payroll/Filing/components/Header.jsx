import React from 'react';
import { motion } from 'framer-motion';
import { 
  CalendarIcon, 
  ArrowPathIcon,
  BuildingLibraryIcon,
  DocumentTextIcon,
  ClockIcon,
  CheckCircleIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

// Animation variants
const itemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Tab Icon mapping
const tabIcons = {
  dashboard: BuildingLibraryIcon,
  filings: DocumentTextIcon,
  history: ClockIcon,
  employees: CurrencyDollarIcon,
  reports: DocumentTextIcon,
  settings: BuildingLibraryIcon
};

// Tab Item Component
const TabItem = ({ tab, isActive, onClick }) => {
  const Icon = tabIcons[tab.id] || BuildingLibraryIcon;
  
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative group px-3 py-2 rounded-lg text-xxs font-medium transition-all ${
        isActive
          ? 'text-green-700 bg-green-50 shadow-sm'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-1.5">
        <Icon className={`w-3.5 h-3.5 ${
          isActive ? 'text-green-600' : 'text-gray-400 group-hover:text-gray-600'
        }`} />
        <span>{tab.name}</span>
      </div>
      
      {/* Active Indicator */}
      {isActive && (
        <motion.div
          layoutId="activeTab"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        />
      )}
    </motion.button>
  );
};

const Header = ({ selectedYear, onYearChange, onRefresh, activeTab, onTabChange, tabs }) => {
  const previous_two_years = [selectedYear - 1, selectedYear - 2];
  const years = [...previous_two_years, selectedYear].sort((a, b) => b - a);

  return (
    <motion.div 
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
    >
      {/* Custom font sizes */}
      <style>{`
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Top Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Title with Icon */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0 p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-sm">
            <BuildingLibraryIcon className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              SARS eFiling
              <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full text-xxs font-medium border border-green-200">
                Tax Year {selectedYear}
              </span>
            </h2>
            <p className="text-xxs text-gray-500 mt-0.5 truncate">
              Manage tax submissions and certificates
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Year Selector */}
          <div className="relative">
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(parseInt(e.target.value))}
              className="appearance-none w-full sm:w-auto pl-8 pr-8 py-1.5 text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 cursor-pointer"
            >
              {years.map(year => (
                <option key={year} value={year}>{year} Tax Year</option>
              ))}
            </select>
            <CalendarIcon className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
          </div>

          {/* Refresh Button */}
          <motion.button
            whileHover={{ rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRefresh}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xxs font-medium text-gray-600 hover:text-green-600 hover:bg-green-50 hover:border-green-200 transition-all"
            title="Refresh data"
          >
            <ArrowPathIcon className="w-3.5 h-3.5" />
            Refresh
          </motion.button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="mt-4">
        <nav className="flex flex-wrap items-center gap-1">
          {tabs.map((tab) => (
            <TabItem
              key={tab.id}
              tab={tab}
              isActive={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
            />
          ))}
        </nav>
      </div>

      {/* Quick Stats Pills (Optional enhancement) */}
      <div className="mt-3 flex items-center gap-2 text-xxs text-gray-500 border-t border-gray-100 pt-3">
        <div className="flex items-center gap-1.5">
          <CheckCircleIcon className="w-3 h-3 text-green-500" />
          <span>All systems operational</span>
        </div>
        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
        <div className="flex items-center gap-1.5">
          <ClockIcon className="w-3 h-3 text-amber-500" />
          <span>EMP201 due in 7 days</span>
        </div>
      </div>
    </motion.div>
  );
};

export default Header;