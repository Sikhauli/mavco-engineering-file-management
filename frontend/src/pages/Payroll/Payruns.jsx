import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link, useNavigate } from 'react-router-dom';
import { PlusIcon, CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { PAYRUN_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { format, parseISO } from 'date-fns';

const statusColors = {
  draft: 'bg-gray-100 text-gray-800 border-gray-300',
  pending_approval: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  approved: 'bg-blue-100 text-blue-800 border-blue-300',
  processed: 'bg-green-100 text-green-800 border-green-300',
  paid: 'bg-purple-100 text-purple-800 border-purple-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300'
};

const statusIcons = {
  draft: ClockIcon,
  pending_approval: ClockIcon,
  approved: CheckCircleIcon,
  processed: CheckCircleIcon,
  paid: CheckCircleIcon,
  cancelled: XCircleIcon
};

const Payruns = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const { data, isLoading, error, refetch } = useQuery(
    ['payruns', { status: statusFilter, page }],
    async () => {
      try {
        const response = await API.get('/payruns', {
          params: { status: statusFilter, page, limit: 10 }
        });
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      keepPreviousData: true,
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const calculateMutation = useMutation(
    (payrunId) => API.post(`/payruns/${payrunId}/calculate`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('payruns');
        showNotification('Payrun calculated successfully!');
      },
      onError: (err) => {
        showNotification(getAxiosError(err), 'error');
      }
    }
  );

  const submitMutation = useMutation(
    (payrunId) => API.post(`/payruns/${payrunId}/submit`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('payruns');
        showNotification('Payrun submitted for approval!');
      },
      onError: (err) => {
        showNotification(getAxiosError(err), 'error');
      }
    }
  );

  const approveMutation = useMutation(
    (payrunId) => API.post(`/payruns/${payrunId}/approve`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('payruns');
        showNotification('Payrun approved successfully!');
      },
      onError: (err) => {
        showNotification(getAxiosError(err), 'error');
      }
    }
  );

  const processMutation = useMutation(
    (payrunId) => API.post(`/payruns/${payrunId}/process`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('payruns');
        showNotification('Payrun processed successfully!');
      },
      onError: (err) => {
        showNotification(getAxiosError(err), 'error');
      }
    }
  );

  const handleAction = (payrun, action) => {
    const actions = {
      calculate: () => calculateMutation.mutate(payrun._id),
      submit: () => {
        if (window.confirm('Submit this payrun for approval?')) {
          submitMutation.mutate(payrun._id);
        }
      },
      approve: () => {
        if (window.confirm('Approve this payrun? This action cannot be undone.')) {
          approveMutation.mutate(payrun._id);
        }
      },
      process: () => {
        if (window.confirm('Process this payrun? Payslips will be generated.')) {
          processMutation.mutate(payrun._id);
        }
      }
    };
    
    actions[action]?.();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-gray-600">Loading payruns...</p>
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
            <div className="ml-3 flex-1">
              <p className={`text-xs sm:text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="ml-auto flex-shrink-0 rounded-lg p-1.5 inline-flex h-8 w-8 hover:bg-gray-100"
            >
              <XCircleIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold leading-7 text-gray-900 truncate">
            Payroll Runs
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Manage and process your payroll runs
          </p>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={() => navigate('/payroll/payruns/create')}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            New Payrun
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-3 sm:p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">💰</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Total</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {data?.total || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-3 sm:p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">⏳</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Pending</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {data?.payruns?.filter(p => p.status === 'pending_approval').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-3 sm:p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">✅</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Done</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {data?.payruns?.filter(p => p.status === 'processed').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200 col-span-2 lg:col-span-1">
          <div className="p-3 sm:p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">R</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Total Amount</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    R{data?.payruns?.reduce((sum, p) => sum + (p.totals?.totalNet || 0), 0).toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200">
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
            <div className="flex-1">
              <label htmlFor="status" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                Filter by Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="block w-full pl-3 pr-10 py-2 text-sm border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 rounded-md"
              >
                <option value="">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="pending_approval">Pending Approval</option>
                <option value="approved">Approved</option>
                <option value="processed">Processed</option>
                <option value="paid">Paid</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <button
              onClick={() => refetch()}
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Payrun List */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <ul className="divide-y divide-gray-200">
          {data?.payruns?.map((payrun) => {
            const StatusIcon = statusIcons[payrun.status] || ClockIcon;
            
            return (
              <li key={payrun._id} className="hover:bg-gray-50 transition-colors">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-sm">
                          <span className="text-base sm:text-lg font-bold text-white">
                            {payrun.name?.charAt(0) || 'P'}
                          </span>
                        </div>
                      </div>
                      <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                        <Link 
                          to={`/payroll/payruns/${payrun._id}`}
                          className="text-sm font-medium text-gray-900 hover:text-primary-600 transition-colors block truncate"
                        >
                          {payrun.name}
                        </Link>
                        <div className="text-xs sm:text-sm text-gray-500 mt-1 truncate">
                          {format(parseISO(payrun.payPeriod.startDate), 'MMM d, yyyy')} - {format(parseISO(payrun.payPeriod.endDate), 'MMM d, yyyy')}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {payrun.totals.employeeCount || 0} employees
                        </div>
                      </div>
                    </div>

                    {/* Right Side - Amount and Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 ml-13 sm:ml-0">
                      <div className="text-left sm:text-right">
                        <div className="text-sm font-medium text-gray-900">
                          R{payrun.totals.totalNet?.toLocaleString() || '0'}
                        </div>
                        <div className="text-xs text-gray-500">
                          Net Amount
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                        <span className={`inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs font-medium border ${statusColors[payrun.status]}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">{payrun.status.replace('_', ' ')}</span>
                          <span className="sm:hidden">{payrun.status.split('_')[0]}</span>
                        </span>
                        
                        {/* Action Buttons */}
                        <div className="flex items-center gap-1">
                          {payrun.status === 'draft' && (
                            <>
                              <button
                                onClick={() => handleAction(payrun, 'calculate')}
                                disabled={calculateMutation.isLoading}
                                className="inline-flex items-center px-2 py-1 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                              >
                                Calc
                              </button>
                              <button
                                onClick={() => handleAction(payrun, 'submit')}
                                disabled={submitMutation.isLoading}
                                className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                              >
                                Submit
                              </button>
                            </>
                          )}
                          {payrun.status === 'pending_approval' && (
                            <button
                              onClick={() => handleAction(payrun, 'approve')}
                              disabled={approveMutation.isLoading}
                              className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                            >
                              Approve
                            </button>
                          )}
                          {payrun.status === 'approved' && (
                            <button
                              onClick={() => handleAction(payrun, 'process')}
                              disabled={processMutation.isLoading}
                              className="inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                              Process
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
          {(!data?.payruns || data.payruns.length === 0) && (
            <li>
              <div className="px-4 py-12 text-center sm:px-6">
                <div className="mx-auto h-16 w-16 sm:h-24 sm:w-24 text-gray-400 mb-4">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No payruns found</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                  {statusFilter ? 'Try changing your filter or create a new payrun.' : 'Get started by creating your first payrun.'}
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => navigate('/payroll/payruns/create')}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Create New Payrun
                  </button>
                </div>
              </div>
            </li>
          )}
        </ul>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="bg-gray-50 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200">
            <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
              Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * 10, data.total)}</span>{' '}
              of <span className="font-medium">{data.total}</span> results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="relative inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 text-xs sm:text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Prev
              </button>
              <span className="text-xs sm:text-sm font-medium text-gray-700 hidden sm:inline">
                Page {page} of {data.totalPages}
              </span>
              <span className="text-xs font-medium text-gray-700 sm:hidden">
                {page}/{data.totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === data.totalPages}
                className="relative inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 text-xs sm:text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payruns;
