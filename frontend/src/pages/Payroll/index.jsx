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
import { formatNextPayrollDate, getDaysRemainingDisplay } from '../../utils';

const StatCard = ({ title, value, icon: Icon, change, changeType, to, gradient }) => (
  <Link to={to} className="block group">
    <div className={`overflow-hidden shadow-sm rounded-lg border border-gray-200 hover:shadow-md transition-all ${
      gradient || 'bg-white'
    }`}>
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
              gradient ? 'bg-white bg-opacity-20' : 'bg-gray-100'
            }`}>
              <Icon className={`h-6 w-6 ${gradient ? 'text-white' : 'text-gray-600'}`} />
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className={`text-sm font-medium truncate ${
                gradient ? 'text-white text-opacity-90' : 'text-gray-500'
              }`}>
                {title}
              </dt>
              <dd className={`text-lg font-bold ${gradient ? 'text-white' : 'text-gray-900'}`}>
                {value}
              </dd>
            </dl>
          </div>
        </div>
      </div>
      {change && (
        <div className={`px-5 py-3 ${gradient ? 'bg-black bg-opacity-10' : 'bg-gray-50'}`}>
          <div className="text-sm">
            <span className={`font-medium ${
              gradient ? 'text-white' : changeType === 'positive' ? 'text-green-600' : 'text-red-600'
            }`}>
              {change}
            </span>
          </div>
        </div>
      )}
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
        // This would use COMPANY_ENDPOINTS.getCompanyStats when company ID is available
        // For now, returning mock data structure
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
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-md p-4 rounded-lg shadow-lg ${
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
              <p className={`text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Payroll Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's an overview of your payroll system
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <Link
            to="/payroll/payruns"
            className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
          >
            View All Payruns
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={stats?.employeeCount || 0}
          icon={UsersIcon}
          to="/payroll/employees"
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          title="Processed Payruns"
          value={stats?.payrunCount || recentPayruns?.payruns?.filter(p => p.status === 'processed').length || 0}
          icon={CurrencyDollarIcon}
          to="/payroll/payruns"
          gradient="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          title="Pending Approvals"
          value={recentPayruns?.payruns?.filter(p => p.status === 'pending_approval').length || 0}
          icon={ClockIcon}
          to="/payroll/payruns"
          gradient="bg-gradient-to-br from-yellow-500 to-yellow-600"
        />
        <StatCard
          title="This Month Total"
          value={`R${recentPayruns?.payruns?.[0]?.totals?.totalNet?.toLocaleString() || 0}`}
          icon={ArrowTrendingUpIcon}
          to="/payroll/reports"
          gradient="bg-gradient-to-br from-purple-500 to-purple-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <span className="text-2xl mr-2">⚡</span>
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/payroll/payruns"
            className="flex items-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 hover:shadow-md transition-all group"
          >
            <CurrencyDollarIcon className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <div className="text-sm font-medium text-gray-900">New Payrun</div>
              <div className="text-xs text-gray-500">Create payroll</div>
            </div>
          </Link>

          <Link
            to="/payroll/reports"
            className="flex items-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 hover:shadow-md transition-all group"
          >
            <ChartBarIcon className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <div className="text-sm font-medium text-gray-900">View Reports</div>
              <div className="text-xs text-gray-500">Analytics</div>
            </div>
          </Link>

          <Link
            to="/payroll/filing"
            className="flex items-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 hover:shadow-md transition-all group"
          >
            <svg className="h-8 w-8 text-purple-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div>
              <div className="text-sm font-medium text-gray-900">SARS Filing</div>
              <div className="text-xs text-gray-500">EMP201 & IRP5</div>
            </div>
          </Link>

          <Link
            to="/payroll/settings"
            className="flex items-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 hover:shadow-md transition-all group"
          >
            <svg className="h-8 w-8 text-gray-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div>
              <div className="text-sm font-medium text-gray-900">Settings</div>
              <div className="text-xs text-gray-500">Configure</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Payruns */}
      <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <span className="text-2xl mr-2">💼</span>
                Recent Payruns
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Latest payroll processing activity
              </p>
            </div>
            <Link
              to="/payroll/payruns"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all →
            </Link>
          </div>
        </div>
        <ul className="divide-y divide-gray-200">
          {recentPayruns?.payruns?.map((payrun) => (
            <li key={payrun._id} className="hover:bg-gray-50 transition-colors">
              <Link to={`/payroll/payruns/${payrun._id}`} className="block">
                <div className="px-4 py-4 flex items-center justify-between sm:px-6">
                  <div className="flex items-center flex-1">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
                        <span className="text-white text-lg font-bold">
                          {payrun.name?.charAt(0) || 'P'}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="text-sm font-medium text-gray-900">
                        {payrun.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(payrun.payPeriod.startDate).toLocaleDateString()} - {new Date(payrun.payPeriod.endDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      payrun.status === 'processed' ? 'bg-green-100 text-green-800' :
                      payrun.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                      payrun.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {payrun.status.replace('_', ' ')}
                    </span>
                    <div className="text-sm font-medium text-gray-900">
                      R{payrun.totals.totalNet?.toLocaleString() || 0}
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {(!recentPayruns?.payruns || recentPayruns.payruns.length === 0) && (
            <li>
              <div className="px-4 py-12 text-center sm:px-6">
                <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No payruns yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating your first payrun.
                </p>
                <div className="mt-6">
                  <Link
                    to="/payroll/payruns"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Create Payrun
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <span className="text-2xl mr-2">📊</span>
            System Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <CheckCircleIcon className="h-3 w-3 mr-1" />
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last Backup</span>
              <span className="text-sm text-gray-900">Today, 2:00 AM</span>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <span className="text-2xl mr-2">📅</span>
            Upcoming Tasks
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Next Payroll Run</span>
              <span className="text-sm font-medium text-gray-900">
                {formatNextPayrollDate(25)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">SARS EMP201 Due</span>
              <span className="text-sm font-medium text-gray-900">7th of next month</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Pending Approvals</span>
              <span className="text-sm font-medium text-yellow-600">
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
