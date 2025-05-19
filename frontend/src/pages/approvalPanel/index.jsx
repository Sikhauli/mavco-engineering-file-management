import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
    API,
    USER_ENDPOINTS,
    USER_TYPES,
    getAxiosError,
    isAdmin
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

const AdminApprovalPanel = ({ socket }) => {

  const [pendingRequests, setPendingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const fetchPendingRequests = async () => {
    try {
      setIsLoading(true);
      const response = await API.get('/checkin/pending');
      setPendingRequests(response.data);
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      setIsLoading(true);
      await API.patch(`/checkin/${requestId}/${action}`);
      setPendingRequests(prev => prev.filter(req => req._id !== requestId));
    } catch (error) {
      console.error('Error processing request:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {

    if(isAdmin(currentUser)){
      fetchPendingRequests();
    }
    
    // Set up polling for new requests
    const interval = setInterval(fetchPendingRequests, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  if (!isAdmin(currentUser)) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
        <p className='font-bold text-red-500'>This panel is only available for administrators.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Pending Approval Requests
        </h2>
        {notificationCount > 0 && (
          <span className="bg-red-500 text-white text-sm font-bold px-2 py-1 rounded-full">
            {notificationCount}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : pendingRequests.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No pending requests at this time
        </div>
      ) : (
        <div className="space-y-4">
          {pendingRequests.map(request => (
            <div 
              key={request._id} 
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">
                    {request.userName}
                  </h3>
                  <p className="text-gray-600">
                    Requests availability for <span className="font-medium">{format(new Date(request.date), 'MMMM d, yyyy')}</span>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Submitted on {format(new Date(request.createdAt), 'MMM d, h:mm a')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRequestAction(request._id, 'approve')}
                    className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Approve
                  </button>
                  <button
                    onClick={() => handleRequestAction(request._id, 'reject')}
                    className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminApprovalPanel;