import React from 'react';
import { FiLock } from 'react-icons/fi';

const EmployeeAccessSettings = ({ settings, onInputChange }) => {
  const accessOptions = [
    {
      title: 'View Pay Slips',
      desc: 'Allow employees to view their pay slips',
      field: 'canViewPayslips',
      value: settings?.employeeAccessSettings?.canViewPayslips
    },
    {
      title: 'View Tax Documents',
      desc: 'Allow employees to view their tax documents',
      field: 'canViewTaxDocs',
      value: settings?.employeeAccessSettings?.canViewTaxDocs
    },
    {
      title: 'Request Overtime',
      desc: 'Allow employees to submit overtime requests',
      field: 'canRequestOvertime',
      value: settings?.employeeAccessSettings?.canRequestOvertime
    },
    {
      title: 'Update Bank Details',
      desc: 'Allow employees to update their bank account information',
      field: 'canUpdateBankDetails',
      value: settings?.employeeAccessSettings?.canUpdateBankDetails
    },
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 flex items-center">
        <FiLock className="mr-2" /> Employee Access
      </h3>
      
      <div className="space-y-4">
        {accessOptions?.map((option, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
          >
            <div>
              <p className="font-medium text-gray-700">{option?.title}</p>
              <p className="text-xs text-gray-500">{option?.desc}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={option?.value}
                onChange={(e) => onInputChange('employeeAccessSettings', option.field, e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmployeeAccessSettings;