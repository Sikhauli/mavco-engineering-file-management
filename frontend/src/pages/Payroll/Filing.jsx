import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { API, getAxiosError } from '../../helpers/constants';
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

  const generateEMP201Mutation = useMutation(
    async (period) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/emp201', { period });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: () => {
        showNotification('EMP201 generated successfully!');
        queryClient.invalidateQueries('filingPeriods');
      },
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const handleGenerateEMP201 = (period) => {
    if (window.confirm(`Generate EMP201 for ${period}?`)) {
      generateEMP201Mutation.mutate(period);
    }
  };

  const handleBulkGenerateIRP5 = () => {
    if (window.confirm(`Generate IRP5s for all employees for ${selectedYear}?`)) {
      showNotification('Bulk IRP5 generation started...');
    }
  };

  const getMonthNumber = (monthName) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(monthName) + 1;
  };

  const getStatusColor = (status) => {
    return status === 'filed' 
      ? 'bg-green-100 text-green-800 border border-green-200'
      : 'bg-yellow-100 text-yellow-800 border border-yellow-200';
  };

  const getStatusIcon = (status) => {
    return status === 'filed' ? CheckCircleIcon : ClockIcon;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading filing periods...</p>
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
              <span className="text-2xl">🏛️</span>
            </div>
            <div className="ml-4">
              <h2 className="text-2xl font-bold text-gray-900">SARS eFiling</h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage your SARS submissions and tax certificates
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {[2022, 2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year} Tax Year</option>
            ))}
          </select>
          <button
            onClick={() => refetch()}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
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
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <ClockIcon className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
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
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-xl">📅</span>
                </div>
              </div>
              <div className="ml-4">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total</dt>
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
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-xl">📊</span>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-gray-900">Monthly EMP201</h3>
              <p className="text-sm text-gray-600 mt-1">
                PAYE, UIF, and SDL submissions
              </p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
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
                  <tr key={period.month} className={isDue ? 'bg-red-50' : 'hover:bg-gray-50'}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <CalendarIcon className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                        <div className="text-sm font-medium text-gray-900">
                          {period.month} {selectedYear}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {new Date(period.dueDate).toLocaleDateString('en-ZA', { 
                          day: 'numeric', 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </div>
                      {isDue && (
                        <div className="text-xs text-red-600 font-medium mt-1">
                          Overdue
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(period.status)}`}>
                        <StatusIcon className="h-4 w-4 mr-1" />
                        {period.status === 'filed' ? 'Filed' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      {period.status === 'pending' ? (
                        <button
                          onClick={() => handleGenerateEMP201(periodCode)}
                          disabled={generating}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
                        >
                          {generating ? 'Generating...' : 'Generate'}
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <a
                            href={`/api/filing/emp201/download?period=${periodCode}`}
                            className="text-primary-600 hover:text-primary-900 font-medium text-xs"
                          >
                            <span className="hidden sm:inline">Download</span>
                            <span className="sm:hidden">↓</span>
                          </a>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* IRP5 Section */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-50 rounded-lg">
              <span className="text-xl">📄</span>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-gray-900">IRP5 Certificates</h3>
              <p className="text-sm text-gray-600 mt-1">
                Generate tax certificates (March to February)
              </p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Tax Year Information
                </h3>
                <div className="mt-1 text-sm text-blue-700">
                  <p>
                    IRP5s for {selectedYear} tax year (1 Mar {selectedYear - 1} to 28 Feb {selectedYear})
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <select className="block w-full pl-3 pr-10 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option>Select Tax Year</option>
                <option value="2024">{2024} Tax Year</option>
                <option value="2025">{2025} Tax Year</option>
              </select>
            </div>
            <button 
              onClick={handleBulkGenerateIRP5}
              disabled={generating}
              className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
            >
              <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
              {generating ? 'Generating...' : 'Bulk Generate IRP5s'}
            </button>
          </div>

          <div className="mt-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h4>
              <div className="grid grid-cols-3 gap-3">
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                  View IRP5s
                </button>
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                  Download All
                </button>
                <button className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                  Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
          <span className="text-xl mr-2">💡</span>
          Filing Tips
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start">
            <span className="text-blue-600 mr-2 flex-shrink-0">•</span>
            <span>EMP201 due by 7th of each month</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2 flex-shrink-0">•</span>
            <span>IRP5s by end of March</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-2 flex-shrink-0">•</span>
            <span>Keep records for 5 years</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Filing;