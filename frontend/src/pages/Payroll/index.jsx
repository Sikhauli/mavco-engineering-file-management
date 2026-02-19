import React from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  UsersIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  CalendarIcon,
  BanknotesIcon,
  DocumentArrowUpIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { COMPANY_ENDPOINTS, PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { formatNextPayrollDate } from '../../utils';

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

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, to, gradient }) => {
  const gradients = {
    green: 'from-green-500 to-emerald-600',
    blue: 'from-blue-500 to-indigo-600',
    purple: 'from-purple-500 to-pink-600',
    orange: 'from-orange-500 to-red-600',
  };

  const selectedGradient = gradients[gradient] || gradients.green;

  return (
    <motion.div variants={itemVariants}>
      <Link to={to} className="block group">
        <div className={`
          relative overflow-hidden rounded-xl shadow-sm hover:shadow-md transition-all duration-300
          bg-gradient-to-br ${selectedGradient}
        `}>
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white"></div>
            <div className="absolute -left-4 -bottom-4 w-12 h-12 rounded-full bg-white"></div>
          </div>

          {/* Shine effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

          <div className="relative p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xxs font-medium text-white/80 uppercase tracking-wider truncate">
                  {title}
                </p>
                <p className="text-sm sm:text-base font-bold text-white truncate">
                  {value}
                </p>
              </div>
            </div>
          </div>

          {/* Corner accent */}
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-white/20 rounded-tr-xl"></div>
        </div>
      </Link>
    </motion.div>
  );
};

