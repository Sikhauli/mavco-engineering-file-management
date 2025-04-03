import React, { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { BiSolidEdit, BiTrip } from "react-icons/bi";
import { BsSearch } from "react-icons/bs";
import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  LEARNER_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { FaUserTie, FaProjectDiagram, FaTasks, FaBuilding } from "react-icons/fa";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

import { HiOutlineDotsVertical } from "react-icons/hi";
import { MdDelete, MdBlockFlipped } from "react-icons/md";
import { IoEyeOutline } from "react-icons/io5";
import { HiOutlineStatusOnline } from "react-icons/hi";

import { TbLockAccessOff, TbLockAccess } from "react-icons/tb";
import AddLearnerModal from './addLearner'
import AddBulkLearnerModal from './bulkLearners'

import TableComponent from "../../components/table"



const StatCard = ({ description, extraDescription, total, icon, onClick }) => {
  return (
    <div
      onClick={onClick ? onClick : () => console.log("")}
      className="inline-block"
    >
      <div className="h-fit p-2 shadow-none dark:drop-shadow-lg bg-slate-100 dark:bg-gray-800 rounded-xl">
        <div className="flex gap-4 justify-between mb-8">
          <p className="text-2xl font-semibold">{total}</p>
          <div className="text-green-500 bg-gray-700 border border-gray-300 w-8 h-8 rounded-full flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="pt-0 pb-3 text-sm capitalize">
          <p className="text-default-500 ">{description}</p>
        </div>
      </div>
    </div>
  );
};

function index() {

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [openModal, setOpenModal] = useState(false)
  const [usersData, setUsersData] = useState([]);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState([{ blocked: 0, active: 0, pending: 0 }]);
  const [showSearch, setShowSearch] = useState(false);

  const [page, setPage] = useState(1)
  const [data, setData] = useState([])

  const [stats, setStats] = useState([
    {
      total: 0,
      description: "Number Of Learners",
      icon: <BiTrip className="" />,
    },
    {
      total: 0,
      description: "Number Of Learners",
      icon: <BiTrip className="" />,
    },
    {
      total: 0,
      description: "Number Of Learners",
      icon: <BiTrip className="" />,
      extraDescription: <p className="text-danger">Trips</p>,
    },
  ]);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const navigate = useNavigate();
  
  
  const columns = ['ID', 'Learner', 'Race','Editor', 'Action'];
  const tableFormattedData = usersData.map(item => [
    item._id,
    `${item.learnerName} ${item.surname}`,
    item.race,
    `${item?.editor?.firstName} ${item?.editor?.lastName}`,
    
  ]);

  const toggleInviteUserModel = () => {
    setIsModalOpen(!isModalOpen);
  };

  const toggleBulkInviteUserModel = () => {
    setOpenModal(!openModal);
  };

  const fetchUsers = (data) => {
      if (currentUser) {
        dispatch(showLoading());
        API.get(LEARNER_ENDPOINTS.get)
          .then((response) => {
            setUsersData(response.data);
          })
          .catch((error) => {
            enqueueSnackbar(getAxiosError(error), { variant: "error" });
          })
          .finally(() => {
            dispatch(hideLoading());
          });
      }
    };

  // const processCompanies = (users) => {
  //   let active = 0;
  //   let blocked = 0;
  //   let pending = 0;

  //   users.forEach((user) => {
  //     if (user.status === 'ACTIVE') {
  //       active += 1;
  //     } else if(user.status === 'BLOCKED') {
  //       blocked += 1;
  //     } else if (user.status === 'PENDING'){
  //       pending += 1;
  //     }
  //   });

  //   setStatuses({ blocked, active, pending });
  // };

  const cards = [
    { title: 'Total employees', value: usersData?.numUsers, icon: FaUserTie },
    { title: 'Active employees', value: statuses?.active, icon: FaProjectDiagram },
    { title: 'Blocked employees', value: statuses?.blocked, icon: FaTasks },
    { title: 'Pending Employees', value:  statuses?.pending, icon: FaBuilding },
  ]

  const handleUpdateUserStatus = (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    dispatch(showLoading());
    API.patch(`${USER_ENDPOINTS.update}${user?._id}`, { status: newStatus })
      .then(() => {
        fetchUsers()
        enqueueSnackbar(`User status is now ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
        setIsDialogOpen(false); 
      });
  };

  const deleteFile = (id) => {
    confirmAlert({
      title: "DELETE FILE",
      message: "Are you sure you want to do this?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${LEARNER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Successfully deleted!", {
                  variant: "success",
                });
                fetchUsers();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          },
        },
        {
          label: "Cancel",
          onClick: () => {},
        },
      ],
    });
  };

  const onChange = (e) => {
    e?.preventDefault();
    setSearch(e.target.value);
  };

  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

useEffect(() => {
    if (search && search?.length > 2) {
      dispatch(showLoading());
      API.get(
        `${LEARNER_ENDPOINTS.get}?keyword=${search}}`
      )
        .then((response) => {
            // setUsersData(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    } 
  }, [search]);

  return (
    <div className='min-h-screen p-6'>
      <div className="grid grid-cols-3 gap-2 my-8">
        {stats.map((data, i) => {
          return <StatCard key={i} {...data} />;
        })}
      </div>

      <div className='flex justify-between items-center gap-4 mb-8'>
        <div className='flex justify-between gap-4'>
          <button className='flex gap-2 p-2 rounded-lg border border-green-500' onClick={setOpenModal}>
            <FaUserTie className='text-green-500' size={15}/>
            <p className='text-[10px] text-black'>Bulk Add Learners</p>
          </button>
          <div
              className={`flex items-center gap-2 pb-1 mr-1 ease-in duration-200 ${
                showSearch
                  ? "border-b border-green-500"
                  : "border-transparent"
              }`}
            >
              <input
                type="search"
                placeholder="Search by keyword..."
                onChange={onChange}
                className={`outline-none bg-transparent ease-in duration-200 text-gray-400 ${
                  showSearch ? "w-64" : "w-0"
                }`}
              />
              <BsSearch
                onClick={() => setShowSearch((prev) => !prev)}
                className={`text-lg cursor-pointer text-green-500 ${
                  showSearch && "text-green-500"
                }`}
              />
          </div>
        </div>
    
        <div className='flex gap-4'>
          <button className='flex gap-2 p-2 rounded-lg bg-green-500' onClick={() => navigate("/docs/learners/add")}>
            <p className='text-[10px] text-black'>add Learner</p>
          </button>  
          <button disabled className='flex gap-2 p-2 rounded-lg border border-green-500' onClick={setIsModalOpen}>
            <FaUserTie className='text-green-500' size={15}/>
            <p className='text-[10px] text-black'>Invite Learners</p>
          </button>  
        </div> 
      </div>

      <TableComponent 
        columns={columns} 
        data={tableFormattedData}
        pagination={true} 
        deleteFile={deleteFile}
        handleUpdateFileStatus={handleUpdateUserStatus} 
        tableData={usersData.users}  
      />

      <AddLearnerModal 
        isOpen={isModalOpen} 
        setIsOpen={setIsModalOpen} 
        handleOpen={toggleInviteUserModel}
      />

      <AddBulkLearnerModal 
        isOpen={openModal} 
        setIsOpen={setOpenModal} 
        handleOpen={toggleBulkInviteUserModel}
        fetchUsers={fetchUsers}
      />
    </div>
  )
}

export default index
