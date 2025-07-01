import React, { useState, useEffect } from 'react';

import {
  FiDownload,
  FiCalendar,
  FiChevronDown,
} from 'react-icons/fi';
import { MdOutlinePayments } from 'react-icons/md';
import { BsCheckCircle, BsExclamationCircle } from 'react-icons/bs';
import { 
  API,
  PAYROLL_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from '../../../helpers/constants'

// Utils
import {formatNextPayrollDate, getDaysRemainingDisplay} from '../../../utils/index'

// Hooks
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

// charts
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

import { format } from 'date-fns';

const PayrollProcessing = ({ companySettings, onExport, onProcessPayroll }) => {

  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0); // 0th day of next month = last day of current month

  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState([firstDay, lastDay]);

  const [paymentData, setPaymentData] = useState({})
  const [tableData, setTableData] = useState({})
  const [payrollData, setPayrollData] = useState([]);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const formatRange = ([start, end]) =>
      `${format(start, 'MMM d, yyyy')} - ${format(end, 'MMM d, yyyy')}`;

  useEffect(() => {
    if (currentUser) {
      dispatch(showLoading());

      const fetchData = async () => {
        try {
          const [paymentsResponse, tableResponse] = await Promise.all([
            API.get(PAYROLL_ENDPOINTS.getPayments),
            API.get(PAYROLL_ENDPOINTS.table),
          ]);
          setPaymentData(paymentsResponse?.data?.payrollTotals || []);
          setTableData(tableResponse?.data?.payrollData || []);
        } catch (error) {
          console.error('Error fetching payroll data:', error);
        } finally {
          dispatch(hideLoading()); 
        }
      };

      fetchData();
    }
  }, [currentUser, dispatch]);
  
  const getMethodColor = (method) => {
    // Assign consistent colors to common methods
    const colorMap = {
      'BANK ACCOUNT': '#4F46E5',  // indigo
      'DEBIT CARD': '#10B981',    // emerald
      'CREDIT CARD': '#F59E0B',   // amber
      'CASH': '#EF4444',          // red
      'DIRECT DEPOSIT': '#8B5CF6', // violet
      'PAYPAL': '#3B82F6',        // blue
      'Unknown': '#6B7280'        // gray
    };
  
    return colorMap[method] || `#${Math.floor(Math.random()*16777215).toString(16)}`;
  };

  const getPaymentMethodDistribution = () => {
    // Count occurrences of each payment method
    const methodCounts = payrollData.reduce((acc, payment) => {
      const method = payment.method || 'Unknown';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {});
  
    // Convert to array and sort by count (descending)
    const sortedMethods = Object.entries(methodCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4); // Show top 4 methods
  
    // Prepare data for charts
    return sortedMethods.map(([method, count]) => {
      const percentage = (count / payrollData.length) * 100;
      const otherPercentage = 100 - percentage;
      
      // Generate a unique color for each method
      const color = getMethodColor(method);
  
      return {
        method,
        data: {
          labels: [method, 'Others'],
          datasets: [{
            data: [percentage, otherPercentage],
            backgroundColor: [color, '#E5E7EB'],
            borderColor: '#fff',
            borderWidth: 2,
          }]
        }
      };
    });
  };


  const options = {
    cutout: '60%',
    plugins: {
      legend: {
        display: false,
      },
    },
    maintainAspectRatio: false,
  };

  // Fetch data from backend
  useEffect(() => {
    // Simulate API calls
    const fetchData = async () => {
      // In a real app, these would be actual API calls
      const mockPayrollData = await mockFetchPayrollData();        
      setPayrollData(mockPayrollData);
    };
    
    fetchData();
  }, []);
  
    // Mock API functions
  const mockFetchPayrollData = () => {
    return Promise.resolve([
      { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
        amount: '$3,200.00', method: 'Direct deposit', overtime: '$240.00', deductions: '$420.00' },
        { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
          amount: '$3,200.00', method: 'BANK ACCOUNT', overtime: '240.00', deductions: '$420.00' },
          { id: '#0001', employee: 'John Doe', date: 'June 25, 2023', status: 'drafted', 
            amount: '3,200.00', method: 'DEBIT CARD', overtime: '240.00', deductions: '420.00' },
            { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
              amount: '$3,200.00', method: 'DEBIT CARD', overtime: '$240.00', deductions: '$420.00' },
              { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
                amount: '$3,200.00', method: 'CASH', overtime: '240.00', deductions: '$420.00' },
                { id: '#0001', employee: 'John Doe', date: 'June 25, 2023', status: 'drafted', 
                  amount: '3,200.00', method: 'PAYPAL', overtime: '240.00', deductions: '420.00' },
                  
            
      // ... more data
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl text-gray-500 font-semibold">Payroll Processing</h2>
        <div className="flex gap-3">
          <button
            onClick={onExport}
            className="flex text-xs items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            <FiDownload />
            <span className="text-xs">Export</span>
          </button>
          <button
            onClick={onProcessPayroll}
            className="flex text-xs items-center gap-2 bg-green-500 rounded-lg px-4 py-2 text-white hover:bg-green-700"
          >
            <MdOutlinePayments />
            <span className="text-xs">Process Payroll</span>
          </button>
        </div>
      </div>

      {/* Payroll Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg text-gray-800 font-medium">Payroll Summary</h3>
            <p className="text-xs text-gray-500">
              Next payroll: 
              <span className='text-green-500 text-xl ml-1'>
                {formatNextPayrollDate(companySettings?.paymentSettings?.payDay)}
              </span>
              <span className="text-gray-500 ml-2">
                {getDaysRemainingDisplay(companySettings?.paymentSettings?.payDay)}
              </span>
            </p>
          </div>

          {/* calender for date picker range */}
          <div className="relative">
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className="flex items-center bg-green-500 gap-2 text-xs text-gray-700"
            >
              <FiCalendar className="text-white text-sm" />
              <span className='text-xs text-white'>{formatRange(dateRange)}</span>
              <FiChevronDown className="text-white" />
            </button>
            {showCalendar && (
              <div className="absolute right-0 z-10 mt-2 bg-white text-green-500 shadow-md rounded-lg p-2">
                <Calendar
                  selectRange
                  onChange={(range) => {
                    const [start, end] = range;
                    if (start > end) {
                      enqueueSnackbar("Invalid range: start date is after end date", { variant: 'error' });
                      return;
                    }
                    setDateRange(range);
                    setShowCalendar(false);
                  }}
                  value={dateRange}
                />
              </div>
            )}
          </div>
        </div>

        {/* Summary Boxes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <SummaryBox label="Basic Salaries" value={paymentData?.totalBaseSalary} />
          <SummaryBox label="Overtime" value={paymentData?.totalOvertimeHours} />
          <SummaryBox label="Deductions" value={paymentData?.totalDeductions} />
        </div>




        <div className="mb-6">
          <h4 className="text-gray-700 font-medium mb-3">Payment Methods Distribution</h4>
          {payrollData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-gray-100 p-6 rounded-lg">
              {getPaymentMethodDistribution().map(({method, data}) => (
                <div key={method} className="flex flex-col items-center">
                  <div className="w-32 h-32">
                    <Doughnut data={data} options={options} />
                  </div>
                  <div className="mt-2 text-center">
                    <p className="text-sm font-medium text-gray-700">{method}</p>
                    <p className="text-xs text-gray-500">
                      {Math.round(data.datasets[0].data[0])}% of payments
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-100 p-6 rounded-lg text-center text-gray-500">
              No payment data available
            </div>
          )}
        </div>

        {/* Payroll Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b">
                <th className="pb-3">Employee</th>
                <th className="pb-3">Basic Salary</th>
                <th className="pb-3">Overtime</th>
                <th className="pb-3">Deductions</th>
                <th className="pb-3">Net Pay</th>
                <th className="pb-3">Payment Method</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tableData.length > 0 ? (
                tableData.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="py-3">
                      <div className="flex items-center text-gray-500 text-xs capitalize">
                        <div className="bg-indigo-100 text-indigo-800 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                          {payment.employee.split(' ').map(word => word.charAt(0).toUpperCase()).join('')}
                        </div>
                          {payment.employee}
                      </div>
                    </td>
                    <td className="py-3 text-xs text-gray-500">{payment.amount}</td>
                    <td className="py-3 text-xs text-gray-500">{payment.overtime}</td>
                    <td className="py-3 text-xs text-gray-500">{payment.deductions}</td>
                    <td className="py-3 text-xs font-medium text-gray-500">
                      {payment.netPay}
                    </td>
                    <td className="py-3 text-xs text-gray-500 capitalize">{payment.method.toLowerCase()}</td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          payment.status === 'Paid'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {payment.status === 'Paid' ? (
                          <BsCheckCircle className="mr-1" />
                        ) : (
                          <BsExclamationCircle className="mr-1" />
                        )}
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-4 text-center text-gray-400">
                    No payroll records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const SummaryBox = ({ label, value }) => (
  <div className="bg-gray-50 p-4 rounded-lg">
    <h4 className="text-gray-600 font-medium mb-2">{label}</h4>
    <p className="text-xl text-green-500 font-bold">R {value}</p>
  </div>
);

export default PayrollProcessing;
