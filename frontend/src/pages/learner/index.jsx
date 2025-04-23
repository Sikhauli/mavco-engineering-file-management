import React, { useState, useEffect } from 'react';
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
import TableComponent from "../../components/table";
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
  const [search, setSearch] = useState("");
  const [statuses] = useState({ blocked: 0, active: 0, pending: 0 });
  const [showSearch, setShowSearch] = useState(false);
  const [page, setPage] = useState(1);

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
  const columns = ['ID', 'Learner', 'Race', 'Editor', 'Actions'];
  const tableFormattedData = usersData.map(item => [
    item._id,
    `${item.learnerName} ${item.surname}`,
    item.race || "N/A",
    item?.editor ? `${item.editor.firstName} ${item.editor.lastName}` : "System",
  ]);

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

  const handleSearchChange = (e) => {
    e.preventDefault();
    setSearch(e.target.value);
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
                  onChange={handleSearchChange}
                  className={`py-2 pl-10 pr-4 rounded-lg border border-gray-200 text-green-500 text-xs focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition-all duration-300 ${
                    showSearch ? "opacity-100 w-full" : "opacity-0 w-0"
                  }`}
                />
                <BsSearch
                  onClick={() => setShowSearch(!showSearch)}
                  className={`absolute left-3 text-gray-400 cursor-pointer ${
                    showSearch ? "text-green-500" : ""
                  }`}
                />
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

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <TableComponent 
            columns={columns} 
            data={tableFormattedData}
            pagination={true} 
            deleteFile={deleteLearner}
            handleUpdateFileStatus={handleUpdateUserStatus} 
            tableData={usersData}  
          />
        </div>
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