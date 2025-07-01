import React, { useEffect, useState } from 'react';

import { 
  API, 
  isAdmin, 
  USER_ENDPOINTS,
  CHECKIN_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../../helpers/constants"

// component
import Calendar from '../../../components/calender';
import AdminApprovalPanel from './approvalPanel';

// Hooks
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// icons 
import { FaUserTie, FaUsers } from 'react-icons/fa';
import { FiEye, FiEyeOff } from 'react-icons/fi';


function CheckIn({ activeTab }) {

  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const currentUser = useSelector((state) => state.user.value);

  const toggleAdminPanel = () => {
    setShowAdminPanel(!showAdminPanel);
  };

  // if (activeTab !== 'clock-in') return null;


  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {isAdmin(currentUser) && (
        <button
          onClick={toggleAdminPanel}
          className=" p-2 bg-green-500 text-white rounded-full hover:bg-green-600 shadow-md transition-all duration-200 flex items-center justify-center"
          title={showAdminPanel ? "Hide Admin Panel" : "Show Admin Panel"}
        >
          <FaUserTie className="w-5 h-5" />
        </button>
      )}
      
      {showAdminPanel && isAdmin(currentUser) ? (
        <AdminApprovalPanel />
      ) : (
        <Calendar />
      )}
    </div>
  );
}

export default CheckIn;