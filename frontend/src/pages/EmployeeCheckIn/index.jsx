import React, { useEffect, useState } from 'react';

import { 
  API, 
  isAdmin, 
  USER_ENDPOINTS,
  CHECKIN_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../helpers/constants"

// component
import Calendar from '../../components/calender';
import AdminApprovalPanel from '../approvalPanel';

import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

// icons 
import { FaUserTie, FaUsers } from 'react-icons/fa';
import { FiEye, FiEyeOff } from 'react-icons/fi';


function CheckIn() {
  const [statusUpdates, setStatusUpdates] = useState([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);

  // Fetch initial status updates
  const fetchStatusUpdates = async () => {
    try {
      setLoading(true);
      API.get(CHECKIN_ENDPOINTS.get)
      .then((response) => {
        setStatusUpdates(response.data);
      })
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Set up polling for status updates
  useEffect(() => {
    fetchStatusUpdates();
    
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchStatusUpdates, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const toggleAdminPanel = () => {
    setShowAdminPanel(!showAdminPanel);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {isAdmin(currentUser) && (
        <button
          onClick={toggleAdminPanel}
          className="mb-4 p-2 bg-green-500 text-white rounded-full hover:bg-green-600 shadow-md transition-all duration-200 flex items-center justify-center"
          title={showAdminPanel ? "Hide Admin Panel" : "Show Admin Panel"}
        >
          <FaUserTie className="w-5 h-5" />
        </button>
      )}
      
      <h1 className="text-2xl font-bold text-center mb-4 text-black my-8">
        Employee Attendance Check In
      </h1>
      
      {showAdminPanel && isAdmin(currentUser) ? (
        <AdminApprovalPanel />
      ) : (
        <Calendar statusUpdates={statusUpdates} loading={loading} />
      )}
    </div>
  );
}

export default CheckIn;