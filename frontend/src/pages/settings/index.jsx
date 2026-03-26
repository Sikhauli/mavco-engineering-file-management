import { FiSettings, FiUser, FiLock, FiBell, FiDatabase, FiHelpCircle, FiMail, FiSave, FiKey, FiShield, FiGlobe, FiClock, FiToggleLeft, FiMoon, FiSun, FiEye, FiEyeOff } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useState, useEffect } from "react";
import { 
  Building2, Sparkles, MoreVertical, ArrowUpRight, 
  ArrowDownRight, Target, Award, Wallet, Activity,
  Shield, Mail, Bell, Lock, User, Settings,
  Globe, Moon, Sun, Eye, EyeOff, Key,
  Clock, ToggleLeft, Download, Upload,
  CreditCard, Calendar, AlertCircle, CheckCircle
} from 'lucide-react';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Toggle Switch Component
const ToggleSwitch = ({ enabled, onChange, label, description }) => {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-700">{label}</p>
        {description && <p className="text-xxs text-gray-400 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          enabled ? 'bg-emerald-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

// Input Field Component
const InputField = ({ label, type = 'text', value, onChange, placeholder, icon: Icon, required }) => (
  <div className="space-y-1.5">
    <label className="block text-xxs font-medium text-gray-600 uppercase tracking-wider">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon className="w-3.5 h-3.5" />
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full ${Icon ? 'pl-9' : 'pl-3'} pr-3 py-2 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors`}
      />
    </div>
  </div>
);

// Select Field Component
const SelectField = ({ label, value, onChange, options, icon: Icon }) => (
  <div className="space-y-1.5">
    <label className="block text-xxs font-medium text-gray-600 uppercase tracking-wider">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon className="w-3.5 h-3.5" />
        </div>
      )}
      <select
        value={value}
        onChange={onChange}
        className={`w-full ${Icon ? 'pl-9' : 'pl-3'} pr-8 py-2 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 appearance-none transition-colors`}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);
    const [autoSave, setAutoSave] = useState(true);
    
    const tabs = [
      { id: 'profile', label: 'Profile', icon: <User className="w-3.5 h-3.5 mr-2" /> },
      { id: 'security', label: 'Security', icon: <Shield className="w-3.5 h-3.5 mr-2" /> },
      { id: 'notifications', label: 'Notifications', icon: <Bell className="w-3.5 h-3.5 mr-2" /> },
      { id: 'preferences', label: 'Preferences', icon: <Settings className="w-3.5 h-3.5 mr-2" /> },
      { id: 'help', label: 'Help', icon: <AlertCircle className="w-3.5 h-3.5 mr-2" /> },
    ];

    // Form state
    const [profileForm, setProfileForm] = useState({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+1 234 567 8900',
      department: 'Engineering',
      role: 'Senior Developer'
    });

    const [passwordForm, setPasswordForm] = useState({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });

    const handleProfileChange = (e) => {
      setProfileForm({
        ...profileForm,
        [e.target.name]: e.target.value
      });
    };

    const handlePasswordChange = (e) => {
      setPasswordForm({
        ...passwordForm,
        [e.target.name]: e.target.value
      });
    };

    const handleSaveProfile = () => {
      console.log('Saving profile:', profileForm);
    };

    const handleSaveSecurity = () => {
      console.log('Saving security settings');
    };

    return (
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="min-h-screen bg-slate-50 p-4 md:p-6 font-sans"
      >
        {/* Custom font sizes */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          .font-sans { font-family: 'Inter', system-ui, sans-serif; }
          .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
          .text-xs { font-size: 0.75rem; line-height: 1rem; }
        `}</style>

        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-4">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-4 shadow-lg">
              <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
              
              <div className="relative flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    Settings
                    <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs">
                      {activeTab}
                    </span>
                  </h2>
                  <p className="text-xxs text-emerald-100">Manage your account preferences and security</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Main Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
          >
            {/* Tabs */}
            <div className="border-b border-gray-200 bg-gray-50/50">
              <div className="flex overflow-x-auto hide-scrollbar px-2">
                {tabs.map(tab => (
                  <motion.button
                    key={tab.id}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-all ${
                      activeTab === tab.id 
                        ? 'border-emerald-500 text-emerald-600 bg-emerald-50/30' 
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Content Area */}
            <div className="p-6">
              <AnimatePresence mode="wait">
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                      <div className="relative">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-500/20">
                          {profileForm.firstName?.charAt(0)}{profileForm.lastName?.charAt(0)}
                        </div>
                        <button className="absolute -bottom-1 -right-1 p-1.5 bg-white rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors">
                          <Upload className="w-3 h-3 text-gray-500" />
                        </button>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-800">{profileForm.firstName} {profileForm.lastName}</h3>
                        <p className="text-xxs text-gray-400 mt-0.5">{profileForm.role}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InputField
                        label="First Name"
                        name="firstName"
                        value={profileForm.firstName}
                        onChange={handleProfileChange}
                        icon={User}
                        required
                      />
                      <InputField
                        label="Last Name"
                        name="lastName"
                        value={profileForm.lastName}
                        onChange={handleProfileChange}
                        icon={User}
                        required
                      />
                      <InputField
                        label="Email Address"
                        type="email"
                        name="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        icon={Mail}
                        required
                      />
                      <InputField
                        label="Phone Number"
                        name="phone"
                        value={profileForm.phone}
                        onChange={handleProfileChange}
                        icon={Globe}
                      />
                      <SelectField
                        label="Department"
                        value={profileForm.department}
                        onChange={(e) => setProfileForm({...profileForm, department: e.target.value})}
                        icon={Building2}
                        options={[
                          { value: 'Engineering', label: 'Engineering' },
                          { value: 'HR', label: 'Human Resources' },
                          { value: 'Finance', label: 'Finance' },
                          { value: 'Marketing', label: 'Marketing' },
                          { value: 'Sales', label: 'Sales' }
                        ]}
                      />
                      <SelectField
                        label="Role"
                        value={profileForm.role}
                        onChange={(e) => setProfileForm({...profileForm, role: e.target.value})}
                        icon={Award}
                        options={[
                          { value: 'Junior Developer', label: 'Junior Developer' },
                          { value: 'Senior Developer', label: 'Senior Developer' },
                          { value: 'Lead Developer', label: 'Lead Developer' },
                          { value: 'Manager', label: 'Manager' },
                          { value: 'Director', label: 'Director' }
                        ]}
                      />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSaveProfile}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors shadow-sm"
                      >
                        <FiSave className="w-3.5 h-3.5" />
                        Save Changes
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                  <motion.div
                    key="security"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Key className="w-4 h-4 text-emerald-500" />
                        Change Password
                      </h3>
                      
                      <div className="space-y-4">
                        <InputField
                          label="Current Password"
                          type="password"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          icon={Lock}
                          required
                        />
                        <InputField
                          label="New Password"
                          type="password"
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          icon={Key}
                          required
                        />
                        <InputField
                          label="Confirm New Password"
                          type="password"
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          icon={CheckCircle}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-500" />
                        Two-Factor Authentication
                      </h3>
                      
                      <ToggleSwitch
                        enabled={twoFactorEnabled}
                        onChange={setTwoFactorEnabled}
                        label="Enable Two-Factor Authentication"
                        description="Add an extra layer of security to your account"
                      />
                      
                      {twoFactorEnabled && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="p-3 bg-emerald-50 rounded-lg border border-emerald-100"
                        >
                          <p className="text-xxs text-emerald-700">
                            Two-factor authentication is enabled. You'll need to enter a verification code from your authenticator app when signing in.
                          </p>
                        </motion.div>
                      )}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSaveSecurity}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors shadow-sm"
                      >
                        <FiSave className="w-3.5 h-3.5" />
                        Update Security
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-500" />
                        Notification Preferences
                      </h3>
                      
                      <div className="space-y-2">
                        <ToggleSwitch
                          enabled={emailNotifications}
                          onChange={setEmailNotifications}
                          label="Email Notifications"
                          description="Receive notifications via email"
                        />
                        
                        <ToggleSwitch
                          enabled={pushNotifications}
                          onChange={setPushNotifications}
                          label="Push Notifications"
                          description="Receive notifications in your browser"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-emerald-500" />
                        Email Digest
                      </h3>
                      
                      <SelectField
                        label="Digest Frequency"
                        value="daily"
                        onChange={() => {}}
                        icon={Clock}
                        options={[
                          { value: 'realtime', label: 'Real-time' },
                          { value: 'hourly', label: 'Hourly' },
                          { value: 'daily', label: 'Daily' },
                          { value: 'weekly', label: 'Weekly' }
                        ]}
                      />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors shadow-sm"
                      >
                        <FiSave className="w-3.5 h-3.5" />
                        Save Preferences
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Preferences Tab */}
                {activeTab === 'preferences' && (
                  <motion.div
                    key="preferences"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Settings className="w-4 h-4 text-emerald-500" />
                        Application Settings
                      </h3>
                      
                      <div className="space-y-2">
                        <ToggleSwitch
                          enabled={darkMode}
                          onChange={setDarkMode}
                          label="Dark Mode"
                          description="Switch between light and dark theme"
                        />
                        
                        <ToggleSwitch
                          enabled={autoSave}
                          onChange={setAutoSave}
                          label="Auto-save"
                          description="Automatically save changes as you work"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-100">
                      <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-emerald-500" />
                        Regional Settings
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SelectField
                          label="Language"
                          value="en"
                          onChange={() => {}}
                          icon={Globe}
                          options={[
                            { value: 'en', label: 'English' },
                            { value: 'es', label: 'Spanish' },
                            { value: 'fr', label: 'French' },
                            { value: 'de', label: 'German' }
                          ]}
                        />
                        
                        <SelectField
                          label="Timezone"
                          value="utc"
                          onChange={() => {}}
                          icon={Clock}
                          options={[
                            { value: 'utc', label: 'UTC' },
                            { value: 'est', label: 'Eastern Time' },
                            { value: 'pst', label: 'Pacific Time' },
                            { value: 'gmt', label: 'GMT' }
                          ]}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-colors shadow-sm"
                      >
                        <FiSave className="w-3.5 h-3.5" />
                        Save Settings
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* Help Tab */}
                {activeTab === 'help' && (
                  <motion.div
                    key="help"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-200 transition-colors">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
                          <HelpCircle className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h4 className="text-xs font-semibold text-gray-800 mb-1">Documentation</h4>
                        <p className="text-xxs text-gray-500 mb-3">Browse our comprehensive documentation</p>
                        <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium">
                          View Docs →
                        </button>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-200 transition-colors">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
                          <Mail className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h4 className="text-xs font-semibold text-gray-800 mb-1">Contact Support</h4>
                        <p className="text-xxs text-gray-500 mb-3">Get help from our support team</p>
                        <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium">
                          Contact Us →
                        </button>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-200 transition-colors">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
                          <Download className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h4 className="text-xs font-semibold text-gray-800 mb-1">Export Data</h4>
                        <p className="text-xxs text-gray-500 mb-3">Download your account data</p>
                        <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium">
                          Export →
                        </button>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-200 transition-colors">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
                          <AlertCircle className="w-4 h-4 text-emerald-600" />
                        </div>
                        <h4 className="text-xs font-semibold text-gray-800 mb-1">Report Issue</h4>
                        <p className="text-xxs text-gray-500 mb-3">Report a bug or problem</p>
                        <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium">
                          Report →
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-100">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-emerald-100 rounded-lg">
                          <Shield className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-gray-800 mb-1">Need immediate assistance?</h4>
                          <p className="text-xxs text-gray-600 mb-2">Our support team is available 24/7 to help you with any issues.</p>
                          <button className="text-xxs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors">
                            Start Live Chat
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div 
            variants={itemVariants}
            className="mt-4 text-xxs text-gray-400 text-center"
          >
            <p>Settings last updated: {new Date().toLocaleDateString()}</p>
          </motion.div>
        </div>
      </motion.div>
    );
  };

export default SettingsPage;