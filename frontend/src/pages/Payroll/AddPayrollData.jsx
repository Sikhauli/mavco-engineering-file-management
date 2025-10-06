import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const AddPayrollData = ({ employee, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    basicSalary: employee.type === 'LEARNER' ? employee.stipendAmount || '' : employee.employmentDetails?.salary || '',
    salaryType: employee.employmentDetails?.salaryType || 'monthly',
    paymentMethod: employee.employmentDetails?.paymentMethod || 'bank',
    housingAllowance: '',
    transportAllowance: '',
    mealAllowance: '',
    otherAllowance: '',
    taxDeduction: '',
    uifDeduction: '',
    sdlDeduction: '',
    pensionDeduction: '',
    otherDeduction: '',
    bankName: employee.employmentDetails?.bankDetails?.bankName || '',
    accountNumber: employee.employmentDetails?.bankDetails?.accountNumber || '',
    branchCode: employee.employmentDetails?.bankDetails?.branchCode || '',
    accountType: employee.employmentDetails?.bankDetails?.accountType || 'savings',
    taxNumber: employee.taxDetails?.taxNumber || '',
    taxStatus: employee.taxDetails?.taxStatus || '',
    uifExempt: employee.taxDetails?.uifExempt || false,
    sdlExempt: employee.taxDetails?.sdlExempt || false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payrollData = {
      ...formData,
      employeeId: employee._id,
      employeeType: employee.type,
      effectiveDate: new Date().toISOString()
    };
    onSave(payrollData);
  };

  const getEmployeeName = (emp) => {
    if (emp.type === 'LEARNER') {
      return `${emp.learnerName || ''} ${emp.surname || ''}`.trim();
    }
    return `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white text-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-green-800">
            Add Payroll Data - {getEmployeeName(employee)}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-900 mb-2">Basic Salary Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Basic Salary/Stipend</label>
                <input type="number" name="basicSalary" value={formData.basicSalary} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Salary Type</label>
                <select name="salaryType" value={formData.salaryType} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500">
                  <option value="monthly">Monthly</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Payment Method</label>
                <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500">
                  <option value="bank">Bank Transfer</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-900 mb-2">Allowances</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {['housingAllowance','transportAllowance','mealAllowance','otherAllowance'].map((field) => (
                <div key={field}>
                  <label className="block text-[11px] font-medium text-gray-700">{field.replace(/([A-Z])/g, ' $1')}</label>
                  <input type="number" name={field} value={formData[field]} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-900 mb-2">Deductions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {['taxDeduction','uifDeduction','sdlDeduction','pensionDeduction','otherDeduction'].map((field) => (
                <div key={field}>
                  <label className="block text-[11px] font-medium text-gray-700">{field.replace(/([A-Z])/g, ' $1')}</label>
                  <input type="number" name={field} value={formData[field]} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-900 mb-2">Tax Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Tax Number</label>
                <input type="text" name="taxNumber" value={formData.taxNumber} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Tax Status</label>
                <input type="text" name="taxStatus" value={formData.taxStatus} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div className="flex items-center">
                <input type="checkbox" name="uifExempt" checked={formData.uifExempt} onChange={handleChange} className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" />
                <label className="ml-2 block text-[11px] text-gray-900">UIF Exempt</label>
              </div>
              <div className="flex items-center">
                <input type="checkbox" name="sdlExempt" checked={formData.sdlExempt} onChange={handleChange} className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded" />
                <label className="ml-2 block text-[11px] text-gray-900">SDL Exempt</label>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-900 mb-2">Bank Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Bank Name</label>
                <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Account Number</label>
                <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Branch Code</label>
                <input type="text" name="branchCode" value={formData.branchCode} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-700">Account Type</label>
                <select name="accountType" value={formData.accountType} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-green-500 focus:border-green-500">
                  <option value="savings">Savings</option>
                  <option value="checking">Checking</option>
                  <option value="current">Current</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={onClose} className="px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">Cancel</button>
            <button type="submit" className="px-3 py-1.5 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">Save Payroll Data</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPayrollData;
