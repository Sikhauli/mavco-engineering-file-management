import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError, isAdmin, isFinance, isHR } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';
import AddPayrollData from './AddPayrollData';
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  Users, 
  Check, 
  Plus, 
  X,
  Clock,
  ChevronRight,
  Filter,
  AlertCircle,
  Wallet,
  Sparkles,
  TrendingUp,
  Award,
  Zap,
  Star,
  Activity
} from 'lucide-react';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Stats Card Component
const StatsCard = ({ icon: Icon, label, value, trend, color = 'blue' }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600 bg-blue-50 text-blue-600',
    purple: 'from-purple-500 to-purple-600 bg-purple-50 text-purple-600',
    green: 'from-green-500 to-green-600 bg-green-50 text-green-600',
    orange: 'from-orange-500 to-orange-600 bg-orange-50 text-orange-600',
  };

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.02 }}
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-lg bg-gradient-to-br ${colors[color]} bg-opacity-10`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        {trend && (
          <span className={`text-xxs font-medium px-2 py-1 rounded-full flex items-center gap-1 ${
            trend > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
          }`}>
            <Activity className="w-3 h-3" />
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-lg font-bold text-slate-900 mt-0.5">{value}</p>
      </div>
    </motion.div>
  );
};

// Filter Button Component
const FilterButton = ({ label, icon: Icon, onClick, variant = 'default', count }) => {
  const variants = {
    default: 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    primary: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
    danger: 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100',
    purple: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
    orange: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
    green: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border font-medium text-xxs transition-all duration-200 relative ${variants[variant]}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {label}
      {count !== undefined && (
        <span className="ml-1 px-1.5 py-0.5 bg-white/50 rounded-full text-xxs">
          {count}
        </span>
      )}
    </motion.button>
  );
};

// Employee Card Component
const EmployeeCard = ({ emp, checked, isUnavailable, onToggle, onAddData }) => {
  const getTypeColor = (type) => {
    if (type === 'monthly') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (type === 'weekly') return 'bg-green-50 text-green-700 border-green-200';
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  const paymentType = emp.type === 'LEARNER' 
    ? emp.employmentDetails?.stipendType 
    : emp.employmentDetails?.salaryType;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={!isUnavailable ? { y: -2, boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)' } : {}}
      onClick={() => !isUnavailable && onToggle()}
      className={`
        relative p-3 rounded-xl border transition-all duration-200
        ${checked 
          ? 'border-blue-500 bg-blue-50/30 shadow-sm shadow-blue-500/10' 
          : 'border-slate-100 bg-white hover:border-slate-200'
        }
        ${isUnavailable ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div className="flex items-start gap-2.5">
        {/* Custom Checkbox */}
        <div className={`
          flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 mt-0.5
          ${checked 
            ? 'bg-blue-500 border-blue-500' 
            : 'border-slate-300 bg-white'
          }
        `}>
          <AnimatePresence>
            {checked && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar/Initials */}
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
          <span className="text-xs font-semibold text-slate-600">
            {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
          </span>
        </div>

        {/* Employee Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h4 className="text-xs font-semibold text-slate-900 truncate">
              {emp.firstName} {emp.lastName}
            </h4>
            {paymentType && (
              <span className={`text-xxs px-1.5 py-0.5 rounded-full border ${getTypeColor(paymentType)}`}>
                {paymentType}
              </span>
            )}
          </div>
          <p className="text-xxs text-slate-500 truncate">
            {emp.email || 'No email'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {isUnavailable && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-red-50 text-red-700 text-xxs font-medium rounded border border-red-200">
              <AlertCircle className="w-2.5 h-2.5" />
              Unavailable
            </span>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onAddData();
            }}
            className="flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600 rounded-lg text-xxs font-medium transition-colors"
          >
            <Plus className="w-2.5 h-2.5" />
            Add
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

// Form Input Component
const FormInput = ({ label, error, icon: Icon, children, helper }) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1.5 text-xxs font-semibold text-slate-700 uppercase tracking-wider">
      {Icon && <Icon className="w-3 h-3 text-slate-400" />}
      {label}
    </label>
    {children}
    {helper && <p className="text-xxs text-slate-400">{helper}</p>}
    {error && <p className="text-xxs text-red-500">{error}</p>}
  </div>
);

// Quick Stats Bar
const QuickStatsBar = ({ total, selected, monthly, weekly }) => (
  <div className="grid grid-cols-4 gap-3 mb-4">
    <StatsCard icon={Users} label="Total" value={total} trend={12} color="blue" />
    <StatsCard icon={Check} label="Selected" value={selected} color="green" />
    <StatsCard icon={Zap} label="Monthly" value={monthly} color="purple" />
    <StatsCard icon={TrendingUp} label="Weekly" value={weekly} color="orange" />
  </div>
);

export default function PayrunCreate() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  
  // Role-based access control
  const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  
  // Redirect if user doesn't have permission
  React.useEffect(() => {
    if (!canCreatePayruns) {
      navigate('/payroll');
    }
  }, [canCreatePayruns, navigate]);

  const [form, setForm] = useState({
    name: '',
    payPeriod: { startDate: '', endDate: '' },
    employeeIds: [],
    frequency: 'monthly',
    monthlyPayDay: '31',
    weeklyPayDay: 'monday',
    biweeklyPayDay: 'friday',
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
  const [groups, setGroups] = useState([
    { 
      id: crypto.randomUUID(), 
      name: '', 
      frequency: 'monthly', 
      payPeriod: { startDate: '', endDate: '' }, 
      selected: [],
      monthlyPayDay: '31',
      weeklyPayDay: 'monday',
      biweeklyPayDay: 'friday'
    }
  ]);

  const [notification, setNotification] = useState(null);
  const [unavailableIds, setUnavailableIds] = useState(new Set());

  const showNotification = (message, type = 'error') => {
    const messageText = typeof message === 'string' ? message : 
                       message?.message || 'An unexpected error occurred';
    setNotification({ message: messageText, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const { data: employees, isLoading: employeesLoading } = useQuery({
    queryKey: ['recentEmployees'],
    queryFn: async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
        return response;
      } catch (err) {
        const errorMessage = getAxiosError(err);
        throw new Error(
          typeof errorMessage === 'string'
            ? errorMessage
            : errorMessage?.message || 'Failed to load employees'
        );
      }
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });  

  const allEmployees = useMemo(() => Array.isArray(employees) ? employees : (employees?.users || []), [employees]);

  // Calculate stats
  const monthlyEmployees = useMemo(() => 
    allEmployees.filter(e => 
      (e.employmentDetails?.salaryType || e.employmentDetails?.stipendType) === 'monthly'
    ).length,
    [allEmployees]
  );

  const weeklyEmployees = useMemo(() => 
    allEmployees.filter(e => e.employmentDetails?.salaryType === 'weekly').length,
    [allEmployees]
  );

  // Availability check whenever dates or selection change
  React.useEffect(() => {
    const { startDate, endDate } = form.payPeriod || {};
    if (!startDate || !endDate || selectedEmployees.length === 0) {
      setUnavailableIds(new Set());
      return;
    }
    const ids = selectedEmployees.map(e => e._id);
    PAYRUN_ENDPOINTS.checkAvailability(startDate, endDate, ids)
      .then(res => {
        const set = new Set(res?.unavailable || []);
        setUnavailableIds(set);
      })
      .catch(() => setUnavailableIds(new Set()));
  }, [form.payPeriod?.startDate, form.payPeriod?.endDate, selectedEmployees]);

  const create = useMutation({
    mutationFn: async () => {
      const preparePayrunData = (data, isGroup = false) => {
        let employeeIds;
        if (isGroup) {
          employeeIds = data.selected.map(e => e._id);
        } else {
          employeeIds = selectedEmployees.map(e => e._id);
        }
  
        const baseData = {
          name: data.name,
          frequency: data.frequency,
          payPeriod: data.payPeriod,
          employeeIds: employeeIds
        };
  
        switch (data.frequency) {
          case 'monthly':
            return {
              ...baseData,
              payDay: data.monthlyPayDay || '25'
            };
          case 'weekly':
            return {
              ...baseData,
              payDay: data.weeklyPayDay || 'monday'
            };
          case 'biweekly':
            return {
              ...baseData,
              payDay: 'friday'
            };
          default:
            return baseData;
        }
      };
  
      const payloads = groups
        .filter(g => g.name && g.payPeriod.startDate && g.payPeriod.endDate && g.selected.length)
        .map(g => preparePayrunData(g, true));
      
      if (payloads.length === 0) {
        payloads.push(preparePayrunData(form, false));
      }    
      const results = [];
      for (const p of payloads) {
        const created = await PAYRUN_ENDPOINTS.createPayrun(p);
        results.push(created);
      }
      return results;
    },
    onSuccess: (res) => {
      const first = Array.isArray(res) ? res[0] : res;
      const payrun = first?.payrun || first;
      navigate(`/payroll/payruns/${payrun._id}`);
    },
    onError: (err) => {
      enqueueSnackbar(getAxiosError(err), {
        variant: "error",
      });
      const data = err?.response?.data || err?.message || {};       
      const conflict = data?.conflictingEmployees;
      if (Array.isArray(conflict) && conflict.length) {
        const names = conflict.map(e => `${e.firstName || e.learnerName || ''} ${e.lastName || e.surname || ''}`.trim()).join(', ');
        showNotification(`Unavailable in period: ${names}`, 'error');
      } else {
        showNotification(typeof data === 'string' ? data : 'Failed to create payrun', 'error');
      }
    }
  });

  const onSubmit = (e) => {
    e.preventDefault();
    create.mutate();
  };

  // Auto-calc end dates when start date or frequency changes
  React.useEffect(() => {
    const { startDate } = form.payPeriod || {};
    if (!startDate) return;
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return;

    const next = new Date(start);
    
    switch (form.frequency) {
      case 'weekly':
        next.setDate(start.getDate() + 6);
        break;
        
      case 'biweekly':
        next.setDate(start.getDate() + 13);
        break;
        
      case 'monthly':
      default:
        next.setMonth(start.getMonth() + 1);
        next.setDate(0);
        break;
    }

    const toISO = (d) => d.toISOString().slice(0, 10);
    setForm((prev) => ({
      ...prev,
      payPeriod: {
        ...prev.payPeriod,
        endDate: prev.payPeriod.endDate || toISO(next),
      },
    }));
  }, [form.payPeriod?.startDate, form.frequency, form.payPeriod]);

  // Helper function to calculate payday for UI preview
  const calculatePaydayPreview = (startDate, frequency, monthlyPayDay = '', weeklyPayDay = 'monday') => {
    if (!startDate) return '';
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return '';
    
    let payDate = new Date(start);
    
    switch (frequency) {
      case 'monthly':
        if (monthlyPayDay) {
          const day = parseInt(monthlyPayDay);
          const year = start.getFullYear();
          const month = start.getMonth();
          const lastDay = new Date(year, month + 1, 0).getDate();
          const actualDay = Math.min(day, lastDay);
          payDate = new Date(year, month, actualDay);
        } else {
          const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);
          payDate = new Date(lastDay);
        }
        break;
        
      case 'weekly':
        {
          const weekdays = {
            monday: 1,
            tuesday: 2,
            wednesday: 3,
            thursday: 4,
            friday: 5
          };
          const targetDay = weekdays[weeklyPayDay] || 1;
          const currentDay = start.getDay();
          let daysToAdd = (targetDay - currentDay + 7) % 7;
          if (daysToAdd === 0) daysToAdd = 7;
          payDate.setDate(start.getDate() + daysToAdd);
        }
        break;
        
      case 'biweekly': {
        const daysUntilFriday = (5 - start.getDay() + 7) % 7;
        payDate = new Date(start);
        payDate.setDate(start.getDate() + daysUntilFriday);
        if (daysUntilFriday === 0) {
          payDate.setDate(payDate.getDate() + 14);
        } else {
          payDate.setDate(payDate.getDate() + 7);
        }
        break;
      }
        
      default:
        return '';
    }
    
    return payDate.toISOString().slice(0, 10);
  };

  // Render frequency-specific payday controls
  const renderPaydayControls = (data, onChange, isGroup = false) => {
    const paydayPreview = calculatePaydayPreview(
      data.payPeriod.startDate, 
      data.frequency, 
      data.monthlyPayDay, 
      data.weeklyPayDay
    );

    switch (data.frequency) {
      case 'monthly':
        return (
          <FormInput label="Pay Day" icon={Calendar} helper={paydayPreview ? `Next: ${paydayPreview}` : ''}>
            <select
              value={data.monthlyPayDay || '31'}
              onChange={(e) => {
                const monthlyPayDay = e.target.value;
                onChange({ monthlyPayDay });
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900 appearance-none cursor-pointer"
            >
              <option value="">Select day...</option>
              {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                <option key={day} value={day.toString()}>
                  {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'}
                </option>
              ))}
            </select>
          </FormInput>
        );

      case 'weekly':
        return (
          <FormInput label="Pay Day" icon={Calendar} helper={paydayPreview ? `Next: ${paydayPreview}` : ''}>
            <select
              value={data.weeklyPayDay || 'monday'}
              onChange={(e) => {
                const weeklyPayDay = e.target.value;
                onChange({ weeklyPayDay });
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900 appearance-none cursor-pointer"
            >
              <option value="monday">Monday</option>
              <option value="tuesday">Tuesday</option>
              <option value="wednesday">Wednesday</option>
              <option value="thursday">Thursday</option>
              <option value="friday">Friday</option>
            </select>
          </FormInput>
        );

      case 'biweekly':
        return (
          <FormInput label="Pay Day" icon={Calendar} helper={paydayPreview ? `Next: ${paydayPreview}` : ''}>
            <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xxs text-blue-800 flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              <span>Every 2nd Friday</span>
            </div>
          </FormInput>
        );

      default:
        return null;
    }
  };

  const handleFilterClick = (filterId) => {
    const filters = {
      all: () => setSelectedEmployees(allEmployees),
      none: () => setSelectedEmployees([]),
      monthly: () => setSelectedEmployees(
        allEmployees.filter(e => 
          (e.employmentDetails?.salaryType || e.employmentDetails?.stipendType) === 'monthly'
        )
      ),
      weekly: () => setSelectedEmployees(
        allEmployees.filter(e => e.employmentDetails?.salaryType === 'weekly')
      ),
    };
    filters[filterId]?.();
  };

  const toggleEmployee = (emp) => {
    setSelectedEmployees(prev => 
      prev.some(se => se._id === emp._id)
        ? prev.filter(p => p._id !== emp._id)
        : [...prev, emp]
    );
  };

  const selectedCount = selectedEmployees.length;
  const totalCount = allEmployees.length;
  const progressPercentage = totalCount > 0 ? (selectedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
        {/* Header with gradient */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 p-4 shadow-lg">
            <div className="absolute inset-0 bg-grid-white/10 mask-[linear-gradient(0deg,transparent,black)]" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-white flex items-center gap-2">
                    Create New Payrun
                    <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs font-medium">
                      New
                    </span>
                  </h1>
                  <p className="text-xxs text-blue-100">Set up payroll processing for your employees</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02, x: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(-1)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium text-xxs backdrop-blur-sm transition-all border border-white/20"
              >
                <ArrowLeft className="w-3 h-3" />
                Back
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <QuickStatsBar 
          total={totalCount}
          selected={selectedCount}
          monthly={monthlyEmployees}
          weekly={weeklyEmployees}
        />

        {/* Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`mb-4 p-3 rounded-lg border flex items-center gap-2 ${
                notification.type === 'error' 
                  ? 'border-red-200 bg-red-50 text-red-800' 
                  : 'border-green-200 bg-green-50 text-green-800'
              }`}
            >
              {notification.type === 'error' ? (
                <AlertCircle className="w-4 h-4" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span className="text-xs font-medium">{notification.message}</span>
              <button 
                onClick={() => setNotification(null)}
                className="ml-auto hover:bg-black/5 rounded p-1"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={onSubmit}>
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {/* Payrun Details Card */}
            <motion.div 
              variants={itemVariants}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                  <div className="w-5 h-5 bg-blue-100 rounded flex items-center justify-center">
                    <Clock className="w-3 h-3 text-blue-600" />
                  </div>
                  Payrun Details
                </h2>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormInput label="Payrun Name" icon={Calendar}>
                    <input 
                      value={form.name} 
                      onChange={(e) => setForm({ ...form, name: e.target.value })} 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900 placeholder:text-slate-400"
                      placeholder="e.g., March 2024"
                    />
                  </FormInput>

                  <FormInput label="Frequency" icon={Clock}>
                    <select
                      value={form.frequency}
                      onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900 appearance-none cursor-pointer"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="weekly">Weekly</option>
                      <option value="biweekly">Bi-Weekly</option>
                    </select>
                  </FormInput>

                  {renderPaydayControls(form, (updates) => setForm(prev => ({ ...prev, ...updates })), false)}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput label="Start Date" icon={Calendar}>
                    <input 
                      type="date" 
                      value={form.payPeriod.startDate} 
                      onChange={(e) => setForm({ 
                        ...form, 
                        payPeriod: { ...form.payPeriod, startDate: e.target.value } 
                      })} 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900"
                    />
                  </FormInput>

                  <FormInput label="End Date" icon={Calendar}>
                    <input 
                      type="date" 
                      value={form.payPeriod.endDate} 
                      onChange={(e) => setForm({ 
                        ...form, 
                        payPeriod: { ...form.payPeriod, endDate: e.target.value } 
                      })} 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all text-xs text-slate-900"
                    />
                  </FormInput>
                </div>
              </div>
            </motion.div>

            {/* Quick Filters Card */}
            <motion.div 
              variants={itemVariants}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                  <div className="w-5 h-5 bg-purple-100 rounded flex items-center justify-center">
                    <Filter className="w-3 h-3 text-purple-600" />
                  </div>
                  Quick Filters
                </h2>
              </div>
              
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  <FilterButton 
                    label="All" 
                    icon={Users}
                    variant="primary"
                    count={totalCount}
                    onClick={() => handleFilterClick('all')} 
                  />
                  <FilterButton 
                    label="Clear" 
                    icon={X}
                    variant="danger"
                    onClick={() => handleFilterClick('none')} 
                  />
                  <FilterButton 
                    label="Monthly" 
                    variant="purple"
                    count={monthlyEmployees}
                    onClick={() => handleFilterClick('monthly')} 
                  />
                  <FilterButton 
                    label="Weekly" 
                    variant="orange"
                    count={weeklyEmployees}
                    onClick={() => handleFilterClick('weekly')} 
                  />
                </div>
              </div>
            </motion.div>

            {/* Employee Selection Card */}
            <motion.div 
              variants={itemVariants}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                    <div className="w-5 h-5 bg-green-100 rounded flex items-center justify-center">
                      <Users className="w-3 h-3 text-green-600" />
                    </div>
                    Employees
                  </h2>
                  <div className="flex items-center gap-3">
                    {/* Progress */}
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-linear-to-r from-blue-500 to-blue-600 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercentage}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                      <span className="text-xxs font-medium text-slate-600">
                        {selectedCount}/{totalCount}
                      </span>
                    </div>
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                {employeesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full" />
                    </motion.div>
                    <span className="ml-2 text-xxs text-slate-500">Loading...</span>
                  </div>
                ) : (
                  <motion.div 
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
                  >
                    <AnimatePresence mode="popLayout">
                      {allEmployees.map((emp) => (
                        <EmployeeCard
                          key={emp._id}
                          emp={emp}
                          checked={selectedEmployees.some(se => se._id === emp._id)}
                          isUnavailable={unavailableIds.has(emp._id)}
                          onToggle={() => toggleEmployee(emp)}
                          onAddData={() => setActiveEmployeeForPayroll(emp)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}

                {!employeesLoading && allEmployees.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-8"
                  >
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <Users className="w-5 h-5 text-slate-400" />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-1">No employees found</h3>
                    <p className="text-xxs text-slate-500">Add employees to include them in this payrun</p>
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Submit Section */}
            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-3 pt-2"
            >
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={create.isLoading || selectedCount === 0}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium text-xs shadow-sm shadow-blue-500/25 hover:shadow-md hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all"
              >
                {create.isLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full" />
                    </motion.div>
                    Creating...
                  </>
                ) : (
                  <>
                    Create Payrun
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={() => navigate(-1)}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg font-medium text-xs hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                Cancel
              </motion.button>
            </motion.div>
          </motion.div>
        </form>
      </div>

      {/* Modal for adding per-employee payroll data */}
      <AddPayrollData
        employee={activeEmployeeForPayroll}
        isOpen={!!activeEmployeeForPayroll}
        onClose={() => setActiveEmployeeForPayroll(null)}
        onSave={(payload) => {
          setActiveEmployeeForPayroll(null);
        }}
      />
    </div>
  );
}