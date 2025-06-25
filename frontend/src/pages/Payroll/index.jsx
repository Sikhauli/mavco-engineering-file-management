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
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// Icons
import { 
  FiSearch, FiDownload, FiChevronDown, FiCalendar, 
  FiFilter, FiPlus, FiEdit2, FiTrash2, 
  FiClock, FiUser, FiDollarSign, FiSettings, FiTrendingUp, FiTrendingDown, FiChevronRight 
} from 'react-icons/fi';
import { 
  BsThreeDotsVertical, BsCurrencyDollar, BsCheckCircle, 
  BsExclamationCircle, BsClockHistory 
} from 'react-icons/bs';

import { FaRegUserCircle, FaUserShield } from 'react-icons/fa';
import { RiShieldUserLine } from 'react-icons/ri';
import { MdOutlinePayments } from 'react-icons/md';
import { RiDashboardLine } from "react-icons/ri";

// Components
import Dashboard from './components/overview';
import CheckIn from './components/checkIn';
import EmployeesTab from './components/employee'
import PayrollProcessing from './components/payments'
import ReportsAnalytics from './components/reports';
import SettingsPanel from './components/settingsPanel'

// Modal
import AddEmployee from '../employee/addEmployee'

const tabs = [
  { key: 'dashboard', label: 'Overview', icon: <RiDashboardLine /> },
  { key: 'clock-in', label: 'Clock-in', icon: <FiClock /> },
  { key: 'employees', label: 'Employees', icon: <FiUser /> },
  { key: 'payments', label: 'Payments', icon: <MdOutlinePayments /> },
  { key: 'reports', label: 'Reports', icon: <FiDownload /> },
  { key: 'settings', label: 'Settings', icon: <FiSettings />},
];


export default function PayrollSystem() {
  // State management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);
  const [payrollData, setPayrollData] = useState([]);
  const [employees, setEmployees] = useState([]);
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
      .catch((error) =>
          enqueueSnackbar(getAxiosError(error), {
            variant: "error",
          }
        )
      )
      .finally(() => {
          dispatch(hideLoading());
        }
      )
  }, [companySettings?.paymentSettings?.payDay]);

  // Fetch data from backend
  useEffect(() => {
    // Simulate API calls
    const fetchData = async () => {
      // In a real app, these would be actual API calls
      const mockPayrollData = await mockFetchPayrollData();
      const mockEmployees = await mockFetchEmployees();
      
      setPayrollData(mockPayrollData);
      setEmployees(mockEmployees);
    };
    
    fetchData();
  }, []);

  // Mock API functions
  const mockFetchPayrollData = () => {
    return Promise.resolve([
      { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
        amount: '$3,200.00', method: 'Direct deposit', overtime: '$240.00', deductions: '$420.00' },
        { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
          amount: '$3,200.00', method: 'Direct deposit', overtime: '240.00', deductions: '$420.00' },
          { id: '#0001', employee: 'John Doe', date: 'June 25, 2023', status: 'drafted', 
            amount: '3,200.00', method: 'Direct deposit', overtime: '240.00', deductions: '420.00' },
      // ... more data
    ]);
  };

  const mockFetchEmployees = () => {
    return Promise.resolve([
      { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
        salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
        { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
          salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
          { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
            salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
            { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
              salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
      // ... more data
    ]);
  };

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
              {tabs.map(({ key, label, icon, action }) => (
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
                 <span className='flex items-center gap-2  text-xs'>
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
              <span className="text-gray-700 text-xs">Admin</span>
              <FiChevronDown className="text-gray-500" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        {activeTab === 'dashboard' && (
          <Dashboard
            activeTab={activeTab}
            payrollData={payrollData}
            employees={employees}
            setActiveTab={setActiveTab}
            setShowNewEmployeeModal={setShowNewEmployeeModal}
            setShowSettings={setShowSettings}
          />
        )}

        {/* Check in Tab */}
        {activeTab === 'clock-in' && (
          <CheckIn />
        )}

        {/* Employees Tab */}
        {activeTab === 'employees' && (

          <EmployeesTab
            activeTab={activeTab}
            employees={employees}
            setShowNewEmployeeModal={setShowNewEmployeeModal}
            onEdit={(employee) => console.log('Edit', employee)}
            onDelete={(id) => console.log('Delete', id)}
            onMore={(employee) => console.log('More', employee)}
          />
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