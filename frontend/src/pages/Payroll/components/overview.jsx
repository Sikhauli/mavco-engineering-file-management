import React, {useState, useEffect} from 'react';
import {
  BsCurrencyDollar,
  BsClockHistory,
  BsCheckCircle,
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
} from 'react-icons/fi';
import { MdOutlinePayments } from 'react-icons/md';

// import { PayrollAPI } from '../../../helpers/constants'
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

const Dashboard = ({
  activeTab,
  payrollData = [],
  employees = [],
  setActiveTab,
  setShowNewEmployeeModal,
  setShowSettings,
}) => {

  const [dashboardData, setDashboardData] = useState(null);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  if (activeTab !== 'dashboard') return null;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <StatCard
          title="Total Payroll"
          value="$124,560"
          icon={<BsCurrencyDollar className="text-green-600 text-xl" />}
          iconBg="bg-green-100"
          footer={<StatFooter text="12% from last month" icon={<FiTrendingUp />} color="text-green-600" />}
        />
        {/* Card 2 */}
        <StatCard
          title="Employees"
          value="87"
          icon={<FiUser className="text-blue-600 text-xl" />}
          iconBg="bg-blue-100"
          footer={<StatFooter text="5 new hires" icon={<FiTrendingUp />} color="text-green-600" />}
        />
        {/* Card 3 */}
        <StatCard
          title="Overtime"
          value="$12,450"
          icon={<BsClockHistory className="text-yellow-600 text-xl" />}
          iconBg="bg-green-100"
          footer={<StatFooter text="8% from last month" icon={<FiTrendingDown />} color="text-red-600" />}
        />
        {/* Card 4 */}
        <StatCard
          title="Next Payroll"
          value="June 25"
          icon={<FiCalendar className="text-purple-600 text-xl" />}
          iconBg="bg-green-100"
          footer={<p className="text-yellow-500 text-sm mt-4">3 days remaining</p>}
        />
      </div>

      {/* Recent Payments + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Payments */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
          <SectionHeader title="Recent Payments" onViewAllClick={() => {}} />
          <div className="space-y-4">
            {payrollData.slice(0, 4).map(payment => (
              <div key={payment.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="bg-indigo-100 p-2 rounded-full mr-3">
                    <FiDollarSign className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-500">{payment.employee}</p>
                    <p className="text-sm text-gray-500">{payment.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-500">{payment.amount}</p>
                  <p className={`text-xs ${payment.status === 'Completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {payment.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-lg font-semibold mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <QuickActionButton text="Run Payroll" icon={<MdOutlinePayments />} bg="bg-indigo-50" textColor="text-indigo-700" onClick={() => setActiveTab('payments')} />
            <QuickActionButton text="Add Employee" icon={<FiPlus />} bg="bg-green-50" textColor="text-green-700" onClick={() => setShowNewEmployeeModal(true)} />
            <QuickActionButton text="Generate Reports" icon={<FiDownload />} bg="bg-purple-50" textColor="text-purple-700" onClick={() => setActiveTab('reports')} />
            <QuickActionButton text="Payroll Settings" icon={<FiSettings />} bg="bg-yellow-50" textColor="text-yellow-700" onClick={() => { setActiveTab('settings'); setShowSettings(true); }} />
          </div>
        </div>
      </div>

      {/* Employee Attendance */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg text-gray-500 font-semibold">Employee Attendance</h2>
          <div className="flex items-center gap-3">
            <select className="bg-gray-50 border text-gray-500 border-gray-200 rounded-lg px-3 py-1 text-sm">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
            <button className="text-indigo-600 hover:text-indigo-800 flex items-center">
              View All <FiChevronRight className="ml-1" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-3">Employee</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Clock In</th>
                <th className="pb-3">Clock Out</th>
                <th className="pb-3">Overtime</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {employees.slice(0, 5).map(employee => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="py-3">
                    <div className="flex items-center text-gray-500">
                      <div className="bg-indigo-100 text-indigo-800 w-8 h-8 rounded-full flex items-center justify-center mr-3">
                        {employee.name.charAt(0)}
                      </div>
                      {employee.name}
                    </div>
                  </td>
                  <td className="py-3 text-gray-500">{employee.department}</td>
                  <td className="py-3 text-gray-500">{employee.clockIn}</td>
                  <td className="py-3 text-gray-500">{employee.clockOut}</td>
                  <td className="py-3 text-gray-500">{employee.overtime}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <BsCheckCircle className="mr-1" /> Present
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// === Subcomponents ===

const StatCard = ({ title, value, icon, iconBg, footer }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm">
    <div className="flex justify-between">
      <div>
        <p className="text-gray-500">{title}</p>
        <h3 className="text-2xl text-gray-400 font-bold mt-2">{value}</h3>
      </div>
      <div className={`${iconBg} p-2 rounded-full w-10 h-10 flex items-center justify-center`}>
        {icon}
      </div>
    </div>
    {footer}
  </div>
);

const StatFooter = ({ text, icon, color }) => (
  <p className={`${color} text-sm mt-4 flex items-center`}>
    {icon} <span className="ml-1">{text}</span>
  </p>
);

const QuickActionButton = ({ text, icon, bg, textColor, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between p-4 ${bg} ${textColor} rounded-lg hover:brightness-95`}
  >
    <span>{text}</span>
    {icon}
  </button>
);

const SectionHeader = ({ title, onViewAllClick }) => (
  <div className="flex justify-between items-center mb-6">
    <h2 className="text-lg text-gray-500 font-semibold">{title}</h2>
    <button onClick={onViewAllClick} className="text-indigo-600 hover:text-indigo-800 flex items-center">
      View All <FiChevronRight className="ml-1" />
    </button>
  </div>
);

export default Dashboard;
