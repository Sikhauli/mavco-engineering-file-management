import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError, isAdmin, isFinance, isHR } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';
import AddPayrollData from './AddPayrollData';
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import { format, isValid } from 'date-fns';

// React DatePicker imports
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Icons
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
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
  Activity,
  GraduationCap,
  Hammer,
  Droplets,
  Wrench,
  Paintbrush,
  BrickWall,
  Settings,
  Layers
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

// Learner trades/groups
const LEARNER_TRADES = [
  { id: 'plastering', label: 'Plastering', icon: Paintbrush, color: 'blue' },
  { id: 'plumbing', label: 'Plumbing', icon: Droplets, color: 'cyan' },
  { id: 'carpentry', label: 'Carpentry', icon: Hammer, color: 'amber' },
  { id: 'bricklaying', label: 'Bricklaying', icon: BrickWall, color: 'orange' },
];

// Stats Card Component
const StatsCard = ({ icon: Icon, label, value, trend, color = 'blue' }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600 bg-blue-50 text-blue-600',
    purple: 'from-purple-500 to-purple-600 bg-purple-50 text-purple-600',
    green: 'from-green-500 to-green-600 bg-green-50 text-green-600',
    orange: 'from-orange-500 to-orange-600 bg-orange-50 text-orange-600',
    cyan: 'from-cyan-500 to-cyan-600 bg-cyan-50 text-cyan-600',
    amber: 'from-amber-500 to-amber-600 bg-amber-50 text-amber-600',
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
        {trend !== undefined && (
          <span className={`text-xxs font-medium px-2 py-1 rounded-full flex items-center gap-1 ${
            trend > 0 ? 'bg-green-50 text-green-600' : trend < 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'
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
const FilterButton = ({ label, icon: Icon, onClick, variant = 'default', count, active }) => {
  const variants = {
    default: 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    primary: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
    danger: 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100',
    purple: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100',
    orange: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
    green: 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100',
    blue: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
    cyan: 'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100',
    amber: 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border font-medium text-xxs transition-all duration-200 relative ${
        active ? 'ring-2 ring-offset-1 ring-blue-500/30' : ''
      } ${variants[variant]}`}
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
const EmployeeCard = React.forwardRef(({ emp, checked, isUnavailable, onToggle, onAddData }, ref) => {
  const getTypeColor = (type) => {
    if (type === 'monthly') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (type === 'weekly') return 'bg-green-50 text-green-700 border-green-200';
    return 'bg-purple-50 text-purple-700 border-purple-200';
  };

  const paymentType = emp.type === 'LEARNER' 
    ? emp.employmentDetails?.stipendType 
    : emp.employmentDetails?.salaryType;

  const isLearner = emp.type === 'LEARNER';

  return (
    <motion.div
      ref={ref}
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
        ${isLearner ? 'border-l-4 border-l-amber-400' : ''}
      `}
    >
      <div className="flex items-start gap-2.5">
        {/* Custom Checkbox */}
        <div className={`
          shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 mt-0.5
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
        <div className={`shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center ${
          isLearner ? 'ring-2 ring-amber-200' : ''
        }`}>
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
            {isLearner && (
              <span className="text-xxs px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                {emp.position || emp.tradeDescription || 'Learner'}
              </span>
            )}
            {paymentType && (
              <span className={`text-xxs px-1.5 py-0.5 rounded-full border ${getTypeColor(paymentType)}`}>
                {paymentType}
              </span>
            )}
          </div>
          <p className="text-xxs text-slate-500 truncate">
            {emp.email || emp.identityNumber || 'No email'}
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
});

// Learner Group Card Component
const LearnerGroupCard = React.forwardRef(({ group, count, selected, onToggle, isUnavailable  }, ref) => {
  const groupColors = {
    plastering: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: Paintbrush },
    plumbing: { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', icon: Droplets },
    carpentry: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: Hammer },
    bricklaying: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', icon: BrickWall },
  };

  const colors = groupColors[group.id] || groupColors.plastering;
  const Icon = colors.icon;

  return (
    <motion.div
      layout
      variants={itemVariants}
      onClick={() => !isUnavailable && onToggle()}
      className={`
        relative p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer
        ${selected 
          ? `${colors.bg} ${colors.border} shadow-md` 
          : 'bg-white border-slate-200 hover:border-slate-300'
        }
        ${isUnavailable ? 'opacity-40 cursor-not-allowed' : ''}
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-lg ${colors.bg}`}>
          <Icon className={`w-5 h-5 ${colors.text}`} />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs font-bold text-slate-900">{count}</span>
          <span className="text-xxs text-slate-500">learners</span>
        </div>
      </div>

      <h3 className={`text-sm font-semibold mb-1 ${colors.text}`}>
        {group.label}
      </h3>
      
      <div className="flex items-center justify-between">
        <span className="text-xxs text-slate-400">Group payrun</span>
        
        {/* Custom Checkbox */}
        <div className={`
          w-5 h-5 rounded border-2 flex items-center justify-center transition-all
          ${selected 
            ? 'bg-blue-500 border-blue-500' 
            : 'border-slate-300 bg-white'
          }
        `}>
          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <Check className="w-3 h-3 text-white" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
});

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
const QuickStatsBar = ({ total, selected, monthly, weekly, learnerCount, employeeCount }) => (
  <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
    <StatsCard icon={Users} label="Total" value={total} color="blue" />
    <StatsCard icon={Check} label="Selected" value={selected} color="green" />
    <StatsCard icon={Zap} label="Monthly" value={monthly} color="purple" />
    <StatsCard icon={TrendingUp} label="Weekly" value={weekly} color="orange" />
    <StatsCard icon={GraduationCap} label="Learners" value={learnerCount} color="amber" />
    <StatsCard icon={Award} label="Employees" value={employeeCount} color="cyan" />
  </div>
);

// Styled DatePicker Component with fixed positioning
const StyledDatePicker = ({ selected, onChange, placeholder, minDate, maxDate, selectsStart, selectsEnd, startDate, endDate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = React.useRef(null);
  
  // Handle popper position to ensure calendar is fully visible
  const handleCalendarOpen = () => {
    setIsOpen(true);
    setTimeout(() => {
      const poppers = document.querySelectorAll('.react-datepicker-popper');
      poppers.forEach(popper => {
        popper.style.zIndex = '9999';
        popper.style.position = 'fixed';
        popper.style.top = '50%';
        popper.style.left = '50%';
        popper.style.transform = 'translate(-50%, -50%)';
      });
    }, 10);
  };

  return (
    <div className="relative w-full" ref={buttonRef}>
      <DatePicker
        selected={selected}
        onChange={onChange}
        selectsStart={selectsStart}
        selectsEnd={selectsEnd}
        startDate={startDate}
        endDate={endDate}
        minDate={minDate}
        maxDate={maxDate}
        placeholderText={placeholder}
        dateFormat="PPP"
        onCalendarOpen={handleCalendarOpen}
        onCalendarClose={() => setIsOpen(false)}
        popperPlacement="bottom-start"
        popperModifiers={[
          {
            name: 'preventOverflow',
            options: {
              rootBoundary: 'viewport',
              tether: false,
              altAxis: true,
            },
          },
          {
            name: 'flip',
            options: {
              fallbackPlacements: ['top-start', 'bottom-end', 'top-end'],
            },
          },
        ]}
        customInput={
          <button className="w-full flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs hover:bg-slate-100 hover:border-slate-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500">
            <CalendarIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className={`flex-1 text-left ${!selected ? 'text-slate-400' : 'text-slate-900'}`}>
              {selected && isValid(selected) ? format(selected, "PPP") : placeholder}
            </span>
          </button>
        }
      />
    </div>
  );
};

export default function PayrunCreate() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  
  // Date state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Role-based access control
  const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  
  // Redirect if user doesn't have permission
  useEffect(() => {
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
  const [selectedLearnerGroups, setSelectedLearnerGroups] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);

  const [notification, setNotification] = useState(null);
  const [unavailableIds, setUnavailableIds] = useState(new Set());
  const [validationErrors, setValidationErrors] = useState({});

  const showNotification = useCallback((message, type = 'error') => {
    const messageText = typeof message === 'string' ? message : 
                       message?.message || 'An unexpected error occurred';
    setNotification({ message: messageText, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const { data: employees, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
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
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });  

  const allEmployees = useMemo(() => 
    Array.isArray(employees) ? employees : (employees?.users || []), 
    [employees]
  );

  // Split employees into learners and regular employees
  const { learners, regularEmployees } = useMemo(() => {
    const learnersList = [];
    const employeesList = [];
    
    allEmployees.forEach(emp => {
      if (emp.type === 'LEARNER') {
        learnersList.push(emp);
      } else {
        employeesList.push(emp);
      }
    });
    
    return { learners: learnersList, regularEmployees: employeesList };
  }, [allEmployees]);

  // Group learners by trade
  const learnersByTrade = useMemo(() => {
    const grouped = {};
    
    LEARNER_TRADES.forEach(trade => {
      grouped[trade.id] = learners.filter(learner => 
        (learner.position || learner.tradeDescription || '').toLowerCase() === trade.id
      );
    });
    
    // Also catch any learners with unspecified trades
    grouped['other'] = learners.filter(learner => {
      const trade = (learner.position || learner.tradeDescription || '').toLowerCase();
      return !LEARNER_TRADES.some(t => t.id === trade);
    });
    
    return grouped;
  }, [learners]);

  // Calculate stats
  const monthlyEmployees = useMemo(() => 
    regularEmployees.filter(e => e.employmentDetails?.salaryType === 'monthly').length,
    [regularEmployees]
  );

  const weeklyEmployees = useMemo(() => 
    regularEmployees.filter(e => e.employmentDetails?.salaryType === 'weekly').length,
    [regularEmployees]
  );

  const learnerCount = learners.length;
  const employeeCount = regularEmployees.length;
  const totalCount = allEmployees.length;

  // Get selected learner IDs from groups
  const selectedLearnerIds = useMemo(() => {
    const ids = [];
    selectedLearnerGroups.forEach(groupId => {
      const learnersInGroup = learnersByTrade[groupId] || [];
      ids.push(...learnersInGroup.map(l => l._id));
    });
    return ids;
  }, [selectedLearnerGroups, learnersByTrade]);

  // Combine selected employees with selected learner groups
  const allSelectedEmployees = useMemo(() => {
    const selectedFromGroups = [];
    selectedLearnerGroups.forEach(groupId => {
      const learnersInGroup = learnersByTrade[groupId] || [];
      selectedFromGroups.push(...learnersInGroup);
    });
    
    // Combine with individually selected employees (avoid duplicates)
    const selectedMap = new Map();
    [...selectedEmployees, ...selectedFromGroups].forEach(emp => {
      selectedMap.set(emp._id, emp);
    });
    
    return Array.from(selectedMap.values());
  }, [selectedEmployees, selectedLearnerGroups, learnersByTrade]);

  // Update form when dates change
  useEffect(() => {
    setForm(prev => ({
      ...prev,
      payPeriod: {
        startDate: startDate && isValid(startDate) ? format(startDate, 'yyyy-MM-dd') : '',
        endDate: endDate && isValid(endDate) ? format(endDate, 'yyyy-MM-dd') : ''
      }
    }));
  }, [startDate, endDate]);

  // Availability check whenever dates or selection change
  useEffect(() => {
    const { startDate, endDate } = form.payPeriod || {};
    if (!startDate || !endDate || allSelectedEmployees.length === 0) {
      setUnavailableIds(new Set());
      return;
    }
    
    const checkAvailability = async () => {
      try {
        const ids = allSelectedEmployees.map(e => e._id);
        const res = await PAYRUN_ENDPOINTS.checkAvailability(startDate, endDate, ids);
        setUnavailableIds(new Set(res?.unavailable || []));
      } catch (error) {
        console.error('Availability check failed:', error);
        setUnavailableIds(new Set());
      }
    };
    
    checkAvailability();
  }, [form.payPeriod?.startDate, form.payPeriod?.endDate, allSelectedEmployees]);

  // Validation function
  const validateForm = useCallback(() => {
    const errors = {};
    
    if (!form.name?.trim()) {
      errors.name = 'Payrun name is required';
    }
    
    if (!startDate) {
      errors.startDate = 'Start date is required';
    }
    
    if (!endDate) {
      errors.endDate = 'End date is required';
    }
    
    if (startDate && endDate && startDate > endDate) {
      errors.dateRange = 'End date must be after start date';
    }
    
    if (allSelectedEmployees.length === 0) {
      errors.employees = 'At least one employee must be selected';
    }
    
    // Check for unavailable employees
    const unavailableCount = allSelectedEmployees.filter(e => unavailableIds.has(e._id)).length;
    if (unavailableCount > 0) {
      errors.unavailable = `${unavailableCount} selected employee(s) are unavailable in this period`;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [form.name, startDate, endDate, allSelectedEmployees, unavailableIds]);

  const create = useMutation({
    mutationFn: async () => {
      setIsSubmitting(true);
      
      const payload = {
        name: form.name.trim(),
        frequency: form.frequency,
        payPeriod: {
          startDate: format(startDate, 'yyyy-MM-dd'),
          endDate: format(endDate, 'yyyy-MM-dd')
        },
        employeeIds: allSelectedEmployees.map(e => e._id),
        payDay: form.frequency === 'monthly' ? form.monthlyPayDay.toString() :
                form.frequency === 'weekly' ? form.weeklyPayDay : 'friday'
      };

      const response = await PAYRUN_ENDPOINTS.createPayrun(payload);
      return response;
    },
    onSuccess: (res) => {
      setIsSubmitting(false);
      const payrun = res?.payrun || res;
      enqueueSnackbar("Payrun created successfully", { 
        variant: "success",
        autoHideDuration: 3000 
      });
      navigate(`/payroll/payruns/${payrun._id}`);
    },
    onError: (err) => {
      setIsSubmitting(false);
      const errorMessage = getAxiosError(err);
      
      // Handle specific error cases
      if (err?.response?.status === 409) {
        const conflict = err?.response?.data?.conflictingEmployees;
        if (Array.isArray(conflict) && conflict.length) {
          const names = conflict
            .map(e => `${e.firstName || e.learnerName || ''} ${e.lastName || e.surname || ''}`.trim())
            .filter(Boolean)
            .join(', ');
          showNotification(`Employees already in another payrun: ${names}`, 'error');
        } else {
          showNotification('Some employees are already in another payrun for this period', 'error');
        }
      } else if (err?.response?.status === 400) {
        showNotification(errorMessage || 'Invalid payrun data', 'error');
      } else if (err?.response?.status === 401 || err?.response?.status === 403) {
        showNotification('You do not have permission to create payruns', 'error');
        navigate('/payroll');
      } else {
        showNotification(errorMessage || 'Failed to create payrun', 'error');
      }
      
      // Refresh employees data
      refetchEmployees();
    }
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('Please fix the validation errors', 'error');
      return;
    }
    
    create.mutate();
  };

  // Auto-calc end dates when start date or frequency changes
  useEffect(() => {
    if (!startDate) return;
    
    const start = new Date(startDate);
    if (!isValid(start)) return;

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
        next.setDate(0); // Last day of month
        break;
    }

    if (!endDate) {
      setEndDate(next);
    }
  }, [form.frequency, startDate]);

  // Initialize dates from form if they exist
  useEffect(() => {
    if (form.payPeriod?.startDate && !startDate) {
      const date = new Date(form.payPeriod.startDate);
      if (isValid(date)) setStartDate(date);
    }
    if (form.payPeriod?.endDate && !endDate) {
      const date = new Date(form.payPeriod.endDate);
      if (isValid(date)) setEndDate(date);
    }
  }, []);

  // Helper function to calculate payday for UI preview
  const calculatePaydayPreview = useCallback((startDate, frequency, monthlyPayDay = '', weeklyPayDay = 'monday') => {
    if (!startDate) return '';
    const start = new Date(startDate);
    if (!isValid(start)) return '';
    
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
          payDate = new Date(start.getFullYear(), start.getMonth() + 1, 0);
        }
        break;
        
      case 'weekly':
        {
          const weekdays = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5 };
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
    
    return format(payDate, 'yyyy-MM-dd');
  }, []);

  // Render frequency-specific payday controls
  const renderPaydayControls = useCallback((data, onChange) => {
    const paydayPreview = calculatePaydayPreview(
      data.payPeriod.startDate, 
      data.frequency, 
      data.monthlyPayDay, 
      data.weeklyPayDay
    );

    switch (data.frequency) {
      case 'monthly':
        return (
          <FormInput 
            label="Pay Day" 
            icon={CalendarIcon} 
            helper={paydayPreview ? `Next: ${paydayPreview}` : ''}
            error={validationErrors.payDay}
          >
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
          <FormInput 
            label="Pay Day" 
            icon={CalendarIcon} 
            helper={paydayPreview ? `Next: ${paydayPreview}` : ''}
            error={validationErrors.payDay}
          >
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
          <FormInput 
            label="Pay Day" 
            icon={CalendarIcon} 
            helper={paydayPreview ? `Next: ${paydayPreview}` : ''}
          >
            <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xxs text-blue-800 flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              <span>Every 2nd Friday</span>
            </div>
          </FormInput>
        );

      default:
        return null;
    }
  }, [calculatePaydayPreview, validationErrors]);

  const handleFilterClick = useCallback((filterId) => {
    const filters = {
      all: () => setSelectedEmployees(regularEmployees),
      none: () => setSelectedEmployees([]),
      monthly: () => setSelectedEmployees(
        regularEmployees.filter(e => e.employmentDetails?.salaryType === 'monthly')
      ),
      weekly: () => setSelectedEmployees(
        regularEmployees.filter(e => e.employmentDetails?.salaryType === 'weekly')
      ),
    };
    filters[filterId]?.();
  }, [regularEmployees]);

  const toggleEmployee = useCallback((emp) => {
    setSelectedEmployees(prev => 
      prev.some(se => se._id === emp._id)
        ? prev.filter(p => p._id !== emp._id)
        : [...prev, emp]
    );
  }, []);

  const toggleLearnerGroup = useCallback((groupId) => {
    setSelectedLearnerGroups(prev => 
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  }, []);

  const selectedCount = allSelectedEmployees.length;
  const progressPercentage = totalCount > 0 ? (selectedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Custom font sizes and DatePicker styling */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }

        /* React DatePicker Custom Styling - Fixed positioning */
        .react-datepicker-wrapper {
          width: 100%;
        }

        .react-datepicker-popper {
          z-index: 9999 !important;
          position: fixed !important;
          top: 50% !important;
          left: 50% !important;
          transform: translate(-50%, -50%) !important;
        }

        .react-datepicker {
          font-family: 'Inter', system-ui, sans-serif !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 0.75rem !important;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
          background-color: white !important;
          overflow: hidden;
          width: 300px !important;
        }

        .react-datepicker__header {
          background-color: #f8fafc !important;
          border-bottom: 1px solid #e2e8f0 !important;
          border-top-left-radius: 0.75rem !important;
          border-top-right-radius: 0.75rem !important;
          padding-top: 1rem !important;
        }

        .react-datepicker__current-month {
          font-size: 0.875rem !important;
          font-weight: 600 !important;
          color: #1e293b !important;
          margin-bottom: 0.5rem !important;
        }

        .react-datepicker__day-names {
          margin-top: 0.5rem !important;
        }

        .react-datepicker__day-name {
          font-size: 0.75rem !important;
          font-weight: 500 !important;
          color: #64748b !important;
          width: 2.2rem !important;
          line-height: 1.5rem !important;
          margin: 0.1rem !important;
        }

        .react-datepicker__month {
          margin: 0.5rem !important;
        }

        .react-datepicker__day {
          font-size: 0.875rem !important;
          color: #1e293b !important;
          width: 2.2rem !important;
          height: 2.2rem !important;
          line-height: 2.2rem !important;
          border-radius: 9999px !important;
          margin: 0.1rem !important;
          transition: all 0.2s !important;
        }

        .react-datepicker__day:hover {
          background-color: #f1f5f9 !important;
          color: #1e293b !important;
        }

        .react-datepicker__day--selected {
          background-color: #3b82f6 !important;
          color: white !important;
          font-weight: 600 !important;
        }

        .react-datepicker__day--selected:hover {
          background-color: #2563eb !important;
        }

        .react-datepicker__day--keyboard-selected {
          background-color: #93c5fd !important;
          color: #1e293b !important;
        }

        .react-datepicker__day--today {
          font-weight: 600 !important;
          color: #3b82f6 !important;
          background-color: #eff6ff !important;
        }

        .react-datepicker__day--disabled {
          color: #cbd5e1 !important;
          cursor: not-allowed !important;
        }

        .react-datepicker__day--disabled:hover {
          background-color: transparent !important;
        }

        .react-datepicker__day--outside-month {
          color: #cbd5e1 !important;
        }

        .react-datepicker__navigation {
          top: 1rem !important;
        }

        .react-datepicker__navigation-icon::before {
          border-color: #64748b !important;
          border-width: 2px !important;
        }

        .react-datepicker__navigation:hover .react-datepicker__navigation-icon::before {
          border-color: #3b82f6 !important;
        }

        .react-datepicker__triangle {
          display: none !important;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
        {/* Header with gradient */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-green-700 p-4 shadow-lg">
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
                  <p className="text-xxs text-blue-100">Set up payroll processing for employees and learner groups</p>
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
          learnerCount={learnerCount}
          employeeCount={employeeCount}
        />

        {/* Validation Summary */}
        {Object.keys(validationErrors).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-red-800 mb-1">Please fix the following errors:</p>
                <ul className="list-disc list-inside">
                  {Object.values(validationErrors).map((error, index) => (
                    <li key={index} className="text-xxs text-red-600">{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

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
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 shrink-0" />
              )}
              <span className="text-xs font-medium flex-1">{notification.message}</span>
              <button 
                onClick={() => setNotification(null)}
                className="hover:bg-black/5 rounded p-1 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={onSubmit} noValidate>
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
                  <FormInput 
                    label="Payrun Name" 
                    icon={CalendarIcon}
                    error={validationErrors.name}
                  >
                    <input 
                      value={form.name} 
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        setValidationErrors(prev => ({ ...prev, name: null }));
                      }} 
                      className={`w-full px-3 py-2 bg-slate-50 border rounded-lg focus:bg-white focus:ring-2 transition-all text-xs text-slate-900 placeholder:text-slate-400 ${
                        validationErrors.name 
                          ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' 
                          : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/10'
                      }`}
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

                  {renderPaydayControls(form, (updates) => setForm(prev => ({ ...prev, ...updates })))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Start Date Picker */}
                  <FormInput 
                    label="Start Date" 
                    icon={CalendarIcon}
                    error={validationErrors.startDate || validationErrors.dateRange}
                  >
                    <StyledDatePicker
                      selected={startDate}
                      onChange={(date) => {
                        setStartDate(date);
                        setValidationErrors(prev => ({ 
                          ...prev, 
                          startDate: null,
                          dateRange: null 
                        }));
                      }}
                      selectsStart
                      startDate={startDate}
                      endDate={endDate}
                      maxDate={endDate}
                      placeholder="Select start date"
                    />
                  </FormInput>

                  {/* End Date Picker */}
                  <FormInput 
                    label="End Date" 
                    icon={CalendarIcon}
                    error={validationErrors.endDate || validationErrors.dateRange}
                  >
                    <StyledDatePicker
                      selected={endDate}
                      onChange={(date) => {
                        setEndDate(date);
                        setValidationErrors(prev => ({ 
                          ...prev, 
                          endDate: null,
                          dateRange: null 
                        }));
                      }}
                      selectsEnd
                      startDate={startDate}
                      endDate={endDate}
                      minDate={startDate}
                      placeholder="Select end date"
                    />
                  </FormInput>
                </div>

                {/* Payday Preview */}
                {form.payPeriod.startDate && form.frequency && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xxs text-blue-700 flex items-center gap-1">
                      <CalendarIcon className="w-3 h-3" />
                      Pay Day: {calculatePaydayPreview(
                        form.payPeriod.startDate, 
                        form.frequency, 
                        form.monthlyPayDay, 
                        form.weeklyPayDay
                      )}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Learner Groups Card */}
            {learnerCount > 0 && (
              <motion.div 
                variants={itemVariants}
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
              >
                <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                      <div className="w-5 h-5 bg-amber-100 rounded flex items-center justify-center">
                        <GraduationCap className="w-3 h-3 text-amber-600" />
                      </div>
                      Learner Groups
                    </h2>
                    <span className="text-xxs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                      {learnerCount} total learners
                    </span>
                  </div>
                </div>
                
                <div className="p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {LEARNER_TRADES.map(trade => {
                      const count = learnersByTrade[trade.id]?.length || 0;
                      if (count === 0) return null;
                      
                      return (
                        <LearnerGroupCard
                          key={trade.id}
                          group={trade}
                          count={count}
                          selected={selectedLearnerGroups.includes(trade.id)}
                          onToggle={() => toggleLearnerGroup(trade.id)}
                          isUnavailable={false}
                        />
                      );
                    })}
                    
                    {/* Other learners group */}
                    {learnersByTrade['other']?.length > 0 && (
                      <LearnerGroupCard
                        group={{ id: 'other', label: 'Other Learners', icon: Layers }}
                        count={learnersByTrade['other'].length}
                        selected={selectedLearnerGroups.includes('other')}
                        onToggle={() => toggleLearnerGroup('other')}
                        isUnavailable={false}
                      />
                    )}
                  </div>
                  
                  {selectedLearnerGroups.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-100"
                    >
                      <p className="text-xxs text-blue-700 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        {selectedLearnerGroups.length} group(s) selected • {
                          selectedLearnerGroups.reduce((total, groupId) => 
                            total + (learnersByTrade[groupId]?.length || 0), 0
                          )
                        } learners included
                      </p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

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
                  Employee Quick Filters
                </h2>
              </div>
              
              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  <FilterButton 
                    label="All Employees" 
                    icon={Users}
                    variant="primary"
                    count={employeeCount}
                    onClick={() => handleFilterClick('all')} 
                    active={selectedEmployees.length === employeeCount}
                  />
                  <FilterButton 
                    label="Clear" 
                    icon={X}
                    variant="danger"
                    onClick={() => handleFilterClick('none')} 
                    active={selectedEmployees.length === 0}
                  />
                  <FilterButton 
                    label="Monthly" 
                    variant="purple"
                    count={monthlyEmployees}
                    onClick={() => handleFilterClick('monthly')} 
                    active={selectedEmployees.length === monthlyEmployees}
                  />
                  <FilterButton 
                    label="Weekly" 
                    variant="orange"
                    count={weeklyEmployees}
                    onClick={() => handleFilterClick('weekly')} 
                    active={selectedEmployees.length === weeklyEmployees}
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
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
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
                      {regularEmployees.map((emp) => (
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

                {!employeesLoading && regularEmployees.length === 0 && (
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

                {/* Employee validation error */}
                {validationErrors.employees && (
                  <p className="text-xxs text-red-500 mt-2">{validationErrors.employees}</p>
                )}
                {validationErrors.unavailable && (
                  <p className="text-xxs text-red-500 mt-2">{validationErrors.unavailable}</p>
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
                disabled={create.isLoading || isSubmitting || selectedCount === 0}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-medium text-xs shadow-sm shadow-green-500/25 hover:shadow-md hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all"
              >
                {create.isLoading || isSubmitting ? (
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
        onSave={() => {
          setActiveEmployeeForPayroll(null);
          showNotification('Employee data added successfully', 'success');
        }}
      />
    </div>
  );
}