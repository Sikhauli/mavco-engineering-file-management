import React, { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";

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
import TableComponent from "../../components/table"

function index() {

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [usersData, setUsersData] = useState([]);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState([{ blocked: 0, active: 0, pending: 0 }]);
  
  const [page, setPage] = useState(1)
  const [data, setData] = useState([])

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const navigate = useNavigate();
  
  
  const columns = ['ID', 'Learner', 'Race','Editor', 'Action'];
  console.log("usersData :", usersData)
  const tableFormattedData = usersData.map(item => [
    item._id,
    `${item.learnerName} ${item.surname}`,
    item.race,
    `${item?.editor?.firstName} ${item?.editor?.lastName}`,
    
  ]);

  const toggleInviteUserModel = () => {
    setIsModalOpen(!isModalOpen);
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
            console.log("id :", id)
            API.delete(`${USER_ENDPOINTS.delete}${id}`)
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
        `${USER_ENDPOINTS.get}?keyword=${search}&type=${USER_TYPES[0]}`
      )
        .then((response) => {
            setUsersData(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    } 
  }, [search]);

  return (
    <div className='min-h-screen p-6'>
      
      <div className='flex justify-between items-center gap-4 mb-8'>
        <input
          type="text"
          onChange={onChange}
          placeholder="Search learners"
          className='p-2 border border-green-500 rounded-lg w-1/2 text-gray-700 text-xs'
        />
        <div className='flex gap-4'>
          <button className='flex gap-2 p-2 rounded-lg bg-green-500' onClick={() => navigate("/docs/learners/add")}>
            <p className='text-[10px] text-black'>add Learner</p>
          </button>  
          <button className='flex gap-2 p-2 rounded-lg border border-green-500' onClick={setIsModalOpen}>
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
    </div>
  )
}

export default index
