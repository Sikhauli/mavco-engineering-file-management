import React, { useState, useEffect } from 'react';
import AdminLeaveView from '../../../components/Leave/AdminLeaveManagement'
import EmployeeLeaveView from '../../../components/Leave/EmployeeLeaveManagement'
import { useDispatch, useSelector } from "react-redux";
import {isAllowed} from '../../../helpers/constants'

const LeaveManagement = () => {
    const [isAdminView, setIsAdminView] = useState(false);
    const currentUser = useSelector((state) => state.user.value);
  
    return isAllowed(currentUser) ? (
      <AdminLeaveView currentUser={currentUser} switchView={() => setIsAdminView(false)} />
    ) : (
      <EmployeeLeaveView currentUser={currentUser} switchView={() => setIsAdminView(true)} />
    );
  };
  
  export default LeaveManagement;