import React, { useState,  } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useSelector } from 'react-redux';
import { PAYRUN_ENDPOINTS, API, getAxiosError, isAdmin, isFinance, isHR, isEmployee, isLearner } from '../../helpers/constants';
import { format, parseISO } from 'date-fns';
import { AiOutlineClockCircle as Clock, AiFillCheckCircle as CheckCircle, AiOutlineCloseCircle as XCircle} from 'react-icons/ai';

const statusColors = {
  draft: 'bg-gray-100 text-gray-800 border-gray-300',
  pending_approval: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  approved: 'bg-blue-100 text-blue-800 border-blue-300',
  processed: 'bg-green-100 text-green-800 border-green-300',
  paid: 'bg-purple-100 text-purple-800 border-purple-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300'
};

const statusIcons = {
  draft: Clock,
  pending_approval: Clock,
  approved: CheckCircle,
  processed: CheckCircle,
  paid: CheckCircle,
  cancelled: XCircle
};

const Payruns = () => {
  
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = useSelector((state) => state.user.value);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [notification, setNotification] = useState(null);

  // Role-based access control
  const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewFinancials = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const isEmployeeView = isEmployee(currentUser) || isLearner(currentUser);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // useQuery for payruns
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['payruns', { status: statusFilter, page }],
    queryFn: async () => {
      try {
        const response = await API.get('/payruns', {
          params: { status: statusFilter, page, limit: 10 }
        });
        return response; // axios interceptor already returns data
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    keepPreviousData: true,
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // useMutation for calculating a payrun
  const calculateMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/calculate`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun calculated successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for submitting a payrun
  const submitMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun submitted for approval!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for approving a payrun
  const approveMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun approved successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for processing a payrun
  const processMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/process`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun processed successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mb-4"></div>
        <p className="text-gray-600 text-sm">Loading payruns...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-md bg-red-50 p-3 border border-red-200 text-xs">
        <div className="flex items-start gap-2">
          <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
          <div className="text-red-800">{error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 text-xs">
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm sm:max-w-md p-3 sm:p-4 rounded-lg shadow-lg ${
          notification.type === 'error' ? 'bg-red-50 border-l-4 border-red-500' : 'bg-green-50 border-l-4 border-green-500'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircle className="h-5 w-5 text-red-400" />
              ) : (
                <CheckCircle className="h-5 w-5 text-green-400" />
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
              <XCircle className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold leading-6 text-green-800">Payruns</h2>
          <p className="mt-1 text-[11px] sm:text-xs text-gray-500">Manage and process your payroll runs</p>
        </div>
        {canCreatePayruns && (
          <div className="mt-2 flex md:mt-0 md:ml-4">
            <button
              onClick={() => navigate('/payroll/payruns/create')}
              className="ml-2 inline-flex items-center px-3 py-1.5 border border-green-600 rounded-md shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              New Payrun
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white shadow-sm sm:rounded-lg border border-green-100">
        <div className="px-3 py-3">
          <div className="flex space-x-3 items-end">
            <div className='text-gray-900'>
              <label htmlFor="status" className="block text-[10px] font-medium text-green-800">
                Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="mt-1 block w-full pl-2 pr-6 py-1.5 text-xs border-green-300 focus:outline-none focus:ring-green-500 focus:border-green-500 rounded-md"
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
              className="w-full sm:w-auto inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 rounded-md shadow-sm text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Payrun List */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-md border border-green-100">
        <ul className="divide-y divide-gray-200">
          {data?.payruns?.map((payrun) => (
            <li key={payrun._id}>
              <Link to={`/payroll/payruns/${payrun._id}`} className="block hover:bg-green-50/50">
                <div className="px-3 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-7 w-7 rounded-full bg-green-100 flex items-center justify-center">
                          <span className="text-[10px] font-semibold text-green-800">R</span>
                        </div>
                      </div>
                      <div className="ml-3">
                        <div className="text-xs font-medium text-gray-900">{payrun.name}</div>
                        <div className="text-[10px] text-gray-500">
                          {format(parseISO(payrun.payPeriod.startDate), 'MMM d, yyyy')} - {format(parseISO(payrun.payPeriod.endDate), 'MMM d, yyyy')}
                          {payrun.frequency && (
                            <><span className="mx-1">•</span><span className="capitalize">{payrun.frequency}</span></>
                          )}
                        </div>
                        {canViewFinancials && (
                          <div className="text-[10px] text-green-700 mt-1">ETI Relief: R{payrun.totals?.totalEmployerRelief?.toLocaleString?.() || 0}</div>
                        )}
                        <div className="text-xs text-gray-400 mt-1">{payrun.totals.employeeCount || 0} employees</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        {canViewFinancials ? (
                          <>
                            <div className="text-xs font-medium text-gray-900">R{payrun.totals.totalNet?.toLocaleString()}</div>
                            <div className="text-[10px] text-gray-500">{payrun.totals.employeeCount} employees</div>
                          </>
                        ) : (
                          <div className="text-xs font-medium text-gray-900">View Details</div>
                        )}
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColors[payrun.status]}`}>
                        {payrun.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>  
            </li>
          ))}
          {(!data?.payruns || data.payruns.length === 0) && (
            <li>
              <div className="px-4 py-10 text-center sm:px-6">
                <div className="mx-auto h-10 w-10 text-green-400">💰</div>
                <h3 className="mt-2 text-xs font-medium text-gray-900">No payruns</h3>
                <p className="mt-1 text-[11px] text-gray-500">Get started by creating your first payrun.</p>
                {canCreatePayruns && (
                  <div className="mt-4">
                    <button
                      onClick={() => navigate('/payroll/payruns/create')}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-green-500"
                    >
                      <PlusIcon className="h-4 w-4 mr-2" />
                      New Payrun
                    </button>
                  </div>
                )}
              </div>
            </li>
          )}
        </ul>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="bg-white px-3 py-2 flex items-center justify-between border-t border-gray-200">
            <div className="flex-1 flex justify-between items-center">
              <div>
                <p className="text-xs text-gray-700">
                  Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
                  <span className="font-medium">{Math.min(page * 10, data.total)}</span>{' '}
                  of <span className="font-medium">{data.total}</span> results
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === data.totalPages}
                  className="relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
     </div>
  );
};

export default Payruns;
