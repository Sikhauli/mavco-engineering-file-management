import React, { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom';

import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { CiEdit } from "react-icons/ci";
import { FaArrowLeft } from "react-icons/fa";

import EmloyeeProfile from '../employeeProfile/index'

function Personal() {

  const [open, setOpen] = useState(false);
  const [user, setUser] = useState([]);

  const handleOpen = () => setOpen(!open);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

    useEffect(() => {
      setUser(currentUser)
    }, [currentUser])
    

    return (
       <>
        < EmloyeeProfile user={user}/>
       </>
      );
    }
    

export default Personal