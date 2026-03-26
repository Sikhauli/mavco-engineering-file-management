import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  UsersIcon, 
  CheckCircleIcon, 
  XCircleIcon, 
  EyeIcon, 
  CurrencyDollarIcon,
  FunnelIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BuildingOfficeIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { EMPLOYEE_ENDPOINTS, getAxiosError } from '../../helpers/constants';
import AddEmployee from '../../pages/employee/addEmployee';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color = 'green', subtitle }) => {
  const colors = {
    green: 'from-green-50 to-emerald-50 text-green-600 border-green-200',
    blue: 'from-blue-50 to-indigo-50 text-blue-600 border-blue-200',
    purple: 'from-purple-50 to-pink-50 text-purple-600 border-purple-200',
    amber: 'from-amber-50 to-orange-50 text-amber-600 border-amber-200',
    teal: 'from-teal-50 to-cyan-50 text-teal-600 border-teal-200',
    lime: 'from-lime-50 to-green-50 text-lime-600 border-lime-200'
  };

  return (
    <motion.div 
      whileHover={{ y: -1 }}
      className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-white/60 rounded-lg">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider truncate">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
          {subtitle && <p className="text-xxs text-gray-500 truncate">{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
};

// Type Badge Component
const TypeBadge = ({ type }) => {
  const colors = {
    'EMPLOYEE': 'bg-green-50 text-green-700 border-green-200',
    'LEARNER': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'ADMIN': 'bg-teal-50 text-teal-700 border-teal-200',
    'SUPER-ADMIN': 'bg-teal-50 text-teal-700 border-teal-200',
    'FINANCE': 'bg-lime-50 text-lime-700 border-lime-200',
    'HR': 'bg-green-50 text-green-700 border-green-200'
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-medium border ${colors[type] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
      {type?.replace('-', ' ') || 'Unknown'}
    </span>
  );
};

// Search Bar Component
const SearchBar = ({ search, onSearchChange, typeFilter, onTypeChange, onSubmit }) => {
  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
      <div className="flex-1 relative">
        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="h-3.5 w-3.5 text-gray-400" />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8 pr-3 py-2 text-xs w-full bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
          placeholder="Search employees..."
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
          >
            <XCircleIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      
      <div className="sm:w-48 relative">
        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
          <FunnelIcon className="h-3.5 w-3.5 text-gray-400" />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => onTypeChange(e.target.value)}
          className="pl-8 pr-8 py-2 text-xs w-full bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 appearance-none cursor-pointer"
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
        type="submit"
        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-xxs font-medium hover:from-green-700 hover:to-emerald-700 transition-all shadow-sm sm:w-auto"
      >
        <MagnifyingGlassIcon className="h-3.5 w-3.5" />
        Search
      </button>
    </form>
  );
};

// Employee Row Component
const EmployeeRow = ({ employee, getEmployeeName, getEmployeeId, getEmployeeEmail, getPosition, getDepartment, getSalary, getEmployeeTypeBadge }) => {
  const initials = getEmployeeName(employee)
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.tr 
      variants={itemVariants}
      className="hover:bg-gray-50/80 transition-colors group"
    >
      <td className="px-3 py-2.5 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <div className="shrink-0 h-8 w-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow transition-shadow">
            <span className="text-xs font-semibold text-white">
              {initials}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-900 truncate">
                {getEmployeeName(employee)}
              </span>
              <TypeBadge type={employee.type} />
            </div>
          </div>
        </div>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <div className="text-xs font-medium text-gray-900">{getEmployeeId(employee)}</div>
        <div className="text-xxs text-gray-500 mt-0.5 truncate max-w-[150px]">{getEmployeeEmail(employee)}</div>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <div className="text-xs font-medium text-gray-900 capitalize truncate max-w-[150px]">
          {getPosition(employee)}
        </div>
        <div className="text-xxs text-gray-500 mt-0.5 capitalize flex items-center gap-1">
          <BuildingOfficeIcon className="w-3 h-3" />
          {getDepartment(employee)}
        </div>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <div className="text-xs font-semibold text-gray-900 bg-gray-100 px-2 py-1 rounded-lg inline-block">
          {getSalary(employee)}
        </div>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <Link
          to={`/payroll/employees/${employee._id}/payroll?type=${employee.modelType === 'LEARNER' ? 'learner' : 'employee'}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors border border-green-200"
        >
          <CurrencyDollarIcon className="h-3.5 w-3.5" />
          Payroll
        </Link>
      </td>
    </motion.tr>
  );
};

// Empty State Component
const EmptyState = ({ search, typeFilter, onAddClick }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="px-4 py-10 text-center"
  >
    <div className="relative inline-block">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
        <UsersIcon className="w-6 h-6 text-gray-400" />
      </div>
      <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
        <PlusIcon className="w-3 h-3 text-green-600" />
      </div>
    </div>
    
    <h3 className="text-xs font-semibold text-gray-700 mt-3">No employees found</h3>
    <p className="text-xxs text-gray-400 mt-1 max-w-sm mx-auto">
      {search || typeFilter 
        ? 'Try adjusting your search or filter criteria' 
        : 'Get started by adding your first employee to the system'}
    </p>
    
    <button
      onClick={onAddClick}
      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors border border-green-200"
    >
      <PlusIcon className="w-3.5 h-3.5" />
      Add Employee
    </button>
  </motion.div>
);

// Pagination Component
const Pagination = ({ page, totalItems, itemsPerPage, onPageChange, hasNext }) => {
  const start = (page - 1) * itemsPerPage + 1;
  const end = Math.min(page * itemsPerPage, totalItems);

  return (
    <div className="bg-gray-50/80 px-3 py-2.5 border-t border-gray-200">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-xxs text-gray-600 order-2 sm:order-1">
          Showing <span className="font-medium">{start}</span> to{' '}
          <span className="font-medium">{end}</span> of{' '}
          <span className="font-medium">{totalItems}</span> employees
        </p>
        
        <div className="flex items-center gap-2 order-1 sm:order-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-xxs font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            Previous
          </motion.button>
          
          <span className="text-xxs font-medium text-gray-700 px-2">
            Page {page}
          </span>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPageChange(page + 1)}
            disabled={!hasNext}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-xxs font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

const PayrollEmployees = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [notification, setNotification] = useState(null);
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);

  const debouncedSearch = useDebounce(search, 500);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };
  
  const { data: employeesData, isLoading, error, refetch } = useQuery({
    queryKey: ['employees', { search: debouncedSearch, page, type: typeFilter }],
    queryFn: async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({
          keyword: debouncedSearch,
          page,
          dataPerPage: 10,
          type: typeFilter,
        });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    enabled: debouncedSearch.length === 0 || debouncedSearch.length > 3,
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });
  
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const getEmployeeTypeBadge = (type) => {
    const colors = {
      'EMPLOYEE': 'bg-green-50 text-green-700 border-green-200',
      'LEARNER': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'ADMIN': 'bg-teal-50 text-teal-700 border-teal-200',
      'SUPER-ADMIN': 'bg-teal-50 text-teal-700 border-teal-200',
      'FINANCE': 'bg-lime-50 text-lime-700 border-lime-200',
      'HR': 'bg-green-50 text-green-700 border-green-200'
    };
    
    return (
      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xxs font-medium ${colors[type] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
        {type?.replace('-', ' ')}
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
    return employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
  };

  const getEmployeeEmail = (employee) => {
    return employee.email || employee.personalDetails?.email || 'No email';
  };

  const getEmployeeId = (employee) => {
    return employee.employeeNumber || employee.personalDetails?.identityNumber || 'N/A';
  };

  const getPosition = (employee) => {
    if (employee.modelType === 'LEARNER') {
      return employee.tradeDescription || employee.position || 'Learner';
    }
    return employee.employmentDetails?.position || employee.position || 'No position';
  };

  const getSalary = (employee) => {
    if (employee.modelType === 'LEARNER') {
      const stipend = employee.employmentDetails?.stipendAmount;
      return typeof stipend === 'number' ? `R${stipend.toLocaleString()}` : 'Not set';
    }
    const salary = employee.employmentDetails?.salary;
    return typeof salary === 'number' ? `R${salary.toLocaleString()}` : 'Not set';
  };

  const getDepartment = (employee) => {
    if (employee.modelType === 'LEARNER') {
      return employee.seta || employee.department || 'Training';
    }
    return employee.employmentDetails?.department || employee.department || 'No department';
  };

  // Access the employee data correctly from the API response
  const employeesArray = employeesData?.users || [];
  const totalEmployees = employeesData?.numUsers || 0;
  const activeEmployees = employeesArray.filter(emp => emp.status === 'ACTIVE').length;
  const departments = new Set(employeesArray.map(emp => getDepartment(emp)).filter(Boolean)).size;
  const learners = employeesArray.filter(emp => emp.modelType === 'LEARNER').length;

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mb-3"></div>
        <p className="text-xs text-gray-500">Loading employees...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-lg bg-red-50 p-3 border border-red-200">
        <div className="flex items-start gap-2">
          <XCircleIcon className="h-4 w-4 text-red-400 shrink-0" />
          <div className="text-xxs text-red-800">{error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-4 p-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className="fixed top-4 right-4 z-50 max-w-sm"
          >
            <div className={`rounded-lg shadow-lg border ${
              notification.type === 'error' 
                ? 'bg-red-50 border-red-200' 
                : 'bg-green-50 border-green-200'
            }`}>
              <div className="p-3 flex items-start gap-2">
                <div className="shrink-0">
                  {notification.type === 'error' ? (
                    <XCircleIcon className="h-4 w-4 text-red-400" />
                  ) : (
                    <CheckCircleIcon className="h-4 w-4 text-green-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xxs font-medium ${
                    notification.type === 'error' ? 'text-red-800' : 'text-green-800'
                  }`}>
                    {notification.message}
                  </p>
                </div>
                <button
                  onClick={() => setNotification(null)}
                  className="shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors"
                >
                  <XCircleIcon className="h-3 w-3 text-gray-500" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-gray-900">Employees</h1>
          <p className="text-xxs text-gray-500 mt-0.5">Manage your workforce and payroll</p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowNewEmployeeModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-xxs font-medium hover:from-green-700 hover:to-emerald-700 transition-all shadow-sm sm:w-auto"
        >
          <PlusIcon className="h-4 w-4" />
          Add Employee
        </motion.button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={UsersIcon} label="Total" value={totalEmployees} color="green" />
        <StatCard icon={CheckCircleIcon} label="Active" value={activeEmployees} color="blue" />
        <StatCard icon={BuildingOfficeIcon} label="Departments" value={departments} color="purple" />
        <StatCard icon={AcademicCapIcon} label="Learners" value={learners} color="amber" />
      </motion.div>

      {/* Search and Filters */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
        <SearchBar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          typeFilter={typeFilter}
          onTypeChange={(value) => {
            setTypeFilter(value);
            setPage(1);
          }}
          onSubmit={handleSearch}
        />
      </motion.div>

      {/* Employee Table */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {employeesArray.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase tracking-wider">
                      ID / Email
                    </th>
                    <th className="px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase tracking-wider">
                      Position / Department
                    </th>
                    <th className="px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase tracking-wider">
                      Salary
                    </th>
                    <th className="px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {employeesArray.map((employee) => (
                    <EmployeeRow
                      key={employee._id}
                      employee={employee}
                      getEmployeeName={getEmployeeName}
                      getEmployeeId={getEmployeeId}
                      getEmployeeEmail={getEmployeeEmail}
                      getPosition={getPosition}
                      getDepartment={getDepartment}
                      getSalary={getSalary}
                      getEmployeeTypeBadge={getEmployeeTypeBadge}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <Pagination
              page={page}
              totalItems={totalEmployees}
              itemsPerPage={10}
              onPageChange={setPage}
              hasNext={employeesArray.length === 10}
            />
          </>
        ) : (
          <EmptyState
            search={search}
            typeFilter={typeFilter}
            onAddClick={() => setShowNewEmployeeModal(true)}
          />
        )}
      </motion.div>

      {/* Modals */}
      <AddEmployee 
        isOpen={showNewEmployeeModal} 
        onClose={() => {
          setShowNewEmployeeModal(false);
          refetch();
        }}
      />
    </motion.div>
  );
};

export default PayrollEmployees;