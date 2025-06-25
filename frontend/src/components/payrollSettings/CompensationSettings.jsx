import React from 'react';
import { FiClock } from 'react-icons/fi';

const CompensationSettings = ({ settings, onInputChange }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 flex items-center">
        <FiClock className="mr-2" /> Compensation Settings
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Overtime Rate</label>
          <div className="flex items-center space-x-4">
            <span className="text-gray-500 text-xs">1.0x</span>
            <input
              type="range"
              min="1"
              max="2"
              step="0.1"
              value={settings?.compensationSettings?.overtimeRate}
              onChange={(e) => onInputChange('compensationSettings', 'overtimeRate', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs h-2 bg-green-100 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-500 text-xs">2.0x</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Current rate: {settings?.compensationSettings?.overtimeRate.toFixed(1)}x normal pay
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Double Time Rate</label>
          <div className="flex items-center space-x-4">
            <span className="text-gray-500 text-xs">1.5x</span>
            <input
              type="range"
              min="1.5"
              max="3"
              step="0.1"
              value={settings?.compensationSettings?.doubleTimeRate}
              onChange={(e) => onInputChange('compensationSettings', 'doubleTimeRate', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs h-2 bg-green-100 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-500 text-xs">3.0x</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Current rate: {settings?.compensationSettings?.doubleTimeRate.toFixed(1)}x normal pay
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Holiday Pay Rate</label>
          <div className="flex items-center space-x-4">
            <span className="text-gray-500 text-xs">1.5x</span>
            <input
              type="range"
              min="1.5"
              max="3"
              step="0.1"
              value={settings?.compensationSettings?.holidayRate}
              onChange={(e) => onInputChange('compensationSettings', 'holidayRate', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs h-2 bg-green-100 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-gray-500 text-xs">3.0x</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Current rate: {settings?.compensationSettings?.holidayRate.toFixed(1)}x normal pay
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Wage (per hour)</label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-gray-500">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={settings?.compensationSettings?.minimumWage}
              onChange={(e) => onInputChange('compensationSettings', 'minimumWage', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs p-2 pl-8 border border-gray-300 rounded-md"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompensationSettings;