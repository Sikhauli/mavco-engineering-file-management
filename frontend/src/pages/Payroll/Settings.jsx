// src/pages/Settings/Settings.js
import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { SETTINGS_ENDPOINTS } from '../../helpers/constants';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('company');
  
  const { data: companyData, isLoading: companyLoading } = useQuery(
    'companySettings',
    SETTINGS_ENDPOINTS.getCompanySettings
  );

  const { data: userData, isLoading: userLoading } = useQuery(
    'userSettings',
    SETTINGS_ENDPOINTS.getUserSettings
  );

  const updateCompanyMutation = useMutation(SETTINGS_ENDPOINTS.updateCompanySettings);
  const updateUserMutation = useMutation(SETTINGS_ENDPOINTS.updateUserSettings);
  const changePasswordMutation = useMutation(SETTINGS_ENDPOINTS.changePassword);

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
  React.useEffect(() => {
    if (companyData) {
      setCompanyForm(companyData.company);
    }
  }, [companyData]);

  React.useEffect(() => {
    if (userData) {
      setUserForm({
        firstName: userData.user.profile.firstName,
        lastName: userData.user.profile.lastName,
        phone: userData.user.profile.phone,
        email: userData.user.email,
        notifications: userData.user.settings?.notifications || { email: true, push: true }
      });
    }
  }, [userData]);

  const handleCompanySubmit = (e) => {
    e.preventDefault();
    updateCompanyMutation.mutate(companyForm);
  };

  const handleUserSubmit = (e) => {
    e.preventDefault();
    updateUserMutation.mutate(userForm);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    });
  };

  if (companyLoading || userLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Settings
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your company and account settings
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white shadow sm:rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {[
              { id: 'company', name: 'Company Settings' },
              { id: 'user', name: 'User Profile' },
              { id: 'security', name: 'Security' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Company Settings */}
          {activeTab === 'company' && (
            <form onSubmit={handleCompanySubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="name"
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
                    Tax Number
                  </label>
                  <input
                    type="text"
                    id="taxNumber"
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

              {/* Address Section */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Company Address</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                      Street Address
                    </label>
                    <input
                      type="text"
                      id="street"
                      value={companyForm.address.street}
                      onChange={(e) => setCompanyForm({
                        ...companyForm, 
                        address: {...companyForm.address, street: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                      City
                    </label>
                    <input
                      type="text"
                      id="city"
                      value={companyForm.address.city}
                      onChange={(e) => setCompanyForm({
                        ...companyForm, 
                        address: {...companyForm.address, city: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Payroll Settings */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Payroll Settings</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <label htmlFor="payFrequency" className="block text-sm font-medium text-gray-700">
                      Pay Frequency
                    </label>
                    <select
                      id="payFrequency"
                      value={companyForm.payrollSettings.payFrequency}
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
                      Pay Day
                    </label>
                    <input
                      type="number"
                      id="payDay"
                      min="1"
                      max="31"
                      value={companyForm.payrollSettings.payDay}
                      onChange={(e) => setCompanyForm({
                        ...companyForm,
                        payrollSettings: {...companyForm.payrollSettings, payDay: parseInt(e.target.value)}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="overtimeRate" className="block text-sm font-medium text-gray-700">
                      Overtime Rate
                    </label>
                    <input
                      type="number"
                      id="overtimeRate"
                      step="0.1"
                      value={companyForm.payrollSettings.overtimeRate}
                      onChange={(e) => setCompanyForm({
                        ...companyForm,
                        payrollSettings: {...companyForm.payrollSettings, overtimeRate: parseFloat(e.target.value)}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Save Company Settings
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
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    value={userForm.firstName}
                    onChange={(e) => setUserForm({...userForm, firstName: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    value={userForm.lastName}
                    onChange={(e) => setUserForm({...userForm, lastName: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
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

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Save Profile
                </button>
              </div>
            </form>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-1">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Change Password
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