<<<<<<< HEAD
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
=======
import React from 'react';
import { useQuery } from 'react-query';
import { 
  UsersIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { COMPANY_ENDPOINTS, PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { formatNextPayrollDate } from '../../utils';

const StatCard = ({ title, value, icon: Icon, change, changeType, to, gradient }) => (
  <Link to={to} className="block group">
    <div className={`overflow-hidden shadow-sm rounded-lg border border-gray-200 hover:shadow-md transition-all ${
      gradient || 'bg-white'
    }`}>
      <div className="p-3 sm:p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-lg flex items-center justify-center ${
              gradient ? 'bg-white bg-opacity-20' : 'bg-gray-100'
            }`}>
              <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${gradient ? 'text-white' : 'text-gray-600'}`} />
            </div>
          </div>
          <div className="ml-3 sm:ml-5 w-0 flex-1">
            <dl>
              <dt className={`text-xs sm:text-sm font-medium truncate ${
                gradient ? 'text-white text-opacity-90' : 'text-gray-500'
              }`}>
                {title}
              </dt>
              <dd className={`text-base sm:text-lg font-bold capitalize ${gradient ? 'text-white' : 'text-gray-900'}`}>
                {value}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </Link>
);

const Dashboard = () => {

  const [notification, setNotification] = React.useState(null);
  // const [statsLoading, setStatsLoading] = React.useState();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const { data: stats, isLoading: statsLoading } = useQuery(
    ['companyStats'],
    async () => {
      try {
        const response = await COMPANY_ENDPOINTS.get();
        return response;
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

  const { data: recentPayruns, isLoading: payrunsLoading } = useQuery(
    ['recentPayruns'],
    async () => {
      try {
        const response = await PAYRUN_ENDPOINTS.getPayruns({ limit: 5, page: 1 });
        return response; // axios interceptor already returns data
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

  const { data: employees, isLoading: employeesLoading } = useQuery(
    ['recentEmployees'],
    async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
        return response;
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
  
// Calculate stats from your existing data and precise about the month
const statsData = React.useMemo(() => {
  const payruns = recentPayruns?.payruns || [];
  const employeesList = employees || [];
  
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  const currentMonthPayruns = payruns.filter(payrun => {
    if (!payrun.payPeriod?.startDate) return false;
    const payrunDate = new Date(payrun.payPeriod.startDate);
    return payrunDate >= firstDayOfMonth && payrunDate <= lastDayOfMonth;
  });
  
  const currentMonthTotal = currentMonthPayruns.reduce((sum, p) => sum + (p.totals?.totalNet || 0), 0);
  
  return {
    employeeCount: employeesList.numUsers,
    payrunCount: payruns.length,
    processedCount: payruns.filter(p => p.status === 'processed' || 'paid').length,
    totalAmount: currentMonthTotal,
    currentMonthCount: currentMonthPayruns.length,
    recentPayrun: payruns[0]?.name || 'None'
  };
}, [recentPayruns, employees]);


  if (statsLoading || payrunsLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard
          title="Employees"
          value={statsData.employeeCount}
          icon={UsersIcon}
          to="/payroll/employees"
          gradient="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Processed"
          value={statsData.processedCount}
          icon={CurrencyDollarIcon}
          to="/payroll/payruns"
        />
        <StatCard
          title="Recent Payrun"
          value={recentPayruns?.payruns?.[0]?.name || 'None'}
          icon={ChartBarIcon}
          to="/payroll/payruns"
        />
        <StatCard
          title="This Month"
          value={`R${(statsData.totalAmount / 1000 || 0).toFixed(0)}k`}
          icon={ArrowTrendingUpIcon}
          to="/payroll/reports"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
          <span className="text-xl sm:text-2xl mr-2">⚡</span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          <Link
            to="/payroll/payruns"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all group"
          >
            <CurrencyDollarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 sm:mr-3 mb-2 sm:mb-0" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">New Payrun</div>
              <div className="text-xs text-gray-500 hidden sm:block">Create</div>
            </div>
          </Link>

          <Link
            to="/payroll/reports"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all group"
          >
            <ChartBarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 sm:mr-3 mb-2 sm:mb-0" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Reports</div>
              <div className="text-xs text-gray-500 hidden sm:block">Analytics</div>
            </div>
          </Link>

          <Link
            to="/payroll/filing"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 hover:shadow-md transition-all group"
          >
            <svg className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 sm:mr-3 mb-2 sm:mb-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Filing</div>
              <div className="text-xs text-gray-500 hidden sm:block">SARS</div>
            </div>
          </Link>

          <Link
            to="/payroll/portal"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all group"
          >
            <svg className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 sm:mr-3 mb-2 sm:mb-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Employee Portal</div>
              <div className="text-xs text-gray-500 hidden sm:block">Self-service</div>
            </div>
          </Link>

          <Link
            to="/payroll/settings"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 hover:shadow-md transition-all group"
          >
            <svg className="h-6 w-6 sm:h-8 sm:w-8 text-gray-600 sm:mr-3 mb-2 sm:mb-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Settings</div>
              <div className="text-xs text-gray-500 hidden sm:block">Config</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Payruns */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg leading-6 font-medium text-gray-900 flex items-center">
                <span className="text-xl sm:text-2xl mr-2">💼</span>
                <span className="truncate">Recent Payruns</span>
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500 hidden sm:block">
                Latest payroll activity
              </p>
            </div>
            <Link
              to="/payroll/payruns"
              className="text-xs sm:text-sm font-medium text-primary-600 hover:text-primary-500 flex-shrink-0"
            >
              View all →
            </Link>
          </div>
        </div>
        <ul className="divide-y divide-gray-200">
          {recentPayruns?.payruns?.map((payrun) => (
            <li key={payrun._id} className="hover:bg-gray-50 transition-colors">
              <Link to={`/payroll/payruns/${payrun._id}`} className="block">
                <div className="px-4 py-3 sm:py-4 flex items-center justify-between sm:px-6">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-white text-sm sm:text-lg font-bold">
                          {payrun.name?.charAt(0) || 'P'}
                        </span>
                      </div>
                    </div>
                    <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                        {payrun.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {new Date(payrun.payPeriod.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(payrun.payPeriod.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      payrun.status === 'processed' ? 'bg-green-100 text-green-800' :
                      payrun.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                      payrun.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      <span className="hidden sm:inline">{payrun.status.replace('_', ' ')}</span>
                      <span className="sm:hidden">{payrun.status.split('_')[0]}</span>
                    </span>
                    <div className="text-xs sm:text-sm font-medium text-gray-900">
                      R{(payrun.totals.totalNet / 1000 || 0).toFixed(0)}k
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {(!recentPayruns?.payruns || recentPayruns.payruns.length === 0) && (
            <li>
              <div className="px-4 py-8 sm:py-12 text-center sm:px-6">
                <CurrencyDollarIcon className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
                <h3 className="mt-2 text-xs sm:text-sm font-medium text-gray-900">No payruns yet</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                  Create your first payrun
                </p>
                <div className="mt-4 sm:mt-6">
                  <Link
                    to="/payroll/payruns/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Create Payrun
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>

      {/* System Status & Upcoming Tasks */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
            <span className="text-xl sm:text-2xl mr-2">📊</span>
            System Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">Database</span>
              <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Connected</span>
                <span className="sm:hidden">OK</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">API Status</span>
              <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Operational</span>
                <span className="sm:hidden">OK</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">Last Backup</span>
              <span className="text-xs sm:text-sm text-gray-900">Today, 2AM</span>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
            <span className="text-xl sm:text-2xl mr-2">📅</span>
            Upcoming Tasks
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">Next Payroll</span>
              <span className="text-xs sm:text-sm font-medium text-gray-900 flex-shrink-0">
                {formatNextPayrollDate(25)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">EMP201 Due</span>
              <span className="text-xs sm:text-sm font-medium text-gray-900 flex-shrink-0">7th next month</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">Pending</span>
              <span className="text-xs sm:text-sm font-medium text-yellow-600 flex-shrink-0">
                {recentPayruns?.payruns?.filter(p => p.status === 'pending_approval').length || 0} items
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
>>>>>>> main
