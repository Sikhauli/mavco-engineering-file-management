import React, { useState, useEffect, Fragment, useRef } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { CSVLink } from 'react-csv';

// icons
import { AiOutlineDelete } from "react-icons/ai";
import { TbLockAccessOff, TbLockAccess } from "react-icons/tb";
import { 
  FaUserTie, 
  FaUserCheck, 
  FaUserSlash, 
  FaUserClock,
  FaFileExport,
  FaFileImport
} from "react-icons/fa";
import {
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiMoreHorizontal,
  FiInfo
} from 'react-icons/fi';
import {
  FiSearch,
  FiFilter,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiPause,
  FiPlay,
  FiMoreVertical,
  FiLock,
  FiUnlock,
  FiDownload,
  FiUpload,
  FiPrinter
} from 'react-icons/fi';

// Hooks
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";

// Components
import AddEmployee from './addEmployee';
import EditEmployee from './addEmployee';
import BulkImportModal from './addEmployee';
import EmployeeDetailsModal from './addEmployee';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// Styles
import "react-confirm-alert/src/react-confirm-alert.css";
// import "./employees.css";

const StatCard = ({ title, value, icon, color = "green", onClick }) => {
  const colorClasses = {
    green: "bg-green-50 text-green-600 border-green-100 hover:bg-green-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100",
    red: "bg-red-50 text-red-600 border-red-100 hover:bg-red-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100"
  };

  return (
    <div 
      onClick={onClick}
      className={`flex items-center p-3 rounded-lg border ${colorClasses[color]} shadow-sm transition-all cursor-pointer`}
    >
      <div className={`p-2 rounded-full ${colorClasses[color]} bg-opacity-50 mr-3`}>
        {React.cloneElement(icon, { size: 16 })}
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500">{title}</p>
        <p className="text-lg font-bold">{value || 0}</p>
      </div>
    </div>
  );
};

