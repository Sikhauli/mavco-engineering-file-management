import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { SETTINGS_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { CheckCircleIcon, XCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('company');
  const [notification, setNotification] = useState(null);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const queryClient = useQueryClient();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };
  
  const { data: companyData, isLoading: companyLoading } = useQuery(
    'companySettings',
    async () => {
      try {
        const response = await API.get('/settings/company');
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const { data: userData, isLoading: userLoading } = useQuery(
    'userSettings',
    async () => {
      try {
        const response = await API.get('/settings/user');
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const updateCompanyMutation = useMutation(
    async (data) => {
      try {
        const response = await API.put('/settings/company', data);
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('companySettings');
        showNotification('Company settings updated successfully!');
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const updateUserMutation = useMutation(
    async (data) => {
      try {
        const response = await API.put('/settings/user', data);
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('userSettings');
        showNotification('User settings updated successfully!');
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const changePasswordMutation = useMutation(
    async (data) => {
      try {
        const response = await API.post('/settings/change-password', data);
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onSuccess: () => {
        showNotification('Password changed successfully!');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const [companyForm, setCompanyForm] = useState({
    name: '',
    legalName: '',
    taxNumber: '',
    uifNumber: '',
    sdlNumber: '',
    address: {
      street: '',
      city: '',
      province: '',
      postalCode: ''
    },
    contact: {
      phone: '',
      email: ''
    },
    bankDetails: {
      bankName: '',
      accountNumber: '',
      branchCode: '',
      accountType: ''
    },
    payrollSettings: {
      payFrequency: 'monthly',
      payDay: 25,
      overtimeRate: 1.5,
      uifRate: 1.0,
      sdlRate: 1.0,
      workingHoursPerDay: 8
    }
  });

  const [userForm, setUserForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    notifications: {
      email: true,
      push: true
    }
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Populate forms when data loads
  useEffect(() => {
    if (companyData?.company) {
      setCompanyForm(companyData.company);
    }
  }, [companyData]);

  useEffect(() => {
    if (userData?.user) {
      setUserForm({
        firstName: userData.user.profile?.firstName || '',
        lastName: userData.user.profile?.lastName || '',
        phone: userData.user.profile?.phone || '',
        email: userData.user.email || '',
        notifications: userData.user.settings?.notifications || { email: true, push: true }
      });
    }
  }, [userData]);

  const handleCompanySubmit = (e) => {
    e.preventDefault();
    if (window.confirm('Update company settings?')) {
      updateCompanyMutation.mutate(companyForm);
    }
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();
    if (window.confirm('Update user settings?')) {
      updateUserMutation.mutate(userForm);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword.length < 8) {
      showNotification('Password must be at least 8 characters long', 'error');
      return;
    }
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showNotification('New passwords do not match', 'error');
      return;
    }
    
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    });
  };

  if (companyLoading || userLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-gray-600">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg ${
          notification.type === 'error' 
            ? 'bg-red-50 border-l-4 border-red-500' 
            : 'bg-green-50 border-l-4 border-green-500'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircleIcon className="h-5 w-5 text-red-400" />
              ) : (
                <CheckCircleIcon className="h-5 w-5 text-green-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate flex items-center">
            <span className="text-3xl mr-2">⚙️</span>
            Settings
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your company and account settings
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {[
              { id: 'company', name: 'Company Settings', icon: '🏢' },
              { id: 'user', name: 'User Profile', icon: '👤' },
              { id: 'security', name: 'Security', icon: '🔒' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Company Settings */}
          {activeTab === 'company' && (
            <form onSubmit={handleCompanySubmit} className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={companyForm.name}
                      onChange={(e) => setCompanyForm({...companyForm, name: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="legalName" className="block text-sm font-medium text-gray-700">
                      Legal Name
                    </label>
                    <input
                      type="text"
                      id="legalName"
                      value={companyForm.legalName}
                      onChange={(e) => setCompanyForm({...companyForm, legalName: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="taxNumber" className="block text-sm font-medium text-gray-700">
                      Tax Number *
                    </label>
                    <input
                      type="text"
                      id="taxNumber"
                      required
                      value={companyForm.taxNumber}
                      onChange={(e) => setCompanyForm({...companyForm, taxNumber: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="uifNumber" className="block text-sm font-medium text-gray-700">
                      UIF Number
                    </label>
                    <input
                      type="text"
                      id="uifNumber"
                      value={companyForm.uifNumber}
                      onChange={(e) => setCompanyForm({...companyForm, uifNumber: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Payroll Settings */}
              <div className="pt-6 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Payroll Settings</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label htmlFor="payFrequency" className="block text-sm font-medium text-gray-700">
                      Pay Frequency *
                    </label>
                    <select
                      id="payFrequency"
                      required
                      value={companyForm.payrollSettings?.payFrequency || 'monthly'}
                      onChange={(e) => setCompanyForm({
                        ...companyForm,
                        payrollSettings: {...companyForm.payrollSettings, payFrequency: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="bi-weekly">Bi-weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="payDay" className="block text-sm font-medium text-gray-700">
                      Pay Day *
                    </label>
                    <input
                      type="number"
                      id="payDay"
                      min="1"
                      max="31"
                      required
                      value={companyForm.payrollSettings?.payDay || 25}
                      onChange={(e) => setCompanyForm({
                        ...companyForm,
                        payrollSettings: {...companyForm.payrollSettings, payDay: parseInt(e.target.value)}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    <p className="mt-1 text-xs text-gray-500">Day of month for salary payment</p>
                  </div>

                  <div>
                    <label htmlFor="overtimeRate" className="block text-sm font-medium text-gray-700">
                      Overtime Rate
                    </label>
                    <input
                      type="number"
                      id="overtimeRate"
                      step="0.1"
                      min="1"
                      max="3"
                      value={companyForm.payrollSettings?.overtimeRate || 1.5}
                      onChange={(e) => setCompanyForm({
                        ...companyForm,
                        payrollSettings: {...companyForm.payrollSettings, overtimeRate: parseFloat(e.target.value)}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    <p className="mt-1 text-xs text-gray-500">Multiplier for overtime hours</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={updateCompanyMutation.isLoading}
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                >
                  {updateCompanyMutation.isLoading ? 'Saving...' : 'Save Company Settings'}
                </button>
              </div>
            </form>
          )}

          {/* User Profile Settings */}
          {activeTab === 'user' && (
            <form onSubmit={handleUserSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    required
                    value={userForm.firstName}
                    onChange={(e) => setUserForm({...userForm, firstName: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    required
                    value={userForm.lastName}
                    onChange={(e) => setUserForm({...userForm, lastName: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    value={userForm.email}
                    onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={userForm.phone}
                    onChange={(e) => setUserForm({...userForm, phone: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={updateUserMutation.isLoading}
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                >
                  {updateUserMutation.isLoading ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">
                      Password Requirements
                    </h3>
                    <div className="mt-2 text-sm text-yellow-700">
                      <ul className="list-disc pl-5 space-y-1">
                        <li>At least 8 characters long</li>
                        <li>Include uppercase and lowercase letters</li>
                        <li>Include at least one number</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Current Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      type={showPassword.current ? "text" : "password"}
                      id="currentPassword"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                      className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({...showPassword, current: !showPassword.current})}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword.current ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    New Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      type={showPassword.new ? "text" : "password"}
                      id="newPassword"
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({...showPassword, new: !showPassword.new})}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword.new ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm New Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      type={showPassword.confirm ? "text" : "password"}
                      id="confirmPassword"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword({...showPassword, confirm: !showPassword.confirm})}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showPassword.confirm ? (
                        <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                      ) : (
                        <EyeIcon className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={changePasswordMutation.isLoading}
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                >
                  {changePasswordMutation.isLoading ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
