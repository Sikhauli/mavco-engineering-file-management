import { useState } from 'react';
import { 
  FiDollarSign, FiPieChart, FiTrendingUp, FiTrendingDown, 
  FiCreditCard, FiBarChart2, FiCalendar, FiDownload, 
  FiSettings, FiFilter, FiSearch, FiPlus, FiRefreshCw,
  FiArrowUp, FiArrowDown, FiShoppingBag, FiFileText,
  FiTarget
} from 'react-icons/fi';

const FinanceDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('q3-2023');
  
  // Financial Metrics Data
  const [financials, setFinancials] = useState({
    revenue: 1254300,
    expenses: 894500,
    profit: 359800,
    growth: 12.3,
    cashFlow: 284600,
    budgetVariance: -2.4
  });

  // Recent Transactions
  const [transactions, setTransactions] = useState([
    { id: 1, description: 'Client Payment - ABC Corp', amount: 24500, date: '2023-10-05', type: 'income', category: 'Revenue' },
    { id: 2, description: 'Office Supplies', amount: 1245, date: '2023-10-04', type: 'expense', category: 'Operations' },
    { id: 3, description: 'Software Subscription', amount: 299, date: '2023-10-03', type: 'expense', category: 'Technology' },
    { id: 4, description: 'Client Payment - XYZ Inc', amount: 18700, date: '2023-10-01', type: 'income', category: 'Revenue' },
    { id: 5, description: 'Marketing Campaign', amount: 8500, date: '2023-09-28', type: 'expense', category: 'Marketing' },
  ]);

  // Budget Allocation
  const [budgets, setBudgets] = useState([
    { category: 'Salaries', allocated: 425000, spent: 412500, percentage: 48 },
    { category: 'Operations', allocated: 198000, spent: 201500, percentage: 22 },
    { category: 'Marketing', allocated: 125000, spent: 118700, percentage: 14 },
    { category: 'R&D', allocated: 89600, spent: 92300, percentage: 10 },
    { category: 'Other', allocated: 56900, spent: 59500, percentage: 6 },
  ]);

  // Financial Goals
  const [goals, setGoals] = useState([
    { metric: 'Revenue Target', target: 1500000, current: 1254300, progress: 84 },
    { metric: 'Profit Margin', target: 30, current: 28.7, progress: 96 },
    { metric: 'Expense Reduction', target: 15, current: 8, progress: 53 },
  ]);

  // Financial Trends
  const [trends, setTrends] = useState([
    { month: 'Apr', revenue: 1120000, expenses: 820000, profit: 300000 },
    { month: 'May', revenue: 1180000, expenses: 845000, profit: 335000 },
    { month: 'Jun', revenue: 1215000, expenses: 872000, profit: 343000 },
    { month: 'Jul', revenue: 1190000, expenses: 881000, profit: 309000 },
    { month: 'Aug', revenue: 1235000, expenses: 890000, profit: 345000 },
    { month: 'Sep', revenue: 1254000, expenses: 894500, profit: 359500 },
  ]);

  // Upcoming Payments
  const [upcomingPayments, setUpcomingPayments] = useState([
    { id: 1, vendor: 'Cloud Services Inc.', amount: 4200, dueDate: '2023-10-15', category: 'Technology' },
    { id: 2, vendor: 'Office Lease', amount: 12500, dueDate: '2023-10-20', category: 'Operations' },
    { id: 3, vendor: 'Software Licensing', amount: 3800, dueDate: '2023-10-25', category: 'Technology' },
    { id: 4, vendor: 'Marketing Agency', amount: 7500, dueDate: '2023-10-28', category: 'Marketing' },
  ]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercent = (value) => {
    return `${value > 0 ? '+' : ''}${value}%`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
      
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-5">
          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Revenue</p>
                <p className="text-lg font-bold text-green-600 mt-1">{formatCurrency(financials.revenue)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <FiTrendingUp className="text-green-600" size={16} />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <FiArrowUp size={12} className="text-green-500" />
              <p className="text-[11px] text-green-600 ml-1">{formatPercent(financials.growth)}</p>
              <p className="text-[11px] text-gray-500 ml-1">from last quarter</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Expenses</p>
                <p className="text-lg font-bold text-red-600 mt-1">{formatCurrency(financials.expenses)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <FiTrendingDown className="text-red-600" size={16} />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <FiArrowUp size={12} className="text-red-500" />
              <p className="text-[11px] text-red-600 ml-1">+5.2%</p>
              <p className="text-[11px] text-gray-500 ml-1">from last quarter</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Profit</p>
                <p className="text-lg font-bold text-blue-600 mt-1">{formatCurrency(financials.profit)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <FiDollarSign className="text-blue-600" size={16} />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <FiArrowUp size={12} className="text-blue-500" />
              <p className="text-[11px] text-blue-600 ml-1">+24.7%</p>
              <p className="text-[11px] text-gray-500 ml-1">from last quarter</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Cash Flow</p>
                <p className="text-lg font-bold text-purple-600 mt-1">{formatCurrency(financials.cashFlow)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <FiRefreshCw className="text-purple-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Operating cash flow</p>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Margin</p>
                <p className="text-lg font-bold text-amber-600 mt-1">28.7%</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <FiPieChart className="text-amber-600" size={16} />
              </div>
            </div>
            <div className="flex items-center mt-2">
              <FiArrowUp size={12} className="text-amber-500" />
              <p className="text-[11px] text-amber-600 ml-1">+2.3%</p>
              <p className="text-[11px] text-gray-500 ml-1">from last quarter</p>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wide font-medium">Budget Variance</p>
                <p className="text-lg font-bold text-cyan-600 mt-1">{formatPercent(financials.budgetVariance)}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                <FiBarChart2 className="text-cyan-600" size={16} />
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">Overall budget performance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Financial Performance */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiTrendingUp className="mr-2 text-green-600" size={14} />
                  Financial Performance
                </h2>
                <div className="flex space-x-2">
                  <button className="text-[11px] text-blue-600 font-medium px-2 py-1 rounded bg-blue-50">Revenue</button>
                  <button className="text-[11px] text-gray-600 font-medium px-2 py-1 rounded bg-gray-100">Expenses</button>
                  <button className="text-[11px] text-gray-600 font-medium px-2 py-1 rounded bg-gray-100">Profit</button>
                </div>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-800 font-medium">Q3 2023 Financial Summary</p>
                  <p className="text-[11px] text-gray-500">Compared to Q2 2023</p>
                </div>
                <div className="flex space-x-3">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-[11px] text-gray-600">Revenue</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                    <span className="text-[11px] text-gray-600">Expenses</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-6 gap-2 items-end h-32 mb-2">
                {trends.map((month, index) => (
                  <div key={index} className="flex flex-col items-center h-full">
                    <div className="flex items-end justify-center h-full w-full">
                      <div 
                        className="w-3/4 bg-green-400 rounded-t"
                        style={{ height: `${(month.revenue / 1300000) * 100}%` }}
                      ></div>
                      <div 
                        className="w-3/4 bg-red-400 rounded-t mx-1"
                        style={{ height: `${(month.expenses / 1000000) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-[11px] text-gray-500 mt-2">{month.month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiCreditCard className="mr-2 text-blue-600" size={14} />
                  Recent Transactions
                </h2>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <FiSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                    <input 
                      type="text" 
                      placeholder="Search transactions..." 
                      className="pl-8 pr-3 py-1.5 text-gray-500 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <button className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200">
                    <FiFilter size={14} className="text-gray-600" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-3">
                {transactions.map(transaction => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'income' ? (
                          <FiArrowDown className="text-green-600" size={14} />
                        ) : (
                          <FiArrowUp className="text-red-600" size={14} />
                        )}
                      </div>
                      <div className="ml-3">
                        <p className="text-xs font-medium text-gray-800">{transaction.description}</p>
                        <p className="text-[11px] text-gray-500">{transaction.category} • {new Date(transaction.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`text-xs font-bold ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </span>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-4 text-green-600 hover:text-green-800 text-xs font-medium py-2.5 flex items-center justify-center">
                 <span className='text-xs'>View All Transactions</span> 
              </button>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Budget Overview */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiPieChart className="mr-2 text-purple-600" size={14} />
                  Budget Overview
                </h2>
                <span className="text-[11px] bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  Q3 2023
                </span>
              </div>
              
              <div className="space-y-4">
                {budgets.map((budget, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-700">{budget.category}</span>
                      <span className="text-xs font-medium text-gray-800">
                        {formatCurrency(budget.spent)} / {formatCurrency(budget.allocated)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          budget.spent <= budget.allocated ? 'bg-green-500' : 'bg-red-500'
                        }`} 
                        style={{ width: `${Math.min(100, (budget.spent / budget.allocated) * 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-500 mt-1">
                      <span>{Math.round((budget.spent / budget.allocated) * 100)}% spent</span>
                      <span>{budget.percentage}% of total</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Goals */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <h2 className="text-xs font-semibold text-gray-800 mb-4 flex items-center">
                <FiTarget className="mr-2 text-amber-600" size={14} />
                Financial Goals
              </h2>
              
              <div className="space-y-4">
                {goals.map((goal, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-700">{goal.metric}</span>
                      <span className="text-xs font-medium text-gray-800">
                        {goal.metric === 'Revenue Target' ? formatCurrency(goal.current) : `${goal.current}%`}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-amber-500" 
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-500 mt-1">
                      <span>{goal.progress}% progress</span>
                      <span>Target: {goal.metric === 'Revenue Target' ? formatCurrency(goal.target) : `${goal.target}%`}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Payments */}
            <div className="bg-white rounded-xl p-4 shadow-xs border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="mr-2 text-red-600" size={14} />
                  Upcoming Payments
                </h2>
                <span className="text-[11px] bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  {upcomingPayments.length} payments
                </span>
              </div>
              
              <div className="space-y-3">
                {upcomingPayments.map(payment => (
                  <div key={payment.id} className="flex items-center justify-between p-2 border border-gray-200 rounded-lg">
                    <div>
                      <p className="text-xs font-medium text-gray-800">{payment.vendor}</p>
                      <p className="text-[11px] text-gray-500">{payment.category} • Due {new Date(payment.dueDate).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs font-bold text-red-600">
                      -{formatCurrency(payment.amount)}
                    </span>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-gray-600 hover:text-gray-800 text-[11px] font-medium py-2 flex items-center justify-center">
                <span className='text-xs'>View All Scheduled Payments</span> 
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;