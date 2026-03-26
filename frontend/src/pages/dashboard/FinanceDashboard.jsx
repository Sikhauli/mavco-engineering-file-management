import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, TrendingUp, TrendingDown, CreditCard, 
  BarChart3, PieChart, Calendar, Download, Settings,
  Filter, Search, Plus, RefreshCw, ArrowUp, ArrowDown,
  ShoppingBag, FileText, Target, AlertCircle, Bell,
  ChevronRight, MoreVertical, DownloadCloud, Eye,
  Clock, Wallet, LineChart, Percent, Award,
  Shield, Sparkles, Menu, ChevronDown,
  ArrowUpRight, ArrowDownRight, Activity,
  Briefcase, Home, Users, Zap
} from 'lucide-react';

const FinanceDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('q3-2023');
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedView, setSelectedView] = useState('revenue');
  
  // Financial Metrics Data
  const [financials, setFinancials] = useState({
    revenue: 1254300,
    expenses: 894500,
    profit: 359800,
    growth: 12.3,
    cashFlow: 284600,
    budgetVariance: -2.4,
    operatingMargin: 28.7,
    roi: 15.8,
    burnRate: 98500
  });

  // Recent Transactions
  const [transactions, setTransactions] = useState([
    { id: 1, description: 'Client Payment - ABC Corp', amount: 24500, date: '2023-10-05', type: 'income', category: 'Revenue', status: 'completed', account: 'Operating' },
    { id: 2, description: 'Office Supplies', amount: 1245, date: '2023-10-04', type: 'expense', category: 'Operations', status: 'pending', account: 'Expenses' },
    { id: 3, description: 'Software Subscription', amount: 299, date: '2023-10-03', type: 'expense', category: 'Technology', status: 'completed', account: 'SaaS' },
    { id: 4, description: 'Client Payment - XYZ Inc', amount: 18700, date: '2023-10-01', type: 'income', category: 'Revenue', status: 'completed', account: 'Operating' },
    { id: 5, description: 'Marketing Campaign', amount: 8500, date: '2023-09-28', type: 'expense', category: 'Marketing', status: 'processing', account: 'Marketing' },
    { id: 6, description: 'Payroll Processing', amount: 42500, date: '2023-09-25', type: 'expense', category: 'Salaries', status: 'completed', account: 'Payroll' },
  ]);

  // Budget Allocation
  const [budgets, setBudgets] = useState([
    { category: 'Salaries', allocated: 425000, spent: 412500, percentage: 48, icon: Users, color: 'blue' },
    { category: 'Operations', allocated: 198000, spent: 201500, percentage: 22, icon: Settings, color: 'amber' },
    { category: 'Marketing', allocated: 125000, spent: 118700, percentage: 14, icon: TrendingUp, color: 'green' },
    { category: 'R&D', allocated: 89600, spent: 92300, percentage: 10, icon: Zap, color: 'purple' },
    { category: 'Other', allocated: 56900, spent: 59500, percentage: 6, icon: ShoppingBag, color: 'pink' },
  ]);

  // Financial Goals
  const [goals, setGoals] = useState([
    { metric: 'Revenue Target', target: 1500000, current: 1254300, progress: 84, icon: TrendingUp, color: 'emerald' },
    { metric: 'Profit Margin', target: 30, current: 28.7, progress: 96, icon: Percent, color: 'blue' },
    { metric: 'Expense Reduction', target: 15, current: 8, progress: 53, icon: TrendingDown, color: 'amber' },
    { metric: 'Cash Reserve', target: 500000, current: 284600, progress: 57, icon: Wallet, color: 'purple' },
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
    { id: 1, vendor: 'Cloud Services Inc.', amount: 4200, dueDate: '2023-10-15', category: 'Technology', priority: 'medium' },
    { id: 2, vendor: 'Office Lease', amount: 12500, dueDate: '2023-10-20', category: 'Operations', priority: 'high' },
    { id: 3, vendor: 'Software Licensing', amount: 3800, dueDate: '2023-10-25', category: 'Technology', priority: 'low' },
    { id: 4, vendor: 'Marketing Agency', amount: 7500, dueDate: '2023-10-28', category: 'Marketing', priority: 'medium' },
    { id: 5, vendor: 'Insurance Premium', amount: 5600, dueDate: '2023-10-30', category: 'Operations', priority: 'high' },
  ]);

  // Invoices
  const [invoices, setInvoices] = useState([
    { id: 'INV-001', client: 'ABC Corp', amount: 24500, dueDate: '2023-10-20', status: 'pending' },
    { id: 'INV-002', client: 'XYZ Inc', amount: 18700, dueDate: '2023-10-18', status: 'overdue' },
    { id: 'INV-003', client: 'Tech Solutions', amount: 3200, dueDate: '2023-10-25', status: 'paid' },
    { id: 'INV-004', client: 'Global Partners', amount: 8900, dueDate: '2023-10-22', status: 'pending' },
  ]);

  // Alerts
  const alerts = [
    { id: 1, type: 'budget', message: 'R&D department over budget by 3.2%', severity: 'high', time: '2h ago' },
    { id: 2, type: 'invoice', message: '2 invoices overdue totaling $18,700', severity: 'high', time: '5h ago' },
    { id: 3, type: 'cashflow', message: 'Cash flow projection shows surplus next month', severity: 'low', time: '1d ago' },
    { id: 4, type: 'tax', message: 'Quarterly tax payment due in 15 days', severity: 'medium', time: '2d ago' },
    { id: 5, type: 'goal', message: 'Annual revenue goal 84% achieved', severity: 'low', time: '3d ago' },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
    return `$${amount}`;
  };

  const formatPercent = (value) => {
    return `${value > 0 ? '+' : ''}${value}%`;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Enhanced Header with Gradient */}
      <header className="border-b border-slate-200/80 sticky top-0 z-50 backdrop-blur-xl bg-white/70">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition">
                <Menu className="w-4 h-4 text-slate-600" />
              </button>
              
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <DollarSign className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-sm font-semibold text-slate-800">Finance Dashboard</h1>
                  <p className="text-[9px] text-slate-500">Financial Management</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Enhanced Search */}
              <div className={`relative transition-all duration-300 ${searchFocused ? 'w-72' : 'w-64'}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input 
                  placeholder="Search transactions, invoices..."
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-100 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 placeholder:text-slate-400"
                />
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-400">
                  ⌘K
                </kbd>
              </div>

              {/* Enhanced Notifications */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <Bell className="w-4 h-4 text-slate-600" />
                  {alerts.length > 0 && (
                    <>
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-medium px-1 rounded-full min-w-4 text-center">
                        {alerts.length}
                      </span>
                    </>
                  )}
                </motion.button>

                {/* Notifications Dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold text-slate-800">Notifications</h3>
                          <button className="text-[9px] text-emerald-600 hover:text-emerald-700 font-medium">
                            Mark all as read
                          </button>
                        </div>
                      </div>
                      <div className="max-h-96 overflow-y-auto">
                        {alerts.map(alert => (
                          <div key={alert.id} className="p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 group">
                            <div className="flex gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                alert.severity === 'high' ? 'bg-red-100' :
                                alert.severity === 'medium' ? 'bg-amber-100' : 'bg-sky-100'
                              }`}>
                                <AlertCircle className={`w-4 h-4 ${
                                  alert.severity === 'high' ? 'text-red-600' :
                                  alert.severity === 'medium' ? 'text-amber-600' : 'text-sky-600'
                                }`} />
                              </div>
                              <div className="flex-1">
                                <p className="text-xs text-slate-700">{alert.message}</p>
                                <p className="text-[9px] text-slate-400 mt-1">{alert.time}</p>
                              </div>
                              <button className="opacity-0 group-hover:opacity-100 transition">
                                <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="p-2 border-t border-slate-100 bg-slate-50">
                        <button className="w-full text-[9px] text-center text-slate-500 hover:text-slate-700">
                          View all notifications
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                className="flex items-center gap-2 pl-2 pr-1 py-1 hover:bg-slate-100 rounded-xl transition"
              >
                <div className="w-7 h-7 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-emerald-500/20">
                  JD
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-medium text-slate-700">John Doe</p>
                  <p className="text-[8px] text-slate-400">Finance Manager</p>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white shadow-xl shadow-emerald-600/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-1">Financial Overview Q3 2023 📊</h2>
              <p className="text-xs text-emerald-50/90">Track your company's financial health and performance</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-medium hover:bg-white/30 transition backdrop-blur-sm">
                <Download className="w-3 h-3 inline mr-1" />
                Export
              </button>
              <button className="px-3 py-1.5 bg-white rounded-lg text-emerald-600 text-xs font-medium hover:bg-white/90 transition">
                <Plus className="w-3 h-3 inline mr-1" />
                Add Transaction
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
          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-emerald-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +12.3%
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Revenue</p>
            <p className="text-sm font-bold text-slate-800">{formatCompactCurrency(financials.revenue)}</p>
            <p className="text-xxs text-slate-400 mt-1">vs last quarter</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-red-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-red-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +5.2%
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Expenses</p>
            <p className="text-sm font-bold text-slate-800">{formatCompactCurrency(financials.expenses)}</p>
            <p className="text-xxs text-slate-400 mt-1">vs last quarter</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-blue-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-emerald-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +24.7%
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Profit</p>
            <p className="text-sm font-bold text-slate-800">{formatCompactCurrency(financials.profit)}</p>
            <p className="text-xxs text-slate-400 mt-1">net income</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Cash Flow</p>
            <p className="text-sm font-bold text-slate-800">{formatCompactCurrency(financials.cashFlow)}</p>
            <p className="text-xxs text-slate-400 mt-1">operating</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Percent className="w-4 h-4 text-amber-600" />
              </div>
              <span className="flex items-center gap-0.5 text-xxs font-medium text-emerald-600">
                <ArrowUpRight className="w-2.5 h-2.5" />
                +2.3%
              </span>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Margin</p>
            <p className="text-sm font-bold text-slate-800">{financials.operatingMargin}%</p>
            <p className="text-xxs text-slate-400 mt-1">operating</p>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-100 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-cyan-600" />
              </div>
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">Budget Variance</p>
            <p className="text-sm font-bold text-slate-800">{financials.budgetVariance}%</p>
            <p className="text-xxs text-slate-400 mt-1">overall</p>
          </motion.div>
        </motion.div>

        {/* Tabs Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
          {['overview', 'transactions', 'budgets', 'invoices', 'forecast'].map(tab => (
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
            {/* Financial Performance Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Financial Performance</h3>
                    <p className="text-xxs text-slate-400">Q3 2023 vs Q2 2023</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {['revenue', 'expenses', 'profit'].map(view => (
                    <button
                      key={view}
                      onClick={() => setSelectedView(view)}
                      className={`px-2 py-1 text-xxs rounded-lg capitalize transition-colors ${
                        selectedView === view
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="h-40 flex items-end gap-2 mb-4">
                {trends.map((month, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="flex gap-1 w-full">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(month.revenue / 1300000) * 100}%` }}
                        transition={{ duration: 0.5, delay: i * 0.02 }}
                        className="flex-1 bg-emerald-400 rounded-t relative group-hover:bg-emerald-500 transition-colors"
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                          Rev: {formatCompactCurrency(month.revenue)}
                        </div>
                      </motion.div>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(month.expenses / 1000000) * 100}%` }}
                        transition={{ duration: 0.5, delay: i * 0.02 }}
                        className="flex-1 bg-red-400 rounded-t relative group-hover:bg-red-500 transition-colors"
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                          Exp: {formatCompactCurrency(month.expenses)}
                        </div>
                      </motion.div>
                    </div>
                    <span className="text-xxs text-slate-400">{month.month}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                    <span className="text-xxs text-slate-500">Revenue</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-xxs text-slate-500">Expenses</span>
                  </div>
                </div>
                <span className="text-xxs text-slate-400">Avg growth: +12.3%</span>
              </div>
            </motion.div>

            {/* Recent Transactions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Recent Transactions</h3>
                    <p className="text-xxs text-slate-400">Latest financial activity</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search..." 
                      className="pl-7 pr-2 py-1 text-xxs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <button className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200">
                    <Filter className="w-3.5 h-3.5 text-slate-600" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                {transactions.slice(0, 5).map((transaction, index) => (
                  <motion.div
                    key={transaction.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-emerald-100' : 'bg-red-100'
                      }`}>
                        {transaction.type === 'income' ? (
                          <ArrowDown className={`w-4 h-4 ${transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`} />
                        ) : (
                          <ArrowUp className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-800">{transaction.description}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xxs text-slate-400">{transaction.category}</span>
                          <span className="text-xxs text-slate-400">•</span>
                          <span className="text-xxs text-slate-400">{new Date(transaction.date).toLocaleDateString()}</span>
                          <span className={`text-xxs px-1.5 py-0.5 rounded-full ${
                            transaction.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                            transaction.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {transaction.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold ${
                        transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCompactCurrency(transaction.amount)}
                      </span>
                      <button className="opacity-0 group-hover:opacity-100 transition">
                        <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              <button className="w-full mt-4 text-xxs text-emerald-600 hover:text-emerald-700 font-medium py-2 flex items-center justify-center gap-1 border-t border-slate-100 pt-3">
                View All Transactions
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>
          </div>

          {/* Right Column - 1 column */}
          <div className="space-y-4">
            {/* Budget Overview */}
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
                    <h3 className="text-sm font-semibold text-slate-800">Budget Overview</h3>
                    <p className="text-xxs text-slate-400">Q3 2023 allocation</p>
                  </div>
                </div>
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  ${formatCompactCurrency(budgets.reduce((acc, b) => acc + b.allocated, 0))}
                </span>
              </div>
              
              <div className="space-y-3">
                {budgets.map((budget, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <budget.icon className={`w-3 h-3 text-${budget.color}-600`} />
                        <span className="text-xs text-slate-700">{budget.category}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-800">
                        {formatCompactCurrency(budget.spent)} / {formatCompactCurrency(budget.allocated)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (budget.spent / budget.allocated) * 100)}%` }}
                        transition={{ duration: 1, delay: 0.3 + index * 0.05 }}
                        className={`h-1.5 rounded-full ${
                          budget.spent <= budget.allocated ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                    <div className="flex justify-between text-xxs text-slate-400 mt-1">
                      <span>{Math.round((budget.spent / budget.allocated) * 100)}% spent</span>
                      <span>{budget.percentage}% of total</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Financial Goals */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Target className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Financial Goals</h3>
                    <p className="text-xxs text-slate-400">Annual targets</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                {goals.map((goal, index) => (
                  <div key={index}>
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <goal.icon className={`w-3 h-3 text-${goal.color}-600`} />
                        <span className="text-xs text-slate-700">{goal.metric}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-800">
                        {goal.metric.includes('Revenue') || goal.metric.includes('Cash') 
                          ? formatCompactCurrency(goal.current) 
                          : `${goal.current}%`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${goal.progress}%` }}
                        transition={{ duration: 1, delay: 0.3 + index * 0.05 }}
                        className={`h-1.5 rounded-full bg-${goal.color}-500`}
                      />
                    </div>
                    <div className="flex justify-between text-xxs text-slate-400 mt-1">
                      <span>{goal.progress}% achieved</span>
                      <span>
                        Target: {goal.metric.includes('Revenue') || goal.metric.includes('Cash') 
                          ? formatCompactCurrency(goal.target) 
                          : `${goal.target}%`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Upcoming Payments */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Upcoming Payments</h3>
                    <p className="text-xxs text-slate-400">Next 30 days</p>
                  </div>
                </div>
                <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                  {upcomingPayments.length} payments
                </span>
              </div>
              
              <div className="space-y-2">
                {upcomingPayments.map((payment, index) => (
                  <motion.div
                    key={payment.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + index * 0.05 }}
                    className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg border border-slate-100"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-800">{payment.vendor}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xxs text-slate-400">{payment.category}</span>
                        <span className="text-xxs text-slate-400">•</span>
                        <span className="text-xxs text-slate-400">Due {new Date(payment.dueDate).toLocaleDateString()}</span>
                        <span className={`text-xxs px-1.5 py-0.5 rounded-full ${
                          payment.priority === 'high' ? 'bg-red-100 text-red-700' :
                          payment.priority === 'medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {payment.priority}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-red-600">
                      -{formatCompactCurrency(payment.amount)}
                    </span>
                  </motion.div>
                ))}
              </div>
              
              <button className="w-full mt-3 text-xxs text-slate-500 hover:text-slate-700 font-medium py-2 flex items-center justify-center gap-1 border-t border-slate-100 pt-3">
                View All Scheduled Payments
                <ChevronRight className="w-3 h-3" />
              </button>
            </motion.div>

            {/* Invoice Status */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-white rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Invoice Status</h3>
                    <p className="text-xxs text-slate-400">Outstanding invoices</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                {invoices.map((invoice, index) => (
                  <div key={invoice.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg">
                    <div>
                      <p className="text-xs font-medium text-slate-800">{invoice.client}</p>
                      <p className="text-xxs text-slate-400">Due {new Date(invoice.dueDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">{formatCompactCurrency(invoice.amount)}</span>
                      <span className={`text-xxs px-1.5 py-0.5 rounded-full ${
                        invoice.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                        invoice.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-between py-4 text-[9px] text-slate-400 border-t border-slate-200"
        >
          <div className="flex items-center gap-4">
            <span>© 2026 FinanceHub Enterprise</span>
            <span>·</span>
            <a href="#" className="hover:text-slate-600 transition">Privacy</a>
            <span>·</span>
            <a href="#" className="hover:text-slate-600 transition">Terms</a>
            <span>·</span>
            <a href="#" className="hover:text-slate-600 transition">Audit</a>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-600" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>Real-time data</span>
            </div>
          </div>
        </motion.footer>
      </main>
    </div>
  );
};

export default FinanceDashboard;