import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { REPORTS_ENDPOINTS } from '../../helpers/constants';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { ArrowDownTrayIcon, XCircleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Reports = () => {
  const [activeReport, setActiveReport] = useState('summary');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // Payroll summary
  const { data: summaryData, isLoading: summaryLoading, error: summaryError } = useQuery({
    queryKey: ['payrollSummary', dateRange],
    queryFn: () => REPORTS_ENDPOINTS.getPayrollSummary(dateRange),
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Employee earnings
  const { data: employeeEarnings, isLoading: earningsLoading, error: earningsError } = useQuery({
    queryKey: ['employeeEarnings'],
    queryFn: () => REPORTS_ENDPOINTS.getEmployeeEarnings(),
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Tax liability
  const { data: taxLiability, isLoading: taxLoading, error: taxError } = useQuery({
    queryKey: ['taxLiability'],
    queryFn: () => REPORTS_ENDPOINTS.getTaxLiability(),
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  const payrollChartData = {
    labels: summaryData?.summary?.monthlyBreakdown?.map(m => 
      new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    ) || [],
    datasets: [
      {
        label: 'Gross Payroll',
        data: summaryData?.summary?.monthlyBreakdown?.map(m => m.gross) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        tension: 0.4
      },
      {
        label: 'Net Payroll',
        data: summaryData?.summary?.monthlyBreakdown?.map(m => m.net) || [],
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
        tension: 0.4
      }
    ]
  };

  const departmentChartData = {
    labels: summaryData?.summary?.byDepartment ? Object.keys(summaryData.summary.byDepartment) : [],
    datasets: [
      {
        label: 'Department Payroll',
        data: summaryData?.summary?.byDepartment ? Object.values(summaryData.summary.byDepartment).map(dept => dept.net) : [],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderWidth: 0
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          boxWidth: 12,
          padding: 10,
          font: {
            size: 11
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        borderRadius: 8,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += 'R' + context.parsed.y.toLocaleString();
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return 'R' + (value / 1000).toFixed(0) + 'k';
          },
          font: {
            size: 10
          }
        }
      },
      x: {
        ticks: {
          font: {
            size: 10
          }
        }
      }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 12,
          padding: 8,
          font: {
            size: 10
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        borderRadius: 8,
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            label += 'R' + context.parsed.toLocaleString();
            return label;
          }
        }
      }
    }
  };

  if (summaryLoading || taxLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
        <p className="text-sm text-gray-600">Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm p-4 rounded-lg shadow-lg border ${
          notification.type === 'error' 
            ? 'bg-red-50 border-red-200' 
            : 'bg-green-50 border-green-200'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircleIcon className="h-5 w-5 text-red-500" />
              ) : (
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-gray-900">Reports & Analytics</h2>
              <p className="text-sm text-gray-600 mt-1">
                Comprehensive payroll reports and insights
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              className="block w-full sm:w-auto pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              className="block w-full sm:w-auto pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={() => showNotification('Export feature coming soon!')}
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
          >
            <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {[
              { id: 'summary', name: 'Payroll Summary', icon: '💰' },
              { id: 'earnings', name: 'Employee Earnings', icon: '👥' },
              { id: 'tax', name: 'Tax Liability', icon: '🏛️' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveReport(tab.id)}
                className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors flex-1 sm:flex-none justify-center ${
                  activeReport === tab.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {activeReport === 'summary' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium opacity-90">Total Gross Payroll</p>
                  <p className="text-2xl font-bold mt-1">
                    R{(summaryData?.summary?.total?.gross / 1000).toFixed(0)}k
                  </p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-bold">R</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium opacity-90">Total Net Payroll</p>
                  <p className="text-2xl font-bold mt-1">
                    R{(summaryData?.summary?.total?.net / 1000).toFixed(0)}k
                  </p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-bold">R</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium opacity-90">Total Employees</p>
                  <p className="text-2xl font-bold mt-1">
                    {summaryData?.summary?.total?.employees || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <span className="text-lg">👥</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium opacity-90">Avg. Salary</p>
                  <p className="text-2xl font-bold mt-1">
                    R{((summaryData?.summary?.total?.gross || 0) / (summaryData?.summary?.total?.employees || 1) / 1000).toFixed(0)}k
                  </p>
                </div>
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <span className="text-lg">💰</span>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Payroll Trend</h3>
                <button className="text-sm text-green-600 hover:text-green-700 font-medium">
                  View Details
                </button>
              </div>
              <div className="h-80">
                <Line data={payrollChartData} options={chartOptions} />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Department Breakdown</h3>
                <button className="text-sm text-green-600 hover:text-green-700 font-medium">
                  View Details
                </button>
              </div>
              <div className="h-80">
                <Doughnut data={departmentChartData} options={doughnutOptions} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeReport === 'tax' && taxLiability && (
        <div className="space-y-6">
          {/* Tax Summary Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total PAYE</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    R{taxLiability.taxLiability?.totalPAYE?.toLocaleString() || '0'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg text-red-600">🏛️</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">UIF - Employee</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    R{taxLiability.taxLiability?.totalUIF?.toLocaleString() || '0'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg text-blue-600">🛡️</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">UIF - Employer</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    R{taxLiability.taxLiability?.totalEmployerUIF?.toLocaleString() || '0'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg text-green-600">💼</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Liability</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    R{(
                      (taxLiability.taxLiability?.totalPAYE || 0) + 
                      (taxLiability.taxLiability?.totalUIF || 0) + 
                      (taxLiability.taxLiability?.totalEmployerUIF || 0)
                    ).toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg text-purple-600">💰</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tax Details Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Tax Liability Details</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Component
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      PAYE
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900">
                      R{taxLiability.taxLiability?.totalPAYE?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      UIF - Employee
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900">
                      R{taxLiability.taxLiability?.totalUIF?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      UIF - Employer
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900">
                      R{taxLiability.taxLiability?.totalEmployerUIF?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Department Analysis */}
      {activeReport === 'earnings' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Department Distribution</h3>
              <div className="h-80">
                <Doughnut 
                  data={departmentChartData}
                  options={doughnutOptions}
                />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Department Breakdown</h3>
                <button className="text-sm text-green-600 hover:text-green-700 font-medium">
                  Export
                </button>
              </div>
              <div className="space-y-3">
                {summaryData?.summary?.byDepartment && Object.entries(summaryData.summary.byDepartment).map(([dept, data], index) => (
                  <div key={dept} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0`} style={{
                        backgroundColor: [
                          'rgba(59, 130, 246, 0.8)',
                          'rgba(16, 185, 129, 0.8)',
                          'rgba(245, 158, 11, 0.8)',
                          'rgba(139, 92, 246, 0.8)',
                          'rgba(236, 72, 153, 0.8)',
                        ][index % 5]
                      }}></div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-gray-900 truncate">{dept}</div>
                        <div className="text-xs text-gray-500">{data.count || 0} employees</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-sm font-semibold text-gray-900">
                        R{(data.net / 1000).toFixed(0)}k
                      </div>
                      <div className="text-xs text-gray-500">
                        Avg: R{((data.net || 0) / (data.count || 1) / 1000).toFixed(1)}k
                      </div>
                    </div>
                  </div>
                ))}
                {(!summaryData?.summary?.byDepartment || Object.keys(summaryData.summary.byDepartment).length === 0) && (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No department data available
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;