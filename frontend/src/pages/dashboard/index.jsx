// import { 
// FiLogOut, 
// FiHome, 
// FiUsers, 
// FiFileText, 
// FiActivity,
// FiMoreHorizontal,
// FiSettings,
// FiChevronRight,
// FiFolder,
// FiUser, FiLock, FiBell, FiDatabase, FiHelpCircle
// } from "react-icons/fi";
// import { motion, AnimatePresence } from 'framer-motion';


// // Dashboard Page
// export const DashboardPage = () => {
//   return (
//     <div className="p-6 space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {/* Stats Cards */}
//         {[
//           { title: 'Total Files', value: '1,248', change: '+12%', icon: <FiFileText className="w-6 h-6" /> },
//           { title: 'Active Users', value: '56', change: '+5%', icon: <FiUsers className="w-6 h-6" /> },
//           { title: 'Storage Used', value: '78%', change: '-2%', icon: <FiDatabase className="w-6 h-6" /> },
//           { title: 'Recent Activity', value: '24', change: '+8%', icon: <FiActivity className="w-6 h-6" /> },
//         ].map((stat, index) => (
//           <motion.div 
//             key={index}
//             whileHover={{ y: -5 }}
//             className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
//           >
//             <div className="flex justify-between">
//               <div>
//                 <p className="text-sm font-medium text-gray-500">{stat.title}</p>
//                 <p className="text-2xl font-bold mt-1">{stat.value}</p>
//                 <p className={`text-xs mt-1 ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
//                   {stat.change} from last week
//                 </p>
//               </div>
//               <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
//                 {stat.icon}
//               </div>
//             </div>
//           </motion.div>
//         ))}
//       </div>

//       {/* Recent Files Section */}
//       <div className="bg-white rounded-xl shadow-sm p-6 border">
//         <div className="flex justify-between items-center mb-6">
//           <h2 className="text-lg font-semibold">Recent Files</h2>
//         </div>
//         <div className="flex items-center justify-center h-96 rounded-md shadow-inner">
//         <div className="text-center">
//           <h1 className="text-4xl font-bold text-gray-800 mb-4">🚧 Coming Soon</h1>
//           <p className="text-lg text-gray-600 mb-6">We’re working hard to bring you this feature. Stay tuned!</p>
//           <button className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-blue-700 transition">
//             Notify Me
//           </button>
//         </div>
//       </div>

//       </div>
//     </div>
//   );
// };

// export default DashboardPage




import React, { useState, useEffect } from 'react';
import {
  BsCurrencyDollar,
  BsClockHistory,
  BsCheckCircle,
  BsPeople,
  BsCalendarCheck
} from 'react-icons/bs';
import {
  FiTrendingUp,
  FiTrendingDown,
  FiUser,
  FiCalendar,
  FiChevronRight,
  FiDollarSign,
  FiPlus,
  FiDownload,
  FiSettings,
  FiFileText,
  FiUsers,
  FiActivity,
  FiDatabase,
  FiHome,
  FiLogOut,
  FiMoreHorizontal,
  FiFolder,
  FiLock,
  FiBell,
  FiHelpCircle
} from 'react-icons/fi';
import { MdOutlinePayments, MdWorkOutline } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

