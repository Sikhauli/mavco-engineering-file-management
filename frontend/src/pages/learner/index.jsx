import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { BiTrip } from "react-icons/bi";
import { BsSearch, BsPlusLg } from "react-icons/bs";
import { FaUserTie, FaFileImport } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { MdDelete } from "react-icons/md";
import { IoEyeOutline } from "react-icons/io5";
import { TbLockAccessOff, TbLockAccess } from "react-icons/tb";

// Components
import DataTable from "../../components/UsersTable";
import AddLearnerModal from './addLearner';
import AddBulkLearnerModal from './bulkLearners';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

const StatCard = ({ description, total, icon, color = "green", onClick }) => {
  const colors = {
    green: "bg-green-100 text-green-600",
    blue: "bg-blue-100 text-blue-600",
    orange: "bg-orange-100 text-orange-600",
    purple: "bg-purple-100 text-purple-600"
  };

  return (
    <div 
      onClick={onClick || (() => {})}
      className={`p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer ${colors[color]} border border-transparent hover:border-${color}-300`}
    >
      <div className="flex justify-between items-center">
        <div>
          <p className="text-2xl font-bold">{total || 0}</p>
          <p className="text-sm font-medium mt-1 opacity-90">{description}</p>
        </div>
        <div className={`p-3 rounded-full ${colors[color]} bg-opacity-50`}>
          {React.cloneElement(icon, { size: 20 })}
        </div>
      </div>
    </div>
  );
};

