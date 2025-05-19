import React, { useState, useEffect } from 'react';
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

// Components
import TableComponent from "../../components/table";
import AddEmployeeModal from './addEmployee';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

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

function EmployeeManagement() {

  // State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [usersData, setUsersData] = useState({ users: [], numUsers: 0 });
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState({ blocked: 0, active: 0, pending: 0 });

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Stats Cards
  const cards = [
    { 
      title: 'Total Employees', 
      value: usersData?.numUsers, 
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

  // Table Configuration
  const columns = ['ID', 'Name', 'Type', 'Phone', 'Status', 'Actions'];
  const tableFormattedData = usersData?.users?.map(item => [
    item._id,
    `${item.firstName} ${item.lastName}`,
    item.type,
    item.phoneNumber || "N/A",
    item.status?.toLowerCase() || "N/A",
  ]);

  // Handlers
  const toggleModal = () => setIsModalOpen(!isModalOpen);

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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        {/* Stats Cards */}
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

        {/* Action Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Search */}
            <div className="relative w-full md:w-96">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                onChange={handleSearch}
                value={search}
                placeholder="Search employees..."
                className="pl-10 pr-4 py-2 w-full text-xs text-green-500 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
              />
            </div>

            {/* Add Employee Button */}
            <button
              onClick={toggleModal}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors w-full md:w-auto justify-center"
            >
              <FaEnvelope />
              <span className='text-xs'>Invite Employee</span>
            </button>
          </div>
        </div>

        {/* Employees Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <TableComponent 
            columns={columns} 
            data={tableFormattedData}
            pagination={true} 
            deleteFile={deleteEmployee}
            handleUpdateFileStatus={handleUpdateUserStatus} 
            tableData={usersData.users}  
          />
        </div>
      </div>

      {/* Add Employee Modal */}
      <AddEmployeeModal 
        isOpen={isModalOpen} 
        setIsOpen={setIsModalOpen} 
        handleOpen={toggleModal}
        fetchUsers={fetchUsers}
      />
    </div>
  );
}

export default EmployeeManagement;