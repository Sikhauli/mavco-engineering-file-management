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
      'EMPLOYEE': 'bg-green-50 text-green-700 border border-green-200',
      'LEARNER': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      'ADMIN': 'bg-teal-50 text-teal-700 border border-teal-200',
      'SUPER-ADMIN': 'bg-teal-50 text-teal-700 border border-teal-200',
      'FINANCE': 'bg-lime-50 text-lime-700 border border-lime-200',
      'HR': 'bg-green-50 text-green-700 border border-green-200'
    };
    
    return (
      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${colors[type] || 'bg-gray-50 text-gray-700 border border-gray-200'}`}>
        {type.replace('-', ' ')}
      </span>
    );
  };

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
      return employee.employmentDetails?.stipendAmount ? `R${Number(employee.employmentDetails?.stipendAmount).toLocaleString()}` : 'Not set';
    }
    const salary = employee.employmentDetails?.salary ?? employee.salary?.baseSalary;
    return typeof salary === 'number' ? `R${salary.toLocaleString()}` : 'Not set';
  };

  const getDepartment = (employee) => {
    if (employee.type === 'LEARNER') {
      return employee.leadEmployer || 'Training';
    }
    return employee.employmentDetails?.department || employee.department || 'No department';
  };

  // Calculate stats from the employees array
  const totalEmployees = employees?.length || 0;
  const activeEmployees = employees?.filter(emp => emp.status === 'ACTIVE')?.length || 0;
  const departments = new Set(employees?.map(emp => getDepartment(emp)).filter(Boolean)).size;
  const learners = employees?.filter(emp => emp.type === 'LEARNER')?.length || 0;

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-2"></div>
        <p className="text-xs text-gray-600">Loading employees...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-lg bg-red-50 p-3 border border-red-200">
        <div className="flex items-start">
          <XCircleIcon className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="ml-2">
            <h3 className="text-xs font-semibold text-red-800">
              Error loading employees
            </h3>
            <div className="mt-1 text-xs text-red-700">
              {error.message}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm p-3 rounded-lg shadow-lg border ${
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
              <p className={`text-xs font-medium ${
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
            <div className="p-2 bg-green-50 rounded-lg">
              <UsersIcon className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <h2 className="text-lg font-bold text-gray-900">Employees</h2>
              <p className="text-xs text-gray-600 mt-0.5">
                Manage team members and payroll data
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow-sm rounded-lg border border-gray-200">
          <div className="p-3 sm:p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <UsersIcon className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-3 sm:ml-4 w-0 flex-1">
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
          <div className="p-3 sm:p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                </div>
              </div>
              <div className="ml-3 sm:ml-4 w-0 flex-1">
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
          <div className="p-3 sm:p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-teal-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-xl">🏢</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-4 w-0 flex-1">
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
          <div className="p-3 sm:p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 sm:h-12 sm:w-12 bg-lime-100 rounded-lg flex items-center justify-center">
                  <span className="text-lg sm:text-xl">📚</span>
                </div>
              </div>
              <div className="ml-3 sm:ml-4 w-0 flex-1">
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
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 text-xs"
                placeholder="Search employees by name, email, or ID..."
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="block w-full pl-3 pr-10 py-2 text-xs border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">All Types</option>
              <option value="EMPLOYEE">Employees</option>
              <option value="LEARNER">Learners</option>
              <option value="ADMIN">Admins</option>
              <option value="FINANCE">Finance</option>
              <option value="HR">HR</option>
            </select>
          </div>
          <button
            onClick={handleSearch}
            className="sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
          >
            Search
          </button>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  ID / Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Position / Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees?.map((employee) => (
                <tr key={employee._id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-9 w-9 bg-gradient-to-br from-green-500 to-green-400 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-xs font-semibold text-white uppercase">
                          {employee.type === 'LEARNER' ? ( 
                            `${employee?.learnerName?.charAt(0) || ''}${employee?.surname?.charAt(0) || ''}`
                          ) : (
                            `${employee?.firstName?.charAt(0) || ''}${employee?.lastName?.charAt(0) || ''}`
                          )}
                        </span>
                      </div>
                      <div className="ml-3">
                        <div className="text-xs font-semibold text-gray-900">
                          {getEmployeeName(employee)}
                        </div>
                        <div className="mt-1">
                          {getEmployeeTypeBadge(employee.type)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs font-medium text-gray-900">{getEmployeeId(employee)}</div>
                    <div className="text-xs text-gray-600 mt-0.5">{getEmployeeEmail(employee)}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs font-medium text-gray-900 capitalize">{getPosition(employee)}</div>
                    <div className="text-xs text-gray-600 mt-0.5 capitalize">{getDepartment(employee)}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs font-semibold text-gray-900">
                      {getSalary(employee)}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <Link
                        to={`/payroll/employees/${employee._id}`}
                        className="inline-flex items-center text-xs font-medium text-green-600 hover:text-green-800 transition-colors duration-200"
                      >
                        <EyeIcon className="h-4 w-4 mr-1.5" />
                        View
                      </Link>
                      <Link
                        to={`/payroll/employees/${employee._id}/payroll?type=${employee.type === 'LEARNER' ? 'learner' : 'employee'}`}
                        className="inline-flex items-center text-xs font-medium text-emerald-600 hover:text-emerald-800 transition-colors duration-200"
                      >
                        <CurrencyDollarIcon className="h-4 w-4 mr-1.5" />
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
            <h3 className="mt-3 text-sm font-semibold text-gray-900">No employees found</h3>
            <p className="mt-1 text-xs text-gray-600 max-w-md mx-auto">
              {search || typeFilter ? 'Try adjusting your search or filter criteria' : 'Get started by adding your first employee to the system'}
            </p>
            <div className="mt-6">
              <Link
                to="/users/invite"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-xs font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
              >
                <PlusIcon className="h-4 w-4 mr-1.5" />
                Add Employee
              </Link>
            </div>
          </div>
        )}

        {/* Pagination */}
        {employees && employees.length > 0 && (
          <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-gray-700">
                Showing <span className="font-semibold">{employees.length}</span> employees
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  Previous
                </button>
                <span className="text-xs font-medium text-gray-700 px-2">
                  Page {page}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={employees.length < 10}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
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

export default PayrollEmployees;