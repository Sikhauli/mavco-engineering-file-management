import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  UsersIcon, 
  CurrencyDollarIcon, 
  ChartBarIcon,
  ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
// import { companiesAPI, payrunsAPI } from '../../services/api';

const StatCard = ({ title, value, icon: Icon, change, changeType, to }) => (
  <Link to={to} className="block">
    <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className="h-6 w-6 text-gray-400" />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd>
                <div className="text-lg font-medium text-gray-900">{value}</div>
              </dd>
            </dl>
          </div>
        </div>
      </div>
      {change && (
        <div className="bg-gray-50 px-5 py-3">
          <div className="text-sm">
            <span className={`font-medium ${changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
              {change}
            </span>
          </div>
        </div>
      )}
    </div>
  </Link>
);

const Dashboard = () => {
  // const { user } = useAuth();

  const user = []

  const { data: stats, isLoading: statsLoading } = useQuery(
    ['companyStats', user.company],
    () => companiesAPI.getCompanyStats(user.company),
    { enabled: !!user.company }
  );

  const { data: recentPayruns, isLoading: payrunsLoading } = useQuery(
    ['recentPayruns'],
    () => payrunsAPI.getPayruns({ limit: 5 }),
    { enabled: !!user.company }
  );

  if (statsLoading || payrunsLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="mt-4 flex md:mt-0 md:ml-4">
            <Link
            to="/payroll/payruns/create"
            className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            New Payrun
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={stats?.employeeCount || 0}
          icon={UsersIcon}
          to="/employees"
        />
        <StatCard
          title="Processed Payruns"
          value={stats?.payrunCount || 0}
          icon={CurrencyDollarIcon}
          to="/payroll/payruns"
        />
        <StatCard
          title="Recent Payrun"
          value={stats?.recentPayrun ? 'Processed' : 'None'}
          icon={ChartBarIcon}
          to="/payroll/payruns"
        />
        <StatCard
          title="This Month"
          value={`R${stats?.recentPayrun?.totals?.totalNet?.toLocaleString() || 0}`}
          icon={ArrowTrendingUpIcon}
          to="/payroll/reports"
        />
      </div>

      {/* Recent Payruns */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Payruns</h3>
        </div>
        <ul className="divide-y divide-gray-200">
          {recentPayruns?.payruns?.map((payrun) => (
            <li key={payrun._id}>
              <div className="px-4 py-4 flex items-center justify-between sm:px-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CurrencyDollarIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {payrun.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(payrun.payPeriod.startDate).toLocaleDateString()} - {new Date(payrun.payPeriod.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    payrun.status === 'processed' ? 'bg-green-100 text-green-800' :
                    payrun.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                    payrun.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {payrun.status.replace('_', ' ')}
                  </span>
                  <div className="ml-4 text-sm text-gray-500">
                    R{payrun.totals.totalNet?.toLocaleString()}
                  </div>
                </div>
              </div>
            </li>
          ))}
          {(!recentPayruns?.payruns || recentPayruns.payruns.length === 0) && (
            <li>
              <div className="px-4 py-12 text-center sm:px-6">
                <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No payruns</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating a new payrun.
                </p>
                <div className="mt-6">
                  <Link
                    to="/payroll/payruns/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    New Payrun
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;