import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, GraduationCap, DollarSign, TrendingUp, 
  AlertCircle, FileText, Download, Filter,
  UserPlus, BookOpen, Upload, Clock,
  Bell, Search, ChevronRight, Menu,
  BarChart3, PieChart, Activity, Settings,
  CreditCard, Calendar, ArrowUpRight,
  ArrowDownRight, MoreVertical, CheckCircle,
  XCircle, Clock3, DownloadCloud, Eye,
  ChevronDown, Briefcase, Wallet,
  Target, Award, Shield, Sparkles,
  Building2, Globe, LineChart, Zap,
  Mail, Phone, MapPin, Link,
  Github, Twitter, Linkedin, Star,
  Heart, ThumbsUp, MessageCircle,
  Gift, Coffee, Users as UsersIcon,
  UserCheck, UserX, UserMinus, UserPlus as UserPlusIcon
} from 'lucide-react';

const HRDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // HR Metrics Data
  const [hrMetrics, setHrMetrics] = useState({
    totalEmployees: 247,
    newHires: 12,
    turnover: 8,
    openPositions: 15,
    diversityRatio: '42%',
    avgTenure: '2.8 yrs',
    satisfaction: '87%',
    retention: '92%',
    trainingHours: 1240,
    applicationsThisMonth: 156,
    interviewsThisWeek: 23,
    offersPending: 8
  });

  // Employee Data
  const [employees, setEmployees] = useState([
    { id: 1, name: 'Sarah Johnson', position: 'Senior Developer', department: 'Engineering', status: 'Active', hireDate: '2022-03-15', performance: 4.5, avatar: 'SJ', email: 'sarah.j@company.com', phone: '+1 234-567-8901' },
    { id: 2, name: 'Michael Chen', position: 'Product Manager', department: 'Product', status: 'Active', hireDate: '2021-08-22', performance: 4.2, avatar: 'MC', email: 'michael.c@company.com', phone: '+1 234-567-8902' },
    { id: 3, name: 'Emma Rodriguez', position: 'UX Designer', department: 'Design', status: 'On Leave', hireDate: '2020-11-05', performance: 4.8, avatar: 'ER', email: 'emma.r@company.com', phone: '+1 234-567-8903' },
    { id: 4, name: 'David Kim', position: 'Data Analyst', department: 'Analytics', status: 'Active', hireDate: '2023-01-30', performance: 3.9, avatar: 'DK', email: 'david.k@company.com', phone: '+1 234-567-8904' },
    { id: 5, name: 'Jessica Williams', position: 'HR Specialist', department: 'HR', status: 'Active', hireDate: '2019-05-14', performance: 4.7, avatar: 'JW', email: 'jessica.w@company.com', phone: '+1 234-567-8905' },
  ]);

  // Recruitment Pipeline
  const [recruitment, setRecruitment] = useState({
    candidates: 47,
    interviews: 12,
    offers: 5,
    stages: [
      { stage: 'Applied', count: 47, icon: FileText, color: 'blue' },
      { stage: 'Screening', count: 28, icon: UserCheck, color: 'purple' },
      { stage: 'Interview', count: 12, icon: MessageCircle, color: 'amber' },
      { stage: 'Offer', count: 5, icon: Gift, color: 'emerald' },
      { stage: 'Hired', count: 3, icon: UserPlus, color: 'green' }
    ]
  });

  // Upcoming Events
  const [upcomingEvents, setUpcomingEvents] = useState([
    { id: 1, title: 'Benefits Enrollment Deadline', date: '2023-10-20', type: 'deadline', priority: 'high', attendees: 156 },
    { id: 2, title: 'Quarterly All-Hands Meeting', date: '2023-10-25', type: 'meeting', priority: 'medium', attendees: 247 },
    { id: 3, title: 'HR Training Session', date: '2023-10-28', type: 'training', priority: 'low', attendees: 45 },
    { id: 4, title: 'Performance Reviews', date: '2023-11-05', type: 'review', priority: 'high', attendees: 89 },
    { id: 5, title: 'Team Building Workshop', date: '2023-11-10', type: 'social', priority: 'medium', attendees: 120 },
    { id: 6, title: 'New Hire Orientation', date: '2023-11-15', type: 'training', priority: 'medium', attendees: 15 }
  ]);

  // Department Distribution
  const departmentData = [
    { department: 'Engineering', employees: 84, percentage: 34, color: 'bg-blue-500', icon: Users },
    { department: 'Sales', employees: 42, percentage: 17, color: 'bg-green-500', icon: TrendingUp },
    { department: 'Marketing', employees: 37, percentage: 15, color: 'bg-purple-500', icon: BarChart3 },
    { department: 'Operations', employees: 32, percentage: 13, color: 'bg-yellow-500', icon: Settings },
    { department: 'Customer Support', employees: 28, percentage: 11, color: 'bg-red-500', icon: MessageCircle },
    { department: 'HR', employees: 14, percentage: 6, color: 'bg-pink-500', icon: Heart },
    { department: 'Finance', employees: 10, percentage: 4, color: 'bg-emerald-500', icon: DollarSign },
  ];

  // Turnover Analysis
  const turnoverData = [
    { month: 'Apr', voluntary: 3, involuntary: 2, total: 5 },
    { month: 'May', voluntary: 2, involuntary: 1, total: 3 },
    { month: 'Jun', voluntary: 4, involuntary: 1, total: 5 },
    { month: 'Jul', voluntary: 3, involuntary: 2, total: 5 },
    { month: 'Aug', voluntary: 2, involuntary: 0, total: 2 },
    { month: 'Sep', voluntary: 5, involuntary: 3, total: 8 },
  ];

  // Benefits Utilization
  const benefitsData = [
    { name: 'Health Insurance', usage: 92, icon: Heart, color: 'emerald' },
    { name: '401k Matching', usage: 78, icon: DollarSign, color: 'blue' },
    { name: 'Paid Time Off', usage: 65, icon: Clock, color: 'purple' },
    { name: 'Remote Work', usage: 88, icon: Globe, color: 'amber' },
    { name: 'Learning Stipend', usage: 45, icon: GraduationCap, color: 'pink' }
  ];

  // Training Programs
  const trainingData = [
    { name: 'Leadership Development', enrolled: 45, completed: 23, progress: 51 },
    { name: 'Technical Skills', enrolled: 78, completed: 42, progress: 54 },
    { name: 'Diversity & Inclusion', enrolled: 120, completed: 89, progress: 74 },
    { name: 'Compliance Training', enrolled: 247, completed: 198, progress: 80 }
  ];

  const alerts = [
    { id: 1, type: 'turnover', message: 'Turnover rate increased by 2% in Engineering', severity: 'high', time: '2h ago' },
    { id: 2, type: 'hiring', message: '12 candidates in interview stage for Product roles', severity: 'low', time: '5h ago' },
    { id: 3, type: 'review', message: 'Performance reviews due next week for 89 employees', severity: 'high', time: '1d ago' },
    { id: 4, type: 'document', message: '3 employees missing I-9 documentation', severity: 'medium', time: '2d ago' },
    { id: 5, type: 'benefits', message: 'Open enrollment ends in 5 days', severity: 'high', time: '3d ago' }
  ];

  const quickStats = [
    { label: 'Total Employees', value: hrMetrics.totalEmployees, icon: Users, color: 'blue', change: '+5.2%', trend: 'up', subtitle: 'vs last month' },
    { label: 'New Hires', value: hrMetrics.newHires, icon: UserPlus, color: 'green', change: '+12.3%', trend: 'up', subtitle: 'this month' },
    { label: 'Open Positions', value: hrMetrics.openPositions, icon: Briefcase, color: 'purple', change: '-2%', trend: 'down', subtitle: 'vs last month' },
    { label: 'Satisfaction', value: hrMetrics.satisfaction, icon: ThumbsUp, color: 'amber', change: '+3%', trend: 'up', subtitle: 'employee score' },
    { label: 'Retention', value: hrMetrics.retention, icon: Heart, color: 'pink', change: '+1%', trend: 'up', subtitle: 'YTD' },
    { label: 'Training Hours', value: hrMetrics.trainingHours, icon: BookOpen, color: 'cyan', change: '+245', trend: 'up', subtitle: 'this quarter' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

 
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white shadow-xl shadow-emerald-600/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-1">Welcome back, John! 👋</h2>
              <p className="text-xs text-emerald-50/90">Here's your HR overview for today</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-medium hover:bg-white/30 transition backdrop-blur-sm">
                View Reports
              </button>
              <button className="px-3 py-1.5 bg-white rounded-lg text-emerald-600 text-xs font-medium hover:bg-white/90 transition">
                Take Action
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats Overview - 6 columns */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3"
        >
          {quickStats.map((stat, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -2 }}
              className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg bg-${stat.color}-100 flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 text-${stat.color}-600`} />
                </div>
                <span className={`flex items-center gap-0.5 text-xxs font-medium ${
                  stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                  {stat.change}
                </span>
              </div>
              <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">{stat.label}</p>
              <p className="text-sm font-bold text-slate-800">{stat.value}</p>
              <p className="text-xxs text-slate-400 mt-1">{stat.subtitle}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Tabs Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
          {['overview', 'employees', 'recruitment', 'analytics', 'benefits'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-medium capitalize rounded-t-lg transition-all ${
                activeTab === tab
                  ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column - 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            {/* Recruitment Pipeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <UserPlus className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Recruitment Pipeline</h3>
                    <p className="text-xxs text-slate-400">Active recruitment</p>
                  </div>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                  {recruitment.candidates} candidates
                </span>
              </div>
              
              <div className="grid grid-cols-5 gap-2 mb-4">
                {recruitment.stages.map((stage, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="text-center"
                  >
                    <div className={`bg-${stage.color}-100 rounded-lg p-2 mb-1 relative group`}>
                      <stage.icon className={`w-4 h-4 mx-auto text-${stage.color}-600`} />
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                        {stage.count} {stage.stage}
                      </div>
                    </div>
                    <p className="text-xxs text-slate-500">{stage.stage}</p>
                  </motion.div>
                ))}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-white rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <TrendingUp className="text-blue-600 w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-800">Hiring Progress</p>
                    <p className="text-xxs text-slate-400">{recruitment.offers} offers pending</p>
                  </div>
                </div>
                <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
                  View All
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>

            {/* Employee Directory */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Employee Directory</h3>
                    <p className="text-xxs text-slate-400">Team overview</p>
                  </div>
                </div>
                <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
                  View All
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              
              <div className="space-y-2">
                {employees.map((employee, index) => (
                  <motion.div
                    key={employee.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg group cursor-pointer"
                    onClick={() => setSelectedEmployee(employee)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-800 rounded-lg flex items-center justify-center text-white text-xs font-medium">
                        {employee.avatar}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-800">{employee.name}</p>
                        <p className="text-xxs text-slate-400">{employee.position}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xxs px-2 py-1 rounded-full ${
                        employee.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {employee.status}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map(star => (
                          <Star
                            key={star}
                            className={`w-2.5 h-2.5 ${
                              star <= Math.floor(employee.performance)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Training Programs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Training Programs</h3>
                    <p className="text-xxs text-slate-400">Employee development</p>
                  </div>
                </div>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  {hrMetrics.trainingHours} hours
                </span>
              </div>
              
              <div className="space-y-3">
                {trainingData.map((program, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-slate-700">{program.name}</span>
                      <span className="text-xxs text-slate-500">{program.enrolled} enrolled</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${program.progress}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                        className="h-full bg-purple-500 rounded-full"
                      />
                    </div>
                    <div className="flex justify-between text-xxs text-slate-400 mt-1">
                      <span>{program.completed} completed</span>
                      <span>{program.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - 1 column */}
          <div className="space-y-4">
            {/* Department Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <PieChart className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Department Distribution</h3>
                    <p className="text-xxs text-slate-400">Headcount by dept</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                {departmentData.map((dept, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${dept.color}`} />
                        <span className="text-xs text-slate-700">{dept.department}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-800">{dept.employees}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${dept.percentage}%` }}
                        transition={{ duration: 1, delay: 0.3 + index * 0.05 }}
                        className={`h-1.5 rounded-full ${dept.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Upcoming Events */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Upcoming Events</h3>
                    <p className="text-xxs text-slate-400">Next 30 days</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                {upcomingEvents.slice(0, 4).map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg group"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      event.priority === 'high' ? 'bg-red-100' :
                      event.priority === 'medium' ? 'bg-amber-100' : 'bg-blue-100'
                    }`}>
                      {event.type === 'deadline' && <Clock className={`w-4 h-4 ${
                        event.priority === 'high' ? 'text-red-600' :
                        event.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                      }`} />}
                      {event.type === 'meeting' && <Users className={`w-4 h-4 ${
                        event.priority === 'high' ? 'text-red-600' :
                        event.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                      }`} />}
                      {event.type === 'training' && <BookOpen className={`w-4 h-4 ${
                        event.priority === 'high' ? 'text-red-600' :
                        event.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                      }`} />}
                      {event.type === 'review' && <Star className={`w-4 h-4 ${
                        event.priority === 'high' ? 'text-red-600' :
                        event.priority === 'medium' ? 'text-amber-600' : 'text-blue-600'
                      }`} />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-slate-800">{event.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xxs text-slate-400">
                          {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                        <span className="text-xxs text-slate-400">•</span>
                        <p className="text-xxs text-slate-400">{event.attendees} attendees</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-xxs text-slate-500 hover:text-slate-700 font-medium py-2 flex items-center justify-center gap-1">
                View Full Calendar
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>

            {/* Turnover Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Turnover Analysis</h3>
                    <p className="text-xxs text-slate-400">Last 6 months</p>
                  </div>
                </div>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                  {hrMetrics.turnover}% overall
                </span>
              </div>
              
              <div className="space-y-3">
                {turnoverData.map((data, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-slate-700">{data.month}</span>
                      <span className="text-xs font-medium text-slate-800">{data.total} total</span>
                    </div>
                    <div className="flex h-1.5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(data.voluntary / 8) * 100}%` }}
                        transition={{ duration: 1, delay: 0.4 + index * 0.05 }}
                        className="bg-blue-500"
                      />
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(data.involuntary / 8) * 100}%` }}
                        transition={{ duration: 1, delay: 0.4 + index * 0.05 }}
                        className="bg-red-500"
                      />
                    </div>
                    <div className="flex justify-between text-xxs text-slate-400 mt-1">
                      <span>Voluntary: {data.voluntary}</span>
                      <span>Involuntary: {data.involuntary}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Benefits Utilization */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Gift className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Benefits Utilization</h3>
                    <p className="text-xxs text-slate-400">Employee participation</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                {benefitsData.map((benefit, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <benefit.icon className={`w-3 h-3 text-${benefit.color}-600`} />
                        <span className="text-xs text-slate-700">{benefit.name}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-800">{benefit.usage}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${benefit.usage}%` }}
                        transition={{ duration: 1, delay: 0.4 + index * 0.05 }}
                        className={`h-1.5 rounded-full bg-${benefit.color}-500`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HRDashboard;