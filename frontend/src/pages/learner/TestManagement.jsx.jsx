import React, { useState, useEffect } from 'react';
import { BsThreeDotsVertical, BsPlus, BsClock, BsPencil, BsTrash, BsCalendar, BsCheckCircle, BsArrowCounterclockwise } from 'react-icons/bs';
import { FiUsers } from 'react-icons/fi';
import { FaPlus } from 'react-icons/fa';

import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// modals 
import TestEditorModal from './modals/TestEditorModal'

// Helpers
import {
  API,
  USER_ENDPOINTS,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";


const TestManagement = () => {

  const [visibleTests, setVisibleTests] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tests, setTests] = useState([])

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    date: '',
    time: '',
    duration: 60,
    description: '',
    status: 'upcoming'
  });

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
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

  const fetchTest = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.get)
        .then((response) => {
          setTests(response.data)
          console.log(response.data)
        })
      .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        }
      );
    }
  };

  // Effects
  useEffect(() => {
    fetchTest();
  }, [currentUser]);

  const handleDelete = () => {
    setTests(tests.filter(t => t._id !== currentTest._id));
  };

  // When opening modal to edit:
  const handleEdit = (test) => {
    setCurrentTest(test);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // When creating new test:
  const handleCreate = () => {
    setCurrentTest(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Update test status (active/blocked)
  const changeStatus = (id, newStatus) => {
    dispatch(showLoading());
    API.patch(`${EXAM_ENDPOINTS.update}${id}`, { status: newStatus })
      .then(() => {
        fetchTest();
        enqueueSnackbar(`Test status updated to ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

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

  // Action dropdown component
  const TestActions = ({ test }) => {
    const [isOpen, setIsOpen] = useState(false);
  
    return (
      <div className="relative">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(!isOpen);
          }}
          className="text-gray-400 hover:text-gray-600 p-1"
        >
          <BsThreeDotsVertical />
        </button>
        
        {isOpen && (
          <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
            <div className="py-1">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleEdit(test);
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
              >
                <BsPencil className="mr-2" /> Edit
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  confirmAlert({
                    title: 'Confirm Delete',
                    message: 'Are you sure you want to delete this test?',
                    buttons: [
                      {
                        label: 'Delete',
                        onClick: () => {
                          API.delete(`${EXAM_ENDPOINTS.delete}${test._id}`)
                            .then(() => {
                              enqueueSnackbar('Test deleted successfully', { variant: "success" });
                              fetchTest();
                            })
                            .catch(error => {
                              enqueueSnackbar('Failed to delete test', { variant: "error" });
                            });
                        }
                      },
                      {
                        label: 'Cancel',
                        onClick: () => {}
                      }
                    ]
                  });
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
              >
                <BsTrash className="mr-2" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
  

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-lg font-bold text-gray-800">Test Management</h1>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border text-green-500 border-green-500 rounded-lg hover:bg-green-500 hover:text-gray-500 transition-colors font-medium"
          >
            <BsPlus />
            <span className='text-xs'>Add Test</span>
          </button>
        </div>

        {/* Test Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.slice(0, visibleTests).map(test => (
            <div 
              key={test._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`exam/${test._id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`exam/${test._id}`);
              }}
              className={`relative rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group
                ${test.status === 'completed' ? 'bg-green-50 border border-green-100' : 
                  test.status === 'upcoming' ? 'bg-amber-50 border border-amber-100' : 
                  'bg-gray-50 border border-gray-200'}`}
            >
              {/* Status indicator bar */}
              <div className={`absolute top-0 left-0 w-full h-1 
                ${test.status === 'completed' ? 'bg-green-500' : 
                  test.status === 'upcoming' ? 'bg-amber-500' : 
                  'bg-gray-500'}`}
              ></div>

              <div className="p-5">
                {/* Test Header */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className={`text-sm bold font-semibold capitalize group-hover:text-green-600 transition-colors
                      ${test.status === 'completed' ? 'text-green-800' : 
                        test.status === 'upcoming' ? 'text-amber-800' : 
                        'text-gray-800'}`}
                    >
                      {test.title}
                    </h3>
                    <p className={`text-sm capitalize mt-1
                      ${test.status === 'completed' ? 'text-green-600' : 
                        test.status === 'upcoming' ? 'text-amber-600' : 
                        'text-gray-500'}`}
                    >
                      {test.subject}
                    </p>
                  </div>
                  <StatusBadge status={test.status} />
                </div>

                {/* Test Details */}
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center">
                    <BsCalendar className={`mr-2 ${test.status === 'completed' ? 'text-green-400' : 
                      test.status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                    />
                    <span className={`${test.status === 'completed' ? 'text-green-700' : 
                      test.status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                    >
                      {new Date(test.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <BsClock className={`mr-2 ${test.status === 'completed' ? 'text-green-400' : 
                      test.status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                    />
                    <span className={`${test.status === 'completed' ? 'text-green-700' : 
                      test.status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                    >
                      {test.time} (Duration: {test.duration} mins)
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FiUsers className={`mr-2 ${test.status === 'completed' ? 'text-green-400' : 
                      test.status === 'upcoming' ? 'text-amber-400' : 'text-gray-400'}`} 
                    />
                    <span className={`${test.status === 'completed' ? 'text-green-700' : 
                      test.status === 'upcoming' ? 'text-amber-700' : 'text-gray-600'}`}
                    >
                      {test.participants} participants
                    </span>
                  </div>
                </div>

                {/* Description */}
                {test.description && (
                  <p className={`text-xs mb-4 line-clamp-2
                    ${test.status === 'completed' ? 'text-green-600' : 
                      test.status === 'upcoming' ? 'text-amber-600' : 'text-gray-500'}`}
                  >
                    {test.description}
                  </p>
                )}

                {/* Actions */}
                <div className={`flex justify-between items-center border-t pt-3
                  ${test.status === 'completed' ? 'border-green-100' : 
                  test.status === 'upcoming' ? 'border-amber-100' : 'border-gray-200'}`}
                >
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      changeStatus(test._id, test.status === 'draft' ? 'upcoming' : 'draft');
                    }}
                    deactivate={test.status === 'completed'}
                    className={`px-3 py-1 text-xs rounded-full flex items-center transition-colors
                      ${test.status === 'draft' ? 
                        'bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300' : 
                        'bg-amber-100 text-amber-800 hover:bg-amber-200'}`}
                  >
                    {test.status === 'draft' ? (
                      <>
                        <BsArrowCounterclockwise className="mr-1" size={12} />
                        Reopen
                      </>
                    ) : (
                      <>
                        <BsCheckCircle className="mr-1" size={12} />
                        Draft
                      </>
                    )}
                  </button>
                  <TestActions test={test} />
                </div>
              </div>
            </div>
          ))}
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
            {/* Optional icon */}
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
            
            <h3 className="text-lg font-medium text-gray-700 mb-2">No tests found</h3>
            <p className="text-gray-500 max-w-md mb-4">
              You haven't created any tests yet. Get started by creating your first assessment.
            </p>
            
            {/* Optional create button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <FaPlus className="-ml-1 mr-2 h-5 w-5" />
              Create New Test
            </button>
            
            {/* Optional alternative actions */}
            <div className="mt-4 text-sm text-gray-500">
              or <button className="text-green-600 hover:text-green-500 font-medium">import from file</button>
            </div>
          </div>
        )}

        {/* Create/Edit Test Modal */}
        <TestEditorModal
          isOpen={isModalOpen}
          handleClose={() => {
            setIsModalOpen(false)
            setCurrentTest(null);
          }}
          currentTest={currentTest}
          isEditing={isEditing}
          fetchTest={fetchTest}
          handleDelete={handleDelete}
        />

      </div>
    </div>
  );
};

export default TestManagement;
