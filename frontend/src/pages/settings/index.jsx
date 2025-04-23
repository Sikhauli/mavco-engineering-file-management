
import { FiSettings, FiUser, FiLock, FiBell, FiDatabase, FiHelpCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useState, useEffect } from "react";

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState('profile');
  
    const tabs = [
      { id: 'profile', label: 'Profile', icon: <FiUser className="mr-2" /> },
      { id: 'security', label: 'Security', icon: <FiLock className="mr-2" /> },
      { id: 'notifications', label: 'Notifications', icon: <FiBell className="mr-2" /> },
      { id: 'preferences', label: 'Preferences', icon: <FiSettings className="mr-2" /> },
      { id: 'help', label: 'Help', icon: <FiHelpCircle className="mr-2" /> },
    ];
  
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 text-sm font-medium flex items-center whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'text-green-600 border-b-2 border-green-500' 
                      : 'text-green-500 hover:text-green-700'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
  
          <div className="p-6">
            {activeTab === 'profile' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-lg font-medium mb-6">Profile Information</h3>
                <div className="mt-6 flex justify-end">
                  <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    Save Changes
                  </button>
                </div>
              </motion.div>
            )}
  
            {activeTab === 'security' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-lg font-medium mb-6">Security Settings</h3>
                <div className="space-y-6">
                  
                </div>
              </motion.div>
            )}          
          </div>
        </div>
      </div>
    );
  };

  export default SettingsPage