import React, { useState } from 'react';
import { 
  FaCheck, FaClock, FaExclamationTriangle, FaUser, 
  FaEllipsisV, FaArrowRight, FaSearch, FaFilter,
  FaChartPie, FaTasks, FaBell, FaCheckCircle,
  FaPaperPlane, FaComments, FaCalendarAlt,
  FaChevronDown, FaPlus, FaEdit, FaTachometerAlt,
  FaInbox, FaSignOutAlt, FaCog, FaTimes
} from 'react-icons/fa';

import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  USER_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

const EmployeeTaskManager = () => {
  // State for tasks and UI
  const [tasks, setTasks] = useState([
    { 
      id: 1, 
      title: 'Update campaign analytics', 
      assignee: 'Sarah Johnson', 
      dueDate: '2023-09-15', 
      priority: 'high', 
      status: 'todo', 
      description: 'Analyze Q3 campaign performance and prepare report',
      assignedBy: 'Marketing Manager',
      comments: [],
      project: 'Marketing Campaigns'
    },
    { 
      id: 2, 
      title: 'Social media content', 
      assignee: 'Sarah Johnson', 
      dueDate: '2023-09-18', 
      priority: 'medium', 
      status: 'todo', 
      description: 'Create content for next week\'s social media calendar',
      assignedBy: 'Content Director',
      comments: [],
      project: 'Content Creation'
    },
    { 
      id: 3, 
      title: 'Blog article', 
      assignee: 'Sarah Johnson', 
      dueDate: '2023-09-20', 
      priority: 'low', 
      status: 'in-progress', 
      description: 'Write article about industry trends for Q4',
      assignedBy: 'Editor-in-Chief',
      comments: [],
      project: 'Content Creation'
    },
    { 
      id: 4, 
      title: 'Website redesign', 
      assignee: 'Sarah Johnson', 
      dueDate: '2023-09-25', 
      priority: 'medium', 
      status: 'review', 
      description: 'Review final mockups for homepage redesign',
      assignedBy: 'Design Lead',
      comments: [
        { user: 'Design Lead', text: 'Please focus on the mobile experience', time: '2 hours ago' }
      ],
      project: 'Client Projects'
    },
    { 
      id: 5, 
      title: 'Client presentation', 
      assignee: 'Sarah Johnson', 
      dueDate: '2023-09-28', 
      priority: 'high', 
      status: 'completed', 
      description: 'Prepare slides for upcoming client meeting',
      assignedBy: 'Account Manager',
      comments: [
        { user: 'Account Manager', text: 'Great work on this!', time: '1 day ago' }
      ],
      project: 'Client Projects'
    }
  ]);

  const [filter, setFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTask, setSelectedTask] = useState(tasks[0]);
  const [newComment, setNewComment] = useState('');
  const [activeView, setActiveView] = useState('tasks');

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);


  // Change task status
  const changeStatus = (id, newStatus) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? {...task, status: newStatus} : task
    );
    setTasks(updatedTasks);
    
    // Update selected task if it's the one being modified
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask({...selectedTask, status: newStatus});
    }
  };

  // Request review for a task
  const requestReview = (id) => {
    changeStatus(id, 'review');
  };

  // Add a comment to a task
  const addComment = (taskId) => {
    if (!newComment.trim()) return;
    
    const comment = {
      user: 'You',
      text: newComment,
      time: 'Just now'
    };
    
    const updatedTasks = tasks.map(task => 
      task.id === taskId 
        ? {...task, comments: [...task.comments, comment]} 
        : task
    );
    
    setTasks(updatedTasks);
    
    // Update selected task if it's the one being commented on
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({...selectedTask, comments: [...selectedTask.comments, comment]});
    }
    
    setNewComment('');
  };

  // Get unique projects
  const projects = ['all', ...new Set(tasks.map(task => task.project))];

  // Filter tasks based on status, project and search term
  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'all' || task.status === filter;
    const matchesProject = projectFilter === 'all' || task.project === projectFilter;
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         task.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesProject && matchesSearch;
  });

  // Count tasks by status
  const taskCounts = {
    all: tasks.length,
    todo: tasks.filter(task => task.status === 'todo').length,
    'in-progress': tasks.filter(task => task.status === 'in-progress').length,
    review: tasks.filter(task => task.status === 'review').length,
    completed: tasks.filter(task => task.status === 'completed').length
  };

  // Get priority color and icon
  const getPriorityInfo = (priority) => {
    switch(priority) {
      case 'high': 
        return { color: 'text-red-500', bgColor: 'bg-red-100', icon: <FaExclamationTriangle /> };
      case 'medium': 
        return { color: 'text-yellow-500', bgColor: 'bg-yellow-100', icon: <FaClock /> };
      case 'low': 
        return { color: 'text-blue-500', bgColor: 'bg-blue-100', icon: <FaCheck /> };
      default: 
        return { color: 'text-gray-500', bgColor: 'bg-gray-100', icon: <FaCheck /> };
    }
  };

  // Get status color and text
  const getStatusInfo = (status) => {
    switch(status) {
      case 'todo': 
        return { color: 'text-yellow-500', bgColor: 'bg-yellow-100', text: 'To Do', icon: <FaClock /> };
      case 'in-progress': 
        return { color: 'text-blue-500', bgColor: 'bg-blue-100', text: 'In Progress', icon: <FaArrowRight /> };
      case 'review': 
        return { color: 'text-purple-500', bgColor: 'bg-purple-100', text: 'In Review', icon: <FaCheckCircle /> };
      case 'completed': 
        return { color: 'text-green-500', bgColor: 'bg-green-100', text: 'Completed', icon: <FaCheck /> };
      default: 
        return { color: 'text-gray-500', bgColor: 'bg-gray-100', text: status, icon: <FaCheck /> };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col p-8">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex items-center">            
            <nav className="hidden md:flex space-x-1">
              <button 
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center ${activeView === 'dashboard' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                onClick={() => setActiveView('dashboard')}
              >
                <FaTachometerAlt className="mr-2" /> Dashboard
              </button>
              <button 
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center ${activeView === 'tasks' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                onClick={() => setActiveView('tasks')}
              >
                <FaInbox className="mr-2" /> My Tasks
              </button>
              <button 
                className={`px-4 py-2 rounded-md text-sm font-medium flex items-center ${activeView === 'team' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                onClick={() => setActiveView('team')}
              >
                <FaUser className="mr-2" /> Team
              </button>
            </nav>
          </div>
          
          <div className="flex items-center">
            <div className="relative mr-4 hidden md:block">
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button className="p-2 rounded-lg hover:bg-gray-100 mr-2 relative">
              <FaBell className="text-gray-600" />
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
            </button>
            
            <div className="flex items-center ml-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
                <FaUser />
              </div>
              <button className="ml-2 text-gray-600">
                <FaChevronDown className="text-xs" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Filters */}
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-3">
          {/* Workspace Filter */}
          <div className="flex items-center">
            <span className="text-sm text-gray-600 mr-2">Workspace:</span>
            <div className="flex flex-wrap gap-2">
              {projects.map(project => (
                <button
                  key={project}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${projectFilter === project ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                  onClick={() => setProjectFilter(project)}
                >
                  {project === 'all' ? 'All Projects' : project}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center ml-4">
            <span className="text-sm text-gray-600 mr-2">Status:</span>
            <div className="flex flex-wrap gap-2">
              <button 
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                onClick={() => setFilter('all')}
              >
                All <span className="ml-1 bg-blue-500 text-white px-1.5 py-0.5 rounded-full">{taskCounts.all}</span>
              </button>
              <button 
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${filter === 'todo' ? 'bg-yellow-500 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                onClick={() => setFilter('todo')}
              >
                To Do <span className="ml-1 bg-yellow-600 text-white px-1.5 py-0.5 rounded-full">{taskCounts.todo}</span>
              </button>
              <button 
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${filter === 'in-progress' ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                onClick={() => setFilter('in-progress')}
              >
                In Progress <span className="ml-1 bg-blue-600 text-white px-1.5 py-0.5 rounded-full">{taskCounts['in-progress']}</span>
              </button>
              <button 
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${filter === 'review' ? 'bg-purple-500 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                onClick={() => setFilter('review')}
              >
                Review <span className="ml-1 bg-purple-600 text-white px-1.5 py-0.5 rounded-full">{taskCounts.review}</span>
              </button>
              <button 
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${filter === 'completed' ? 'bg-green-500 text-white' : 'bg-white text-gray-600 border border-gray-300'}`}
                onClick={() => setFilter('completed')}
              >
                Completed <span className="ml-1 bg-green-600 text-white px-1.5 py-0.5 rounded-full">{taskCounts.completed}</span>
              </button>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(filter !== 'all' || projectFilter !== 'all') && (
            <button 
              className="ml-auto flex items-center text-xs text-gray-500 hover:text-gray-700"
              onClick={() => {
                setFilter('all');
                setProjectFilter('all');
              }}
            >
              <FaTimes className="mr-1" /> Clear filters
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {/* Dashboard Header */}
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
            <p className="text-gray-600">Manage your assigned tasks and track progress</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center border border-gray-300 rounded-lg pl-3 pr-2 py-1.5">
              <FaFilter className="text-gray-400 mr-2" />
              <span className="text-sm">Sort by: Due Date</span>
              <FaChevronDown className="ml-1 text-xs text-gray-400" />
            </div>
            <button className="flex items-center text-sm bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
              <FaPlus className="mr-1" /> New View
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaInbox className="text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm text-gray-500">Total Tasks</h3>
                <p className="text-xl font-bold">{taskCounts.all}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FaClock className="text-yellow-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm text-gray-500">To Do</h3>
                <p className="text-xl font-bold">{taskCounts.todo}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaArrowRight className="text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm text-gray-500">In Progress</h3>
                <p className="text-xl font-bold">{taskCounts['in-progress']}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FaCheckCircle className="text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm text-gray-500">In Review</h3>
                <p className="text-xl font-bold">{taskCounts.review}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <FaCheck className="text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm text-gray-500">Completed</h3>
                <p className="text-xl font-bold">{taskCounts.completed}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Task List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200 p-4 flex items-center justify-between">
            <div className="flex items-center">
              <h3 className="font-semibold">Task List</h3>
              <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full ml-2">{filteredTasks.length} tasks</span>
            </div>
            <div className="flex items-center md:hidden">
              <FaSearch className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search..."
                className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredTasks.map(task => (
              <div 
                key={task.id} 
                className={`p-4 cursor-pointer transition ${selectedTask?.id === task.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                onClick={() => setSelectedTask(task)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${getStatusInfo(task.status).bgColor} ${getStatusInfo(task.status).color}`}>
                      {getStatusInfo(task.status).icon}
                    </div>
                    <div>
                      <h3 className="font-medium">{task.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                      
                      <div className="flex items-center mt-2 space-x-4">
                        <div className="flex items-center text-xs text-gray-500">
                          <FaUser className="mr-1" />
                          {task.assignedBy}
                        </div>
                        <div className="flex items-center text-xs text-gray-500">
                          <FaCalendarAlt className="mr-1" />
                          {task.dueDate}
                        </div>
                        <div className={`flex items-center text-xs ${getPriorityInfo(task.priority).color}`}>
                          {getPriorityInfo(task.priority).icon}
                          <span className="ml-1 capitalize">{task.priority}</span>
                        </div>
                        <div className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                          {task.project}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {task.status !== 'completed' && (
                      <button 
                        className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (task.status === 'in-progress') {
                            requestReview(task.id);
                          } else if (task.status === 'todo') {
                            changeStatus(task.id, 'in-progress');
                          }
                        }}
                      >
                        {task.status === 'todo' ? 'Start Task' : 'Request Review'}
                      </button>
                    )}
                    <button className="text-gray-400 hover:text-gray-600 p-1">
                      <FaEllipsisV />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Task Details */}
        {selectedTask && (
          <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{selectedTask.title}</h2>
                <div className="flex items-center mt-2 space-x-3">
                  <div className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getStatusInfo(selectedTask.status).bgColor} ${getStatusInfo(selectedTask.status).color}`}>
                    {getStatusInfo(selectedTask.status).icon}
                    <span className="ml-1">{getStatusInfo(selectedTask.status).text}</span>
                  </div>
                  
                  <div className={`flex items-center text-sm ${getPriorityInfo(selectedTask.priority).color}`}>
                    {getPriorityInfo(selectedTask.priority).icon}
                    <span className="ml-1 capitalize">{selectedTask.priority} priority</span>
                  </div>

                  <div className="text-sm px-3 py-1 bg-gray-100 text-gray-600 rounded">
                    {selectedTask.project}
                  </div>
                </div>
              </div>
              
              <button className="p-2 rounded-lg hover:bg-gray-100">
                <FaEllipsisV />
              </button>
            </div>
            
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Description</h3>
              <p className="mt-2 text-gray-700">{selectedTask.description}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Assigned By</h3>
                <div className="flex items-center mt-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white">
                    <FaUser />
                  </div>
                  <span className="ml-2 font-medium">{selectedTask.assignedBy}</span>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Due Date</h3>
                <div className="flex items-center mt-2">
                  <FaCalendarAlt className="text-gray-400" />
                  <span className="ml-2 font-medium">{selectedTask.dueDate}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Activity</h3>
              
              <div className="space-y-4">
                {selectedTask.comments.map((comment, index) => (
                  <div key={index} className="flex">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0 flex items-center justify-center">
                      <FaUser className="text-gray-600" />
                    </div>
                    <div className="ml-3">
                      <div className="bg-gray-100 rounded-lg p-3">
                        <div className="flex items-center">
                          <span className="font-medium">{comment.user}</span>
                          <span className="text-xs text-gray-500 ml-2">{comment.time}</span>
                        </div>
                        <p className="mt-1 text-sm">{comment.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="flex mt-4">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex-shrink-0 flex items-center justify-center text-white">
                    <FaUser />
                  </div>
                  <div className="ml-3 flex-1">
                    <textarea
                      rows="2"
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    ></textarea>
                    <div className="flex justify-end mt-2">
                      <button 
                        className="bg-blue-600 text-white py-1.5 px-4 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                        onClick={() => addComment(selectedTask.id)}
                      >
                        <FaPaperPlane className="mr-1" /> Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Actions</h3>
              
              <div className="flex space-x-3">
                {selectedTask.status === 'todo' && (
                  <button 
                    className="bg-blue-600 text-white py-2 px-4 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                    onClick={() => changeStatus(selectedTask.id, 'in-progress')}
                  >
                    <FaArrowRight className="mr-1" /> Start Task
                  </button>
                )}
                
                {selectedTask.status === 'in-progress' && (
                  <button 
                    className="bg-blue-600 text-white py-2 px-4 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                    onClick={() => requestReview(selectedTask.id)}
                  >
                    <FaCheckCircle className="mr-1" /> Request Review
                  </button>
                )}
                
                {selectedTask.status === 'review' && (
                  <button className="bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm hover:bg-gray-300 flex items-center" disabled>
                    <FaClock className="mr-1" /> Waiting for Review
                  </button>
                )}
                
                {selectedTask.status === 'completed' && (
                  <button className="bg-green-100 text-green-700 py-2 px-4 rounded-lg text-sm hover:bg-green-200 flex items-center" disabled>
                    <FaCheck className="mr-1" /> Completed
                  </button>
                )}
                
                <button className="border border-gray-300 text-gray-700 py-2 px-4 rounded-lg text-sm hover:bg-gray-50 flex items-center">
                  <FaComments className="mr-1" /> Request Help
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EmployeeTaskManager;