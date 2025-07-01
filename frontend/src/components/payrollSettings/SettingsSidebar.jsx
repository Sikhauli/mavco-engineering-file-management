import React from 'react';
import { FiSettings, FiLock, FiUser, FiPercent } from 'react-icons/fi';
import { CiBank } from "react-icons/ci";
import { TbMoneybag } from "react-icons/tb";
import { MdOutlinePayments } from "react-icons/md";

const SettingsSidebar = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'general', icon: <FiSettings />, label: 'General' },
    { id: 'payment', icon: <TbMoneybag />, label: 'Payment' },
    { id: 'tax', icon: <FiPercent />, label: 'Tax' },
    { id: 'compensation', icon: <MdOutlinePayments />, label: 'Compensation' },
    { id: 'deductions', icon: <CiBank />, label: 'Deductions' },
    { id: 'access', icon: <FiLock />, label: 'Employee Access' },
    { id: 'advanced', icon: <FiUser />, label: 'Advanced' },
  ];

  return (
    <div className="w-full lg:w-64 bg-white shadow-md p-4">
      <div className="flex items-center space-x-3 mb-8">
        <FiSettings className="text-green-500 text-xl" />
        <h2 className="text-xl font-bold text-gray-800">Payroll Settings</h2>
      </div>
      
      <nav className="space-y-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === tab.id 
                ? 'bg-green-50 text-green-500 font-medium' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="mr-3">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default SettingsSidebar;