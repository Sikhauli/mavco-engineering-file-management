import { useState } from 'react';
import { 
  FiUsers, FiUserPlus, FiUserCheck, FiUserX, FiDollarSign, 
  FiPieChart, FiCalendar, FiTrendingUp, FiActivity, FiBriefcase,
  FiAward, FiBarChart2, FiClock, FiMail, FiSettings, FiFilter,
  FiSearch, FiPlus, FiMoreVertical, FiEdit, FiDownload
} from 'react-icons/fi';

const HRDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  // HR Metrics Data
  const [hrMetrics, setHrMetrics] = useState({
    totalEmployees: 247,
    newHires: 12,
    turnover: 8,
    openPositions: 15,
    diversityRatio: '42%',
    avgTenure: '2.8 yrs'
  });

  // Employee Data
  const [employees, setEmployees] = useState([
    { id: 1, name: 'Sarah Johnson', position: 'Senior Developer', department: 'Engineering', status: 'Active', hireDate: '2022-03-15', performance: 4.5 },
    { id: 2, name: 'Michael Chen', position: 'Product Manager', department: 'Product', status: 'Active', hireDate: '2021-08-22', performance: 4.2 },
    { id: 3, name: 'Emma Rodriguez', position: 'UX Designer', department: 'Design', status: 'On Leave', hireDate: '2020-11-05', performance: 4.8 },
    { id: 4, name: 'David Kim', position: 'Data Analyst', department: 'Analytics', status: 'Active', hireDate: '2023-01-30', performance: 3.9 },
    { id: 5, name: 'Jessica Williams', position: 'HR Specialist', department: 'HR', status: 'Active', hireDate: '2019-05-14', performance: 4.7 },
  ]);

  // Recruitment Pipeline
  const [recruitment, setRecruitment] = useState({
    candidates: 47,
    interviews: 12,
    offers: 5,
    stages: [
      { stage: 'Applied', count: 47 },
      { stage: 'Screening', count: 28 },
      { stage: 'Interview', count: 12 },
      { stage: 'Offer', count: 5 },
      { stage: 'Hired', count: 3 }
    ]
  });

  // Upcoming Events
  const [upcomingEvents, setUpcomingEvents] = useState([
    { id: 1, title: 'Benefits Enrollment Deadline', date: '2023-10-20', type: 'deadline' },
    { id: 2, title: 'Quarterly All-Hands Meeting', date: '2023-10-25', type: 'meeting' },
    { id: 3, title: 'HR Training Session', date: '2023-10-28', type: 'training' },
    { id: 4, title: 'Performance Reviews', date: '2023-11-05', type: 'review' },
  ]);

  // Department Distribution
  const departmentData = [
    { department: 'Engineering', employees: 84, percentage: 34, color: 'bg-blue-500' },
    { department: 'Sales', employees: 42, percentage: 17, color: 'bg-green-500' },
    { department: 'Marketing', employees: 37, percentage: 15, color: 'bg-purple-500' },
    { department: 'Operations', employees: 32, percentage: 13, color: 'bg-yellow-500' },
    { department: 'Customer Support', employees: 28, percentage: 11, color: 'bg-red-500' },
    { department: 'Other', employees: 24, percentage: 10, color: 'bg-gray-500' },
  ];

  // Turnover Analysis
  const turnoverData = [
    { month: 'Apr', voluntary: 3, involuntary: 2 },
    { month: 'May', voluntary: 2, involuntary: 1 },
    { month: 'Jun', voluntary: 4, involuntary: 1 },
    { month: 'Jul', voluntary: 3, involuntary: 2 },
    { month: 'Aug', voluntary: 2, involuntary: 0 },
    { month: 'Sep', voluntary: 5, involuntary: 3 },
  ];

  const handleEmployeeAction = (employeeId, action) => {
    // In a real app, this would trigger specific actions
    console.log(`Action: ${action} for employee ${employeeId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-5">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Employees</p>
                <p className="text-lg font-bold text-blue-600 mt-1">{hrMetrics.totalEmployees}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <FiUsers className="text-blue-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">+{hrMetrics.newHires} this month</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">New Hires</p>
                <p className="text-lg font-bold text-green-600 mt-1">{hrMetrics.newHires}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <FiUserPlus className="text-green-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Onboarding in progress</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Turnover</p>
                <p className="text-lg font-bold text-red-600 mt-1">{hrMetrics.turnover}%</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <FiUserX className="text-red-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">-2% from last quarter</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Open Roles</p>
                <p className="text-lg font-bold text-purple-600 mt-1">{hrMetrics.openPositions}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <FiBriefcase className="text-purple-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Across 8 departments</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Diversity</p>
                <p className="text-lg font-bold text-amber-600 mt-1">{hrMetrics.diversityRatio}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <FiPieChart className="text-amber-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Female representation</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Avg Tenure</p>
                <p className="text-lg font-bold text-cyan-600 mt-1">{hrMetrics.avgTenure}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                <FiClock className="text-cyan-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Company average</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Recruitment Pipeline */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiUserPlus className="mr-2 text-green-600" size={14} />
                  Recruitment Pipeline
                </h2>
                <span className="text-[11px] bg-green-100 text-green-800 px-2 py-1 rounded-full">
                  {recruitment.candidates} candidates
                </span>
              </div>
              
              <div className="grid grid-cols-5 gap-2 mb-4">
                {recruitment.stages.map((stage, index) => (
                  <div key={index} className="text-center">
                    <div className="bg-gray-100 rounded-lg p-2">
                      <p className="text-xs font-bold text-gray-800">{stage.count}</p>
                    </div>
                    <p className="text-[11px] text-gray-600 mt-1">{stage.stage}</p>
                  </div>
                ))}
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <FiTrendingUp className="text-blue-600" size={14} />
                  </div>
                  <div className="ml-3">
                    <p className="text-xs font-medium text-gray-800">Hiring Progress</p>
                    <p className="text-[11px] text-gray-500">{recruitment.offers} offers sent</p>
                  </div>
                </div>
                <button className="text-[11px] text-blue-600 hover:text-blue-800 font-medium flex items-center">
                  View All Candidates
                </button>
              </div>
            </div>

            {/* Employee List */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiUsers className="mr-2 text-blue-600" size={14} />
                  Employee Directory
                </h2>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <FiSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                    <input 
                      type="text" 
                      placeholder="Search employees..." 
                      className="pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <button className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200">
                    <FiFilter size={14} className="text-gray-600" />
                  </button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left text-[11px] font-medium text-gray-500 pb-2">Employee</th>
                      <th className="text-left text-[11px] font-medium text-gray-500 pb-2">Department</th>
                      <th className="text-left text-[11px] font-medium text-gray-500 pb-2">Status</th>
                      <th className="text-left text-[11px] font-medium text-gray-500 pb-2">Performance</th>
                      <th className="text-left text-[11px] font-medium text-gray-500 pb-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(employee => (
                      <tr key={employee.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3">
                          <div>
                            <p className="text-xs font-medium text-gray-800">{employee.name}</p>
                            <p className="text-[11px] text-gray-500">{employee.position}</p>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="text-xs text-gray-800">{employee.department}</span>
                        </td>
                        <td className="py-3">
                          <span className={`text-[11px] px-2 py-1 rounded-full ${
                            employee.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {employee.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center">
                            <div className="flex mr-2">
                              {[1, 2, 3, 4, 5].map(star => (
                                <div
                                  key={star}
                                  className={`w-2 h-2 rounded-full mx-0.5 ${
                                    star <= Math.floor(employee.performance) 
                                      ? 'bg-orange-500' 
                                      : star === Math.ceil(employee.performance) && !Number.isInteger(employee.performance)
                                      ? 'bg-orange-300'
                                      : 'bg-gray-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-gray-800">{employee.performance}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => handleEmployeeAction(employee.id, 'view')}
                              className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                            >
                              View
                            </button>
                            <button 
                              onClick={() => handleEmployeeAction(employee.id, 'edit')}
                              className="text-gray-600 hover:text-gray-800 text-xs font-medium"
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="flex justify-between items-center mt-4">
                <p className="text-[11px] text-gray-500">Showing 5 of {employees.length} employees</p>
                <button className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center">
                  View All Employees
                </button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Department Distribution */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiPieChart className="mr-2 text-purple-600" size={14} />
                  Department Distribution
                </h2>
                <span className="text-[11px] bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  {hrMetrics.totalEmployees} employees
                </span>
              </div>
              
              <div className="space-y-3 mb-4">
                {departmentData.map((dept, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-700">{dept.department}</span>
                      <span className="text-xs font-medium text-gray-800">{dept.employees}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${dept.color}`} 
                        style={{ width: `${dept.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="mr-2 text-red-600" size={14} />
                  Upcoming Events
                </h2>
                <span className="text-[11px] bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  {upcomingEvents.length} events
                </span>
              </div>
              
              <div className="space-y-3">
                {upcomingEvents.map(event => (
                  <div key={event.id} className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <p className="text-xs font-medium text-gray-800">{event.title}</p>
                      <p className="text-[11px] text-gray-500">{new Date(event.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-[11px] px-2 py-1 rounded-full ${
                      event.type === 'deadline' ? 'bg-red-100 text-red-800' : 
                      event.type === 'meeting' ? 'bg-blue-100 text-blue-800' : 
                      event.type === 'training' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {event.type}
                    </span>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-gray-600 hover:text-gray-800 text-[11px] font-medium py-2 flex items-center justify-center">
                View Full Calendar
              </button>
            </div>

            {/* Turnover Analysis */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <h2 className="text-xs font-semibold text-gray-800 mb-4 flex items-center">
                <FiActivity className="mr-2 text-amber-600" size={14} />
                Turnover Analysis
              </h2>
              
              <div className="space-y-3">
                {turnoverData.map((data, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-700">{data.month}</span>
                      <span className="text-xs font-medium text-gray-800">{data.voluntary + data.involuntary} total</span>
                    </div>
                    <div className="flex h-2 mb-2">
                      <div 
                        className="bg-blue-500 rounded-l-full" 
                        style={{ width: `${(data.voluntary / 8) * 100}%` }}
                      ></div>
                      <div 
                        className="bg-red-500 rounded-r-full" 
                        style={{ width: `${(data.involuntary / 8) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-500">
                      <span>Voluntary: {data.voluntary}</span>
                      <span>Involuntary: {data.involuntary}</span>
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

export default HRDashboard;