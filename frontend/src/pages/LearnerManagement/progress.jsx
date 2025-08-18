import React from 'react';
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

const CourseActionButton = ({ icon, label }) => (
  <button className="text-xs px-3 py-1.5 bg-white border border-green-300 text-green-700 rounded-full hover:bg-green-50 flex items-center">
    {React.cloneElement(icon, { className: "mr-1 w-3 h-3" })}
    <span>{label}</span>
  </button>
);

const LearnerProgress = () => {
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
          <h1 className="text-lg font-bold text-green-800 flex items-center">
            <PiGraduationCapLight className="mr-2 text-green-600" />
            My Learning Progress
          </h1>
          <p className="text-sm text-green-600 mt-1">
            Track your journey towards mastery
          </p>
        </div>
        <button className="mt-3 md:mt-0 flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all shadow-sm">
          <FiDownload className="mr-2" />
          Export Progress Report
        </button>
      </div>

      {/* Progress Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {/* Overall Progress */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Overall Progress</h2>
            <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
              {progressData.overallProgress}%
            </span>
          </div>
          <div className="relative pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Start</span>
              <span className="text-xs text-gray-500">Target: {progressData.targetProgress}%</span>
            </div>
            <div className="overflow-hidden h-2 mb-2 text-xs flex rounded bg-green-100">
              <div 
                style={{ width: `${progressData.overallProgress}%` }} 
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-green-400 to-green-600"
              ></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div>
              <p className="text-xs text-gray-500">Courses</p>
              <p className="text-sm font-semibold text-green-700">{progressData.courses.length}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Modules</p>
              <p className="text-sm font-semibold text-green-700">
                {progressData.courses.reduce((sum, course) => sum + course.completedModules, 0)}/
                {progressData.courses.reduce((sum, course) => sum + course.modules, 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Avg Score</p>
              <p className="text-sm font-semibold text-green-700">
                {Math.round(progressData.courses.reduce((sum, course) => sum + course.averageScore, 0) / progressData.courses.length)}%
              </p>
            </div>
          </div>
        </div>

        {/* Best Performing Course */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Top Course</h2>
          <div className="flex items-center mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mr-3">
              <FiBook className="text-green-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {progressData.courses[0].name}
              </h3>
              <p className="text-xs text-gray-500">{progressData.courses[0].code}</p>
            </div>
          </div>
          <div className="flex justify-between items-center mt-3">
            <div>
              <p className="text-xs text-gray-500">Progress</p>
              <p className="text-sm font-semibold text-green-700">
                {progressData.courses[0].progress}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Score</p>
              <p className="text-sm font-semibold text-green-700">
                {progressData.courses[0].averageScore}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                {progressData.courses[0].status}
              </p>
            </div>
          </div>
        </div>

        {/* Urgent Deadlines */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Next Deadline</h2>
          <div className="flex items-start mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center mr-3">
              <FiCalendar className="text-red-600" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-800">
                {progressData.upcomingMilestones[0].title}
              </h3>
              <p className="text-xs text-gray-500">
                {progressData.upcomingMilestones[0].course} • Due in {progressData.upcomingMilestones[0].daysLeft} days
              </p>
            </div>
          </div>
          <button className="w-full mt-3 flex items-center justify-center px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 rounded-lg text-xs transition-all">
            View Details
            <FiChevronRight className="ml-1" />
          </button>
        </div>
      </div>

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

        {progressData.courses.map((course, index) => (
          <div key={index} className="mb-6 last:mb-0">
            <div className="flex justify-between items-center mb-3">
              <div>
                <h3 className="text-sm font-medium text-gray-800">
                  {course.name} <span className="text-xs text-gray-500">({course.code})</span>
                </h3>
                <p className="text-xs text-gray-500">
                  Last activity: {course.lastActivity} • Average score: {course.averageScore}%
                </p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full ${
                course.status === "On Track" 
                  ? "bg-green-100 text-green-800" 
                  : "bg-yellow-100 text-yellow-800"
              }`}>
                {course.status}
              </span>
            </div>

            <div className="flex items-center mb-2">
              <div className="w-full bg-green-100 rounded-full h-2 mr-3">
                <div 
                  className={`h-2 rounded-full ${
                    course.progress > 70 ? "bg-green-500" : "bg-yellow-500"
                  }`}
                  style={{ width: `${course.progress}%` }}
                ></div>
              </div>
              <span className="text-xs font-medium text-gray-700 min-w-[40px]">
                {course.progress}%
              </span>
            </div>

            {/* Map this */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs mb-3">
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-gray-500">Modules</p>
                <p className="font-medium text-green-700">
                  {course.completedModules}/{course.modules}
                </p>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-gray-500">Assignments</p>
                <p className="font-medium text-green-700">
                  {course.completedAssignments}/{course.assignments}
                </p>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-gray-500">Avg Score</p>
                <p className="font-medium text-green-700">
                  {course.averageScore}%
                </p>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg">
                <p className="text-gray-500">Time Spent</p>
                <p className="font-medium text-green-700">
                  24h 45m
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="w-full">
                <p className="text-xs font-medium text-gray-500 mb-3">Key Milestones</p>
                <div className="flex flex-wrap gap-2">
                  {course.milestones.map((milestone, i) => (
                    <div 
                      key={i} 
                      className={`flex items-center px-3 py-1.5 rounded-full text-xs border transition-all ${
                        milestone.completed 
                          ? "bg-green-50/80 border-green-200 text-green-800 hover:bg-green-100 shadow-sm"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <FiCheckCircle 
                        className={`mr-2 flex-shrink-0 ${
                          milestone.completed ? "text-green-500" : "text-gray-400"
                        }`} 
                        size={14}
                      />
                      <span className="font-medium">{milestone.name}</span>
                      {milestone.completed && (
                        <span className="ml-2 px-1.5 py-0.5 rounded-full bg-green-100 text-green-800 text-2xs font-bold">
                          {milestone.score}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              
              <button className="flex-shrink-0 flex items-center bg-white border border-green-500 text-gray-700 rounded-full hover:bg-gray-50 hover:border-green-800 transition-colors text-xs whitespace-nowrap">
                <FiDownload className="mr-2" size={14} />
                <span className='text-xs'>Download Materials</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Section - Upcoming & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Upcoming Milestones */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <h2 className="text-md font-semibold text-gray-800 mb-4">
            <FiClock className="inline mr-2 text-green-600" />
            Upcoming Milestones
          </h2>
          
          <div className="space-y-4">
            {progressData.upcomingMilestones.map((item, index) => (
              <div 
                key={index} 
                className={`p-3 rounded-lg border-l-4 ${
                  item.priority === "urgent" 
                    ? "border-red-500 bg-red-50" 
                    : "border-blue-500 bg-blue-50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-medium text-gray-800">{item.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{item.course}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    item.priority === "urgent" 
                      ? "bg-red-100 text-red-800" 
                      : "bg-blue-100 text-blue-800"
                  }`}>
                    {item.daysLeft} day{item.daysLeft !== 1 ? "s" : ""} left
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-500">Due: {item.due}</span>
                  <button className="text-xs text-green-600 hover:text-green-800 flex items-center">
                    Details <FiChevronRight className="ml-1" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Achievements */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-green-100">
          <h2 className="text-md font-semibold text-gray-800 mb-4">
            <FiAward className="inline mr-2 text-green-600" />
            Your Achievements
          </h2>
          
          <div className="space-y-4">
            {progressData.achievements.map((achievement, index) => (
              <div key={index} className="flex items-start p-3 rounded-lg bg-gray-50">
                <div className={`p-2 rounded-full mr-3 ${
                  achievement.badge === "gold" 
                    ? "bg-yellow-100 text-yellow-600" 
                    : "bg-gray-200 text-gray-600"
                }`}>
                  <FiAward className="text-lg" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-gray-800">{achievement.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{achievement.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">{achievement.date}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      achievement.badge === "gold" 
                        ? "bg-yellow-100 text-yellow-800" 
                        : "bg-gray-200 text-gray-800"
                    }`}>
                      {achievement.badge === "gold" ? "Gold Badge" : "Silver Badge"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearnerProgress;