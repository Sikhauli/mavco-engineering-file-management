import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const AddPayrollData = ({ employee, isOpen, onClose, onSave }) => {
  
  const initialFromEmployee = (emp) => {
    const isLearner = (emp?.type || '').toUpperCase() === 'LEARNER';
    const employment = emp?.employmentDetails || {};
    const bank = employment?.bankDetails || emp?.bankingDetails || {};
    const tax = emp?.taxDetails || emp?.taxInformation || {};

    return {
      basicSalary: (isLearner ? emp?.employmentDetails?.stipendAmount : employment?.salary) || '',
      salaryType:  (isLearner ? emp?.stipendType : employment?.salaryType) || 'monthly',
      paymentMethod: employment?.paymentMethod || 'bank',
      housingAllowance: '',
      transportAllowance: '',
      mealAllowance: '',
      otherAllowance: '',

      // Deductions
      taxDeduction: '',
      uifDeduction: '',
      sdlDeduction: '',
      pensionDeduction: '',
      otherDeduction: '',

      // Bank details
      bankName: bank?.bankName || '',
      accountNumber: bank?.accountNumber || bank?.bankAccountNumber || '',
      branchCode: bank?.branchCode || '',
      accountType: bank?.accountType || 'savings',

      // Tax info
      taxNumber: tax?.taxNumber || '',
      taxStatus: tax?.taxFilingStatus || tax?.taxStatus || '',
      uifExempt: Boolean(tax?.uifExempt) || false,
      sdlExempt: Boolean(tax?.sdlExempt) || false,
    };
  };

  const [formData, setFormData] = useState(() => initialFromEmployee(employee));

  React.useEffect(() => {
    setFormData(initialFromEmployee(employee));
  }, [employee]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const payrollData = {
        ...formData,
        employeeId: employee._id,
        employeeType: employee.type,
        effectiveDate: new Date().toISOString()
      };

      // Call the PATCH endpoint to update payroll data
      const endpoint = employee.type === 'LEARNER' 
        ? `/learners/${employee._id}/payroll-data`
        : `/users/${employee._id}/payroll-data`;
      
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payrollData)
      });

      if (response.ok) {
        const result = await response.json();
        onSave(result);
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save payroll data');
      }
    } catch (error) {
      console.error('Error saving payroll data:', error);
      // You might want to show an error notification here
    }
  };

  const getEmployeeName = (emp) => {
    if (emp.type === 'LEARNER') {
      return `${emp.learnerName || ''} ${emp.surname || ''}`.trim();
    }
    return `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
  };

  if (!isOpen || !employee) return null;

  return (
    <div className="fixed inset-0 text-gray-700 bg-opacity-50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-green-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-bold text-sm">
                📊 Payroll Data - {getEmployeeName(employee)}
              </h3>
              <p className="text-green-100 text-xs mt-1">
                Configure salary, allowances, and deductions
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-green-200 transition-colors p-1 rounded-full hover:bg-green-700"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-80px)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Salary Information */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <h4 className="text-green-800 font-semibold text-xs mb-3 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Basic Salary Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-green-700 font-medium text-xs mb-1">Basic Salary/Stipend</label>
                  <input
                    type="number"
                    name="basicSalary"
                    value={formData.basicSalary}
                    onChange={handleChange}
                    className="w-full border border-green-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-green-700 font-medium text-xs mb-1">Salary Type</label>
                  <select
                    name="salaryType"
                    value={formData.salaryType}
                    onChange={handleChange}
                    className="w-full border border-green-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                  </select>
                </div>
                <div>
                  <label className="block text-green-700 font-medium text-xs mb-1">Payment Method</label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className="w-full border border-green-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white"
                  >
                    <option value="bank">Bank Transfer</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Allowances */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="text-blue-800 font-semibold text-xs mb-3 flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                💰 Allowances
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-blue-700 font-medium text-xs mb-1">Housing</label>
                  <input
                    type="number"
                    name="housingAllowance"
                    value={formData.housingAllowance}
                    onChange={handleChange}
                    className="w-full border border-blue-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-blue-700 font-medium text-xs mb-1">Transport</label>
                  <input
                    type="number"
                    name="transportAllowance"
                    value={formData.transportAllowance}
                    onChange={handleChange}
                    className="w-full border border-blue-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-blue-700 font-medium text-xs mb-1">Meal</label>
                  <input
                    type="number"
                    name="mealAllowance"
                    value={formData.mealAllowance}
                    onChange={handleChange}
                    className="w-full border border-blue-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-blue-700 font-medium text-xs mb-1">Other</label>
                  <input
                    type="number"
                    name="otherAllowance"
                    value={formData.otherAllowance}
                    onChange={handleChange}
                    className="w-full border border-blue-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <h4 className="text-red-800 font-semibold text-xs mb-3 flex items-center">
                <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                📉 Deductions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-red-700 font-medium text-xs mb-1">Tax</label>
                  <input
                    type="number"
                    name="taxDeduction"
                    value={formData.taxDeduction}
                    onChange={handleChange}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-red-700 font-medium text-xs mb-1">UIF</label>
                  <input
                    type="number"
                    name="uifDeduction"
                    value={formData.uifDeduction}
                    onChange={handleChange}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-red-700 font-medium text-xs mb-1">SDL</label>
                  <input
                    type="number"
                    name="sdlDeduction"
                    value={formData.sdlDeduction}
                    onChange={handleChange}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-red-700 font-medium text-xs mb-1">Pension</label>
                  <input
                    type="number"
                    name="pensionDeduction"
                    value={formData.pensionDeduction}
                    onChange={handleChange}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-red-700 font-medium text-xs mb-1">Other</label>
                  <input
                    type="number"
                    name="otherDeduction"
                    value={formData.otherDeduction}
                    onChange={handleChange}
                    className="w-full border border-red-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            {/* Tax Information */}
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
              <h4 className="text-purple-800 font-semibold text-xs mb-3 flex items-center">
                <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                🏛️ Tax Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-purple-700 font-medium text-xs mb-1">Tax Number</label>
                  <input
                    type="text"
                    name="taxNumber"
                    value={formData.taxNumber}
                    onChange={handleChange}
                    className="w-full border border-purple-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                    placeholder="Tax reference number"
                  />
                </div>
                <div>
                  <label className="block text-purple-700 font-medium text-xs mb-1">Tax Status</label>
                  <input
                    type="text"
                    name="taxStatus"
                    value={formData.taxStatus}
                    onChange={handleChange}
                    className="w-full border border-purple-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                    placeholder="Tax status"
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="uifExempt"
                      checked={formData.uifExempt}
                      onChange={handleChange}
                      className="h-3 w-3 text-green-600 focus:ring-green-500 border-purple-300 rounded"
                    />
                    <span className="text-purple-700 text-xs">UIF Exempt</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="sdlExempt"
                      checked={formData.sdlExempt}
                      onChange={handleChange}
                      className="h-3 w-3 text-green-600 focus:ring-green-500 border-purple-300 rounded"
                    />
                    <span className="text-purple-700 text-xs">SDL Exempt</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Bank Details */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
              <h4 className="text-indigo-800 font-semibold text-xs mb-3 flex items-center">
                <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                🏦 Bank Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-indigo-700 font-medium text-xs mb-1">Bank Name</label>
                  <input
                    type="text"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleChange}
                    className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    placeholder="Bank name"
                  />
                </div>
                <div>
                  <label className="block text-indigo-700 font-medium text-xs mb-1">Account Number</label>
                  <input
                    type="text"
                    name="accountNumber"
                    value={formData.accountNumber}
                    onChange={handleChange}
                    className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    placeholder="Account number"
                  />
                </div>
                <div>
                  <label className="block text-indigo-700 font-medium text-xs mb-1">Branch Code</label>
                  <input
                    type="text"
                    name="branchCode"
                    value={formData.branchCode}
                    onChange={handleChange}
                    className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                    placeholder="Branch code"
                  />
                </div>
                <div>
                  <label className="block text-indigo-700 font-medium text-xs mb-1">Account Type</label>
                  <select
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleChange}
                    className="w-full border border-indigo-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  >
                    <option value="savings">Savings</option>
                    <option value="checking">Checking</option>
                    <option value="current">Current</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-400 rounded-xl text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl text-xs font-semibold hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                💾 Save Payroll Data
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPayrollData;