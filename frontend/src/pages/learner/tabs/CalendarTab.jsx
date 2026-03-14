import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiChevronRight, FiChevronLeft, FiChevronDown, FiCalendar,
  FiPlus, FiClock, FiUser, FiMapPin, FiTag, FiBell,
  FiDownload, FiShare2, FiFilter, FiSearch, FiStar,
  FiCheckCircle, FiAlertCircle, FiInfo
} from 'react-icons/fi';
import { 
  BsCalendarWeek, BsCalendarMonth, BsCalendarDay,
  BsCircleFill, BsDot, BsThreeDots
} from 'react-icons/bs';
import { 
  HiOutlineCalendar, HiOutlineClock, HiOutlineLocationMarker,
  HiOutlineUserGroup, HiOutlineVideoCamera
} from "react-icons/hi2";
import { 
  TbCalendarStats, TbCalendarPlus, TbCalendarTime,
  TbPinned, TbBellRinging
} from "react-icons/tb";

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

// Event type configurations
const eventTypeConfig = {
  test: {
    label: 'Test',
    color: 'bg-red-100 text-red-700 border-red-200',
    dotColor: 'bg-red-500',
    icon: FiAlertCircle,
    gradient: 'from-red-500 to-red-600'
  },
  assignment: {
    label: 'Assignment',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    icon: FiCheckCircle,
    gradient: 'from-blue-500 to-blue-600'
  },
  meeting: {
    label: 'Meeting',
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    dotColor: 'bg-purple-500',
    icon: HiOutlineUserGroup,
    gradient: 'from-purple-500 to-purple-600'
  },
  holiday: {
    label: 'Holiday',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    icon: FiStar,
    gradient: 'from-emerald-500 to-emerald-600'
  },
  deadline: {
    label: 'Deadline',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    icon: FiClock,
    gradient: 'from-amber-500 to-amber-600'
  }
};

// Calendar Header Component
const CalendarHeader = ({ currentDate, onPrevMonth, onNextMonth, onToday, view, onViewChange }) => {
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-600/20">
          <BsCalendarMonth size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Calendar</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* View Toggle */}
        <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1">
          {[
            { value: 'month', icon: BsCalendarMonth, label: 'Month' },
            { value: 'week', icon: BsCalendarWeek, label: 'Week' },
            { value: 'day', icon: BsCalendarDay, label: 'Day' }
          ].map((v) => (
            <button
              key={v.value}
              onClick={() => onViewChange(v.value)}
              className={`p-2 rounded-md transition-colors flex items-center gap-1 ${
                view === v.value
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
              }`}
              title={v.label}
            >
              <v.icon size={14} />
              <span className="text-xxs hidden md:inline">{v.label}</span>
            </button>
          ))}
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-1 bg-white rounded-lg border border-slate-200 p-1">
          <button
            onClick={onPrevMonth}
            className="p-2 rounded-md hover:bg-slate-50 transition-colors text-slate-600"
          >
            <FiChevronLeft size={14} />
          </button>
          <button
            onClick={onToday}
            className="px-3 py-1.5 text-xxs font-medium text-slate-600 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
          >
            Today
          </button>
          <button
            onClick={onNextMonth}
            className="p-2 rounded-md hover:bg-slate-50 transition-colors text-slate-600"
          >
            <FiChevronRight size={14} />
          </button>
        </div>

        {/* Add Event Button */}
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20">
          <FiPlus size={14} />
          <span>Add Event</span>
        </button>
      </div>
    </motion.div>
  );
};

