import React, { useState, useEffect } from 'react';

import {
  FiSearch,
  FiFilter,
  FiPlus,
  FiEdit2,
  FiTrash2,
} from 'react-icons/fi';
import { BsThreeDotsVertical } from 'react-icons/bs';

// Hooks
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";

import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  FaUserTie, 
  FaUserCheck, 
  FaUserSlash, 
  FaUserClock,
  FaSearch,
  FaPlus,
  FaEnvelope
} from "react-icons/fa";

// Helpers
import {
  API,
  USER_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";


const StatCard = ({ title, value, icon, color = "green" }) => {
  const colorClasses = {
    green: "bg-green-50 text-green-600 border-green-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    red: "bg-red-50 text-red-600 border-red-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100"
  };

  return (
    <div className={`flex items-center p-4 rounded-lg border ${colorClasses[color]} shadow-sm`}>
      <div className={`p-3 rounded-full ${colorClasses[color]} bg-opacity-50 mr-4`}>
        {React.cloneElement(icon, { size: 20 })}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value || 0}</p>
      </div>
    </div>
  );
};


const EmployeesTab = ({
  employees,
  setShowNewEmployeeModal,
  onEdit,
  onDelete,
  onMore,
}) => {

  // State Management
  const [usersData, setUsersData] = useState({ users: [], numUsers: 0 });
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState({ blocked: 0, active: 0, pending: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ type: '', status: '' });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const applyFilters = () => setCurrentPage(1);
  const resetFilters = () => {
    setFilters({ type: '', status: '' });
    setCurrentPage(1);
  };

  // Stats Cards
  const cards = [
    { 
      title: 'Total Employees', 
      value: usersData?.numUsers - 1, 
      icon: <FaUserTie />, 
      color: "blue" 
    },
    { 
      title: 'Active', 
      value: statuses?.active, 
      icon: <FaUserCheck />, 
      color: "green" 
    },
    { 
      title: 'Blocked', 
      value: statuses?.blocked, 
      icon: <FaUserSlash />, 
      color: "red" 
    },
    { 
      title: 'Pending', 
      value: statuses?.pending, 
      icon: <FaUserClock />, 
      color: "amber" 
    },
  ];

  const filteredEmployees = usersData?.users
    .filter((e) => e && e.firstName && e.lastName)
    .filter((e) => {
      const fullName = `${e.firstName} ${e.lastName}`.toLowerCase();
      const type = (e.employeeType || '').toLowerCase();
      const query = search.toLowerCase();
      return fullName.includes(query) || type.includes(query);
    })
    .filter((e) =>
      (!filters.type || filters.type === 'All Types' || e.employeeType === filters.type) &&
      (!filters.status || filters.status === 'All Status' || e.status === filters.status || e.situation === filters.status)
    );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);


  const fetchUsers = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(USER_ENDPOINTS.get)
        .then((response) => {
          const nonSuperAdmins = response?.data?.users?.filter(user => user.type !== USER_TYPES[3]);
          setUsersData({ ...response.data, users: nonSuperAdmins });
          processUsers(nonSuperAdmins);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const processUsers = (users = []) => {
    const counts = users.reduce((acc, user) => {
      const status = user.status?.toLowerCase();
      if (status in acc) {
        acc[status] += 1;
      }
      return acc;
    }, { blocked: 0, active: 0, pending: 0 });
    
    setStatuses(counts);
  };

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

  const deleteEmployee = (id) => {
    confirmAlert({
      title: "Confirm Deletion",
      message: "Are you sure you want to delete this employee?",
      buttons: [
        {
          label: "Delete",
          className: "bg-red-500 hover:bg-red-600",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${USER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Employee deleted successfully!", { variant: "success" });
                fetchUsers();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          }
        },
        {
          label: "Cancel",
          className: "bg-gray-500 hover:bg-gray-600"
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const value = e.target.value;
    setSearch(value);

    if (value.length > 2 || value.length === 0) {
      dispatch(showLoading());
      API.get(`${USER_ENDPOINTS.get}?keyword=${value}&type=${USER_TYPES[1]}`)
        .then((response) => {
          setUsersData(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    }
  };

  // Effects
  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, index) => (
          <StatCard 
            key={index}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>

      <div className="flex justify-between items-center">
        <div className="relative w-96">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 text-gray-500 text-xs py-2 w-full bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            <FiFilter />
            <span className='text-xs'>Filters</span>
          </button>

          <button
            onClick={() => setShowNewEmployeeModal(true)}
            className="flex items-center gap-2 bg-green-500 rounded-lg px-4 py-2 text-white hover:bg-green-700"
          >
            <FiPlus />
            <span className='text-xs'>Add Employee</span>
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white p-4 rounded-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              className="w-full text-gray-500 text-xs p-2 border border-gray-200 rounded-md"
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="PERMANENT">PERMANENT</option>
              <option value="CONTRACT">CONTRACT</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full text-gray-500 text-xs p-2 border border-gray-200 rounded-md"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Status</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={resetFilters}
              className="px-3 py-2 bg-green-100 rounded-md text-gray-700 hover:bg-gray-200"
            >
              Reset
            </button>
            <button
              onClick={applyFilters}
              className="px-3 py-2 bg-green-600 rounded-md text-white hover:bg-indigo-700"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Employee Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Employee', 'Type', 'Email', 'Phone', 'Status', 'Actions'].map((col) => (
                <th
                  key={col}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedEmployees.map((employee) => (
              <tr key={employee._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                      {employee.firstName?.charAt(0)}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {employee.firstName} {employee.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{employee.employeeNumber}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 capitalize">{employee.employeeType || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{employee.email || '-'}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{employee.phoneNumber || '-'}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {employee.situation || employee.status || '-'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm font-medium">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => navigate(`/employee/${employee._id}`)} className="text-indigo-600 hover:text-indigo-900">
                      View
                    </button>
                    <button onClick={() => deleteEmployee(employee._id)} className="text-red-600 hover:text-red-900">
                      <FiTrash2 />
                    </button>
                    <button onClick={() => onMore(employee)} className="text-gray-400 hover:text-gray-600">
                      <BsThreeDotsVertical />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginatedEmployees.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <p className="text-sm text-gray-500">
          Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredEmployees.length)} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredEmployees.length)} of {filteredEmployees.length} entries
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1 border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={currentPage === 1}
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 border rounded-md ${
                page === currentPage
                  ? 'bg-green-500 text-white border-green-600'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1 border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeesTab;
