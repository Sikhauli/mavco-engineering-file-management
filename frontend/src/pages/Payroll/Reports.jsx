import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { REPORTS_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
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

  const { data: summaryData, isLoading: summaryLoading } = useQuery(
    ['payrollSummary', dateRange],
    async () => {
      try {
        const response = await API.get('/reports/payroll-summary', {
          params: dateRange
        });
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

  const { data: taxData, isLoading: taxLoading } = useQuery(
    ['taxLiability', dateRange],
    async () => {
      try {
        const response = await API.get('/reports/tax-summary', {
          params: { year: new Date(dateRange.endDate).getFullYear() }
        });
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

  // Chart data for payroll summary
  const payrollChartData = {
    labels: summaryData?.summary?.monthlyBreakdown?.map(m => 
      new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    ) || [],
    datasets: [
      {
        label: 'Gross',
        data: summaryData?.summary?.monthlyBreakdown?.map(m => m.gross) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        tension: 0.4
      },
      {
        label: 'Net',
        data: summaryData?.summary?.monthlyBreakdown?.map(m => m.net) || [],
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
        tension: 0.4
      }
    ]
  };

  // Department breakdown chart
  const departmentChartData = {
    labels: summaryData?.summary?.byDepartment ? Object.keys(summaryData.summary.byDepartment) : [],
    datasets: [
      {
        label: 'Payroll',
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
    maintainAspectRatio: true,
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm sm:max-w-md p-3 sm:p-4 rounded-lg shadow-lg ${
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
              <p className={`text-xs sm:text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold leading-7 text-gray-900 truncate">
            Reports & Analytics
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Comprehensive payroll reports and insights
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2 flex-1">
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <button
            onClick={() => showNotification('Export feature coming soon!')}
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Export</span>
            <span className="sm:hidden">Save</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200 overflow-x-auto">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {[
              { id: 'summary', name: 'Summary', icon: '📊' },
              { id: 'tax', name: 'Tax', icon: '💰' },
              { id: 'department', name: 'Dept', icon: '🏢' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveReport(tab.id)}
                className={`whitespace-nowrap py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-xs sm:text-sm flex items-center space-x-2 transition-colors flex-1 sm:flex-none justify-center ${
                  activeReport === tab.id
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
      </div>

      {/* Payroll Summary Report */}
      {activeReport === 'summary' && (
        <div className="space-y-4 sm:space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 overflow-hidden shadow-lg rounded-lg">
              <div className="p-3 sm:p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white bg-opacity-30 rounded-lg flex items-center justify-center">
                      <span className="text-white text-lg sm:text-2xl font-bold">R</span>
                    </div>
                  </div>
                  <div className="ml-3 sm:ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs sm:text-sm font-medium text-blue-100 truncate">Gross</dt>
                      <dd className="text-base sm:text-2xl font-bold text-white">
                        R{(summaryData?.summary?.total?.gross / 1000).toFixed(0)}k
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-500 to-red-600 overflow-hidden shadow-lg rounded-lg">
              <div className="p-3 sm:p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white bg-opacity-30 rounded-lg flex items-center justify-center">
                      <span className="text-white text-lg sm:text-2xl">📉</span>
                    </div>
                  </div>
                  <div className="ml-3 sm:ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs sm:text-sm font-medium text-red-100 truncate">Deduct</dt>
                      <dd className="text-base sm:text-2xl font-bold text-white">
                        R{(summaryData?.summary?.total?.deductions / 1000).toFixed(0)}k
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-green-600 overflow-hidden shadow-lg rounded-lg">
              <div className="p-3 sm:p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white bg-opacity-30 rounded-lg flex items-center justify-center">
                      <span className="text-white text-lg sm:text-2xl">✅</span>
                    </div>
                  </div>
                  <div className="ml-3 sm:ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs sm:text-sm font-medium text-green-100 truncate">Net</dt>
                      <dd className="text-base sm:text-2xl font-bold text-white">
                        R{(summaryData?.summary?.total?.net / 1000).toFixed(0)}k
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-600 overflow-hidden shadow-lg rounded-lg col-span-2 lg:col-span-1">
              <div className="p-3 sm:p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white bg-opacity-30 rounded-lg flex items-center justify-center">
                      <span className="text-white text-lg sm:text-2xl">👥</span>
                    </div>
                  </div>
                  <div className="ml-3 sm:ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-xs sm:text-sm font-medium text-purple-100 truncate">Employees</dt>
                      <dd className="text-base sm:text-2xl font-bold text-white">
                        {summaryData?.summary?.total?.employeeCount || 0}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
                <span className="text-xl sm:text-2xl mr-2">📈</span>
                <span className="truncate">Payroll Trend</span>
              </h3>
              <div className="h-64 sm:h-80">
                <Line 
                  data={payrollChartData}
                  options={chartOptions}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tax Liability Report */}
      {activeReport === 'tax' && taxData && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow-lg rounded-lg border-l-4 border-blue-500">
              <div className="p-3 sm:p-5">
                <div className="text-xs sm:text-sm font-medium text-gray-500 truncate">PAYE</div>
                <div className="mt-1 text-lg sm:text-3xl font-semibold text-gray-900">
                  R{(taxData.taxLiability?.totalPAYE / 1000).toFixed(0)}k
                </div>
                <div className="mt-1 sm:mt-2 text-xs text-gray-500">
                  Tax deducted
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow-lg rounded-lg border-l-4 border-green-500">
              <div className="p-3 sm:p-5">
                <div className="text-xs sm:text-sm font-medium text-gray-500 truncate">Emp UIF</div>
                <div className="mt-1 text-lg sm:text-3xl font-semibold text-gray-900">
                  R{(taxData.taxLiability?.totalUIF / 1000).toFixed(0)}k
                </div>
                <div className="mt-1 sm:mt-2 text-xs text-gray-500">
                  1% of gross
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow-lg rounded-lg border-l-4 border-purple-500">
              <div className="p-3 sm:p-5">
                <div className="text-xs sm:text-sm font-medium text-gray-500 truncate">Empr UIF</div>
                <div className="mt-1 text-lg sm:text-3xl font-semibold text-gray-900">
                  R{(taxData.taxLiability?.totalEmployerUIF / 1000).toFixed(0)}k
                </div>
                <div className="mt-1 sm:mt-2 text-xs text-gray-500">
                  Employer contrib
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow-lg rounded-lg border-l-4 border-red-500 col-span-2 lg:col-span-1">
              <div className="p-3 sm:p-5">
                <div className="text-xs sm:text-sm font-medium text-gray-500 truncate">Outstanding</div>
                <div className="mt-1 text-lg sm:text-3xl font-semibold text-red-600">
                  R{taxData.taxLiability?.outstanding?.toLocaleString() || 0}
                </div>
                <div className="mt-1 sm:mt-2 text-xs text-gray-500">
                  Due to SARS
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
              <span className="text-xl sm:text-2xl mr-2">💰</span>
              <span className="truncate">Tax Summary {taxData.year}</span>
            </h3>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Component
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm font-medium text-gray-900">
                      PAYE
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right text-gray-900">
                      R{taxData.taxLiability?.totalPAYE?.toLocaleString() || 0}
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right hidden sm:table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm font-medium text-gray-900">
                      UIF - Employee
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right text-gray-900">
                      R{taxData.taxLiability?.totalUIF?.toLocaleString() || 0}
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right hidden sm:table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm font-medium text-gray-900">
                      UIF - Employer
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right text-gray-900">
                      R{taxData.taxLiability?.totalEmployerUIF?.toLocaleString() || 0}
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm text-right hidden sm:table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </td>
                  </tr>
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm font-bold text-gray-900">
                      Total
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-xs sm:text-sm font-bold text-right text-gray-900">
                      R{(
                        (taxData.taxLiability?.totalPAYE || 0) + 
                        (taxData.taxLiability?.totalUIF || 0) + 
                        (taxData.taxLiability?.totalEmployerUIF || 0)
                      ).toLocaleString()}
                    </td>
                    <td className="hidden sm:table-cell"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Department Analysis */}
      {activeReport === 'department' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
            <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4 flex items-center">
                <span className="text-xl sm:text-2xl mr-2">🏢</span>
                <span className="truncate">By Department</span>
              </h3>
              <div className="h-64 sm:h-80">
                <Doughnut 
                  data={departmentChartData}
                  options={doughnutOptions}
                />
              </div>
            </div>

            <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
              <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-4">
                Breakdown
              </h3>
              <div className="space-y-3">
                {summaryData?.summary?.byDepartment && Object.entries(summaryData.summary.byDepartment).map(([dept, data], index) => (
                  <div key={dept} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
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
                        <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">{dept}</div>
                        <div className="text-xs text-gray-500">{data.count || 0} emp</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs sm:text-sm font-semibold text-gray-900">
                        R{(data.net / 1000).toFixed(0)}k
                      </div>
                      <div className="text-xs text-gray-500 hidden sm:block">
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