// Day Cell Component
const DayCell = ({ day, date, events, isCurrentMonth, isToday }) => {
  const dayEvents = events.filter(e => 
    new Date(e.date).toDateString() === date.toDateString()
  );

  const getDayColor = () => {
    if (isToday) return 'bg-teal-100 text-teal-700 border-teal-200';
    if (!isCurrentMonth) return 'text-slate-300';
    if (date.getDay() === 0 || date.getDay() === 6) return 'text-slate-400 bg-slate-50';
    return 'text-slate-700';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative p-2 border border-slate-200 rounded-lg transition-all cursor-pointer hover:shadow-md hover:border-teal-300 ${
        isToday ? 'bg-teal-50' : 'bg-white'
      }`}
    >
      <div className="flex justify-between items-start">
        <span className={`text-xs font-medium ${getDayColor()}`}>
          {date.getDate()}
        </span>
        {dayEvents.length > 0 && (
          <span className="flex -space-x-1">
            {dayEvents.slice(0, 3).map((event, idx) => (
              <div
                key={idx}
                className={`w-2 h-2 rounded-full ${
                  eventTypeConfig[event.type]?.dotColor || 'bg-slate-400'
                } border border-white`}
                title={event.title}
              />
            ))}
            {dayEvents.length > 3 && (
              <span className="text-xxs text-slate-400 ml-1">
                +{dayEvents.length - 3}
              </span>
            )}
          </span>
        )}
      </div>

      {/* Event Preview (on hover) */}
      <AnimatePresence>
        {dayEvents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-xl border border-slate-200 p-2 z-20 hidden group-hover:block"
          >
            <p className="text-xxs font-medium text-slate-500 mb-1">Events:</p>
            {dayEvents.map((event, idx) => (
              <div key={idx} className="flex items-center gap-2 py-1">
                <span className={`w-1.5 h-1.5 rounded-full ${eventTypeConfig[event.type]?.dotColor}`} />
                <span className="text-xxs truncate flex-1">{event.title}</span>
                <span className={`text-xxs px-1 py-0.5 rounded-full ${
                  eventTypeConfig[event.type]?.color.split(' ')[0]
                }`}>
                  {eventTypeConfig[event.type]?.label}
                </span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Event Card Component
const EventCard = ({ event }) => {
  const config = eventTypeConfig[event.type] || eventTypeConfig.deadline;
  
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="group relative bg-white border border-slate-200 rounded-xl p-3 hover:shadow-lg transition-all cursor-pointer"
    >
      {/* Gradient Accent */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl bg-gradient-to-b ${config.gradient}`} />

      <div className="flex items-start gap-3 pl-2">
        {/* Icon */}
        <div className={`w-8 h-8 rounded-lg ${config.color.split(' ')[0]} flex items-center justify-center`}>
          <config.icon size={16} className={config.color.split(' ')[1]} />
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-slate-800">{event.title}</h4>
            {event.pinned && (
              <TbPinned size={12} className="text-teal-600" />
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="flex items-center gap-1 text-xxs text-slate-500">
              <FiClock size={10} className="text-teal-500" />
              {new Date(event.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            
            {event.location && (
              <span className="flex items-center gap-1 text-xxs text-slate-500">
                <FiMapPin size={10} className="text-teal-500" />
                {event.location}
              </span>
            )}
            
            <span className={`text-xxs px-2 py-0.5 rounded-full ${config.color}`}>
              {config.label}
            </span>
          </div>

          {event.description && (
            <p className="text-xxs text-slate-400 mt-2 line-clamp-1">
              {event.description}
            </p>
          )}
        </div>

        {/* Actions */}
        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-slate-100">
          <BsThreeDots size={14} className="text-slate-400" />
        </button>
      </div>
    </motion.div>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color = "teal" }) => {
  const colors = {
    teal: { bg: 'bg-teal-50', text: 'text-teal-700', iconBg: 'bg-teal-100', iconColor: 'text-teal-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', iconBg: 'bg-amber-100', iconColor: 'text-amber-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' }
  };
  const theme = colors[color] || colors.teal;

  return (
    <motion.div variants={itemVariants} className={`${theme.bg} rounded-xl p-4 border border-slate-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xxs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className={`text-xl font-bold ${theme.text} mt-1`}>{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.iconColor}`} />
        </div>
      </div>
    </motion.div>
  );
};

// Main Component
const CalendarTab = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('month');
  const [selectedDate, setSelectedDate] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const events = [
    { 
      id: 1, 
      title: 'Mathematics Test', 
      date: '2025-08-15T10:00:00',
      type: 'test',
      location: 'Room 101',
      description: 'Advanced Calculus - Chapter 5',
      pinned: true
    },
    { 
      id: 2, 
      title: 'Project Submission', 
      date: '2025-08-20T23:59:00',
      type: 'assignment',
      location: 'Online Portal',
      description: 'Final year project documentation',
      pinned: false
    },
    { 
      id: 3, 
      title: 'Staff Meeting', 
      date: '2025-08-17T14:30:00',
      type: 'meeting',
      location: 'Conference Room B',
      description: 'Quarterly review',
      pinned: false
    },
    { 
      id: 4, 
      title: 'Public Holiday', 
      date: '2025-08-09T00:00:00',
      type: 'holiday',
      location: 'College Closed',
      description: 'National Women\'s Day',
      pinned: false
    },
    { 
      id: 5, 
      title: 'Registration Deadline', 
      date: '2025-08-31T23:59:00',
      type: 'deadline',
      location: 'Online',
      description: 'Course registration closes',
      pinned: true
    },
  ];

  const stats = [
    { title: 'Total Events', value: events.length, icon: FiCalendar, color: 'teal' },
    { title: 'This Month', value: events.filter(e => new Date(e.date).getMonth() === currentDate.getMonth()).length, icon: BsCalendarMonth, color: 'blue' },
    { title: 'Upcoming', value: events.filter(e => new Date(e.date) > new Date()).length, icon: FiClock, color: 'amber' },
    { title: 'Today', value: events.filter(e => new Date(e.date).toDateString() === new Date().toDateString()).length, icon: FiStar, color: 'emerald' }
  ];

  const filters = [
    { label: 'All', value: 'all' },
    { label: 'Tests', value: 'test' },
    { label: 'Assignments', value: 'assignment' },
    { label: 'Meetings', value: 'meeting' },
    { label: 'Holidays', value: 'holiday' },
  ];

  // Filter events
  const filteredEvents = events.filter(event => {
    if (filter !== 'all' && event.type !== filter) return false;
    if (searchTerm && !event.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  // Get days in month
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    // Add previous month days
    const startDay = firstDay.getDay();
    for (let i = startDay - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }
    
    // Add current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    
    // Add next month days to complete grid
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="bg-transparent rounded-xl p-4 font-sans"
      >
        {/* Calendar Header */}
        <CalendarHeader
          currentDate={currentDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          view={view}
          onViewChange={setView}
        />

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </motion.div>

        {/* Filters and Search */}
        <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
              />
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-2 flex-wrap">
              {filters.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={`px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
                    filter === f.value
                      ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Calendar Grid */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
          {/* Day Labels */}
          <div className="grid grid-cols-7 gap-1 mb-3">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center">
                <span className="text-xxs font-medium text-slate-400 uppercase tracking-wider">
                  {day}
                </span>
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => (
              <DayCell
                key={index}
                day={day}
                date={day.date}
                events={events}
                isCurrentMonth={day.isCurrentMonth}
                isToday={isToday(day.date)}
              />
            ))}
          </div>
        </motion.div>

        {/* Upcoming Events Section */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
                <FiClock className="w-4 h-4 text-teal-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">Upcoming Events</h3>
                <p className="text-xxs text-slate-400 mt-0.5">
                  {filteredEvents.length} events scheduled
                </p>
              </div>
            </div>
            
            {filteredEvents.length > 5 && (
              <button className="text-xs text-teal-600 hover:text-teal-700 font-medium">
                View All
              </button>
            )}
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {filteredEvents.length > 0 ? (
                filteredEvents.slice(0, 5).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))
              ) : (
                <motion.div
                  variants={itemVariants}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                    <FiCalendar className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-800 mb-1">No events found</p>
                  <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default CalendarTab;