import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, UsersIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { USER_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';

const PayrollEmployees = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const { data, isLoading, error } = useQuery(
    ['employees', { search, page, type: typeFilter }],
    async () => {
      try {
        const response = await API.get('/users', {
          params: { search, page, limit: 10, type: typeFilter }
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

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const getEmployeeTypeBadge = (type) => {
    const colors = {
      'EMPLOYEE': 'bg-blue-100 text-blue-800 border-blue-300',
      'LEARNER': 'bg-green-100 text-green-800 border-green-300',
      'ADMIN': 'bg-purple-100 text-purple-800 border-purple-300',
      'FINANCE': 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colors[type] || 'bg-gray-100 text-gray-800 border-gray-300'}`}>
        <span className="hidden sm:inline">{type}</span>
        <span className="sm:hidden">{type?.charAt(0)}</span>
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading employees...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 sm:m-6 rounded-md bg-red-50 p-4 border border-red-200">
        <div className="flex">
          <XCircleIcon className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div className="ml-3">
            <h3 className="text-xs sm:text-sm font-medium text-red-800">
              Error loading employees
            </h3>
            <div className="mt-2 text-xs sm:text-sm text-red-700">
              {error.message}
            </div>
          </div>
        </div>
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold leading-7 text-gray-900 flex items-center">
            <span className="text-2xl sm:text-3xl mr-2">👥</span>
            <span className="truncate">Employees</span>
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Manage team members
          </p>
        </div>
        <div className="flex-shrink-0">
          <Link
            to="/users/invite"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Employee
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-3 sm:p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <UsersIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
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
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Active</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {data?.users?.filter(u => u.status === 'ACTIVE').length || 0}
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
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">👨‍💼</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Depts</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {new Set(data?.users?.map(u => u.employmentDetails?.department).filter(Boolean)).size || 0}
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
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-2xl">📚</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Training</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {data?.users?.filter(u => u.type === 'LEARNER').length || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200">
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col gap-3 sm:gap-4">
            <form onSubmit={handleSearch} className="flex gap-2 sm:gap-4">
              <div className="flex-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="block w-full pl-9 sm:pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-xs sm:text-sm"
                    placeholder="Search..."
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center px-3 sm:px-4 py-2 border border-transparent text-xs sm:text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <span className="hidden sm:inline">Search</span>
                <span className="sm:hidden">Go</span>
              </button>
            </form>
            <div>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="block w-full sm:w-auto pl-3 pr-10 py-2 text-xs sm:text-sm border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 rounded-md"
              >
                <option value="">All Types</option>
                <option value="EMPLOYEE">Employees</option>
                <option value="LEARNER">Learners</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Employee List */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <ul className="divide-y divide-gray-200">
          {data?.employees?.map((employee) => (
            <li key={employee._id}>
              <Link to={`/payroll/employees/${employee._id}`} className="block hover:bg-gray-50">
                <div className="px-4 py-4 flex items-center justify-between sm:px-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {employee.profile?.firstName?.[0]}{employee.profile?.lastName?.[0]}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.profile?.firstName} {employee.profile?.lastName}
                      </div>
                      <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                        <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                          {employee.profile?.firstName} {employee.profile?.lastName}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          <span className="hidden sm:inline">{employee.employeeNumber || 'No ID'}</span>
                          <span className="sm:hidden">{employee.email}</span>
                        </div>
                        <div className="text-xs text-gray-400 truncate hidden sm:block">
                          {employee.employmentDetails?.position || 'No position'} 
                          {employee.employmentDetails?.department && ` • ${employee.employmentDetails.department}`}
                        </div>
                      </div>
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 ml-13 sm:ml-0">
                      <div className="text-left sm:text-right">
                        <div className="text-xs sm:text-sm font-medium text-gray-900">
                          {employee.employmentDetails?.salary ? 
                            `R${(employee.employmentDetails.salary / 1000).toFixed(0)}k` : 
                            'Not set'
                          }
                        </div>
                        <div className="text-xs text-gray-500 hidden sm:block">
                          Monthly
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                        {getEmployeeTypeBadge(employee.type)}
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                          employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300'
                        }`}>
                          <span className="hidden sm:inline">{employee.status}</span>
                          <span className="sm:hidden">{employee.status?.charAt(0)}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {(!data?.users || data.users.length === 0) && (
            <li>
              <div className="px-4 py-8 sm:py-12 text-center sm:px-6">
                <UsersIcon className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
                <h3 className="mt-2 text-xs sm:text-sm font-medium text-gray-900">No employees found</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                  {search || typeFilter ? 'Try adjusting filters' : 'Add your first member'}
                </p>
                <div className="mt-4 sm:mt-6">
                  <Link
                    to="/users/invite"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-xs sm:text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Employee
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="bg-gray-50 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-200">
            <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
              <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * 10, data.total)}</span>{' '}
              of <span className="font-medium">{data.total}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="relative inline-flex items-center px-3 sm:px-4 py-2 border border-gray-300 text-xs sm:text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Prev
              </button>
              <span className="text-xs sm:text-sm font-medium text-gray-700">
                <span className="hidden sm:inline">Page </span>{page}<span className="hidden sm:inline"> of {data.totalPages}</span>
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

export default PayrollEmployees;