function LearnerManagement() {
  // State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [usersData, setUsersData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [statuses] = useState({ blocked: 0, active: 0, pending: 0 });
  const [showSearch, setShowSearch] = useState(false);
  const [filteredData, setFilteredData] = useState([]);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Stats Configuration
  const [stats, setStats] = useState([
    {
      total: 0,
      description: "Total Learners",
      icon: <BiTrip />,
      color: "green"
    },
    {
      total: 0,
      description: "Active Learners",
      icon: <TbLockAccess />,
      color: "blue"
    },
    {
      total: 0,
      description: "Inactive Learners",
      icon: <TbLockAccessOff />,
      color: "orange"
    },
  ]);

  // Table Configuration
  const columns = [
    { 
      key: 'name', 
      label: 'Learner', 
      sortable: true,
      render: (item) => (
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium uppercase mr-3">
            {item.learnerName?.charAt(0)}{item.surname?.charAt(0)}
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {item.learnerName} {item.surname}
              {item.otherNames && ` (${item.otherNames})`}
            </div>
            <div className="text-xs text-gray-500">{item.idNumber}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'trade', 
      label: 'Trade', 
      sortable: true,
      render: (item) => (
        <div>
          <div className="font-medium">{item.tradeDescription}</div>
          <div className="text-xs text-gray-500">{item.seta}</div>
        </div>
      )
    },
    { 
      key: 'demographics', 
      label: 'Demographics',
      render: (item) => (
        <div className="text-sm">
          <div className="flex gap-2">
            <span className="capitalize">{item.gender.toLowerCase()}</span>
            <span>•</span>
            <span className="capitalize">{item.race.toLowerCase()}</span>
          </div>
          <div className="text-xs text-gray-500">{item.municipality}</div>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (item) => {
        const statusColors = {
          ACTIVE: 'bg-green-100 text-green-800',
          PENDING: 'bg-amber-100 text-amber-800',
          INACTIVE: 'bg-gray-100 text-gray-800',
          BLOCKED: 'bg-red-100 text-red-800'
        };
        
        return (
          <div>
            <span className={`px-2.5 py-1 inline-flex text-xs leading-4 font-semibold rounded-full capitalize ${statusColors[item.status] || 'bg-gray-100 text-gray-800'}`}>
              {item.status.toLowerCase()}
            </span>
            {item.agreementCompletionDate && (
              <div className="text-xs text-gray-500 mt-1">
                Ends: {new Date(item.agreementCompletionDate).toLocaleDateString()}
              </div>
            )}
          </div>
        );
      }
    },
  ];

  const rowActions = [
    {
      icon: <IoEyeOutline size={18} />,
      title: 'View Details',
      onClick: (item) => navigate(`/learner/${item._id}`),
      colorClass: 'text-blue-500 hover:text-blue-700'
    },
    // {
    //   icon: (item) => item.status === 'ACTIVE' ? 
    //     <TbLockAccessOff size={18} /> : 
    //     <TbLockAccess size={18} />,
    //   title: (item) => item.status === 'ACTIVE' ? 'Deactivate' : 'Activate',
    //   onClick: (item) => handleUpdateUserStatus(item),
    //   colorClass: (item) => item.status === 'ACTIVE' ? 'text-amber-500 hover:text-amber-700' : 'text-green-500 hover:text-green-700'
    // },
    {
      icon: <MdDelete size={18} />,
      title: 'Delete Learner',
      onClick: (item) => deleteLearner(item._id),
      colorClass: 'text-red-500 hover:text-red-700'
    }
  ];

  // Handlers
  const toggleInviteUserModel = () => setIsModalOpen(!isModalOpen);
  const toggleBulkInviteUserModel = () => setOpenModal(!openModal);

  const fetchUsers = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(LEARNER_ENDPOINTS.get)
        .then((response) => {
          setUsersData(response.data);
          // Update stats when data is fetched
          setStats([
            {
              ...stats[0],
              total: response.data.length
            },
            {
              ...stats[1],
              total: response.data.filter(u => u.status === 'ACTIVE').length
            },
            {
              ...stats[2],
              total: response.data.filter(u => u.status !== 'ACTIVE').length
            }
          ]);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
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

  const deleteLearner = (id) => {
    confirmAlert({
      title: "CONFIRM DELETION",
      message: "Are you sure you want to delete this learner?",
      buttons: [
        {
          label: "Delete",
          className: "bg-red-500",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${LEARNER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Learner deleted successfully!", { variant: "success" });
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
          onClick: () => {}
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };


  // Update this effect to initialize filteredData
  useEffect(() => {
    setFilteredData(usersData);
  }, [usersData]);

  // Search handler - filters existing data
  const handleSearchChange = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);

    if (value === "") {
      setFilteredData(usersData);
    } else {
      const filtered = usersData.filter(learner => {
        return (
          learner.learnerName?.toLowerCase().includes(value) ||
          learner.surname?.toLowerCase().includes(value) ||
          learner.idNumber?.toLowerCase().includes(value) ||
          learner.ofoCode?.toLowerCase().includes(value) ||
          learner.tradeDescription?.toLowerCase().includes(value)
        );
      });
      setFilteredData(filtered);
    }
  };

  // Effects
  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  useEffect(() => {
    if (search && search.length > 2) {
      dispatch(showLoading());
      API.get(`${LEARNER_ENDPOINTS.get}?keyword=${search}`)
        .then((response) => {
          setUsersData(response.data);
          console.log("response data", response.data)
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    } else if (search === "") {
      fetchUsers();
    }
  }, [search]);

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {stats.map((data, i) => (
            <StatCard key={i} {...data} />
          ))}
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Search and Bulk Actions */}
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className={`relative flex items-center transition-all duration-300 ${showSearch ? "w-64" : "w-10"}`}>
                <input
                  type="search"
                  placeholder="Search learners..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className={`py-2 pl-10 pr-4 rounded-lg border border-gray-200 text-green-500 text-xs focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all duration-300 ${
                    showSearch ? "opacity-100 w-full" : "opacity-0 w-0"
                  }`}
                />
                <BsSearch
                  onClick={() => {
                    setShowSearch(!showSearch);
                    if (!showSearch && searchTerm) {
                      handleSearchChange({ target: { value: searchTerm } });
                    }
                  }}
                  className={`absolute left-3 cursor-pointer transition-colors ${
                    showSearch ? "text-green-500" : "text-gray-400 hover:text-gray-500"
                  }`}
                />
                {searchTerm && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setFilteredData(usersData);
                    }}
                    className={`absolute right-3 text-gray-400 justify-end hover:text-gray-600 transition-opacity ${
                      showSearch ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    ✕
                  </button>
                )}
              </div>

              <button 
                onClick={toggleBulkInviteUserModel}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                <FaFileImport className="text-green-500" />
                <span className='text-green-500 text-xs'>Bulk Import</span>
              </button>
            </div>

            {/* Add New Button */}
            <button 
              onClick={() => navigate("/learners/add")}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium w-full md:w-auto justify-center"
            >
              <BsPlusLg size={14} />
              <span className=' text-xs'>Add New Learner</span>
            </button>
          </div>
        </div>

        {/* Main Content - Using our new DataTable */}
        <DataTable
          columns={columns}
          data={filteredData}
          rowActions={rowActions}
          onRowClick={(item) => navigate(`/learner/${item._id}`)}
          enablePagination={true}
          itemsPerPage={10}
        />
      </div>

      {/* Modals */}
      <AddLearnerModal 
        isOpen={isModalOpen} 
        setIsOpen={setIsModalOpen} 
        handleOpen={toggleInviteUserModel}
        fetchUsers={fetchUsers}
      />

      <AddBulkLearnerModal 
        isOpen={openModal} 
        setIsOpen={setOpenModal} 
        handleOpen={toggleBulkInviteUserModel}
        fetchUsers={fetchUsers}
      />
    </div>
  );
}

export default LearnerManagement;