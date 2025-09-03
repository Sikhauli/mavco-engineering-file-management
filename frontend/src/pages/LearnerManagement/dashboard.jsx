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
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Learner Dashboard</h1>
              <p className="text-xs text-gray-600 mt-1">Welcome back, {currentUser?.learnerName} {currentUser?.surname}</p>
            </div>
            <div className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-xs border border-gray-200">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white">
                <FiUser size={16} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-800">{currentUser?.learnerName} {currentUser?.surname}</p>
                <p className="text-2xs text-gray-500">{currentUser?.tradeDescription || 'Learner'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xs text-gray-500 uppercase tracking-wide font-medium">Tests Taken</p>
                <p className="text-lg font-bold text-blue-600 mt-1">{completedTests.length}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FiBook className="text-blue-600 text-sm" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xs text-gray-500 uppercase tracking-wide font-medium">Avg Score</p>
                <p className="text-lg font-bold text-green-600 mt-1">{Math.round(averageScore)}%</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <FiTrendingUp className="text-green-600 text-sm" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xs text-gray-500 uppercase tracking-wide font-medium">Pass Rate</p>
                <p className="text-lg font-bold text-purple-600 mt-1">{passRate}%</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <FiTarget className="text-purple-600 text-sm" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xs text-gray-500 uppercase tracking-wide font-medium">Progress</p>
                <p className="text-lg font-bold text-orange-600 mt-1">{learnerProgress}%</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <FiBarChart2 className="text-orange-600 text-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left Column - Test Performance */}
          <div className="lg:w-2/3">
            {/* Test Performance Card */}
            <div className="bg-white rounded-xl shadow-xs p-5 mb-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center">
                  <FiAward className="mr-2 text-indigo-600" />
                  Test Performance
                </h2>
                <span className="text-2xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                  {completedTests.length} tests
                </span>
              </div>
              
              {completedTests.length > 0 ? (
               <div className="space-y-6">
               {completedTests.map((test, index) => (
                 <div
                   key={index}
                   className="border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow bg-white"
                 >
                   {/* Header */}
                   <div className="flex justify-between items-start mb-4">
                     <div>
                       <h3 className="text-sm font-semibold text-gray-900">
                         {test.title}
                       </h3>
                       <p className="text-xs text-gray-500 mt-1">
                         {test.subject} &bull;{" "}
                         {new Date(test.userResult.submittedAt).toLocaleDateString()}
                       </p>
                     </div>
                     <span
                       className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                         test.userResult.score >= test.passingScore
                           ? "bg-green-100 text-green-700"
                           : "bg-red-100 text-red-700"
                       }`}
                     >
                       {test.userResult.score >= test.passingScore ? "Passed" : "Failed"}
                     </span>
                   </div>
             
                   {/* Progress bar */}
                   <div className="flex items-center mb-4">
                     <div className="w-full bg-gray-100 rounded-full h-2 mr-3">
                       <div
                         className={`h-2 rounded-full transition-all duration-300 ease-in-out ${
                           test.userResult.score >= test.passingScore
                             ? "bg-gradient-to-r from-green-400 to-green-600"
                             : "bg-gradient-to-r from-red-400 to-red-600"
                         }`}
                         style={{ width: `${test.userResult.score}%` }}
                       ></div>
                     </div>
                     <span className="text-sm font-semibold text-gray-700">
                       {test.userResult.score}%
                     </span>
                   </div>
             
                   {/* Metadata */}
                   <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                     <div className="flex items-center space-x-1">
                       <span className="text-gray-500">To Pass:</span>
                       <span className="font-medium">{test.passingScore}%</span>
                     </div>
                     <div className="flex items-center space-x-1">
                       <span className="text-gray-500">Questions:</span>
                       <span className="font-medium">{test.questions.length}</span>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
             
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <FiBook className="inline-block text-2xl mb-3" />
                  <p className="text-xs">No tests completed yet</p>
                  <p className="text-2xs mt-1">Your test results will appear here</p>
                </div>
              )}
            </div>

            {/* Upcoming Tests Card */}
            <div className="bg-white rounded-xl shadow-xs p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="mr-2 text-blue-600" />
                  Upcoming Tests
                </h2>
                <span className="text-2xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {upcomingTests.length} scheduled
                </span>
              </div>
              
              {upcomingTests.length > 0 ? (
                <div className="space-y-3">
                  {upcomingTests.map((test, index) => {
                    const testDate = new Date(test.date);
                    const today = new Date();
                    const daysDiff = Math.ceil((testDate - today) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div key={index} className={`p-4 rounded-xl border-l-4 ${
                        daysDiff <= 2 
                          ? "border-red-500 bg-red-50" 
                          : "border-blue-500 bg-blue-50"
                      }`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xs font-semibold text-gray-800">{test.title}</h3>
                            <p className="text-2xs text-gray-600 mt-1">{test.subject}</p>
                          </div>
                          <span className={`text-2xs px-2 py-1 rounded-full ${
                            daysDiff <= 2 
                              ? "bg-red-100 text-red-800" 
                              : "bg-blue-100 text-blue-800"
                          }`}>
                            {daysDiff} day{daysDiff !== 1 ? "s" : ""} left
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-3">
                          <span className="text-2xs text-gray-500">
                            {testDate.toLocaleDateString()} at {test.time}
                          </span>
                          <button className="text-2xs text-blue-600 hover:text-blue-800 font-medium flex items-center">
                            Details <FiChevronRight className="ml-1" size={10} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <FiCalendar className="inline-block text-2xl mb-3" />
                  <p className="text-xs">No upcoming tests</p>
                  <p className="text-2xs mt-1">You're all caught up!</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Learner Info & Recent Activity */}
          <div className="lg:w-1/3">
            {/* Learner Info Card */}
            <div className="bg-white rounded-xl shadow-xs p-5 mb-5 border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center">
                <FiUser className="mr-2 text-purple-600" />
                Learner Information
              </h2>
              
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    <FiMail className="text-gray-600 text-xs" />
                  </div>
                  <div>
                    <p className="text-2xs text-gray-500">Email</p>
                    <p className="text-xs font-medium text-gray-800">{currentUser?.email || 'Not provided'}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    <FiPhone className="text-gray-600 text-xs" />
                  </div>
                  <div>
                    <p className="text-2xs text-gray-500">Phone</p>
                    <p className="text-xs font-medium text-gray-800">{currentUser?.phoneNumber || 'Not provided'}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    <FiMapPin className="text-gray-600 text-xs" />
                  </div>
                  <div>
                    <p className="text-2xs text-gray-500">Location</p>
                    <p className="text-xs font-medium text-gray-800">
                      {currentUser?.address ? `${currentUser?.address.city}, ${currentUser?.address.province}` : 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center mr-3">
                    <FiStar className="text-gray-600 text-xs" />
                  </div>
                  <div>
                    <p className="text-2xs text-gray-500">Status</p>
                    <p className="text-xs font-medium text-gray-800 capitalize">{currentUser?.status.toLowerCase()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Card */}
            <div className="bg-white rounded-xl shadow-xs p-5 border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-4 flex items-center">
                <FiClock className="mr-2 text-orange-600" />
                Recent Activity
              </h2>
              
              {recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {recentActivity.map((test, index) => (
                    <div key={index} className="flex items-start border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center mr-3 mt-1 ${
                        test.userResult.score >= test.passingScore 
                          ? "bg-green-100 text-green-600" 
                          : "bg-red-100 text-red-600"
                      }`}>
                        <FiCheckCircle size={12} />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-800">
                          Completed <span className="font-semibold">{test.title}</span>
                        </p>
                        <p className="text-2xs text-gray-500 mt-1">
                          Scored {test.userResult.score}% • {new Date(test.userResult.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5 text-gray-400">
                  <FiClock className="inline-block text-xl mb-2" />
                  <p className="text-xs">No recent activity</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );


  // return (
  //   <div className="min-h-screen bg-gray-50 p-4">
  //     <div className="max-w-6xl mx-auto">
  //       {/* Header */}
  //       <header className="mb-6">
  //         <h1 className="text-xl font-bold text-gray-800">Test Performance Dashboard</h1>
  //         <p className="text-xs text-gray-500">Track your test results and upcoming assessments</p>
  //       </header>

  //       {/* Stats Overview */}
  //       <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
  //         <div className="bg-white rounded-lg p-3 shadow-xs border border-gray-200">
  //           <div className="flex items-center">
  //             <div className="w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center mr-2">
  //               <FiBook className="text-blue-600 text-xs" />
  //             </div>
  //             <div>
  //               <p className="text-xs text-gray-500">Tests Taken</p>
  //               <p className="text-sm font-semibold text-gray-800">{completedTests.length}</p>
  //             </div>
  //           </div>
  //         </div>

  //         <div className="bg-white rounded-lg p-3 shadow-xs border border-gray-200">
  //           <div className="flex items-center">
  //             <div className="w-8 h-8 rounded-md bg-green-100 flex items-center justify-center mr-2">
  //               <FiAward className="text-green-600 text-xs" />
  //             </div>
  //             <div>
  //               <p className="text-xs text-gray-500">Avg Score</p>
  //               <p className="text-sm font-semibold text-gray-800">{Math.round(averageScore)}%</p>
  //             </div>
  //           </div>
  //         </div>

  //         <div className="bg-white rounded-lg p-3 shadow-xs border border-gray-200">
  //           <div className="flex items-center">
  //             <div className="w-8 h-8 rounded-md bg-orange-100 flex items-center justify-center mr-2">
  //               <FiCheckCircle className="text-orange-600 text-xs" />
  //             </div>
  //             <div>
  //               <p className="text-xs text-gray-500">Pass Rate</p>
  //               <p className="text-sm font-semibold text-gray-800">{passRate}%</p>
  //             </div>
  //           </div>
  //         </div>

  //         <div className="bg-white rounded-lg p-3 shadow-xs border border-gray-200">
  //           <div className="flex items-center">
  //             <div className="w-8 h-8 rounded-md bg-purple-100 flex items-center justify-center mr-2">
  //               <FiCalendar className="text-purple-600 text-xs" />
  //             </div>
  //             <div>
  //               <p className="text-xs text-gray-500">Upcoming</p>
  //               <p className="text-sm font-semibold text-gray-800">{upcomingTests.length}</p>
  //             </div>
  //           </div>
  //         </div>
  //       </div>

  //       {/* Main Content */}
  //       <div className="flex flex-col lg:flex-row gap-5">
  //         {/* Left Column - Test Progress */}
  //         <div className="lg:w-2/3">
  //           <div className="bg-white rounded-xl shadow-xs p-4 mb-5 border border-gray-200">
  //             <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
  //               <FiBarChart2 className="mr-2 text-green-600" />
  //               Test Performance
  //             </h2>
              
  //             {completedTests.length > 0 ? (
  //               <div className="space-y-4">
  //                 {completedTests.map((test, index) => (
  //                   <div key={index} className="border border-gray-200 rounded-lg p-3">
  //                     <div className="flex justify-between items-start mb-2">
  //                       <div>
  //                         <h3 className="text-xs font-medium text-gray-800">{test.title}</h3>
  //                         <p className="text-2xs text-gray-500">{test.subject} • {new Date(test.userResult.submittedAt).toLocaleDateString()}</p>
  //                       </div>
  //                       <span className={`text-2xs px-2 py-1 rounded-full ${
  //                         test.userResult.score >= test.passingScore 
  //                           ? "bg-green-100 text-green-800" 
  //                           : "bg-red-100 text-red-800"
  //                       }`}>
  //                         {test.userResult.score >= test.passingScore ? "Passed" : "Failed"}
  //                       </span>
  //                     </div>

  //                     <div className="flex items-center mb-2">
  //                       <div className="w-full bg-gray-100 rounded-full h-1.5 mr-2">
  //                         <div 
  //                           className={`h-1.5 rounded-full ${
  //                             test.userResult.score >= test.passingScore ? "bg-green-500" : "bg-red-500"
  //                           }`}
  //                           style={{ width: `${test.userResult.score}%` }}
  //                         ></div>
  //                       </div>
  //                       <span className="text-xs font-medium text-gray-700">
  //                         {test.userResult.score}%
  //                       </span>
  //                     </div>

  //                     <div className="grid grid-cols-2 gap-2 text-2xs">
  //                       <div>
  //                         <span className="text-gray-500">To Pass: </span>
  //                         <span className="font-medium">{test.passingScore}%</span>
  //                       </div>
  //                       <div>
  //                         <span className="text-gray-500">Questions: </span>
  //                         <span className="font-medium">{test.questions.length}</span>
  //                       </div>
  //                     </div>
  //                   </div>
  //                 ))}
  //               </div>
  //             ) : (
  //               <div className="text-center py-5 text-gray-500">
  //                 <FiBook className="inline-block text-2xl mb-2 text-gray-300" />
  //                 <p className="text-xs">No tests completed yet</p>
  //               </div>
  //             )}
  //           </div>

  //           {/* Upcoming Tests */}
  //           <div className="bg-white rounded-xl shadow-xs p-4 border border-gray-200">
  //             <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
  //               <FiClock className="mr-2 text-blue-600" />
  //               Upcoming Tests
  //             </h2>
              
  //             {upcomingTests.length > 0 ? (
  //               <div className="space-y-3">
  //                 {upcomingTests.map((test, index) => {
  //                   const testDate = new Date(test.date);
  //                   const today = new Date();
  //                   const daysDiff = Math.ceil((testDate - today) / (1000 * 60 * 60 * 24));
                    
  //                   return (
  //                     <div key={index} className={`p-3 rounded-lg border-l-4 ${
  //                       daysDiff <= 2 
  //                         ? "border-red-500 bg-red-50" 
  //                         : "border-blue-500 bg-blue-50"
  //                     }`}>
  //                       <div className="flex justify-between items-start">
  //                         <div>
  //                           <h3 className="text-xs font-medium text-gray-800">{test.title}</h3>
  //                           <p className="text-2xs text-gray-500 mt-1">{test.subject}</p>
  //                         </div>
  //                         <span className={`text-2xs px-2 py-1 rounded-full ${
  //                           daysDiff <= 2 
  //                             ? "bg-red-100 text-red-800" 
  //                             : "bg-blue-100 text-blue-800"
  //                         }`}>
  //                           {daysDiff} day{daysDiff !== 1 ? "s" : ""} left
  //                         </span>
  //                       </div>
  //                       <div className="flex justify-between items-center mt-2">
  //                         <span className="text-2xs text-gray-500">
  //                           {testDate.toLocaleDateString()} at {test.time}
  //                         </span>
  //                         <button className="text-2xs text-blue-600 hover:text-blue-800 flex items-center">
  //                           Details <FiChevronRight className="ml-1" size={10} />
  //                         </button>
  //                       </div>
  //                     </div>
  //                   );
  //                 })}
  //               </div>
  //             ) : (
  //               <div className="text-center py-5 text-gray-500">
  //                 <FiCalendar className="inline-block text-2xl mb-2 text-gray-300" />
  //                 <p className="text-xs">No upcoming tests</p>
  //               </div>
  //             )}
  //           </div>
  //         </div>

  //         {/* Right Column - Recent Activity & Stats */}
  //         <div className="lg:w-1/3">
  //           <div className="bg-white rounded-xl shadow-xs p-4 mb-5 border border-gray-200">
  //             <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
  //               <FiUser className="mr-2 text-purple-600" />
  //               Recent Activity
  //             </h2>
              
  //             {recentActivity.length > 0 ? (
  //               <div className="space-y-3">
  //                 {recentActivity.map((test, index) => (
  //                   <div key={index} className="flex items-start border-b border-gray-100 pb-3 last:border-0 last:pb-0">
  //                     <div className={`w-7 h-7 rounded-full flex items-center justify-center mr-2 ${
  //                       test.userResult.score >= test.passingScore 
  //                         ? "bg-green-100 text-green-600" 
  //                         : "bg-red-100 text-red-600"
  //                     }`}>
  //                       <FiCheckCircle size={12} />
  //                     </div>
  //                     <div className="flex-1">
  //                       <p className="text-xs text-gray-800">
  //                         Completed <span className="font-medium">{test.title}</span>
  //                       </p>
  //                       <p className="text-2xs text-gray-500">
  //                         Scored {test.userResult.score}% • {new Date(test.userResult.submittedAt).toLocaleDateString()}
  //                       </p>
  //                     </div>
  //                   </div>
  //                 ))}
  //               </div>
  //             ) : (
  //               <p className="text-xs text-gray-500 text-center py-3">No recent activity</p>
  //             )}
  //           </div>

  //           {/* Performance Summary */}
  //           <div className="bg-white rounded-xl shadow-xs p-4 border border-gray-200">
  //             <h2 className="text-sm font-semibold text-gray-800 mb-3">Performance Summary</h2>
              
  //             <div className="space-y-4">
  //               <div>
  //                 <div className="flex justify-between items-center mb-1">
  //                   <span className="text-xs text-gray-600">Tests Taken</span>
  //                   <span className="text-xs font-medium text-gray-800">{completedTests.length}</span>
  //                 </div>
  //                 <div className="w-full bg-gray-200 rounded-full h-1.5">
  //                   <div 
  //                     className="bg-blue-600 h-1.5 rounded-full" 
  //                     style={{ width: `${Math.min(100, (completedTests.length / tests.length) * 100)}%` }}
  //                   ></div>
  //                 </div>
  //               </div>

  //               <div>
  //                 <div className="flex justify-between items-center mb-1">
  //                   <span className="text-xs text-gray-600">Average Score</span>
  //                   <span className="text-xs font-medium text-gray-800">{Math.round(averageScore)}%</span>
  //                 </div>
  //                 <div className="w-full bg-gray-200 rounded-full h-1.5">
  //                   <div 
  //                     className="bg-green-600 h-1.5 rounded-full" 
  //                     style={{ width: `${averageScore}%` }}
  //                   ></div>
  //                 </div>
  //               </div>

  //               <div>
  //                 <div className="flex justify-between items-center mb-1">
  //                   <span className="text-xs text-gray-600">Pass Rate</span>
  //                   <span className="text-xs font-medium text-gray-800">{passRate}%</span>
  //                 </div>
  //                 <div className="w-full bg-gray-200 rounded-full h-1.5">
  //                   <div 
  //                     className="bg-purple-600 h-1.5 rounded-full" 
  //                     style={{ width: `${passRate}%` }}
  //                   ></div>
  //                 </div>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   </div>
  // );
};

export default Dashboard;