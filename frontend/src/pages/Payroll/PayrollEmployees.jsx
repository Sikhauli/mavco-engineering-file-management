import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, UsersIcon, CheckCircleIcon, XCircleIcon, EyeIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';
import { USER_ENDPOINTS, EMPLOYEE_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';

const PayrollEmployees = () => {

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [notification, setNotification] = useState(null);
  const debouncedSearch = useDebounce(search, 500);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };
  
  const { data: employees, isLoading, error } = useQuery(
    ['employees', { search: debouncedSearch, page, type: typeFilter }],
    async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({
          search: debouncedSearch, 
          page, 
          limit: 10, 
          type: typeFilter, 
          
        });
        console.log("Employees data:", JSON.stringify(response));
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      enabled: debouncedSearch.length === 0 || debouncedSearch.length > 3,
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
      'SUPER-ADMIN': 'bg-purple-100 text-purple-800 border-purple-300',
      'FINANCE': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'HR': 'bg-pink-100 text-pink-800 border-pink-300'
    };
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${colors[type] || 'bg-gray-100 text-gray-800 border-gray-300'}`}>
        {type}
      </span>
    );
  };

  const getStatusBadge = (status) => (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
      status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
      status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
      status === 'BLOCKED' ? 'bg-red-100 text-red-800' :
      status === 'COMPLETE' ? 'bg-blue-100 text-blue-800' :
      'bg-gray-100 text-gray-800'
    }`}>
      {status}
    </span>
  );

  function useDebounce(value, delay = 500) {
    const [debounced, setDebounced] = useState(value);
  
    useEffect(() => {
      const handler = setTimeout(() => setDebounced(value), delay);
      return () => clearTimeout(handler);
    }, [value, delay]);
  
    return debounced;
  }

  // Helper functions to get employee data
  const getEmployeeName = (employee) => {
    if (employee.type === 'LEARNER') {
      return `${employee.learnerName || ''} ${employee.otherNames || ''} ${employee.surname || ''}`.trim();
    }
    return `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
  };

  const getEmployeeEmail = (employee) => {
    return employee.email || 'No email';
  };

  const getEmployeeId = (employee) => {
    return employee.employeeNumber || employee.idNumber || 'N/A';
  };

  const getPosition = (employee) => {
    if (employee.type === 'LEARNER') {
      return employee.tradeDescription || 'Learner';
    }
    return employee.employmentDetails?.position || employee.position || 'No position';
  };

  const getSalary = (employee) => {
    if (employee.type === 'LEARNER') {
      return employee.stipendAmount ? `R${employee.stipendAmount.toLocaleString()}` : 'Not set';
    }
    return employee.salary?.baseSalary ? `R${employee.salary?.baseSalary.toLocaleString()}` : 'Not set';
  };

  const getDepartment = (employee) => {
    if (employee.type === 'LEARNER') {
      return employee.leadEmployer || 'Training';
    }
    return employee.employmentDetails?.department || employee.department || 'No department';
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

  // Calculate stats from the employees array
  const totalEmployees = employees?.length || 0;
  const activeEmployees = employees?.filter(emp => emp.status === 'ACTIVE')?.length || 0;
  const departments = new Set(employees?.map(emp => getDepartment(emp)).filter(Boolean)).size;
  const learners = employees?.filter(emp => emp.type === 'LEARNER')?.length || 0;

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
            Manage team members and payroll data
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
                    {totalEmployees}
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
                    {activeEmployees}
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
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Departments</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {departments}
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
                  <span className="text-lg sm:text-2xl">📚</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">Learners</dt>
                  <dd className="text-base sm:text-lg font-semibold text-gray-900">
                    {learners}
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
                    className="block w-full pl-9 text-gray-700 sm:pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 text-xs sm:text-sm"
                    placeholder="Search by name, email, or ID..."
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center text-gray-700 px-3 sm:px-4 py-2 border border-transparent text-xs sm:text-sm font-medium rounded-md shadow-sm bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
                <option value="FINANCE">Finance</option>
                <option value="HR">HR</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID / Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position / Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees?.map((employee) => (
                <tr key={employee._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-green-500 to-green-200 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-white capitalize">
                          {employee.type === 'LEARNER' ? ( 
                            `${employee?.learnerName?.charAt(0)} ${employee?.surname?.charAt(0)}`
                          ) : (
                            `${employee?.firstName?.charAt(0)} ${employee?.lastName?.charAt(0)}`
                          )}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {getEmployeeName(employee)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {getEmployeeTypeBadge(employee.type)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{getEmployeeId(employee)}</div>
                    <div className="text-sm text-gray-500">{getEmployeeEmail(employee)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{getPosition(employee)}</div>
                    <div className="text-sm text-gray-500">{getDepartment(employee)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {getSalary(employee)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Link
                        to={`/payroll/employees/${employee._id}`}
                        className="text-primary-600 hover:text-primary-900 flex items-center"
                      >
                        <EyeIcon className="h-4 w-4 mr-1" />
                        View
                      </Link>
                      <Link
                        to={`/payroll/employees/${employee._id}/payroll`}
                        className="text-green-600 hover:text-green-900 flex items-center"
                      >
                        <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                        Payroll
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {(!employees || employees.length === 0) && (
          <div className="px-6 py-12 text-center">
            <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {search || typeFilter ? 'Try adjusting your search or filters' : 'Get started by adding your first employee'}
            </p>
            <div className="mt-6">
              <Link
                to="/users/invite"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Employee
              </Link>
            </div>
          </div>
        )}

        {/* Pagination */}
        {employees && employees.length > 0 && (
          <div className="bg-gray-50 px-6 py-3 flex flex-col sm:flex-row items-center justify-between border-t border-gray-200">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{employees.length}</span> employees
            </div>
            <div className="flex items-center space-x-2 mt-2 sm:mt-0">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-gray-700">
                Page {page}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={employees.length < 10}
                className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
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