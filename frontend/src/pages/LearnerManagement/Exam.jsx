import React, { useState, useEffect } from 'react';
import { BsClock, BsCalendar, BsCheckCircle } from 'react-icons/bs';
import { FiUsers } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

import { useTestAccess } from '../../hooks/useTestAccess'

const StudentTestView = () => {
  const [visibleTests, setVisibleTests] = useState(10);
  const [tests, setTests] = useState([]);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleTestAccess } = useTestAccess();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Load more tests when scrolling
  const handleScroll = () => {
    if (window.innerHeight + document.documentElement.scrollTop !== document.documentElement.offsetHeight) return;
    setVisibleTests(prev => Math.min(prev + 10, tests.length));
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchTests = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.getStudentTests)
        .then((response) => {
          setTests(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  useEffect(() => {
    fetchTests();
  }, [currentUser]);

  // Status badge component
  const StatusBadge = ({ status }) => {
    const classes = {
      upcoming: 'bg-blue-100 text-yellow-500',
      completed: 'bg-green-100 text-green-800',
      draft: 'bg-gray-100 text-gray-800'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${classes[status]}`}>
        {status}
      </span>
    );
  };


  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Test Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.slice(0, visibleTests).map(test => {
            // Get the current user's result from the results array
            const userResult = test.results?.find(result => result.student === currentUser._id);
            const status = userResult?.status || test.status;
            console.log("userResult :", test)
            return (
              <div 
                key={test._id}
                role="button"
                tabIndex={0}
                onClick={() => handleTestAccess(test)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && test.status === 'upcoming') navigate(`${test._id}`);
                }}
                className={`relative rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group ${
                  status === 'completed' 
                    ? 'bg-green-50 border border-green-100' 
                    : status === 'upcoming' 
                      ? 'bg-amber-50 border border-amber-100' 
                      : 'bg-gray-50 border border-gray-200'
                }`}
              >
                {/* Status indicator bar */}
                <div className={`absolute top-0 left-0 w-full h-1 
                  ${status === 'completed' ? 'bg-green-500' : 
                    status === 'upcoming' ? 'bg-amber-500' : 
                    'bg-gray-500'}`}
                ></div>
  
                <div className="p-5">
                  {/* Test Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className={`text-sm bold font-semibold capitalize group-hover:text-green-600 transition-colors
                        ${status === 'completed' ? 'text-green-800' : 
                          status === 'upcoming' ? 'text-amber-800' : 
                          'text-gray-800'}`}
                      >
                        {test.title}
                      </h3>
                      <p className={`text-sm capitalize mt-1
                        ${status === 'completed' ? 'text-green-600' : 
                          status === 'upcoming' ? 'text-amber-600' : 
                          'text-gray-500'}`}
                      >
                        {test.subject}
                      </p>
                    </div>
                    <StatusBadge status={status} />
                  </div>
  
                  {/* Test Details */}
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center">
                      <BsCalendar className={`mr-2 ${status === 'completed' ? 'text-green-400' : 
                        status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                      />
                      <span className={`${status === 'completed' ? 'text-green-700' : 
                        status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                      >
                        {new Date(test.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <BsClock className={`mr-2 ${status === 'completed' ? 'text-green-400' : 
                        status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                      />
                      <span className={`${status === 'completed' ? 'text-green-700' : 
                        status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                      >
                        {test.time} (Duration: {test.duration} mins)
                      </span>
                    </div>
                    <div className="flex items-center">
                      <FiUsers className={`mr-2 ${status === 'completed' ? 'text-green-400' : 
                        status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                      />
                      <span className={`${status === 'completed' ? 'text-green-700' : 
                        status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                      >
                        {test.participants} participants
                      </span>
                    </div>
                  </div>
  
                  {/* Description */}
                  {test.description && (
                    <p className={`text-xs mb-4 line-clamp-2
                      ${status === 'completed' ? 'text-green-600' : 
                        status === 'upcoming' ? 'text-amber-600' : 'text-gray-500'}`}
                    >
                      {test.description}
                    </p>
                  )}
  
                  {/* Result for completed tests */}
                  {status === 'completed' && userResult && (
                    <div className={`border-t pt-3 ${status === 'completed' ? 'border-green-100' : 'border-amber-100'}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-green-500 font-medium">Your Score:</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold 
                            ${userResult.score >= test.passingScore ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                        >
                          {userResult.score}% - {userResult.score >= test.passingScore ? 'Pass' : 'Fail'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
  
        {/* Load more indicator */}
        {visibleTests < tests.length && (
          <div className="text-center mt-6">
            <button 
              onClick={() => setVisibleTests(prev => prev + 10)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Load More Tests
            </button>
          </div>
        )}
  
        {/* No tests message */}
        {tests.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
            <svg 
              className="w-12 h-12 text-gray-400 mb-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
              />
            </svg>
            
            <h3 className="text-lg font-medium text-gray-700 mb-2">No tests assigned</h3>
            <p className="text-gray-500 max-w-md mb-4">
              You don't have any upcoming or completed tests at the moment.
            </p>
          </div>
        )}
      </div>
    </div>
  );


};

export default StudentTestView;