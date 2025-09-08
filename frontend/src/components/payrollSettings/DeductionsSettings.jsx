import React from 'react';
import { CiBank } from "react-icons/ci";

const DeductionsSettings = ({ settings, onInputChange }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 flex items-center">
        <CiBank className="mr-2" /> Deductions & Benefits
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-700">Enable Medical Aid Contributions</p>
              <p className="text-sm text-gray-500">Deduct medical aid premiums from employee salaries</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer text-gray-500 text-xs"
                checked={settings?.deductionsSettings?.medicalAidEnabled}
                onChange={(e) => onInputChange('deductionsSettings', 'medicalAidEnabled', e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
            </label>
          </div>
        </div>
        
        {settings?.deductionsSettings?.medicalAidEnabled && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Medical Aid Contribution (%)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={settings?.deductionsSettings?.medicalAidContribution}
              onChange={(e) => onInputChange('deductionsSettings', 'medicalAidContribution', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs p-2 border border-gray-300 rounded-md"
            />
          </div>
        )}
        
        <div className="md:col-span-2">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-700">Enable Retirement Contributions</p>
              <p className="text-sm text-gray-500">Deduct retirement fund contributions from employee salaries</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={settings?.deductionsSettings?.retirementEnabled}
                onChange={(e) => onInputChange('deductionsSettings', 'retirementEnabled', e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
            </label>
          </div>
        </div>
        
        {settings?.deductionsSettings?.retirementEnabled && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Retirement Contribution (%)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={settings?.deductionsSettings?.retirementContribution}
              onChange={(e) => onInputChange('deductionsSettings', 'retirementContribution', parseFloat(e.target.value))}
              className="w-full text-gray-500 text-xs p-2 border border-gray-300 rounded-md"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DeductionsSettings;