const HRDashboard = () => {

  const [dashboardData, setDashboardData] = useState(null);
  const [employees, setEmployees] = useState([]);

      // Fetch data from backend
  useEffect(() => {
    // Simulate API calls
    const fetchData = async () => {
      // In a real app, these would be actual API calls
      const mockPayrollData = await mockFetchPayrollData();
      const mockEmployees = await mockFetchEmployees();
      
      // setPayrollData(mockPayrollData);
      setEmployees(mockEmployees);
    };
    
    fetchData();
  }, []);

  // Mock API functions
  const mockFetchPayrollData = () => {
    return Promise.resolve([
      { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
        amount: '$3,200.00', method: 'Direct deposit', overtime: '$240.00', deductions: '$420.00' },
        { id: '#0001', employee: 'John Smith', date: 'Jan 25, 2023', status: 'Completed', 
          amount: '$3,200.00', method: 'Direct deposit', overtime: '240.00', deductions: '$420.00' },
          { id: '#0001', employee: 'John Doe', date: 'June 25, 2023', status: 'drafted', 
            amount: '3,200.00', method: 'Direct deposit', overtime: '240.00', deductions: '420.00' },
      // ... more data
    ]);
  };

  const mockFetchEmployees = () => {
    return Promise.resolve([
      { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
        salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
        { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
          salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
          { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
            salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
            { id: 'E001', name: 'John Smith', position: 'Developer', department: 'IT', 
              salary: '$3,200.00', clockIn: '08:30', clockOut: '17:15', overtime: '2.5h' },
      // ... more data
    ]);
  };



  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Payroll Card */}
        <StatCard 
          title="Total Payroll" 
          value="$124,560" 
          icon={<BsCurrencyDollar className="w-6 h-6" />}
          change="+12% from last month"
          trend="up"
          color="green"
        />
        
        {/* Employees Card */}
        <StatCard 
          title="Employees" 
          value="87" 
          icon={<FiUsers className="w-6 h-6" />}
          change="5 new hires"
          trend="up"
          color="blue"
        />
        
        {/* Departments Card */}
        <StatCard 
          title="Departments" 
          value="8" 
          icon={<BsPeople className="w-6 h-6" />}
          change="2 new teams"
          trend="up"
          color="indigo"
        />
        
        {/* Next Payroll Card */}
        <StatCard 
          title="Next Payroll" 
          value="June 25" 
          icon={<FiCalendar className="w-6 h-6" />}
          change="3 days remaining"
          trend="neutral"
          color="purple"
        />
      </div>

      {/* HR Management Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <SectionHeader 
            title="Recent HR Activity" 
            actionText="View All" 
            onAction={() => setActiveTab('activity')} 
          />
          
          <div className="space-y-4">
            {[
              { id: 1, type: 'Hiring', name: 'John Doe', department: 'Engineering', date: 'Today', status: 'Completed' },
              { id: 2, type: 'Promotion', name: 'Jane Smith', department: 'Marketing', date: 'Yesterday', status: 'Pending' },
              { id: 3, type: 'Leave', name: 'Mike Johnson', department: 'Sales', date: '2 days ago', status: 'Approved' },
              { id: 4, type: 'Training', name: 'Sarah Williams', department: 'HR', date: '1 week ago', status: 'Completed' },
            ].map(activity => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h2 className="text-lg font-semibold mb-6 text-gray-700">HR Quick Actions</h2>
          <div className="space-y-3">
            <QuickActionButton 
              text="Add Employee" 
              icon={<FiPlus />} 
              color="green" 
              onClick={() => setShowNewEmployeeModal(true)} 
            />
            <QuickActionButton 
              text="Run Payroll" 
              icon={<MdOutlinePayments />} 
              color="indigo" 
              onClick={() => setActiveTab('payroll')} 
            />
            <QuickActionButton 
              text="Manage Leaves" 
              icon={<BsCalendarCheck />} 
              color="blue" 
              onClick={() => setActiveTab('leaves')} 
            />
            <QuickActionButton 
              text="HR Settings" 
              icon={<FiSettings />} 
              color="yellow" 
              onClick={() => setShowSettings(true)} 
            />
          </div>
        </div>
      </div>

      {/* Employee Attendance */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <SectionHeader 
          title="Employee Attendance" 
          actionText="View All" 
          onAction={() => setActiveTab('attendance')} 
        />
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-3 font-medium">Employee</th>
                <th className="pb-3 font-medium">Department</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Clock In</th>
                <th className="pb-3 font-medium">Clock Out</th>
                <th className="pb-3 font-medium">Overtime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {employees.slice(0, 5).map(employee => (
                <motion.tr 
                  key={employee.id} 
                  className="hover:bg-gray-50"
                  whileHover={{ x: 2 }}
                >
                  <td className="py-3">
                    <div className="flex items-center">
                      <div className="bg-indigo-100 text-indigo-800 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                        {employee.name.charAt(0)}
                      </div>
                      <span className="text-gray-700">{employee.name}</span>
                    </div>
                  </td>
                  <td className="py-3 text-gray-600">{employee.department}</td>
                  <td className="py-3">
                    <StatusBadge status={employee.status} />
                  </td>
                  <td className="py-3 text-gray-600">{employee.clockIn || '--:--'}</td>
                  <td className="py-3 text-gray-600">{employee.clockOut || '--:--'}</td>
                  <td className="py-3 text-gray-600">{employee.overtime || '0h'}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <SectionHeader 
          title="Upcoming HR Events" 
          actionText="View Calendar" 
          onAction={() => setActiveTab('calendar')} 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { id: 1, title: 'Team Building', date: 'Jun 15', type: 'event', department: 'All' },
            { id: 2, title: 'Payroll Processing', date: 'Jun 20', type: 'payroll', department: 'Finance' },
            { id: 3, title: 'Quarterly Review', date: 'Jun 25', type: 'meeting', department: 'Management' },
          ].map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </div>
  );
};

// ===== Subcomponents =====

const StatCard = ({ title, value, icon, change, trend, color }) => {
  const colorClasses = {
    green: { bg: 'bg-green-50', text: 'text-green-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600' }
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
    >
      <div className="flex justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold mt-1 text-gray-800">{value}</p>
          <p className={`text-xs mt-1 ${trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-gray-500'} flex items-center`}>
            {trend === 'up' ? <FiTrendingUp className="mr-1" /> : 
             trend === 'down' ? <FiTrendingDown className="mr-1" /> : null}
            {change}
          </p>
        </div>
        <div className={`${colorClasses[color].bg} p-3 rounded-lg ${colorClasses[color].text}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

const ActivityItem = ({ activity }) => {
  const statusColors = {
    Completed: 'green',
    Pending: 'yellow',
    Approved: 'blue'
  };

  return (
    <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="flex items-center">
        <div className={`bg-${statusColors[activity.status]}-100 p-2 rounded-full mr-3`}>
          <MdWorkOutline className={`text-${statusColors[activity.status]}-600`} />
        </div>
        <div>
          <p className="font-medium text-gray-700">{activity.type}: {activity.name}</p>
          <p className="text-xs text-gray-500">{activity.department} • {activity.date}</p>
        </div>
      </div>
      <div className="text-right">
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-${statusColors[activity.status]}-100 text-${statusColors[activity.status]}-600`}>
          {activity.status}
        </span>
      </div>
    </div>
  );
};

const QuickActionButton = ({ text, icon, color, onClick }) => {
  const colorClasses = {
    green: { bg: 'bg-green-50', text: 'text-green-700', hover: 'hover:bg-green-100' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', hover: 'hover:bg-blue-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-700', hover: 'hover:bg-indigo-100' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700', hover: 'hover:bg-yellow-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-700', hover: 'hover:bg-purple-100' }
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`w-full flex items-center justify-between p-3 ${colorClasses[color].bg} ${colorClasses[color].text} ${colorClasses[color].hover} rounded-lg transition-colors`}
    >
      <span className="text-sm font-medium">{text}</span>
      <div className={`p-1 rounded-full ${colorClasses[color].bg} ${colorClasses[color].text}`}>
        {icon}
      </div>
    </motion.button>
  );
};

const StatusBadge = ({ status }) => {
  const statusConfig = {
    Present: { color: 'green', icon: <BsCheckCircle className="mr-1" /> },
    Absent: { color: 'red', icon: <FiUser className="mr-1" /> },
    Late: { color: 'yellow', icon: <BsClockHistory className="mr-1" /> },
    Leave: { color: 'blue', icon: <FiCalendar className="mr-1" /> }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-${statusConfig[status]?.color || 'gray'}-100 text-${statusConfig[status]?.color || 'gray'}-800`}>
      {statusConfig[status]?.icon}
      {status}
    </span>
  );
};

const EventCard = ({ event }) => {
  const eventColors = {
    event: 'purple',
    payroll: 'indigo',
    meeting: 'blue'
  };

  return (
    <div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start">
        <div className={`bg-${eventColors[event.type]}-100 p-2 rounded-lg mr-3 text-${eventColors[event.type]}-600`}>
          <FiCalendar />
        </div>
        <div>
          <h3 className="font-medium text-gray-800">{event.title}</h3>
          <p className="text-xs text-gray-500 mt-1">{event.date} • {event.department}</p>
        </div>
      </div>
    </div>
  );
};

const SectionHeader = ({ title, actionText, onAction }) => (
  <div className="flex justify-between items-center mb-6">
    <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
    <button 
      onClick={onAction}
      className="text-indigo-600 hover:text-indigo-800 flex items-center text-sm"
    >
      {actionText} <FiChevronRight className="ml-1" />
    </button>
  </div>
);

export default HRDashboard;