import React, { useState, useEffect } from 'react';
import { 
  FiBarChart2, 
  FiCheckCircle, 
  FiBook, 
  FiAward,
  FiCalendar,
  FiClock,
  FiDownload,
  FiChevronRight
} from 'react-icons/fi';
import { PiGraduationCapLight } from 'react-icons/pi';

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

// components
import TestCards from './components/TestCards'
import TestProgress from './components/TestProgress'
import TestMilestones from './components/TestMilestones'

const LearnerProgress = () => {
  
  const [tests, setTests] = useState([]);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleTestAccess } = useTestAccess();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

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

  // Enhanced progress data
  const progressData = {
    overallProgress: 72,
    targetProgress: 90,
    courses: [
      {
        name: "Electrical Circuit Theory",
        code: "ECT202",
        progress: 85,
        lastActivity: "2 days ago",
        modules: 8,
        completedModules: 7,
        assignments: 5,
        completedAssignments: 4,
        averageScore: 88,
        status: "On Track",
        milestones: [
          { name: "Basic Circuits", completed: true, score: 92 },
          { name: "Network Analysis", completed: true, score: 85 },
          { name: "AC Fundamentals", completed: true, score: 90 },
          { name: "Transformers", completed: false }
        ]
      },
      {
        name: "Digital Electronics",
        code: "DIG205",
        progress: 62,
        lastActivity: "1 week ago",
        modules: 6,
        completedModules: 4,
        assignments: 4,
        completedAssignments: 2,
        averageScore: 76,
        status: "Needs Attention",
        milestones: [
          { name: "Logic Gates", completed: true, score: 82 },
          { name: "Boolean Algebra", completed: true, score: 70 },
          { name: "Flip-Flops", completed: false },
          { name: "Counters", completed: false }
        ]
      }
    ],
    upcomingMilestones: [
      { 
        title: "Circuit Theory Final Project", 
        due: "Nov 15, 2023", 
        course: "ECT202",
        daysLeft: 12,
        priority: "high"
      },
      { 
        title: "Digital Electronics Midterm", 
        due: "Nov 5, 2023", 
        course: "DIG205",
        daysLeft: 2,
        priority: "urgent"
      }
    ],
    achievements: [
      {
        title: "Circuit Theory Excellence",
        date: "Oct 20, 2023",
        description: "Top 10% in class for Network Analysis",
        badge: "gold"
      },
      {
        title: "Consistent Learner",
        date: "Oct 15, 2023",
        description: "Completed 5 weeks of perfect attendance",
        badge: "silver"
      }
    ]
  };

  return (
    <div className="bg-gradient-to-b from-green-50 to-white min-h-screen p-5">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-600 flex items-center">
            <PiGraduationCapLight className="mr-2 text-green-600" />
            My Learning Progress
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Track your journey towards mastery
          </p>
        </div>
        <button className="mt-3 md:mt-0 flex items-center px-4 py-2 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all shadow-sm">
          <FiDownload className="mr-2" />
          <span className='text-xs'>Export Progress Report</span>
        </button>
      </div>

      {/* Progress Overview Cards */}
      <TestCards tests={tests} currentUser={currentUser} />

      {/* Courses Progress Section */}
      <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100 mb-6">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-md font-semibold text-gray-800">
            <FiBarChart2 className="inline mr-2 text-green-600" />
            Course Progress
          </h2>
          <button className="text-xs text-green-600 hover:text-green-800">
            View All Courses
          </button>
        </div>
        <TestProgress tests={tests} currentUserId={currentUser?._id} />
      </div>

      {/* Bottom Section - Upcoming & Achievements */}
      <TestMilestones tests={tests} currentUserId={currentUser?._id} />
    </div>
  );
};

export default LearnerProgress;