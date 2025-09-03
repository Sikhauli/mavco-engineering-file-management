import React, { useState, useEffect } from 'react';
// import { FiBook, FiAward, FiCalendar, FiBarChart2, FiClock, FiCheckCircle, FiUser, FiChevronRight } from 'react-icons/fi';

import { 
  FiUser, FiBook, FiAward, FiCalendar, FiBarChart2, 
  FiClock, FiCheckCircle, FiMapPin, FiPhone, FiMail,
  FiTrendingUp, FiTarget, FiStar, FiChevronRight
} from 'react-icons/fi';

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

const Dashboard = () => {

  const [activeTab, setActiveTab] = useState('overview');
  const [tests, setTests] = useState([]);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const fetchTests = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.getStudentTests)
        .then((response) => {
          setTests(response.data);
          console.log("response :", )
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const courseDocuments = [
    {
      title: "Syllabus",
      type: "PDF",
      url: "/documents/syllabus.pdf",
    },
    {
      title: "Lecture Notes Week 1",
      type: "DOCX",
      url: "/documents/lecture1.docx",
    },
    {
      title: "Assignment Guidelines",
      type: "PDF",
      url: "/documents/assignment.pdf",
    },
  ];
  

  // Process test data
  const testsWithUserResults = tests.map(test => {
    const userResult = test.results?.find(result => result.student === currentUser._id);
    return { ...test, userResult };
  });

  const completedTests = testsWithUserResults.filter(test => test.userResult);
  const upcomingTests = testsWithUserResults.filter(test => !test.userResult && test.status === 'upcoming');
  
  // Calculate statistics
  const averageScore = completedTests.length > 0 
    ? completedTests.reduce((sum, test) => sum + test.userResult.score, 0) / completedTests.length 
    : 0;
  
  const passedTests = completedTests.filter(test => test.userResult.score >= test.passingScore).length;
  const passRate = completedTests.length > 0 ? Math.round((passedTests / completedTests.length) * 100) : 0;

  // Get recent activity
  const recentActivity = completedTests
    .sort((a, b) => new Date(b.userResult.submittedAt) - new Date(a.userResult.submittedAt))
    .slice(0, 3);

  const learnerProgress = Math.min(100, Math.round((completedTests.length / 10) * 100));

useEffect(() => {
    fetchTests();
  }, [currentUser]);



  return (

    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 text-[11px] text-gray-700">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-6 pt-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Learner Dashboard</h1>
              <p className="text-[11px] text-gray-600 mt-1">
                Welcome back, {currentUser?.learnerName} {currentUser?.surname}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white rounded-xl p-3 shadow border border-gray-200">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white">
                {/* Replace with your icon component */}
                <FiUser size={16} />
              </div>
              <div>
                <p className="text-[11px] font-medium text-gray-800">
                  {currentUser?.learnerName} {currentUser?.surname}
                </p>
                <p className="text-2xs text-gray-500 capitalize">
                  {currentUser?.tradeDescription || 'Learner'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Tests Taken', value: completedTests.length, icon: <FiBook className="text-blue-600 text-sm" />, bg: 'bg-blue-100', color: 'text-blue-600' },
            { label: 'Avg Score', value: `${Math.round(averageScore)}%`, icon: <FiTrendingUp className="text-green-600 text-sm" />, bg: 'bg-green-100', color: 'text-green-600' },
            { label: 'Pass Rate', value: `${passRate}%`, icon: <FiTarget className="text-purple-600 text-sm" />, bg: 'bg-purple-100', color: 'text-purple-600' },
            { label: 'Progress', value: `${learnerProgress}%`, icon: <FiBarChart2 className="text-orange-600 text-sm" />, bg: 'bg-orange-100', color: 'text-orange-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xs text-gray-500 uppercase tracking-wide font-medium">{stat.label}</p>
                  <p className={`text-lg font-bold ${stat.color} mt-1`}>{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left: Test Performance & Upcoming */}
          <div className="lg:w-2/3 space-y-5">
            {/* Test Performance */}
            <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center">
                  <FiAward className="mr-2 text-indigo-600" /> Test Performance
                </h2>
                <span className="text-2xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                  {completedTests.length} tests
                </span>
              </div>
              {completedTests.map((test, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition mb-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-900">{test.title}</h3>
                      <p className="text-2xs text-gray-500 mt-1">
                        {test.subject} • {new Date(test.userResult.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-2xs font-medium px-2 py-0.5 rounded-full ${
                      test.userResult.score >= test.passingScore ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {test.userResult.score >= test.passingScore ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                  <div className="flex items-center mb-2">
                    <div className="w-full bg-gray-100 rounded-full h-2 mr-2">
                      <div
                        className={`h-2 rounded-full ${
                          test.userResult.score >= test.passingScore ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-red-400 to-red-600'
                        }`}
                        style={{ width: `${test.userResult.score}%` }}
                      ></div>
                    </div>
                    <span className="text-[11px] font-semibold text-gray-700">{test.userResult.score}%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                    <div><span className="text-gray-500">To Pass:</span> <span className="font-medium">{test.passingScore}%</span></div>
                    <div><span className="text-gray-500">Questions:</span> <span className="font-medium">{test.questions.length}</span></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upcoming Tests */}
            <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="mr-2 text-blue-600" /> Upcoming Tests
                </h2>
                <span className="text-2xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {upcomingTests.length} scheduled
                </span>
              </div>
              {upcomingTests.map((test, idx) => {
                const days = Math.ceil((new Date(test.date) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border-l-4 mb-3 ${days <= 2 ? 'border-red-500 bg-red-50' : 'border-blue-500 bg-blue-50'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xs font-semibold text-gray-800">{test.title}</h3>
                        <p className="text-2xs text-gray-600">{test.subject}</p>
                      </div>
                      <span
                        className={`text-2xs px-2 py-0.5 rounded-full ${
                          days <= -1
                            ? 'bg-gray-100 text-gray-600'
                            : days <= 2
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {days <= -1
                          ? <span className='bg-red-100 text-red-800'>Missed Test</span>
                          : `${days} day${days !== 1 ? 's' : ''} left`}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-2 text-2xs text-gray-500">
                      <span>{new Date(test.date).toLocaleDateString()} at {test.time}</span>
                      <button className="font-medium text-blue-600 hover:text-blue-800 flex items-center">
                        Details <FiChevronRight className="ml-1" size={10} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Learner Info, Recent Activity & Documents */}
          <div className="lg:w-1/3 space-y-5">
            <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center">
                <FiUser className="mr-2 text-purple-600" /> Learner Information
              </h2>
              {[
                { icon: <FiMail className="text-gray-600 text-xs"/>, label: 'Email', value: currentUser?.email },
                { icon: <FiPhone className="text-gray-600 text-xs"/>, label: 'Phone', value: currentUser?.phoneNumber },
                { icon: <FiMapPin className="text-gray-600 text-xs"/>, label: 'Location', value: currentUser?.address ? `${currentUser?.address.city}, ${currentUser?.address.province}` : 'Not provided' },
                { icon: <FiStar className="text-gray-600 text-xs"/>, label: 'Status', value: currentUser?.status.toLowerCase() },
              ].map((item, i) => (
                <div key={i} className="flex items-center mb-2">
                  <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-2xs text-gray-500">{item.label}</p>
                    <p className="text-[11px] font-medium text-gray-800">{item.value || 'Not provided'}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center">
                <FiClock className="mr-2 text-orange-600" /> Recent Activity
              </h2>
              {completedTests.length > 0 ? (
                completedTests.map((test, idx) => (
                  <div key={idx} className="flex items-start mb-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center mr-3 mt-1 ${test.userResult.score >= test.passingScore ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      <FiCheckCircle size={12} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-800">
                        Completed <span className="font-semibold">{test.title}</span>
                      </p>
                      <p className="text-2xs text-gray-500 mt-1">
                        Scored {test.userResult.score}% • {new Date(test.userResult.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-3 text-gray-400 text-[11px]">
                  <FiClock className="inline-block text-xl mb-1" /> No recent activity
                </div>
              )}
            </div>

            {/* Course Documents */}
            <div className="bg-white rounded-xl shadow p-5 border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-3">📄 Course Documents</h2>
              <ul className="space-y-2 text-[11px] text-gray-600">
                {courseDocuments.map((doc, idx) => (
                  <li key={idx} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 hover:bg-gray-100 transition">
                    <div className="flex items-center space-x-2 overflow-hidden">
                      <span className="truncate font-medium text-gray-700">{doc.title}</span>
                      <span className="text-gray-400">({doc.type})</span>
                    </div>
                    <a href={doc.url} target="_blank" rel="noopener noreferrer"
                      className="text-blue-500 hover:underline font-medium">View</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;