const EmployeesTab = () => {
  // State Management
  const [usersData, setUsersData] = useState({ users: [], numUsers: 0 });
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState({ blocked: 0, active: 0, pending: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ 
    type: '', 
    status: '',
    department: '',
    dateRange: ''
  });

  // Modal states
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);
  const [showEditEmployeeModal, setShowEditEmployeeModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editEmployee, setEditEmployee] = useState(null);

  // Export refs
  const exportAllRef = useRef(null);
  const exportSingleRef = useRef(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const applyFilters = () => setCurrentPage(1);
  const resetFilters = () => {
    setFilters({ type: '', status: '', department: '', dateRange: '' });
    setCurrentPage(1);
  };

  // Stats Cards - now clickable to filter
  const cards = [
    { 
      title: 'Total Employees', 
      value: usersData?.numUsers - 1, 
      icon: <FaUserTie />, 
      color: "indigo",
      onClick: () => resetFilters()
    },
    { 
      title: 'Active', 
      value: statuses?.active, 
      icon: <FaUserCheck />, 
      color: "green",
      onClick: () => handleFilterChange('status', 'ACTIVE')
    },
    { 
      title: 'Blocked', 
      value: statuses?.blocked, 
      icon: <FaUserSlash />, 
      color: "red",
      onClick: () => handleFilterChange('status', 'BLOCKED')
    },
    { 
      title: 'Pending', 
      value: statuses?.pending, 
      icon: <FaUserClock />, 
      color: "amber",
      onClick: () => handleFilterChange('status', 'PENDING')
    },
  ];

  // Sort functionality
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedEmployees = [...usersData?.users].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Filter and paginate employees
  const filteredEmployees = sortedEmployees
    .filter((e) => e && e.firstName && e.lastName && e.type !== USER_TYPES[3]) // Exclude super admins
    .filter((e) => {
      const fullName = `${e.firstName} ${e.lastName}`.toLowerCase();
      const type = (e.employeeType || '').toLowerCase();
      const dept = (e.department || '').toLowerCase();
      const query = search.toLowerCase();
      return (
        fullName.includes(query) || 
        type.includes(query) || 
        dept.includes(query) ||
        e.employeeNumber?.includes(query)
      );
    })
    .filter((e) =>
      (!filters.type || filters.type === 'All Types' || e.employeeType === filters.type) &&
      (!filters.status || filters.status === 'All Status' || e.status === filters.status || e.situation === filters.status) &&
      (!filters.department || filters.department === 'All Departments' || e.department === filters.department)
    );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  // Fetch users data
  const fetchUsers = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(USER_ENDPOINTS.get)
        .then((response) => {
          setUsersData(response.data);
          processUsers(response.data.users);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  // Process users for stats
  const processUsers = (users = []) => {
    const counts = users.reduce((acc, user) => {
      const status = user.status?.toLowerCase();
      if (status in acc) {
        acc[status] += 1;
      }
      return acc;
    }, { blocked: 0, active: -1, pending: 0 });
    
    setStatuses(counts);
  };

  // Update user status (active/blocked)
  const handleUpdateUserStatus = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    dispatch(showLoading());
    API.patch(`${USER_ENDPOINTS.update}${user?._id}`, { status: newStatus })
      .then(() => {
        fetchUsers();
        enqueueSnackbar(`User status updated to ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  // Delete employee
  const deleteEmployee = (id) => {
    confirmAlert({
      title: "Confirm Employee Deletion",
      message: (
        <div className="space-y-2">
          <p className="text-sm text-gray-700">
            Are you sure you want to delete this employee?
          </p>
          <p className="text-xs text-red-600 font-medium">
            This action cannot be undone and will permanently remove all employee data.
          </p>
        </div>
      ),
      buttons: [
        {
          label: "Cancel",
          className: "px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500",
          onClick: () => {}
        },
        {
          label: "Delete Employee",
          className: "px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${USER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Employee deleted successfully!", { 
                  variant: "success",
                  autoHideDuration: 3000,
                  anchorOrigin: { vertical: 'top', horizontal: 'right' }
                });
                fetchUsers();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { 
                  variant: "error",
                  autoHideDuration: 5000,
                  anchorOrigin: { vertical: 'top', horizontal: 'right' }
                });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          }
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
      overlayClassName: "fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity",
      customUI: ({ onClose }) => (
        <div className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6">
          <div className="sm:flex sm:items-start">
            <div className="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
              <svg
                className="h-6 w-6 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <h3 className="text-lg font-medium leading-6 text-gray-900">
                Delete Employee
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-500">
                  This will permanently remove the employee record from the system.
                  Are you sure you want to continue?
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="inline-flex w-full justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={() => {
                dispatch(showLoading());
                API.delete(`${USER_ENDPOINTS.delete}${id}`)
                  .then(() => {
                    enqueueSnackbar("Employee deleted successfully!", { 
                      variant: "success",
                      autoHideDuration: 3000
                    });
                    fetchUsers();
                    onClose();
                  })
                  .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { 
                      variant: "error",
                      autoHideDuration: 5000
                    });
                  })
                  .finally(() => {
                    dispatch(hideLoading());
                  });
              }}
            >
              Delete
            </button>
            <button
              type="button"
              className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      )
    });
  };

  // Export employee data to CSV
  const prepareExportData = (id = null) => {
    if (id) {
      // Export single employee
      const employee = usersData.users.find(e => e._id === id);
      if (employee) {
        const headers = [
          { label: "Employee ID", key: "employeeNumber" },
          { label: "Full Name", key: "fullName" },
          { label: "Email", key: "email" },
          { label: "Phone", key: "phoneNumber" },
          { label: "Department", key: "department" },
          { label: "Position", key: "position" },
          { label: "Employee Type", key: "employeeType" },
          { label: "Status", key: "status" }
        ];
        
        const data = [{
          ...employee,
          fullName: `${employee.firstName} ${employee.lastName}`
        }];
        
        return { headers, data, filename: `employee_${employee.employeeNumber}.csv` };
      }
    } else {
      // Export all filtered employees
      const headers = [
        { label: "Employee ID", key: "employeeNumber" },
        { label: "First Name", key: "firstName" },
        { label: "Last Name", key: "lastName" },
        { label: "Email", key: "email" },
        { label: "Phone", key: "phoneNumber" },
        { label: "Department", key: "department" },
        { label: "Position", key: "position" },
        { label: "Employee Type", key: "employeeType" },
        { label: "Status", key: "status" },
        { label: "Join Date", key: "joinDate" }
      ];
      
      return { headers, data: filteredEmployees, filename: "employees_export.csv" };
    }
    return null;
  };

  const handleExport = (id = null) => {
    if (id) {
      exportSingleRef.current?.link.click();
    } else {
      exportAllRef.current?.link.click();
    }
  };

  // Effects
  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  // Get unique departments for filter dropdown
  const departments = [...new Set(usersData.users.map(user => user.department).filter(Boolean))];

  // Prepare export data
  const exportAllData = prepareExportData();
  const exportSingleData = selectedEmployee ? prepareExportData(selectedEmployee._id) : null;

  return (
    <div className="space-y-4 p-4 bg-gray-50">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((card, index) => (
          <StatCard 
            key={index}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
            onClick={card.onClick}
          />
        ))}
      </div>

      {/* Controls Section */}
      <div className="bg-white p-3 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-3">
          <div className="relative w-full md:w-80">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1 border rounded px-3 py-1.5 text-xs transition-colors ${
                showFilters 
                  ? 'bg-green-600 text-white border-green-600' 
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <FiFilter size={12} />
              <span className='text-xs'>Filters</span>
            </button>

            <Menu as="div" className="relative">
              <Menu.Button className="flex items-center gap-1 bg-white border border-gray-200 rounded px-3 py-1.5 text-gray-700 hover:bg-gray-50 text-xs">
                <FiMoreVertical size={12} />
                <span className='text-xs'>More</span>
              </Menu.Button>
              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 z-10 mt-1 w-40 origin-top-right rounded bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="py-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => handleExport()}
                          className={`${
                            active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                          } flex w-full items-center px-3 py-1.5 text-xs`}
                        >
                          <FaFileExport className="mr-2 text-xs text-indigo-500" />
                          Export All
                        </button>
                      )}
                    </Menu.Item>
                  </div>
                </Menu.Items>
              </Transition>
            </Menu>

            <button
              onClick={() => setShowNewEmployeeModal(true)}
              className="flex items-center gap-1 bg-green-600 rounded px-3 py-1.5 text-white hover:bg-green-700 text-xs transition-colors"
            >
              <FiPlus size={12} />
              <span className='text-xs'>Add</span>
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-gray-50 p-3 rounded grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
              <select
                className="w-full text-gray-700 text-xs p-1.5 border border-gray-200 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <option value="">All Types</option>
                <option value="PERMANENT">Permanent</option>
                <option value="CONTRACT">Contract</option>
                <option value="PART_TIME">Part-time</option>
                <option value="INTERN">Intern</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
              <select
                className="w-full text-gray-700 text-xs p-1.5 border border-gray-200 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="On Leave">On Leave</option>
                <option value="Terminated">Terminated</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
              <select
                className="w-full text-gray-700 text-xs p-1.5 border border-gray-200 rounded focus:ring-1 focus:ring-green-500 focus:border-green-500"
                value={filters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 bg-red-500 rounded text-white hover:text-gray-200 hover:bg-red-600  text-xs transition-colors"
              >
                <span className='text-xs'>Reset</span>
              </button>
              <button
                onClick={applyFilters}
                className="flex items-center gap-1 bg-green-600 rounded text-white hover:bg-green-700 text-xs transition-colors"
              >
                <span className='text-xs'>Apply</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  { key: 'employeeNumber', label: 'ID', sortable: true },
                  { key: 'firstName', label: 'Name', sortable: true },
                  { key: 'department', label: 'Dept', sortable: true },
                  { key: 'position', label: 'Position', sortable: true },
                  { key: 'employeeType', label: 'Type', sortable: true },
                  { key: 'email', label: 'Email' },
                  { key: 'status', label: 'Status', sortable: true },
                  { label: 'Actions' }
                ].map((column) => (
                  <th
                    key={column.key || column.label}
                    scope="col"
                    className={`px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                      column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                    }`}
                    onClick={() => column.sortable && requestSort(column.key)}
                  >
                    <div className="flex items-center">
                      {column.label}
                      {column.sortable && (
                        <span className="ml-0.5 text-xxs">
                          {sortConfig.key === column.key ? (
                            sortConfig.direction === 'asc' ? '↑' : '↓'
                          ) : '↕'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedEmployees.map((employee) => (
                <tr key={employee._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                    {employee.employeeNumber || '-'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium uppercase text-xs">
                        {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                      </div>
                      <div className="ml-2">
                        <div className="text-xs font-medium text-gray-900 capitalize">
                          {employee.firstName} {employee.lastName}
                        </div>
                        <div className="text-xs text-gray-500">{employee.phoneNumber || '-'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                    {employee.department || '-'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                    {employee.jobTitle || '-'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                    {employee.employeeType || '-'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                    {employee.email || '-'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full capitalize ${
                      employee.status === 'ACTIVE' 
                        ? 'bg-green-100 text-green-800' 
                        : employee.status === 'BLOCKED' 
                          ? 'bg-red-100 text-red-800' 
                          : employee.status === 'PENDING' 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-gray-100 text-gray-800'
                    }`}>
                      {employee.status.toLowerCase() || '-'}
                    </span>
                  </td>
                  <td className="py-2 whitespace-nowrap text-right text-xs font-medium">
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => navigate(`/employee/${employee._id}`)}
                        className="text-indigo-600 hover:text-indigo-900 rounded hover:bg-indigo-50 transition-colors"
                        title="View Details"
                      >
                        <FiEye className="h-3 w-3" />
                      </button>

                      <button
                        onClick={() => deleteEmployee(employee._id) }
                        className="text-emerald-600 hover:text-emerald-900 rounded hover:bg-emerald-50 transition-colors"
                        title="Edit"
                      >
                        <AiOutlineDelete className="h-3 w-3 text-red-500" />
                      </button>

                      <button
                        onClick={() => handleUpdateUserStatus(employee)}
                        className={`p-1 rounded transition-colors ${
                          employee.status === 'ACTIVE' 
                            ? 'text-green-600 hover:text-green-900 hover:bg-green-50'
                            : 'text-red-500 hover:text-red-700 hover:bg-amber-50' 
                        }`}
                        title={employee.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      >
                        {employee.status === 'ACTIVE' ? (
                          <TbLockAccess className="h-3 w-3" />
                        ) : (
                          <TbLockAccessOff className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedEmployees.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-3 py-4 text-center text-xs text-gray-500">
                    No employees found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-lg shadow-xs border border-gray-100">
        <div className="mb-2 sm:mb-0 flex items-center">
          <FiInfo className="text-gray-400 mr-2 text-xs" />
          <p className="text-xs text-gray-600">
            Showing <span className="font-medium text-gray-800">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
            <span className="font-medium text-gray-800">
              {Math.min(currentPage * itemsPerPage, filteredEmployees.length)}
            </span>{' '}
            of <span className="font-medium text-gray-800">{filteredEmployees.length}</span> results
          </p>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center"
            title="First page"
          >
            <FiChevronsLeft className="mr-1 text-xs" />
            <span className='text-xs'>First</span>
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center"
            title="Previous page"
          >
            <FiChevronLeft className="mr-1 text-xs" />
            <span className='text-xs'>Prev</span>
          </button>
          
          {/* Page numbers with ellipsis */}
          {totalPages > 1 && (
            <div className="flex space-x-1">
              {currentPage > 2 && (
                <button
                  className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-700 bg-white"
                  disabled
                >
                  <FiMoreHorizontal className="text-xs" />
                </button>
              )}
              
              {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 3) {
                  pageNum = i + 1;
                } else if (currentPage <= 2) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 1) {
                  pageNum = totalPages - 2 + i;
                } else {
                  pageNum = currentPage - 1 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1.5 border rounded-md text-xs font-medium ${
                      pageNum === currentPage
                        ? 'bg-green-500 text-white border-green-500 shadow-sm'
                        : 'border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              {currentPage < totalPages - 1 && (
                <button
                  className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-700 bg-white"
                  disabled
                >
                  <FiMoreHorizontal className="text-xs" />
                </button>
              )}
            </div>
          )}
          
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-900 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center"
            title="Next page"
          >
            <span className='text-xs'>Next</span>
            <FiChevronRight className="ml-1 text-xs" />
          </button>
          <button
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1.5 border border-gray-200 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center"
            title="Last page"
          >
            <span className='text-xs'>Last</span>
            <FiChevronsRight className="ml-1 text-xs" />
          </button>
        </div>
      </div>

      {/* Modals */}
      <AddEmployee 
        isOpen={showNewEmployeeModal} 
        onClose={() => setShowNewEmployeeModal(false)}
        onSuccess={() => {
          fetchUsers();
          setShowNewEmployeeModal(false);
        }}
      />
      
      {editEmployee && (
        <EditEmployee 
          isOpen={showEditEmployeeModal}
          employee={editEmployee}
          onClose={() => {
            setShowEditEmployeeModal(false);
            setEditEmployee(null);
          }}
          onSuccess={() => {
            fetchUsers();
            setShowEditEmployeeModal(false);
            setEditEmployee(null);
          }}
        />
      )}
      {selectedEmployee && (
        <EmployeeDetailsModal 
          isOpen={showDetailsModal}
          employee={selectedEmployee}
          onClose={() => {
            setShowDetailsModal(false);
            setSelectedEmployee(null);
          }}
          onStatusChange={() => {
            fetchUsers();
            setShowDetailsModal(false);
            setSelectedEmployee(null);
          }}
        />
      )}
      
      {/* Hidden CSV export links */}
      {exportAllData && (
        <CSVLink
          data={exportAllData.data}
          headers={exportAllData.headers}
          filename={exportAllData.filename}
          className="hidden"
          ref={exportAllRef}
        />
      )}
      
      {exportSingleData && (
        <CSVLink
          data={exportSingleData.data}
          headers={exportSingleData.headers}
          filename={exportSingleData.filename}
          className="hidden"
          ref={exportSingleRef}
        />
      )}
    </div>
  );
};

export default EmployeesTab;