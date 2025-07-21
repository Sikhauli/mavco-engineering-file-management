'use client';

import { useState, useEffect } from 'react';

// Hooks
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  PAYROLL_ENDPOINTS,
  getAxiosError,
  isAdmin,
  isAllowed
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// Icons
import { 
  FiDownload, FiChevronDown, 
  FiClock, FiSettings
} from 'react-icons/fi';

import { FaRegUserCircle } from 'react-icons/fa';
import { RiShieldUserLine } from 'react-icons/ri';
import { MdOutlinePayments, MdOutlineWorkHistory } from 'react-icons/md';

// Components
import CheckIn from './components/checkIn';
import PayrollProcessing from './components/payments'
import ReportsAnalytics from './components/reports';
import SettingsPanel from './components/settingsPanel'
import LeaveManagement from './components/LeaveManagement'


// Modal
import AddEmployee from '../employee/addEmployee'

const tabs = [
  { key: 'clock-in', label: 'Clock-in', icon: <FiClock /> },
  { key: 'leave', label: 'Leave Management', icon: <MdOutlineWorkHistory />},
  { key: 'payments', label: 'Payments', icon: <MdOutlinePayments /> },
  { key: 'reports', label: 'Reports', icon: <FiDownload /> },
  { key: 'settings', label: 'Settings', icon: <FiSettings />},
];

export default function PayrollSystem() {

  // State management
  const [activeTab, setActiveTab] = useState('clock-in');
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);
  const [payrollData, setPayrollData] = useState([]);
  const [companySettings, setCompanySettings] = useState({});
  
  const toggleModal = () => setShowNewEmployeeModal(!showNewEmployeeModal);

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  useEffect(() => {
    API.get(PAYROLL_ENDPOINTS.settings)        
      .then((response) => {
        setCompanySettings(prev => ({
          ...prev,
          ...response.data,
          name: typeof response.data.name === 'string' ? response.data.name : '',
          paymentSettings: {
            ...prev.paymentSettings,
            ...(response.data.paymentSettings || {})
          },
          taxSettings: {
            ...prev.taxSettings,
            ...(response.data.taxSettings || {})
          },
          compensationSettings: {
            ...prev.compensationSettings,
            ...(response.data.compensationSettings || {})
          },
          deductionsSettings: {
            ...prev.deductionsSettings,
            ...(response.data.deductionsSettings || {})
          },
          employeeAccessSettings: {
            ...prev.employeeAccessSettings,
            ...(response.data.employeeAccessSettings || {})
          },
          advancedSettings: {
            ...prev.advancedSettings,
            ...(response.data.advancedSettings || {})
          }
        }));
      })
      .catch((error) => {
        if (isAdmin(currentUser)) {
          enqueueSnackbar(getAxiosError(error), {
            variant: "error",
          });
        }
      })
      .finally(() => {
          dispatch(hideLoading());
        }
      )
  }, [companySettings?.paymentSettings?.payDay]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="w-full bg-gray-100 text-black shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo Section */}
            <div className="flex items-center space-x-2">
              <RiShieldUserLine className="text-4xl" />
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-wrap gap-2">
              {/* Always show first two tabs */}
              {tabs.slice(0, 2).map(({ key, label, icon, action }) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    if (action) action();
                  }}
                  className={`rounded-md text-sm font-medium transition-colors ${
                    activeTab === key
                      ? 'bg-green-500 text-white'
                      : 'bg-green-200 text-green-800 hover:bg-green-500'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs">
                    {icon}
                    {label}
                  </span>
                </button>
              ))}

              {/* Conditionally show the rest */}
              {isAllowed(currentUser) &&
                tabs.slice(2).map(({ key, label, icon, action }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveTab(key);
                      if (action) action();
                    }}
                    className={`rounded-md text-sm font-medium transition-colors ${
                      activeTab === key
                        ? 'bg-green-500 text-white'
                        : 'bg-green-200 text-green-800 hover:bg-green-500'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs">
                      {icon}
                      {label}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="p-6">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-500 capitalize">
          </h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <FiClock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <span className="pl-8 pr-4 py-2 text-xs bg-white rounded-lg shadow-sm text-gray-700">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-white rounded-lg shadow-sm px-4 py-2">
              <FaRegUserCircle className="text-gray-600" />
              <span className="text-gray-700 text-xs"></span>
            </div>
          </div>
        </header>

        {/* Check in Tab */}
        {activeTab === 'clock-in' && (
          <CheckIn />
        )}

        {activeTab === 'leave' && (
          <LeaveManagement />
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <PayrollProcessing
            payrollData={payrollData}
            companySettings={companySettings}
            onExport={() => console.log('Exporting...')}
            onProcessPayroll={() => console.log('Processing Payroll...')}
          />
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <ReportsAnalytics />
        )}

        {/* Settings Modal */}
        {activeTab === 'settings' && (
          <SettingsPanel 
            companySettings={companySettings}
          />
        )}
      </div>
      <AddEmployee 
          isOpen={showNewEmployeeModal} 
          handleOpen={toggleModal}
      />
    </div>
  );
}