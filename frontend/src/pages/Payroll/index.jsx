import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  UsersIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { COMPANY_ENDPOINTS, PAYRUN_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import { formatNextPayrollDate } from '../../utils';

const StatCard = ({ title, value, icon: Icon, change, changeType, to, gradient }) => (
  <Link to={to} className="block group">
    <div className={`overflow-hidden shadow-sm rounded-lg border border-gray-200 hover:shadow-md transition-all ${
      gradient || 'bg-white'
    }`}>
      <div className="p-3 sm:p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-lg flex items-center justify-center ${
              gradient ? 'bg-white bg-opacity-20' : 'bg-gray-100'
            }`}>
              <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${gradient ? 'text-white' : 'text-gray-600'}`} />
            </div>
          </div>
          <div className="ml-3 sm:ml-5 w-0 flex-1">
            <dl>
              <dt className={`text-xs sm:text-sm font-medium truncate ${
                gradient ? 'text-white text-opacity-90' : 'text-gray-500'
              }`}>
                {title}
              </dt>
              <dd className={`text-base sm:text-lg font-bold ${gradient ? 'text-white' : 'text-gray-900'}`}>
                {value}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  </Link>
);

const Dashboard = () => {
  const [notification, setNotification] = React.useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const { data: stats, isLoading: statsLoading } = useQuery(
    ['companyStats'],
    async () => {
      try {
        return {
          employeeCount: 0,
          payrunCount: 0,
          recentPayrun: null
        };
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const { data: recentPayruns, isLoading: payrunsLoading } = useQuery(
    ['recentPayruns'],
    async () => {
      try {
        const response = await API.get('/payruns', {
          params: { limit: 5, page: 1 }
        });
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  if (statsLoading || payrunsLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-sm sm:text-base text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm sm:max-w-md p-3 sm:p-4 rounded-lg shadow-lg ${
          notification.type === 'error' 
            ? 'bg-red-50 border-l-4 border-red-500' 
            : 'bg-green-50 border-l-4 border-green-500'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircleIcon className="h-5 w-5 text-red-400" />
              ) : (
                <CheckCircleIcon className="h-5 w-5 text-green-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-xs sm:text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold leading-7 text-gray-900 truncate">
            Payroll Dashboard
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            Overview of your payroll system
          </p>
        </div>
        <div className="flex-shrink-0">
          <Link
            to="/payroll/payruns"
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            View All Payruns
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatCard
          title="Employees"
          value={stats?.employeeCount || 0}
          icon={UsersIcon}
          to="/payroll/employees"
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Processed"
          value={stats?.payrunCount || recentPayruns?.payruns?.filter(p => p.status === 'processed').length || 0}
          icon={CurrencyDollarIcon}
          to="/payroll/payruns"
          gradient="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Pending"
          value={recentPayruns?.payruns?.filter(p => p.status === 'pending_approval').length || 0}
          icon={ClockIcon}
          to="/payroll/payruns"
          gradient="bg-gradient-to-br from-yellow-500 to-yellow-600"
        />
        <StatCard
          title="This Month"
          value={`R${(recentPayruns?.payruns?.[0]?.totals?.totalNet / 1000 || 0).toFixed(0)}k`}
          icon={ArrowTrendingUpIcon}
          to="/payroll/reports"
          gradient="bg-gradient-to-br from-purple-500 to-purple-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
          <span className="text-xl sm:text-2xl mr-2">⚡</span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Link
            to="/payroll/payruns"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all group"
          >
            <CurrencyDollarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 sm:mr-3 mb-2 sm:mb-0" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">New Payrun</div>
              <div className="text-xs text-gray-500 hidden sm:block">Create</div>
            </div>
          </Link>

          <Link
            to="/payroll/reports"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all group"
          >
            <ChartBarIcon className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 sm:mr-3 mb-2 sm:mb-0" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Reports</div>
              <div className="text-xs text-gray-500 hidden sm:block">Analytics</div>
            </div>
          </Link>

          <Link
            to="/payroll/filing"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 hover:shadow-md transition-all group"
          >
            <svg className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 sm:mr-3 mb-2 sm:mb-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Filing</div>
              <div className="text-xs text-gray-500 hidden sm:block">SARS</div>
            </div>
          </Link>

          <Link
            to="/payroll/settings"
            className="flex flex-col sm:flex-row items-center p-3 sm:p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 hover:shadow-md transition-all group"
          >
            <svg className="h-6 w-6 sm:h-8 sm:w-8 text-gray-600 sm:mr-3 mb-2 sm:mb-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium text-gray-900">Settings</div>
              <div className="text-xs text-gray-500 hidden sm:block">Config</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Payruns */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg leading-6 font-medium text-gray-900 flex items-center">
                <span className="text-xl sm:text-2xl mr-2">💼</span>
                <span className="truncate">Recent Payruns</span>
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-gray-500 hidden sm:block">
                Latest payroll activity
              </p>
            </div>
            <Link
              to="/payroll/payruns"
              className="text-xs sm:text-sm font-medium text-primary-600 hover:text-primary-500 flex-shrink-0"
            >
              View all →
            </Link>
          </div>
        </div>
        <ul className="divide-y divide-gray-200">
          {recentPayruns?.payruns?.map((payrun) => (
            <li key={payrun._id} className="hover:bg-gray-50 transition-colors">
              <Link to={`/payroll/payruns/${payrun._id}`} className="block">
                <div className="px-4 py-3 sm:py-4 flex items-center justify-between sm:px-6">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-white text-sm sm:text-lg font-bold">
                          {payrun.name?.charAt(0) || 'P'}
                        </span>
                      </div>
                    </div>
                    <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                        {payrun.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {new Date(payrun.payPeriod.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(payrun.payPeriod.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      payrun.status === 'processed' ? 'bg-green-100 text-green-800' :
                      payrun.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                      payrun.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      <span className="hidden sm:inline">{payrun.status.replace('_', ' ')}</span>
                      <span className="sm:hidden">{payrun.status.split('_')[0]}</span>
                    </span>
                    <div className="text-xs sm:text-sm font-medium text-gray-900">
                      R{(payrun.totals.totalNet / 1000 || 0).toFixed(0)}k
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {(!recentPayruns?.payruns || recentPayruns.payruns.length === 0) && (
            <li>
              <div className="px-4 py-8 sm:py-12 text-center sm:px-6">
                <CurrencyDollarIcon className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
                <h3 className="mt-2 text-xs sm:text-sm font-medium text-gray-900">No payruns yet</h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-500">
                  Create your first payrun
                </p>
                <div className="mt-4 sm:mt-6">
                  <Link
                    to="/payroll/payruns"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-xs sm:text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                  >
                    Create Payrun
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>

      {/* System Status & Upcoming Tasks */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2">
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
            <span className="text-xl sm:text-2xl mr-2">📊</span>
            System Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">Database</span>
              <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Connected</span>
                <span className="sm:hidden">OK</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">API Status</span>
              <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                <span className="hidden sm:inline">Operational</span>
                <span className="sm:hidden">OK</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600">Last Backup</span>
              <span className="text-xs sm:text-sm text-gray-900">Today, 2AM</span>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4 flex items-center">
            <span className="text-xl sm:text-2xl mr-2">📅</span>
            Upcoming Tasks
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">Next Payroll</span>
              <span className="text-xs sm:text-sm font-medium text-gray-900 flex-shrink-0">
                {formatNextPayrollDate(25)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">EMP201 Due</span>
              <span className="text-xs sm:text-sm font-medium text-gray-900 flex-shrink-0">7th next month</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm text-gray-600 truncate mr-2">Pending</span>
              <span className="text-xs sm:text-sm font-medium text-yellow-600 flex-shrink-0">
                {recentPayruns?.payruns?.filter(p => p.status === 'pending_approval').length || 0} items
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
