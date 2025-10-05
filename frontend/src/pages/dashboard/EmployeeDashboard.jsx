import { useState } from 'react';
import { 
  FiUser, FiCalendar, FiCheckCircle, FiBriefcase, 
  FiDollarSign, FiAward, FiTrendingUp, FiBell, 
  FiFileText, FiBarChart2, FiClock, FiMail,
  FiCoffee, FiTarget, FiPieChart, FiActivity
} from 'react-icons/fi';

const EmployeeDashboard = ({ user }) => {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Complete Q3 Report', project: 'Finance', due: 'Today', priority: 'high', completed: false },
    { id: 2, title: 'Review PRD for Project X', project: 'Product', due: 'Tomorrow', priority: 'medium', completed: false },
    { id: 3, title: 'Team Meeting Preparation', project: 'Engineering', due: 'Oct 15', priority: 'low', completed: true },
    { id: 4, title: 'Client Presentation Deck', project: 'Sales', due: 'Oct 18', priority: 'high', completed: false },
  ]);

  const [timeOff, setTimeOff] = useState({
    available: 15,
    used: 5,
    planned: 3
  });

  const [performance, setPerformance] = useState({
    rating: 4.2,
    goals: 7,
    completedGoals: 5,
    feedback: 3
  });

  const [upcomingMeetings, setUpcomingMeetings] = useState([
    { id: 1, title: 'Team Sync', time: '10:30 AM', participants: 8 },
    { id: 2, title: 'Project Review', time: '2:00 PM', participants: 5 },
    { id: 3, title: 'Client Call', time: '4:30 PM', participants: 3 },
  ]);

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, action: 'Completed task', item: 'Q3 Analysis', time: '2 hours ago' },
    { id: 2, action: 'Received feedback', item: 'Project X', time: 'Yesterday' },
    { id: 3, action: 'Submitted report', item: 'Monthly Review', time: 'Oct 10' },
  ]);

  const toggleTaskCompletion = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const requestTimeOff = () => {
    // This would typically open a modal or navigate to a form
    alert('Time off request functionality would open here');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Tasks Due</p>
                <p className="text-lg font-bold text-blue-600 mt-1">{tasks.filter(t => !t.completed).length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <FiCheckCircle className="text-blue-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">{tasks.filter(t => t.priority === 'high' && !t.completed).length} high priority</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Time Off</p>
                <p className="text-lg font-bold text-green-600 mt-1">{timeOff.available} days</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <FiCalendar className="text-green-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">{timeOff.used} used, {timeOff.planned} planned</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Meetings</p>
                <p className="text-lg font-bold text-purple-600 mt-1">{upcomingMeetings.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <FiBriefcase className="text-purple-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Next: {upcomingMeetings[0]?.time}</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Performance</p>
                <p className="text-lg font-bold text-orange-600 mt-1">{performance.rating}/5</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                <FiTrendingUp className="text-orange-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">{performance.completedGoals}/{performance.goals} goals met</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tasks Card */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiCheckCircle className="mr-2 text-blue-600" size={14} />
                  My Tasks
                </h2>
                <span className="text-[11px] bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {tasks.filter(t => !t.completed).length} pending
                </span>
              </div>
              
              <div className="space-y-3">
                {tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskCompletion(task.id)}
                        className="h-3.5 w-3.5 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="ml-3">
                        <p className={`text-xs font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                          {task.title}
                        </p>
                        <p className="text-[11px] text-gray-500">{task.project} • Due {task.due}</p>
                      </div>
                    </div>
                    <span className={`text-[11px] px-2 py-1 rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-800' : 
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Card */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiActivity className="mr-2 text-orange-600" size={14} />
                  Performance Overview
                </h2>
                <span className="text-[11px] bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                  Q3 2023
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-3 rounded-lg">
                  <p className="text-[11px] text-gray-600">Current Rating</p>
                  <div className="flex items-end mt-1">
                    <span className="text-lg font-bold text-orange-600">{performance.rating}</span>
                    <span className="text-[11px] text-gray-500 ml-1 mb-0.5">/ 5.0</span>
                  </div>
                  <div className="flex mt-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <div
                        key={star}
                        className={`w-2 h-2 rounded-full mx-0.5 ${
                          star <= Math.floor(performance.rating) 
                            ? 'bg-orange-500' 
                            : star === Math.ceil(performance.rating) && !Number.isInteger(performance.rating)
                            ? 'bg-orange-300'
                            : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-lg">
                  <p className="text-[11px] text-gray-600">Goals Progress</p>
                  <div className="mt-1">
                    <span className="text-lg font-bold text-blue-600">{performance.completedGoals}</span>
                    <span className="text-[11px] text-gray-500">/{performance.goals}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                    <div 
                      className="h-1.5 rounded-full bg-blue-500" 
                      style={{ width: `${(performance.completedGoals / performance.goals) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                    <FiTarget className="text-green-600" size={14} />
                  </div>
                  <div className="ml-3">
                    <p className="text-xs font-medium text-gray-800">Goal Achievement</p>
                    <p className="text-[11px] text-gray-500">{Math.round((performance.completedGoals / performance.goals) * 100)}% completed</p>
                  </div>
                </div>
                <button className="text-[11px] text-blue-600 hover:text-blue-800 font-medium">
                  View Details
                </button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Time Off Card */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="mr-2 text-green-600" size={14} />
                  Time Off Balance
                </h2>
                <span className="text-[11px] bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {timeOff.available} days left
                </span>
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-lg mb-3">
                <div className="text-center">
                  <p className="text-[11px] text-gray-600">Available Balance</p>
                  <p className="text-xl font-bold text-gray-800">{timeOff.available} days</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <p className="text-[11px] text-gray-600">Used</p>
                  <p className="text-sm font-bold text-gray-800">{timeOff.used}</p>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <p className="text-[11px] text-gray-600">Planned</p>
                  <p className="text-sm font-bold text-gray-800">{timeOff.planned}</p>
                </div>
              </div>
              
              <button 
                onClick={requestTimeOff}
                className="w-full bg-green-600 hover:bg-green-700 text-white text-xs font-medium py-2 rounded-lg transition-colors flex items-center justify-center"
              >
                Request Time Off
              </button>
            </div>

            {/* Upcoming Meetings Card */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <h2 className="text-xs font-semibold text-gray-800 mb-4 flex items-center">
                <FiBriefcase className="mr-2 text-purple-600" size={14} />
                Upcoming Meetings
              </h2>
              
              <div className="space-y-3">
                {upcomingMeetings.map(meeting => (
                  <div key={meeting.id} className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <p className="text-xs font-medium text-gray-800">{meeting.title}</p>
                      <p className="text-[11px] text-gray-500">{meeting.time} • {meeting.participants} people</p>
                    </div>
                    <button className="text-[11px] text-purple-600 hover:text-purple-800 font-medium">
                      Join
                    </button>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-gray-600 hover:text-gray-800 text-[11px] font-medium py-2 flex items-center justify-center">
                View Full Schedule
              </button>
            </div>

            {/* Recent Activity Card */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <h2 className="text-xs font-semibold text-gray-800 mb-4 flex items-center">
                <FiClock className="mr-2 text-gray-600" size={14} />
                Recent Activity
              </h2>
              
              <div className="space-y-3">
                {recentActivity.map(activity => (
                  <div key={activity.id} className="flex items-start p-2">
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center mt-0.5 mr-2">
                      <FiActivity className="text-blue-600" size={10} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-800">
                        <span className="font-medium">{activity.action}</span>: {activity.item}
                      </p>
                      <p className="text-[11px] text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;