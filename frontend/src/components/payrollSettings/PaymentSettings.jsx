import React from 'react';
import { FiDollarSign } from 'react-icons/fi';

const PaymentSettings = ({ settings, onInputChange, onBankDetailsChange }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 flex items-center">
        <FiDollarSign className="mr-2" /> Payment Settings
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Default Payment Method</label>
          <select
            value={settings?.paymentSettings?.paymentMethod}
            onChange={(e) => onInputChange('paymentSettings', 'paymentMethod', e.target.value)}
            className="w-full p-2 text-gray-500 text-xs border border-gray-300 rounded-md"
          >
            <option value="direct-deposit">Direct Deposit</option>
            <option value="check">Check</option>
            <option value="cash">Cash</option>
            <option value="bank-transfer">Bank Transfer</option>
          </select>
        </div>
        
        <div className="md:col-span-2">
          <h4 className="text-md font-medium text-gray-700 mb-3">Bank Account Details</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
              <input
                type="text"
                value={settings?.paymentSettings?.bankDetails?.bankName}
                onChange={(e) => onBankDetailsChange('bankName', e.target.value)}
                className="w-full text-gray-500 text-xs p-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
              <input
                type="text"
                value={settings?.paymentSettings?.bankDetails?.accountNumber}
                onChange={(e) => onBankDetailsChange('accountNumber', e.target.value)}
                className="w-full p-2 border text-gray-500 text-xs border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Routing Number</label>
              <input
                type="text"
                value={settings?.paymentSettings?.bankDetails?.routingNumber}
                onChange={(e) => onBankDetailsChange('routingNumber', e.target.value)}
                className="w-full text-gray-500 text-xs p-2 border border-gray-300 rounded-md"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SWIFT Code</label>
              <input
                type="text"
                value={settings?.paymentSettings?.bankDetails?.swiftCode}
                onChange={(e) => onBankDetailsChange('swiftCode', e.target.value)}
                className="w-full text-gray-500 text-xs p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSettings;