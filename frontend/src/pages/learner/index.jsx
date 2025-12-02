import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { BsSearch, BsPlusLg, BsThreeDotsVertical } from "react-icons/bs";
import { FaFileImport } from "react-icons/fa";
import { FiUsers, FiUserCheck, FiUserX, FiAward, FiUserMinus, FiChevronRight } from "react-icons/fi";
import { MdDelete } from "react-icons/md";
import { IoEyeOutline } from "react-icons/io5";
import { CgExport } from "react-icons/cg";

// Components
import DataTable from "../../components/UsersTable";
import AddLearnerModal from './modals/addLearner';
import AddBulkLearnerModal from './modals/bulkLearners';
import DropdownMenu from '../../components/TableDropdownMenu'

// Helpers
import {
  API,
  USER_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

const StatCard = ({ description, total, icon, color = "green", onClick, statusFilter, isActive }) => {
  const colors = {
    green: {
      bg: "bg-green-50",
      text: "text-green-600",
      hover: "hover:bg-green-50",
      border: "border-green-200",
      hoverBorder: "hover:border-green-300",
      iconBg: "bg-green-100"
    },
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      hover: "hover:bg-blue-50",
      border: "border-blue-200",
      hoverBorder: "hover:border-blue-300",
      iconBg: "bg-blue-100"
    },
    orange: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      hover: "hover:bg-orange-50",
      border: "border-orange-200",
      hoverBorder: "hover:border-orange-300",
      iconBg: "bg-orange-100"
    },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      hover: "hover:bg-purple-50",
      border: "border-purple-200",
      hoverBorder: "hover:border-purple-300",
      iconBg: "bg-purple-100"
    },
    red: {
      bg: "bg-red-50",
      text: "text-red-600",
      hover: "hover:bg-red-50",
      border: "border-red-200",
      hoverBorder: "hover:border-red-300",
      iconBg: "bg-red-100"
    }
  };

  const colorScheme = colors[color] || colors.green;

  return (
    <div 
      onClick={() => onClick?.(statusFilter)}
      className={`
        p-5 rounded-xl border ${colorScheme.border} ${colorScheme.bg} 
        transition-all duration-300 cursor-pointer 
        ${colorScheme.hover} ${colorScheme.hoverBorder}
        hover:shadow-md hover:-translate-y-1
        flex flex-col justify-between h-full
        ${isActive ? "ring-2 ring-green-500" : ""}
      `}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className={`text-3xl font-bold ${colorScheme.text}`}>{total || 0}</p>
          <p className="text-sm font-medium mt-2 text-gray-600">{description}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorScheme.iconBg} ${colorScheme.text}`}>
          {React.cloneElement(icon, { size: 20 })}
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-500 font-medium flex items-center">
          <span>View details</span>
          <FiChevronRight className="ml-1" size={12} />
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
  const [showSearch, setShowSearch] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Handlers
  const toggleInviteUserModel = () => setIsModalOpen(!isModalOpen);
  const toggleBulkInviteUserModel = () => setOpenModal(!openModal);

  // Stats Configuration
  const [stats, setStats] = useState([
    {
      total: 0,
      description: "Total Learners",
      icon: <FiUsers />,
      color: "green",
      statusFilter: null
    },
    {
      total: 0,
      description: "Active Learners",
      icon: <FiUserCheck />,
      color: "blue",
      statusFilter: "ACTIVE"
    },
    {
      total: 0,
      description: "Complete Learners",
      icon: <FiAward />,
      color: "purple",
      statusFilter: "COMPLETE"
    },
    {
      total: 0,
      description: "Dropped Out Learners",
      icon: <FiUserMinus />,
      color: "red",
      statusFilter: "DROPPED-OUT"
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
        const statusConfig = {
          ACTIVE: {
            label: 'Active',
            color: 'bg-green-100 text-green-800',
            dotColor: 'bg-green-500'
          },
          PENDING: {
            label: 'Pending',
            color: 'bg-amber-100 text-amber-800',
            dotColor: 'bg-amber-500'
          },
          BLOCKED: {
            label: 'Blocked',
            color: 'bg-red-100 text-red-800',
            dotColor: 'bg-red-500'
          },
          'DROPPED-OUT': {
            label: 'Dropped Out',
            color: 'bg-gray-100 text-gray-800',
            dotColor: 'bg-red-500'
          },
          COMPLETE: {
            label: 'Complete',
            color: 'bg-blue-100 text-blue-800',
            dotColor: 'bg-blue-500'
          }
        };
        
        const config = statusConfig[item.status] || { 
          label: item.status, 
          color: 'bg-gray-100 text-gray-800',
          dotColor: 'bg-gray-500'
        };
        
        return (
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.color}">
              <span className={`w-2 h-2 rounded-full mr-2 ${config.dotColor}`}></span>
              {config.label}
            </div>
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
      icon: (item) => (
        <DropdownMenu 
          item={item}
          onView={(item) => navigate(`/learners/${item._id}`)}
          onDelete={deleteLearner}
          onStatusChange={handleUpdateUserStatus}
        />
      ),
      title: 'Menu',
      onClick: () => {},
      colorClass: 'text-blue-500 hover:text-blue-700'
    },
  ];

  const handlePageChange = (page) => {
    fetchUsers(page);
  };
  
  const handleReload = () => {
    fetchUsers(currentPage);
  };

  const fetchUsers = (page = 1) => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(LEARNER_ENDPOINTS.get, {
        params: {
          page: page,
          dataPerPage: 20 // or your desired items per page
        }
      })
        .then((response) => {
          setUsersData(response.learners);
          setTotalUsers(response.numLearners);
          setCurrentPage(page)
          // Update stats when data is fetched
          setStats([
            {
              ...stats[0],
              total: response.numLearners
            },
            {
              ...stats[1],
              total: response.learners.filter(u => u.status === 'ACTIVE').length
            },
            {
              ...stats[2],
              total: response.learners.filter(u => u.status === 'COMPLETE').length
            },
            {
              ...stats[3],
              total: response.learners.filter(u => u.status === 'DROPPED-OUT').length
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

  const handleUpdateUserStatus = (user, newStatus) => {
    dispatch(showLoading());
    API.patch(`${LEARNER_ENDPOINTS.update}${user?._id}`, { status: newStatus })
      .then(() => {
        fetchUsers();
        enqueueSnackbar(`Learner status updated to ${newStatus.replace('-', ' ').toLowerCase()}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  const deleteLearner = (item) => {
    confirmAlert({
      title: "CONFIRM DELETION",
      message: "Are you sure you want to delete this learner?",
      buttons: [
        {
          label: "Delete",
          className: "bg-red-500",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${LEARNER_ENDPOINTS.delete}${item._id}`)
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

  const exportLearnersToExcel = () => {
    API.get(LEARNER_ENDPOINTS.export, {
      responseType: 'blob',
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'MAVCO_APPRENTICESHIP.xlsx');
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    })
    .catch(error => {
      console.error('Export failed:', error);
    });
  };

  // useEffect to initialize filteredData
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

  const handleCardClick = (statusFilter) => {
    setSelectedStatus(statusFilter);
    if (!statusFilter) {
      setFilteredData(usersData);
    } else {
      const filtered = usersData.filter(user => user.status === statusFilter);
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
          setUsersData(response);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 mb-8">
          {stats.map((data, i) => (
            <StatCard 
              key={i} 
              {...data}
              onClick={handleCardClick} 
              isActive={selectedStatus === data.statusFilter}
            />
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
                className="flex items-center gap-2 px-4 py-2 bg-white border border-green-500 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                <FaFileImport className="text-green-500" />
                <span className='text-green-500 text-xs'>Bulk Import</span>
              </button>
              <button 
                onClick={exportLearnersToExcel}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-green-500 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                <CgExport className="text-green-500" />
                <span className='text-green-500 text-xs'>Exports Learners</span>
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
          totalItems={totalUsers}
          currentPage={currentPage}
          rowActions={rowActions}
          onPageChange={handlePageChange}
          onReload={handleReload}
          isLoading={isLoading}
          onRowClick={(item) => navigate(`/learners/${item._id}`)}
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





