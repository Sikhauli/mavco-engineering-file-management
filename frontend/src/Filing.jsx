import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import "react-confirm-alert/src/react-confirm-alert.css";

import { API, getAxiosError } from '../../helpers/constants';
import { 
  CalendarIcon, 
  DocumentArrowDownIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

 //component
import FilingHistory from '../../components/FilingHistory';

const Filing = () => {

  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [notification, setNotification] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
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
        console.log('Testing CORRECT endpoint: /filing/emp201/generate');
        const response = await API.post('/filing/emp201/generate', { period });
        return response;
      } catch (err) {
        enqueueSnackbar(getAxiosError(err), { variant: "error" });        
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: () => {
        showNotification('EMP201 generated successfully!');
        queryClient.invalidateQueries('filingPeriods');
        queryClient.invalidateQueries('filingHistory'); // Refresh history too
      },
      onError: (err) => {
        showNotification(err.message, 'error');
        enqueueSnackbar(getAxiosError(err), { variant: "error" });
      }
    }
  );

  const handleGenerateEMP201 = (period) => {
    
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 border border-gray-100">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Generate EMP201</h3>
          </div>
          
          <p className="text-gray-600 mb-6 leading-relaxed">
            Generate EMP201 document for <span className="font-semibold text-green-600">{period}</span>?
          </p>
          
          <div className="flex gap-3 justify-end">
            <button 
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              Cancel
            </button>
            <button 
              onClick={() => {
                generateEMP201Mutation.mutate(period);
                onClose();
              }}
              className="px-4 py-2.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-sm"
            >
              Generate Document
            </button>
          </div>
        </div>
      )
    });
  };

  const handleBulkGenerateIRP5 = () => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 border border-gray-100">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Bulk Generate IRP5</h3>
          </div>
          
          <p className="text-gray-600 mb-4 leading-relaxed">
            Generate IRP5 certificates for all employees for <span className="font-semibold text-green-600">{selectedYear}</span>.
          </p>
          
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
            <div className="flex items-start">
              <svg className="w-4 h-4 text-amber-600 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs text-orange-800">
                This process may take several minutes to complete.
              </p>
            </div>
          </div>
          
          <div className="flex gap-3 justify-end">
            <button 
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-200"
            >
              Cancel
            </button>
            <button 
              onClick={() => {
                showNotification('Bulk IRP5 generation started...');
                onClose();
              }}
              className="px-4 py-2.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 shadow-sm"
            >
              Generate All
            </button>
          </div>
        </div>
      )
    });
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
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600 mb-3"></div>
        <p className="text-xs text-gray-600">Loading filing periods...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-3 right-3 z-50 max-w-xs p-3 rounded-md shadow-md border text-xs ${
          notification.type === 'error' 
            ? 'bg-red-50 border-red-200' 
            : 'bg-green-50 border-green-200'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircleIcon className="h-4 w-4 text-red-500" />
              ) : (
                <CheckCircleIcon className="h-4 w-4 text-green-500" />
              )}
            </div>
            <div className="ml-2">
              <p className={`font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center">
            <div className="p-1.5 bg-green-50 rounded-md">
              <span className="text-lg">🏛️</span>
            </div>
            <div className="ml-3">
              <h2 className="text-lg font-bold text-gray-900">SARS eFiling</h2>
              <p className="text-xs text-gray-600">
                Manage SARS submissions and tax certificates
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="block w-full sm:w-auto pl-2 pr-8 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
          >
            {[2022, 2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year} Tax Year</option>
            ))}
          </select>
          
          {/* Toggle History View Button */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full sm:w-auto inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md shadow-xs text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500 transition-colors duration-200"
          >
            {showHistory ? (
              <>
                <EyeSlashIcon className="h-3 w-3 mr-1" />
                Hide History
              </>
            ) : (
              <>
                <EyeIcon className="h-3 w-3 mr-1" />
                View History
              </>
            )}
          </button>
          
          <button
            onClick={() => refetch()}
            className="w-full sm:w-auto inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md shadow-xs text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500 transition-colors duration-200"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Show either History or Current Filing View */}
      {showHistory ? (
        <FilingHistory />
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white overflow-hidden shadow-xs rounded-md border border-gray-200">
              <div className="p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-green-100 rounded-md flex items-center justify-center">
                      <CheckCircleIcon className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <dl>
                      <dt className="text-xs font-medium text-gray-500 truncate">Filed</dt>
                      <dd className="text-sm font-semibold text-gray-900">
                        {filingData?.periods?.filter(p => p.status === 'filed').length || 0}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow-xs rounded-md border border-gray-200">
              <div className="p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-yellow-100 rounded-md flex items-center justify-center">
                      <ClockIcon className="h-4 w-4 text-yellow-600" />
                    </div>
                  </div>
                  <div className="ml-3">
                    <dl>
                      <dt className="text-xs font-medium text-gray-500 truncate">Pending</dt>
                      <dd className="text-sm font-semibold text-gray-900">
                        {filingData?.periods?.filter(p => p.status === 'pending').length || 0}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow-xs rounded-md border border-gray-200">
              <div className="p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-green-100 rounded-md flex items-center justify-center">
                      <span className="text-sm">📅</span>
                    </div>
                  </div>
                  <div className="ml-3">
                    <dl>
                      <dt className="text-xs font-medium text-gray-500 truncate">Total</dt>
                      <dd className="text-sm font-semibold text-gray-900">
                        {filingData?.periods?.length || 0}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Filing Table */}
          <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-1.5 bg-green-50 rounded-md">
                    <span className="text-sm">📊</span>
                  </div>
                  <div className="ml-2">
                    <h3 className="text-sm font-semibold text-gray-900">Monthly EMP201</h3>
                    <p className="text-xs text-gray-600">
                      PAYE, UIF, and SDL submissions
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowHistory(true)}
                  className="text-xs text-green-600 hover:text-green-800 font-medium"
                >
                  View Filing History →
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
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
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <CalendarIcon className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                            <div className="text-xs font-medium text-gray-900">
                              {period.month} {selectedYear}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs text-gray-900">
                            {new Date(period.dueDate).toLocaleDateString('en-ZA', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </div>
                          {isDue && (
                            <div className="text-xs text-red-600 font-medium mt-0.5">
                              Overdue
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(period.status)}`}>
                            <StatusIcon className="h-3 w-3 mr-0.5" />
                            {period.status === 'filed' ? 'Filed' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium">
                          {period.status === 'pending' ? (
                            <button
                              onClick={() => handleGenerateEMP201(periodCode)}
                              disabled={generating}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
                            >
                              {generating ? 'Generating...' : 'Generate'}
                            </button>
                          ) : (
                            <div className="flex gap-1">
                              <a
                                href={`/api/filing/emp201/download?period=${periodCode}`}
                                className="text-primary-600 hover:text-primary-900 font-medium"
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
          <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="flex items-center">
                <div className="p-1.5 bg-green-50 rounded-md">
                  <span className="text-sm">📄</span>
                </div>
                <div className="ml-2">
                  <h3 className="text-sm font-semibold text-gray-900">IRP5 Certificates</h3>
                  <p className="text-xs text-gray-600">
                    Generate tax certificates (March to February)
                  </p>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-2">
                    <h3 className="text-xs font-medium text-green-800">
                      Tax Year Information
                    </h3>
                    <div className="mt-0.5 text-xs text-green-700">
                      <p>
                        IRP5s for {selectedYear} tax year (1 Mar {selectedYear - 1} to 28 Feb {selectedYear})
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <select className="block w-full pl-2 pr-8 py-1.5 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500">
                    <option>Select Tax Year</option>
                    <option value="2024">{2024} Tax Year</option>
                    <option value="2025">{2025} Tax Year</option>
                  </select>
                </div>
                <button 
                  onClick={handleBulkGenerateIRP5}
                  disabled={generating}
                  className="inline-flex items-center justify-center px-4 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
                >
                  <DocumentArrowDownIcon className="h-3 w-3 mr-1" />
                  {generating ? 'Generating...' : 'Bulk Generate IRP5s'}
                </button>
              </div>

              <div className="mt-4">
                <div className="bg-gray-50 rounded-md p-3">
                  <h4 className="text-xs font-medium text-gray-900 mb-2">Quick Actions</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <button className="inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                      View IRP5s
                    </button>
                    <button className="inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                      Download All
                    </button>
                    <button className="inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200">
                      Email
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="bg-gradient-to-r from-green-50 to-indigo-50 border border-green-200 rounded-md p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
              <span className="text-sm mr-1">💡</span>
              Filing Tips
            </h3>
            <ul className="space-y-1 text-xs text-gray-700">
              <li className="flex items-start">
                <span className="text-green-600 mr-1 flex-shrink-0">•</span>
                <span>EMP201 due by 7th of each month</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-1 flex-shrink-0">•</span>
                <span>IRP5s by end of March</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-1 flex-shrink-0">•</span>
                <span>Keep records for 5 years</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-1 flex-shrink-0">•</span>
                <span>View filing history for audit trails</span>
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
};

export default Filing;



