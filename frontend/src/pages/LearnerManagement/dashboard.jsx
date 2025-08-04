import React, { useState } from 'react';
import { 
  FiBook, 
  FiAward, 
  FiCalendar,
  FiClock,
  FiBarChart2,
  FiDownload,
  FiMessageSquare,
  FiBell,
  FiUser,
  FiX,
  FiSend
} from 'react-icons/fi';
import { PiGraduationCapLight, PiNotebookLight } from 'react-icons/pi';
import { TbCertificate } from 'react-icons/tb';

const LearnerDashboard = () => {

    const [showContactModal, setShowContactModal] = useState(false);
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isSent, setIsSent] = useState(false)

    const learnerData = {
    name: "John Doe",
    id: "LRN20230045",
    program: "Electrical Engineering N3",
    progress: 68,
    courses: [
      { name: "Electrical Principles", progress: 75, dueDate: "2025-11-15" },
      { name: "Electronics", progress: 60, dueDate: "2025-12-01" },
      { name: "Industrial Electronics", progress: 45, dueDate: "2025-01-10" }
    ],
    upcomingClasses: [
      { subject: "Electrical Principles", date: "2025-10-25", time: "09:00-12:00" },
      { subject: "Mathematics", date: "2025-10-27", time: "13:00-15:00" }
    ],
    recentAchievements: [
      { title: "Safety Certification", date: "2025-10-15" },
      { title: "Workshop Completion", date: "2025-09-28" }
    ],
    instructor: {
        name: "Prof. Sarah Johnson",
        email: "s.johnson@mavco.edu",
        officeHours: "Mon/Wed 2-4pm",
        responseTime: "Usually within 24 hours"
      }
  };

  const handleSendMessage = () => {
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setIsSent(true);
      setTimeout(() => {
        setShowContactModal(false);
        setIsSent(false);
        setMessage('');
      }, 1500);
    }, 2000);
  };

  return (
    <div className="bg-gradient-to-br from-green-50 to-green-100 min-h-screen p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xs font-bold text-green-800 uppercase tracking-wider">Learner Dashboard</h1>
          <p className="text-xs text-green-600">Welcome back, {learnerData.name}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-1.5 bg-green-100 rounded-full text-green-700 hover:bg-green-200 transition-colors">
            <FiBell className="w-3 h-3" />
          </button>
          <button className="p-1.5 bg-green-100 rounded-full text-green-700 hover:bg-green-200 transition-colors">
            <FiMessageSquare className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-2 rounded-full text-green-700">
              <FiUser className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800">{learnerData.name}</p>
              <p className="text-2xs text-gray-500">ID: {learnerData.id}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xs text-gray-500">Program</p>
            <p className="text-xs font-medium text-green-700">{learnerData.program}</p>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* Overall Progress */}
        <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center space-x-2">
              <PiGraduationCapLight className="w-4 h-4 text-green-600" />
              <h2 className="text-xs font-bold text-gray-800">Overall Progress</h2>
            </div>
            <span className="text-xs font-bold text-green-600">{learnerData.progress}%</span>
          </div>
          <div className="w-full bg-green-100 rounded-full h-1.5">
            <div 
              className="bg-green-600 h-1.5 rounded-full" 
              style={{ width: `${learnerData.progress}%` }}
            ></div>
          </div>
        </div>

        {/* Active Courses */}
        <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3">
          <div className="flex items-center space-x-2 mb-2">
            <FiBook className="w-4 h-4 text-green-600" />
            <h2 className="text-xs font-bold text-gray-800">Active Courses</h2>
          </div>
          <p className="text-xs text-gray-800">{learnerData.courses.length} in progress</p>
        </div>

        {/* Certifications */}
        <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3">
          <div className="flex items-center space-x-2 mb-2">
            <TbCertificate className="w-4 h-4 text-green-600" />
            <h2 className="text-xs font-bold text-gray-800">Certifications</h2>
          </div>
          <p className="text-xs text-gray-800">{learnerData.recentAchievements.length} earned</p>
        </div>
      </div>

      {/* Courses Progress */}
      <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <PiNotebookLight className="w-4 h-4 text-green-600" />
            <h2 className="text-xs font-bold text-gray-800">Course Progress</h2>
          </div>
          <button className="text-2xs text-green-600 hover:text-green-800">View All</button>
        </div>
        
        <div className="space-y-3">
          {learnerData.courses.map((course, index) => (
            <div key={index} className="border-b border-green-50 pb-2 last:border-0">
              <div className="flex justify-between items-center mb-1">
                <p className="text-xs font-medium text-gray-800">{course.name}</p>
                <span className="text-2xs font-medium text-green-600">{course.progress}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="w-full bg-green-100 rounded-full h-1 mr-2">
                  <div 
                    className="bg-green-600 h-1 rounded-full" 
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
                <div className="flex items-center space-x-1">
                  <FiCalendar className="w-3 h-3 text-gray-400" />
                  <span className="text-2xs text-gray-500">{course.dueDate}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Schedule & Recent Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Upcoming Classes */}
        <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <FiClock className="w-4 h-4 text-green-600" />
              <h2 className="text-xs font-bold text-gray-800">Upcoming Classes</h2>
            </div>
            <button className="text-2xs text-green-600 hover:text-green-800">View Calendar</button>
          </div>
          
          <div className="space-y-2">
            {learnerData.upcomingClasses.map((classItem, index) => (
              <div key={index} className="border-l-2 border-green-400 pl-2">
                <p className="text-xs font-medium text-gray-800">{classItem.subject}</p>
                <div className="flex items-center space-x-2">
                  <span className="text-2xs text-gray-500">{classItem.date}</span>
                  <span className="text-2xs text-green-600">{classItem.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="bg-white rounded-lg shadow-xs border border-green-200 p-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <FiAward className="w-4 h-4 text-green-600" />
              <h2 className="text-xs font-bold text-gray-800">Recent Achievements</h2>
            </div>
            <button className="text-2xs text-green-600 hover:text-green-800">View All</button>
          </div>
          
          <div className="space-y-2">
            {learnerData.recentAchievements.map((achievement, index) => (
              <div key={index} className="flex items-center space-x-2 p-1.5 bg-green-50 rounded">
                <div className="bg-green-100 p-1 rounded-full">
                  <FiAward className="w-3 h-3 text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-800">{achievement.title}</p>
                  <p className="text-2xs text-gray-500">Earned on {achievement.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Instructor Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-2xl border border-green-200 w-full max-w-md animate-fadeIn">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-green-100 px-5 py-4">
                <h3 className="text-sm font-semibold text-green-800 flex items-center">
                <FiMessageSquare className="mr-2 text-green-600" />
                Contact Instructor
                </h3>
                <button
                onClick={() => setShowContactModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close modal"
                >
                <FiX className="w-5 h-5" />
                </button>
            </div>

            {/* Content */}
            <div className="px-5 py-4 space-y-4">
                {/* Instructor Info */}
                <div className="bg-green-50 border border-green-100 rounded-lg p-4 text-xs space-y-1">
                <p className="font-medium text-green-800">{learnerData.instructor.name}</p>
                <p className="text-green-600">{learnerData.instructor.email}</p>
                <p className="text-gray-600">Office Hours: {learnerData.instructor.officeHours}</p>
                <p className="text-gray-600">Response Time: {learnerData.instructor.responseTime}</p>
                </div>

                {/* Message Box */}
                <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full text-sm text-gray-500 p-3 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-300 transition"
                rows="4"
                />

                {/* Action Buttons */}
                <div className="flex justify-end gap-2 pt-2">
                <button
                    onClick={() => setShowContactModal(false)}
                    className="text-xs px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-100 transition"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSendMessage}
                    disabled={isSending || !message.trim()}
                    className={`text-xs px-4 py-2 rounded-lg flex items-center gap-1 transition ${
                    isSending || !message.trim()
                        ? 'bg-green-300 cursor-not-allowed text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                >
                    {isSending ? (
                    'Sending...'
                    ) : isSent ? (
                    <>
                        <FiSend /> Sent!
                    </>
                    ) : (
                    <>
                        <FiSend /> Send Message
                    </>
                    )}
                </button>
                </div>
            </div>
            </div>
        </div>
      )}
      {/* Quick Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 text-white text-xs rounded-full hover:bg-green-700 transition-colors">
          <FiDownload className="w-3 h-3" />
          <span>Download Materials</span>
        </button>
        <button className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-green-300 text-green-700 text-xs rounded-full hover:bg-green-50 transition-colors">
          <FiBarChart2 className="w-3 h-3" />
          <span>View Progress Report</span>
        </button>
        <button 
          onClick={() => setShowContactModal(true)}
          className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-green-300 text-green-700 text-xs rounded-full hover:bg-green-50 transition-colors"
        >
          <FiMessageSquare className="w-3 h-3" />
          <span>Contact Instructor</span>
        </button>
      </div>
    </div>
  );
};

export default LearnerDashboard;