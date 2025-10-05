import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { FILING_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { CalendarIcon, DocumentArrowDownIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

const Filing = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [notification, setNotification] = useState(null);
  const [generating, setGenerating] = useState(false);
  const queryClient = useQueryClient();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };
  
  const { data: filingData, isLoading, refetch } = useQuery(
    ['filingPeriods', selectedYear],
    async () => {
      try {
        const response = await API.get('/filing/periods', {
          params: { year: selectedYear }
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

  const generateEMP201Mutation = useMutation(
    async (period) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/emp201', { period });
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: (data) => {
        showNotification('EMP201 generated successfully!');
        queryClient.invalidateQueries('filingPeriods');
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const generateIRP5Mutation = useMutation(
    async ({ employeeId, taxYear }) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/irp5', { employeeId, taxYear });
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: () => {
        showNotification('IRP5 generated successfully!');
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const handleGenerateEMP201 = (period) => {
    if (window.confirm(`Generate EMP201 for ${period}? This will create the SARS submission document.`)) {
      generateEMP201Mutation.mutate(period);
    }
  };

  const handleBulkGenerateIRP5 = () => {
    if (window.confirm(`Generate IRP5s for all employees for tax year ${selectedYear}?`)) {
      showNotification('Bulk IRP5 generation started...');
      // Implement bulk generation
    }
  };

  const getMonthNumber = (monthName) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(monthName) + 1;
  };

  const getStatusColor = (status) => {
    return status === 'filed' 
      ? 'bg-green-100 text-green-800 border-green-300'
      : 'bg-yellow-100 text-yellow-800 border-yellow-300';
  };

  const getStatusIcon = (status) => {
    return status === 'filed' ? CheckCircleIcon : ClockIcon;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-gray-600">Loading filing periods...</p>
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
            <span className="text-3xl mr-2">🏛️</span>
            SARS eFiling
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your SARS submissions and tax certificates
          </p>
        </div>
        <div className="mt-4 flex space-x-3 md:mt-0 md:ml-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            {[2022, 2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year} Tax Year</option>
            ))}
          </select>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Filed</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {filingData?.periods?.filter(p => p.status === 'filed').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {filingData?.periods?.filter(p => p.status === 'pending').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📅</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Periods</dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    {filingData?.periods?.length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Filing Table */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <span className="text-2xl mr-2">📊</span>
                Monthly EMP201 Submissions
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Pay-As-You-Earn (PAYE), UIF, and SDL submissions
              </p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filingData?.periods?.map((period) => {
                const StatusIcon = getStatusIcon(period.status);
                const monthNum = getMonthNumber(period.month);
                const periodCode = `${selectedYear}-${String(monthNum).padStart(2, '0')}`;
                const isDue = new Date(period.dueDate) < new Date() && period.status === 'pending';
                
                return (
                  <tr key={period.month} className={isDue ? 'bg-red-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <CalendarIcon className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {period.month} {selectedYear}
                          </div>
                          <div className="text-sm text-gray-500">
                            Monthly return
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(period.dueDate).toLocaleDateString('en-ZA', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </div>
                      {isDue && (
                        <div className="text-xs text-red-600 font-medium">
                          Overdue!
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(period.status)}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {period.status === 'filed' ? 'Filed' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {period.status === 'pending' ? (
                        <button
                          onClick={() => handleGenerateEMP201(periodCode)}
                          disabled={generating}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                        >
                          {generating ? 'Generating...' : 'Generate EMP201'}
                        </button>
                      ) : (
                        <div className="flex space-x-2">
                          <button className="text-primary-600 hover:text-primary-900 font-medium">
                            Download
                          </button>
                          <span className="text-gray-300">|</span>
                          <button className="text-gray-600 hover:text-gray-900 font-medium">
                            View
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {(!filingData?.periods || filingData.periods.length === 0) && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-sm text-gray-500">
                    No filing periods found for {selectedYear}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* IRP5 Section */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
            <span className="text-2xl mr-2">📄</span>
            IRP5/IT3(a) Tax Certificates
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Generate employee tax certificates for the tax year (March to February)
          </p>
        </div>
        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Tax Year Information
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    IRP5s should be generated after the tax year ends (28/29 February). 
                    The {selectedYear} tax year runs from 1 March {selectedYear - 1} to 28 February {selectedYear}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1">
              <select className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                <option>Select Tax Year</option>
                <option value="2024">{2024} Tax Year (March 2023 - February 2024)</option>
                <option value="2025">{2025} Tax Year (March 2024 - February 2025)</option>
              </select>
            </div>
            <button 
              onClick={handleBulkGenerateIRP5}
              disabled={generating}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              {generating ? 'Generating...' : 'Bulk Generate IRP5s'}
            </button>
          </div>

          <div className="mt-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Actions</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  View Generated IRP5s
                </button>
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  Download All
                </button>
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                  Email to Employees
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2 flex items-center">
          <span className="text-2xl mr-2">💡</span>
          Filing Tips
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>EMP201 submissions are due by the 7th of each month for the previous month</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>IRP5s must be issued to employees by end of March</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>Keep records for 5 years as per SARS requirements</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2">•</span>
            <span>Double-check all calculations before submitting to SARS</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Filing;