// Quick Action Card Component
const QuickActionCard = ({ to, icon: Icon, title, subtitle, color }) => {
  const colors = {
    blue: 'from-blue-50 to-indigo-50 border-blue-200 text-blue-600',
    green: 'from-green-50 to-emerald-50 border-green-200 text-green-600',
    purple: 'from-purple-50 to-pink-50 border-purple-200 text-purple-600',
    orange: 'from-orange-50 to-red-50 border-orange-200 text-orange-600',
    gray: 'from-gray-50 to-slate-50 border-gray-200 text-gray-600',
  };

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      variants={itemVariants}
    >
      <Link
        to={to}
        className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-br ${colors[color]} border hover:shadow-md transition-all group`}
      >
        <div className="p-2 bg-white rounded-lg shadow-sm">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-gray-900 truncate group-hover:text-gray-700">
            {title}
          </div>
          <div className="text-xxs text-gray-500 truncate">
            {subtitle}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

// Payrun Item Component
const PayrunItem = ({ payrun }) => {
  const statusColors = {
    processed: 'bg-green-50 text-green-700 border-green-200',
    approved: 'bg-blue-50 text-blue-700 border-blue-200',
    pending_approval: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    draft: 'bg-gray-50 text-gray-700 border-gray-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
  };

  const status = payrun.status?.toLowerCase() || 'draft';
  const statusColor = statusColors[status] || statusColors.draft;

  return (
    <motion.li variants={itemVariants}>
      <Link to={`/payroll/payruns/${payrun._id}`} className="block group">
        <div className="px-3 py-2.5 hover:bg-gray-50/80 transition-colors">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Avatar/Icon */}
              <div className="shrink-0">
                <div className="h-8 w-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm">
                  <span className="text-white text-xs font-bold">
                    {payrun.name?.charAt(0) || 'P'}
                  </span>
                </div>
              </div>

              {/* Payrun Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-gray-900 truncate group-hover:text-green-600 transition-colors">
                    {payrun.name}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded-full text-xxs font-medium border ${statusColor}`}>
                    {status === 'pending_approval' ? 'Pending' : status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xxs text-gray-500 mt-0.5">
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3" />
                    {new Date(payrun.payPeriod.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(payrun.payPeriod.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="flex items-center gap-1 font-medium text-gray-700">
                    R{((payrun.totals?.totalNet || 0) / 1000).toFixed(1)}k
                  </span>
                </div>
              </div>
            </div>

            {/* Chevron indicator */}
            <div className="shrink-0 text-gray-400 group-hover:text-gray-600 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    </motion.li>
  );
};

// Status Indicator Component
const StatusIndicator = ({ label, value, status }) => {
  const statusColors = {
    success: 'text-green-600 bg-green-50 border-green-200',
    warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    error: 'text-red-600 bg-red-50 border-red-200',
    info: 'text-blue-600 bg-blue-50 border-blue-200',
  };

  const icons = {
    success: <CheckCircleIcon className="w-3.5 h-3.5" />,
    warning: <ClockIcon className="w-3.5 h-3.5" />,
    error: <XCircleIcon className="w-3.5 h-3.5" />,
    info: <DocumentTextIcon className="w-3.5 h-3.5" />,
  };

  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-xxs text-gray-500">{label}</span>
      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xxs font-medium border ${statusColors[status]}`}>
        {icons[status]}
        <span>{value}</span>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [notification, setNotification] = React.useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const queryResults = useQueries({
    queries: [
      {
        queryKey: ['companyStats'],
        queryFn: async () => {
          try {
            const response = await COMPANY_ENDPOINTS.get();
            return response;
          } catch (err) {
            throw new Error(getAxiosError(err));
          }
        },
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        onError: (err) => {
          showNotification(err.message, 'error');
        },
      },
      {
        queryKey: ['recentPayruns'],
        queryFn: async () => {
          try {
            const response = await PAYRUN_ENDPOINTS.getPayruns({ limit: 5, page: 1 });
            return response;
          } catch (err) {
            throw new Error(getAxiosError(err));
          }
        },
        staleTime: 2 * 60 * 1000,
        refetchOnWindowFocus: false,
        onError: (err) => {
          showNotification(err.message, 'error');
        },
      },
      {
        queryKey: ['recentEmployees'],
        queryFn: async () => {
          try {
            const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
            return response;
          } catch (err) {
            throw new Error(getAxiosError(err));
          }
        },
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        onError: (err) => {
          showNotification(err.message, 'error');
        },
      },
    ],
  });

  const [statsQuery, payrunsQuery, employeesQuery] = queryResults;

  const stats = statsQuery.data;
  const recentPayruns = payrunsQuery.data;
  const employees = employeesQuery.data;

  const isLoading =
    statsQuery.isLoading ||
    payrunsQuery.isLoading ||
    employeesQuery.isLoading;

  const statsData = React.useMemo(() => {
    const payruns = recentPayruns?.payruns || [];
    const employeesList = employees || [];
    
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const currentMonthPayruns = payruns.filter(payrun => {
      if (!payrun.payPeriod?.startDate) return false;
      const payrunDate = new Date(payrun.payPeriod.startDate);
      return payrunDate >= firstDayOfMonth && payrunDate <= lastDayOfMonth;
    });
    
    const currentMonthTotal = currentMonthPayruns.reduce((sum, p) => sum + (p.totals?.totalNet || 0), 0);
    
    return {
      employeeCount: employeesList.numUsers || 0,
      payrunCount: payruns.length,
      processedCount: payruns.filter(p => ['processed', 'paid', 'approved'].includes(p.status?.toLowerCase())).length,
      totalAmount: currentMonthTotal,
      currentMonthCount: currentMonthPayruns.length,
      recentPayrun: payruns[0]?.name || 'None',
      pendingCount: payruns.filter(p => p.status?.toLowerCase() === 'pending_approval').length
    };
  }, [recentPayruns, employees]);

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mb-3"></div>
        <p className="text-xs text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-4 p-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Notification */}
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`mb-4 p-3 rounded-lg border flex items-center gap-2 ${
            notification.type === 'error' 
              ? 'border-red-200 bg-red-50 text-red-800' 
              : 'border-green-200 bg-green-50 text-green-800'
          }`}
        >
          {notification.type === 'error' ? (
            <XCircleIcon className="w-4 h-4" />
          ) : (
            <CheckCircleIcon className="w-4 h-4" />
          )}
          <span className="text-xs font-medium">{notification.message}</span>
          <button 
            onClick={() => setNotification(null)}
            className="ml-auto hover:bg-black/5 rounded p-1"
          >
            <span className="text-xxs">✕</span>
          </button>
        </motion.div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={statsData.employeeCount}
          icon={UsersIcon}
          to="/payroll/employees"
          gradient="green"
        />
        <StatCard
          title="Processed"
          value={statsData.processedCount}
          icon={CheckCircleIcon}
          to="/payroll/payruns"
          gradient="blue"
        />
        <StatCard
          title="This Month"
          value={`R${(statsData.totalAmount / 1000 || 0).toFixed(1)}k`}
          icon={BanknotesIcon}
          to="/payroll/reports"
          gradient="purple"
        />
        <StatCard
          title="Pending"
          value={statsData.pendingCount}
          icon={ClockIcon}
          to="/payroll/payruns?status=pending"
          gradient="orange"
        />
      </div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 bg-green-100 rounded-lg">
            <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Quick Actions</h3>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
          <QuickActionCard
            to="/payroll/payruns/create"
            icon={CurrencyDollarIcon}
            title="New Payrun"
            subtitle="Create payroll"
            color="blue"
          />
          <QuickActionCard
            to="/payroll/reports"
            icon={ChartBarIcon}
            title="Reports"
            subtitle="Analytics"
            color="green"
          />
          <QuickActionCard
            to="/payroll/filing"
            icon={DocumentArrowUpIcon}
            title="Filing"
            subtitle="SARS"
            color="purple"
          />
          <QuickActionCard
            to="/payroll/portal"
            icon={UserGroupIcon}
            title="Employee Portal"
            subtitle="Self-service"
            color="orange"
          />
          <QuickActionCard
            to="/payroll/settings"
            icon={Cog6ToothIcon}
            title="Settings"
            subtitle="Configuration"
            color="gray"
          />
        </div>
      </motion.div>

      {/* Recent Payruns */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <DocumentTextIcon className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Recent Payruns</h3>
                <p className="text-xxs text-gray-500">Latest payroll activity</p>
              </div>
            </div>
            <Link
              to="/payroll/payruns"
              className="text-xxs font-medium text-green-600 hover:text-green-700 flex items-center gap-1"
            >
              View all
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {recentPayruns?.payruns?.length > 0 ? (
          <ul className="divide-y divide-gray-100">
            {recentPayruns.payruns.slice(0, 5).map((payrun) => (
              <PayrunItem key={payrun._id} payrun={payrun} />
            ))}
          </ul>
        ) : (
          <div className="px-4 py-8 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
              <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-xs font-medium text-gray-700">No payruns yet</p>
            <p className="text-xxs text-gray-400 mt-1">Create your first payrun to get started</p>
            <Link
              to="/payroll/payruns/create"
              className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors border border-green-200"
            >
              <CurrencyDollarIcon className="w-3.5 h-3.5" />
              Create Payrun
            </Link>
          </div>
        )}
      </motion.div>

      {/* System Status & Upcoming Tasks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* System Status */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
              </svg>
            </div>
            <h3 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">System Status</h3>
          </div>

          <div className="space-y-1">
            <StatusIndicator 
              label="Database" 
              value="Connected" 
              status="success"
            />
            <StatusIndicator 
              label="API Status" 
              value="Operational" 
              status="success"
            />
            <StatusIndicator 
              label="Last Backup" 
              value="Today, 2:00 AM" 
              status="info"
            />
            <StatusIndicator 
              label="Active Sessions" 
              value="24" 
              status="info"
            />
          </div>
        </motion.div>

        {/* Upcoming Tasks */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <CalendarIcon className="w-4 h-4 text-green-600" />
            </div>
            <h3 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Upcoming Tasks</h3>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-xxs text-gray-500">Next Payroll</span>
              <span className="text-xxs font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full">
                {formatNextPayrollDate(25)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-xxs text-gray-500">EMP201 Due</span>
              <span className="text-xxs font-medium text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full border border-yellow-200">
                7th next month
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100">
              <span className="text-xxs text-gray-500">Pending Approvals</span>
              <span className="text-xxs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                {statsData.pendingCount} items
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-xxs text-gray-500">Monthly Close</span>
              <span className="text-xxs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                In 5 days
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;