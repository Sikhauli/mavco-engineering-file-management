import React from 'react';
import { 
  FiBook, 
  FiClock, 
  FiDownload, 
  FiBarChart2,
  FiCalendar,
  FiCheckCircle,
  FiChevronRight
} from 'react-icons/fi';
import { PiGraduationCapLight } from 'react-icons/pi';

const LearnerCourses = () => {
  // Sample course data
  const courses = [
    {
      id: 'ENG101',
      title: 'Electrical Principles',
      instructor: 'Prof. Sarah Johnson',
      progress: 75,
      duration: '12 Weeks',
      startDate: '2023-09-05',
      endDate: '2023-11-28',
      modules: 8,
      completedModules: 6,
      resources: 24,
      assignments: 5,
      completedAssignments: 3,
      status: 'In Progress'
    },
    {
      id: 'ENG102',
      title: 'Electronics Fundamentals',
      instructor: 'Dr. Michael Chen',
      progress: 42,
      duration: '10 Weeks',
      startDate: '2023-10-10',
      endDate: '2023-12-15',
      modules: 6,
      completedModules: 2,
      resources: 18,
      assignments: 4,
      completedAssignments: 1,
      status: 'In Progress'
    },
    {
      id: 'MATH201',
      title: 'Technical Mathematics',
      instructor: 'Dr. Emily Wilson',
      progress: 100,
      duration: '8 Weeks',
      startDate: '2023-08-01',
      endDate: '2023-09-26',
      modules: 5,
      completedModules: 5,
      resources: 15,
      assignments: 3,
      completedAssignments: 3,
      status: 'Completed'
    }
  ];

  return (
    <div className="bg-gradient-to-br from-green-50 to-green-100 min-h-screen p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-xs font-bold text-green-800 uppercase tracking-wider">My Courses</h1>
          <p className="text-xs text-green-600">Track your learning progress</p>
        </div>
        <div className="flex items-center space-x-2">
          <button className="text-xs px-3 py-1.5 bg-green-600 text-white rounded-full hover:bg-green-700 flex items-center">
            <FiDownload className="mr-1 w-3 h-3" />
            <span>Export Progress</span>
          </button>
        </div>
      </div>

      {/* Course Cards */}
      <div className="space-y-4">
        {courses.map((course, index) => (
          <div key={index} className="bg-white rounded-lg shadow-xs border border-green-200 overflow-hidden">
            {/* Course Header */}
            <div className={`p-3 border-b ${course.status === 'Completed' ? 'bg-green-50' : 'bg-white'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center space-x-2">
                    <PiGraduationCapLight className={`w-4 h-4 ${
                      course.status === 'Completed' ? 'text-green-600' : 'text-green-500'
                    }`} />
                    <h2 className="text-xs font-bold text-gray-800">{course.title}</h2>
                    <span className={`text-2xs px-2 py-0.5 rounded-full ${
                      course.status === 'Completed' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {course.status}
                    </span>
                  </div>
                  <p className="text-2xs text-gray-500 mt-1">Course ID: {course.id} • Instructor: {course.instructor}</p>
                </div>
                <FiChevronRight className="text-gray-400 w-4 h-4" />
              </div>
            </div>

            {/* Course Details */}
            <div className="p-3">
              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex justify-between text-2xs text-gray-600 mb-1">
                  <span>Progress: {course.progress}%</span>
                  <span>{course.completedModules}/{course.modules} modules</span>
                </div>
                <div className="w-full bg-green-100 rounded-full h-1.5">
                  <div 
                    className={`h-1.5 rounded-full ${
                      course.status === 'Completed' ? 'bg-green-600' : 'bg-blue-500'
                    }`} 
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-2xs">
                <div className="bg-green-50 p-2 rounded">
                  <p className="text-gray-500">Duration</p>
                  <p className="font-medium text-green-700">{course.duration}</p>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <p className="text-gray-500">Start Date</p>
                  <p className="font-medium text-green-700">{course.startDate}</p>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <p className="text-gray-500">End Date</p>
                  <p className="font-medium text-green-700">{course.endDate}</p>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <p className="text-gray-500">Resources</p>
                  <p className="font-medium text-green-700">{course.resources} files</p>
                </div>
              </div>

              {/* Assignments */}
              <div className="mt-3 border-t border-green-100 pt-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs font-medium text-gray-700 flex items-center">
                    <FiBook className="mr-1 text-green-600 w-3 h-3" />
                    Assignments
                  </p>
                  <p className="text-2xs text-green-600">
                    {course.completedAssignments}/{course.assignments} completed
                  </p>
                </div>
                {course.assignments > 0 && (
                  <div className="flex space-x-2 overflow-x-auto pb-2">
                    {[...Array(course.assignments)].map((_, i) => (
                      <div key={i} className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        i < course.completedAssignments 
                          ? 'bg-green-100 text-green-600' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        <FiCheckCircle className="w-3 h-3" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Course Actions */}
            <div className="border-t border-green-100 p-2 bg-gray-50">
              <div className="flex justify-between space-x-2">
                <button className="text-xs px-3 py-1.5 bg-white border border-green-300 text-green-700 rounded-full hover:bg-green-50 flex items-center">
                  <FiDownload className="mr-1 w-3 h-3" />
                  <span>Materials</span>
                </button>
                <button className="text-xs px-3 py-1.5 bg-white border border-green-300 text-green-700 rounded-full hover:bg-green-50 flex items-center">
                  <FiBarChart2 className="mr-1 w-3 h-3" />
                  <span>Progress</span>
                </button>
                <button className="text-xs px-3 py-1.5 bg-white border border-green-300 text-green-700 rounded-full hover:bg-green-50 flex items-center">
                  <FiCalendar className="mr-1 w-3 h-3" />
                  <span>Schedule</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State (example) */}
      {courses.length === 0 && (
        <div className="bg-white rounded-lg border border-green-200 p-6 text-center">
          <FiBook className="mx-auto w-8 h-8 text-gray-400 mb-2" />
          <h3 className="text-xs font-medium text-gray-700 mb-1">No courses enrolled</h3>
          <p className="text-2xs text-gray-500 mb-3">You haven't enrolled in any courses yet</p>
          <button className="text-xs px-4 py-1.5 bg-green-600 text-white rounded-full hover:bg-green-700">
            Browse Available Courses
          </button>
        </div>
      )}
    </div>
  );
};

export default LearnerCourses;