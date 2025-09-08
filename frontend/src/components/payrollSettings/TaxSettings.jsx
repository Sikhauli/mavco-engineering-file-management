import React from 'react';
import { FiPercent } from 'react-icons/fi';

const TaxSettings = ({ settings, onInputChange }) => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-gray-200 pb-6">
        <div className="flex items-center">
          <div className="bg-green-100 p-3 rounded-lg mr-4">
            <FiPercent className="text-green-600 text-xl" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold text-gray-800">Tax Configuration</h3>
            <p className="text-sm text-gray-500 mt-1">Manage your organization's tax settings</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-8">
        {/* Basic Tax Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-lg font-medium text-gray-800 mb-6">Tax Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tax Year</label>
              <div className="relative">
                <select
                  value={settings?.taxSettings?.taxYear}
                  onChange={(e) => onInputChange('taxSettings', 'taxYear', e.target.value)}
                  className="w-full pl-4 text-xs pr-10 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none"
                >
                  <option>2025/2026</option>
                  <option>2026/2027</option>
                  <option>2027/2028</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tax ID Number</label>
              <input
                type="text"
                value={settings?.taxSettings?.taxId}
                onChange={(e) => onInputChange('taxSettings', 'taxId', e.target.value)}
                className="w-full text-xs px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1"
                placeholder="Enter tax ID"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tax Filing State</label>
              <input
                type="text"
                value={settings?.taxSettings?.taxFilingState}
                onChange={(e) => onInputChange('taxSettings', 'taxFilingState', e.target.value)}
                className="w-full text-xs px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1"
                placeholder="Enter state"
              />
            </div>
          </div>
        </div>

        {/* UIF Settings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-lg font-medium text-gray-800 mb-6">UIF Contributions</h4>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div>
                <p className="font-medium text-gray-800">Employee UIF Deductions</p>
                <p className="text-sm text-gray-500 mt-1">Unemployment Insurance Fund contributions</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={settings?.taxSettings?.uifEnabled}
                  onChange={(e) => onInputChange('taxSettings', 'uifEnabled', e.target.checked)}
                />
                <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
            
            {settings?.taxSettings?.uifEnabled && (
              <div className="pl-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Contribution Rate</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={settings?.taxSettings?.uifRate}
                    onChange={(e) => onInputChange('taxSettings', 'uifRate', parseFloat(e.target.value))}
                    className="w-24 px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <span className="text-gray-500">% of salary</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
              <div>
                <p className="font-medium text-gray-800">Employer UIF Contributions</p>
                <p className="text-sm text-gray-500 mt-1">Additional employer contributions</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={settings?.taxSettings?.uifEmployerContributionEnabled}
                  onChange={(e) => onInputChange('taxSettings', 'uifEmployerContributionEnabled', e.target.checked)}
                />
                <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
              </label>
            </div>
            
            {settings?.taxSettings?.uifEmployerContributionEnabled && (
              <div className="pl-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Employer Contribution Rate</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={settings?.taxSettings?.uifEmployerContributionRate}
                    onChange={(e) => onInputChange('taxSettings', 'uifEmployerContributionRate', parseFloat(e.target.value))}
                    className="w-24 px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <span className="text-gray-500">% of salary</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SDL Settings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-lg font-medium text-gray-800 mb-6">Skills Development Levy</h4>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div>
              <p className="font-medium text-gray-800">Enable SDL Deductions</p>
              <p className="text-sm text-gray-500 mt-1">Skills Development Levy contributions</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={settings?.taxSettings?.sdlEnabled}
                onChange={(e) => onInputChange('taxSettings', 'sdlEnabled', e.target.checked)}
              />
              <div className="w-12 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
            </label>
          </div>
          
          {settings?.taxSettings?.sdlEnabled && (
            <div className="mt-6 pl-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">SDL Contribution Rate</label>
              <div className="flex items-center space-x-4">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={settings?.taxSettings?.sdlRate}
                  onChange={(e) => onInputChange('taxSettings', 'sdlRate', parseFloat(e.target.value))}
                  className="w-24 px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
                <span className="text-gray-500">% of salary</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaxSettings;