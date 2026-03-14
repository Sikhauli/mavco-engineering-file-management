import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Calendar, CheckCircle, Briefcase, 
  DollarSign, Award, TrendingUp, Bell, 
  FileText, BarChart3, Clock, Mail,
  Coffee, Target, PieChart, Activity,
  Users, Star, ChevronRight, Menu,
  MoreVertical, ArrowUpRight, ArrowDownRight,
  Shield, Sparkles, ChevronDown, Search,
  Filter, Plus, Download, Eye, Edit,
  MessageCircle, Gift, Heart, Zap,
  BookOpen, Camera, Phone, MapPin,
  Globe, Linkedin, Twitter, Github,
  Settings, LogOut, HelpCircle
} from 'lucide-react';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const EmployeeDashboard = ({ user = { name: 'John Doe', role: 'Senior Developer', avatar: 'JD' } }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedView, setSelectedView] = useState('overview');
  
  // Tasks Data
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Complete Q3 Financial Report', project: 'Finance', due: '2024-03-15', priority: 'high', completed: false, assignee: 'John Doe', estimated: '4h' },
    { id: 2, title: 'Review PRD for Project Phoenix', project: 'Product', due: '2024-03-16', priority: 'medium', completed: false, assignee: 'John Doe', estimated: '2h' },
    { id: 3, title: 'Team Sprint Planning', project: 'Engineering', due: '2024-03-14', priority: 'high', completed: true, assignee: 'John Doe', estimated: '1.5h' },
    { id: 4, title: 'Client Presentation Deck', project: 'Sales', due: '2024-03-18', priority: 'high', completed: false, assignee: 'John Doe', estimated: '3h' },
    { id: 5, title: 'Code Review for Feature X', project: 'Engineering', due: '2024-03-15', priority: 'medium', completed: false, assignee: 'John Doe', estimated: '2h' },
    { id: 6, title: 'Update Documentation', project: 'Product', due: '2024-03-20', priority: 'low', completed: false, assignee: 'John Doe', estimated: '1h' },
  ]);

  // Time Off Data
  const [timeOff, setTimeOff] = useState({
    available: 18,
    used: 7,
    planned: 5,
    sick: 2,
    personal: 3,
    vacation: 10,
    pending: 2
  });

  // Performance Data
  const [performance, setPerformance] = useState({
    rating: 4.5,
    goals: 12,
    completedGoals: 9,
    feedback: 8,
    kpis: [
      { name: 'Code Quality', score: 94, target: 90 },
      { name: 'Task Completion', score: 88, target: 85 },
      { name: 'Team Collaboration', score: 92, target: 90 },
      { name: 'Innovation', score: 78, target: 80 }
    ],
    achievements: [
      { id: 1, name: 'Top Performer Q2', date: '2023-06-30', icon: Award },
      { id: 2, name: 'Project Lead - Launch', date: '2023-08-15', icon: Star },
      { id: 3, name: 'Mentor of the Month', date: '2023-09-01', icon: Users }
    ]
  });

  // Meetings Data
  const [upcomingMeetings, setUpcomingMeetings] = useState([
    { id: 1, title: 'Daily Standup', time: '10:30 AM', duration: '30 min', participants: 8, location: 'Zoom', host: 'Sarah Chen' },
    { id: 2, title: 'Sprint Review', time: '2:00 PM', duration: '1 hr', participants: 12, location: 'Conference Room B', host: 'Mike Johnson' },
    { id: 3, title: 'Client Call - ABC Corp', time: '4:30 PM', duration: '45 min', participants: 5, location: 'Teams', host: 'John Doe' },
    { id: 4, title: '1:1 with Manager', time: 'Tomorrow, 11:00 AM', duration: '30 min', participants: 2, location: 'Zoom', host: 'Emma Wilson' },
  ]);

  // Activity Data
  const [recentActivity, setRecentActivity] = useState([
    { id: 1, action: 'Completed task', item: 'Q3 Financial Analysis', time: '2 hours ago', icon: CheckCircle, color: 'emerald' },
    { id: 2, action: 'Received feedback', item: 'Project Phoenix PRD', time: 'Yesterday', icon: MessageCircle, color: 'emerald' },
    { id: 3, action: 'Submitted report', item: 'Monthly Progress Review', time: 'Oct 12', icon: FileText, color: 'purple' },
    { id: 4, action: 'Attended meeting', item: 'Sprint Planning', time: 'Oct 11', icon: Users, color: 'amber' },
    { id: 5, action: 'Merged PR', item: 'Feature/analytics-dashboard', time: 'Oct 10', icon: Github, color: 'green' },
  ]);

  // Notifications
  const notifications = [
    { id: 1, type: 'task', message: 'Task "Q3 Report" due today', severity: 'high', time: '1h ago' },
    { id: 2, type: 'meeting', message: 'Meeting in 15 minutes: Daily Standup', severity: 'medium', time: '30 min ago' },
    { id: 3, type: 'feedback', message: 'New feedback received on PR #234', severity: 'low', time: '2h ago' },
    { id: 4, type: 'approval', message: 'Time off request approved', severity: 'low', time: '5h ago' },
    { id: 5, type: 'achievement', message: 'New achievement unlocked!', severity: 'medium', time: '1d ago' },
  ];

  // Documents
  const [documents, setDocuments] = useState([
    { id: 1, name: 'Employment Contract.pdf', type: 'PDF', size: '2.4 MB', updated: '2023-01-15' },
    { id: 2, name: 'Performance Review Q3.docx', type: 'DOCX', size: '1.1 MB', updated: '2023-09-30' },
    { id: 3, name: 'Training Certificate.pdf', type: 'PDF', size: '856 KB', updated: '2023-08-22' },
    { id: 4, name: 'Benefits Summary.pdf', type: 'PDF', size: '1.8 MB', updated: '2023-10-01' },
  ]);

  // Benefits
  const [benefits, setBenefits] = useState({
    health: 'Premium Plan',
    dental: 'Basic Plan',
    vision: 'Enhanced',
    retirement401k: '6% Match',
    wellness: '$500/year',
    learning: '$2000/year'
  });

  // Team
  const [team, setTeam] = useState([
    { id: 1, name: 'Sarah Chen', role: 'Tech Lead', avatar: 'SC', status: 'online' },
    { id: 2, name: 'Mike Johnson', role: 'Senior Developer', avatar: 'MJ', status: 'busy' },
    { id: 3, name: 'Emily Rodriguez', role: 'Product Manager', avatar: 'ER', status: 'away' },
    { id: 4, name: 'David Kim', role: 'UX Designer', avatar: 'DK', status: 'online' },
  ]);

  // Quick Actions
  const quickActions = [
    { icon: Clock, label: 'Clock In', color: 'emerald', action: () => alert('Clock in functionality') },
    { icon: Calendar, label: 'Request Time Off', color: 'emerald', action: () => alert('Time off request') },
    { icon: FileText, label: 'Submit Report', color: 'purple', action: () => alert('Submit report') },
    { icon: MessageCircle, label: 'Give Feedback', color: 'amber', action: () => alert('Give feedback') },
  ];

  const toggleTaskCompletion = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-amber-600 bg-amber-100';
      case 'low': return 'text-emerald-600 bg-emerald-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  const formatDate = (date) => {
    const today = new Date();
    const dueDate = new Date(date);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 0) return 'Overdue';
    return dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-50 font-sans"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Enhanced Header */}
      <header className="border-b border-slate-200/80 sticky top-0 z-10 backdrop-blur-xl bg-white/70">
        <div className="flex items-center justify-between p-2">
          {/* Quick Actions */}
          <div className="hidden md:flex items-center gap-1">
            {quickActions.map((action, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={action.action}
                className={`p-2 hover:bg-${action.color}-50 rounded-lg transition-colors group relative`}
              >
                <action.icon className={`w-4 h-4 text-${action.color}-600`} />
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                  {action.label}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Search */}
          <div className={`relative transition-all duration-300 ${searchFocused ? 'w-72' : 'w-64'}`}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input 
              placeholder="Search tasks, documents, people..."
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-100 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 placeholder:text-slate-400"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-400">
              ⌘K
            </kbd>
          </div>  
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <motion.div
          variants={itemVariants}
          className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white shadow-xl shadow-emerald-600/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-1">Good {new Date().getHours() < 12 ? 'Morning' : 'Afternoon'}, {user.name}! 👋</h2>
              <p className="text-xs text-emerald-50/90">Here's your personalized overview for today</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-medium hover:bg-white/30 transition backdrop-blur-sm">
                <Calendar className="w-3 h-3 inline mr-1" />
                My Schedule
              </button>
              <button className="px-3 py-1.5 bg-white rounded-lg text-emerald-600 text-xs font-medium hover:bg-white/90 transition">
                <Target className="w-3 h-3 inline mr-1" />
                Goals
              </button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-2 md:grid-cols-4 gap-3"
        >
          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-emerald-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +3
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Tasks Due</p>
            <p className="text-lg font-bold text-slate-800">{tasks.filter(t => !t.completed).length}</p>
            <p className="text-xxs text-slate-400 mt-1">{tasks.filter(t => t.priority === 'high' && !t.completed).length} high priority</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Time Off</p>
            <p className="text-lg font-bold text-slate-800">{timeOff.available} days</p>
            <p className="text-xxs text-slate-400 mt-1">{timeOff.used} used, {timeOff.planned} planned</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Meetings Today</p>
            <p className="text-lg font-bold text-slate-800">{upcomingMeetings.filter(m => m.time.includes('Today') || !m.time.includes('Tomorrow')).length}</p>
            <p className="text-xxs text-slate-400 mt-1">Next: {upcomingMeetings[0]?.time}</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Star className="w-4 h-4 text-amber-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-emerald-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +0.3
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Performance</p>
            <p className="text-lg font-bold text-slate-800">{performance.rating}/5.0</p>
            <p className="text-xxs text-slate-400 mt-1">{performance.completedGoals}/{performance.goals} goals met</p>
          </motion.div>
        </motion.div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tasks Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">My Tasks</h3>
                    <p className="text-xxs text-slate-400">Track your daily priorities</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                    {tasks.filter(t => !t.completed).length} pending
                  </span>
                  <button className="p-1.5 hover:bg-slate-100 rounded-lg">
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                {tasks.slice(0, 5).map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg group border border-transparent hover:border-slate-200 transition-all"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTaskCompletion(task.id)}
                        className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className={`text-xs font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                            {task.title}
                          </p>
                          <span className={`text-xxs px-1.5 py-0.5 rounded-full ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xxs text-slate-400">{task.project}</span>
                          <span className="text-xxs text-slate-400">•</span>
                          <span className="text-xxs text-slate-400">Due {formatDate(task.due)}</span>
                          <span className="text-xxs text-slate-400">•</span>
                          <span className="text-xxs text-slate-400">{task.estimated}</span>
                        </div>
                      </div>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition">
                      <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </motion.div>
                ))}
              </div>

              <button className="w-full mt-4 text-xxs text-emerald-600 hover:text-emerald-700 font-medium py-2 flex items-center justify-center gap-1 border-t border-slate-100 pt-3">
                View All Tasks
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>

            {/* Performance Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Performance Overview</h3>
                    <p className="text-xxs text-slate-400">Q3 2023 • Track your progress</p>
                  </div>
                </div>
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                  {Math.round((performance.completedGoals / performance.goals) * 100)}% Complete
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-3 rounded-lg">
                  <p className="text-xxs text-slate-600 mb-1">Current Rating</p>
                  <div className="flex items-baseline">
                    <span className="text-lg font-bold text-amber-600">{performance.rating}</span>
                    <span className="text-xxs text-slate-400 ml-1">/5.0</span>
                  </div>
                  <div className="flex gap-0.5 mt-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        className={`w-3 h-3 ${
                          star <= Math.floor(performance.rating)
                            ? 'text-amber-400 fill-amber-400'
                            : star === Math.ceil(performance.rating) && !Number.isInteger(performance.rating)
                            ? 'text-amber-300 fill-amber-300'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 p-3 rounded-lg">
                  <p className="text-xxs text-slate-600 mb-1">Feedback Received</p>
                  <p className="text-lg font-bold text-emerald-600">{performance.feedback}</p>
                  <p className="text-xxs text-slate-400 mt-2">+3 this quarter</p>
                </div>
              </div>

              {/* KPIs */}
              <div className="space-y-3">
                {performance.kpis.map((kpi, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-slate-700">{kpi.name}</span>
                      <span className="text-xs font-medium text-slate-800">{kpi.score}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${kpi.score}%` }}
                        transition={{ duration: 1, delay: 0.3 + index * 0.05 }}
                        className={`h-1.5 rounded-full ${
                          kpi.score >= kpi.target ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                      />
                    </div>
                    <div className="flex justify-between text-xxs text-slate-400 mt-1">
                      <span>Target: {kpi.target}%</span>
                      <span>{kpi.score - kpi.target > 0 ? '+' : ''}{kpi.score - kpi.target}% vs target</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Achievements */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xxs font-medium text-slate-500 mb-2">Recent Achievements</p>
                <div className="flex gap-2">
                  {performance.achievements.map(achievement => (
                    <div key={achievement.id} className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-lg">
                      <achievement.icon className="w-3 h-3 text-amber-600" />
                      <span className="text-xxs text-slate-700">{achievement.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - 1 column */}
          <div className="space-y-4">
            {/* Profile Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-indigo-600 rounded-xl flex items-center justify-center text-white text-lg font-medium shadow-lg shadow-blue-500/20">
                  {user.avatar}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">{user.name}</h3>
                  <p className="text-xxs text-slate-400">{user.role}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                    <span className="text-xxs text-slate-400">Active</span>
                  </div>
                </div>
                <button className="ml-auto p-2 hover:bg-slate-100 rounded-lg">
                  <Edit className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-slate-50 p-2 rounded-lg">
                  <p className="text-xxs text-slate-400">Department</p>
                  <p className="text-xs font-medium text-slate-800">Engineering</p>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg">
                  <p className="text-xxs text-slate-400">Location</p>
                  <p className="text-xs font-medium text-slate-800">San Francisco</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xxs text-slate-600">
                  <Mail className="w-3 h-3" />
                  <span>john.doe@company.com</span>
                </div>
                <div className="flex items-center gap-2 text-xxs text-slate-600">
                  <Phone className="w-3 h-3" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center gap-2 text-xxs text-slate-600">
                  <MapPin className="w-3 h-3" />
                  <span>Floor 4, Desk 42</span>
                </div>
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                <button className="p-1.5 hover:bg-slate-100 rounded-lg">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                </button>
                <button className="p-1.5 hover:bg-slate-100 rounded-lg">
                  <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
                </button>
                <button className="p-1.5 hover:bg-slate-100 rounded-lg">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </motion.div>

            {/* Time Off Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Time Off</h3>
                    <p className="text-xxs text-slate-400">Balance & requests</p>
                  </div>
                </div>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                  {timeOff.available} days left
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-2 rounded-lg text-center">
                  <p className="text-xxs text-slate-500">Vacation</p>
                  <p className="text-sm font-bold text-emerald-600">{timeOff.vacation}</p>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 p-2 rounded-lg text-center">
                  <p className="text-xxs text-slate-500">Sick</p>
                  <p className="text-sm font-bold text-emerald-600">{timeOff.sick}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-2 rounded-lg text-center">
                  <p className="text-xxs text-slate-500">Personal</p>
                  <p className="text-sm font-bold text-purple-600">{timeOff.personal}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg mb-3">
                <div>
                  <p className="text-xs font-medium text-slate-800">Pending Requests</p>
                  <p className="text-xxs text-slate-400">{timeOff.pending} awaiting approval</p>
                </div>
                <span className="text-xs font-bold text-amber-600">{timeOff.pending}</span>
              </div>
              
              <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-1">
                <Plus className="w-3 h-3" />
                Request Time Off
              </button>
            </motion.div>

            {/* Upcoming Meetings */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Upcoming Meetings</h3>
                    <p className="text-xxs text-slate-400">Today's schedule</p>
                  </div>
                </div>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  {upcomingMeetings.length} total
                </span>
              </div>
              
              <div className="space-y-2">
                {upcomingMeetings.map((meeting, index) => (
                  <motion.div
                    key={meeting.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-200 transition-all"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-800">{meeting.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xxs text-slate-400">{meeting.time}</span>
                        <span className="text-xxs text-slate-400">•</span>
                        <span className="text-xxs text-slate-400">{meeting.duration}</span>
                        <span className="text-xxs text-slate-400">•</span>
                        <span className="text-xxs text-slate-400">{meeting.participants} people</span>
                      </div>
                    </div>
                    <button className="text-xxs bg-purple-100 text-purple-700 px-2 py-1 rounded-lg hover:bg-purple-200 transition">
                      Join
                    </button>
                  </motion.div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-xxs text-slate-500 hover:text-slate-700 font-medium py-2 flex items-center justify-center gap-1 border-t border-slate-100 pt-3">
                View Full Schedule
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>

            {/* Team */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center">
                    <Users className="w-4 h-4 text-pink-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Team</h3>
                    <p className="text-xxs text-slate-400">Colleagues & collaborators</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                {team.map((member, index) => (
                  <div key={member.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg flex items-center justify-center text-white text-xs font-medium relative">
                        {member.avatar}
                        <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-white ${
                          member.status === 'online' ? 'bg-emerald-500' :
                          member.status === 'busy' ? 'bg-red-500' : 'bg-amber-500'
                        }`} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-800">{member.name}</p>
                        <p className="text-xxs text-slate-400">{member.role}</p>
                      </div>
                    </div>
                    <button className="text-xxs text-emerald-600 hover:text-emerald-700">
                      Message
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Documents */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">My Documents</h3>
                    <p className="text-xxs text-slate-400">Recent files</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                {documents.map((doc, index) => (
                  <div key={doc.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-xs font-medium text-slate-800">{doc.name}</p>
                        <p className="text-xxs text-slate-400">{doc.size} • Updated {formatDate(doc.updated)}</p>
                      </div>
                    </div>
                    <button className="p-1 hover:bg-slate-200 rounded">
                      <Download className="w-3 h-3 text-slate-400" />
                    </button>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-xxs text-indigo-600 hover:text-indigo-700 font-medium py-2 flex items-center justify-center gap-1 border-t border-slate-100 pt-3">
                View All Documents
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-4 h-4 text-slate-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Recent Activity</h3>
                  <p className="text-xxs text-slate-400">Your latest actions</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className={`w-6 h-6 rounded-full bg-${activity.color}-100 flex items-center justify-center flex-shrink-0`}>
                      <activity.icon className={`w-3 h-3 text-${activity.color}-600`} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-800">
                        <span className="font-medium">{activity.action}</span>: {activity.item}
                      </p>
                      <p className="text-xxs text-slate-400 mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </motion.div>
  );
};

export default EmployeeDashboard;