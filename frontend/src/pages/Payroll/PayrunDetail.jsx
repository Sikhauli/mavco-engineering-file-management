import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import {
  PAYRUN_ENDPOINTS,
  API,
  EMPLOYEE_ENDPOINTS,
  isAdmin,
  isFinance,
  isHR,
  isEmployee,
  isLearner
} from '../../helpers/constants';

// Icons
import {
  ChevronDownIcon,
  ChevronUpIcon,
  DocumentArrowDownIcon,
  CurrencyDollarIcon,
  CalculatorIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserGroupIcon,
  BanknotesIcon,
  DocumentTextIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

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

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    draft: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', icon: ClockIcon },
    pending_approval: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', icon: ClockIcon },
    submitted: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', icon: ClockIcon },
    approved: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', icon: CheckCircleIcon },
    processed: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200', icon: CalculatorIcon },
    disbursed: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', icon: BanknotesIcon },
    paid: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', icon: CheckCircleIcon },
    on_going: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300', icon: CheckCircleIcon },
    cancelled: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', icon: XCircleIcon }
  };

  const config = statusConfig[status?.toLowerCase()] || statusConfig.draft;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xxs font-medium ${config.bg} ${config.text} ${config.border}`}>
      <Icon className="w-3 h-3" />
      {status?.replace('_', ' ') || 'Draft'}
    </span>
  );
};

// Action Button Component
const ActionButton = ({ onClick, children, variant = 'primary', icon: Icon, disabled }) => {
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    success: 'bg-green-600 hover:bg-green-700 text-white',
    warning: 'bg-orange-600 hover:bg-orange-700 text-white',
    purple: 'bg-purple-600 hover:bg-purple-700 text-white',
    indigo: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    disabled: 'bg-gray-300 text-gray-500 cursor-not-allowed'
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${disabled ? variants.disabled : variants[variant]}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </motion.button>
  );
};

// Stat Card Component
const StatCard = ({ label, value, icon: Icon, valueColor = 'text-gray-900' }) => (
  <div className="bg-gray-50/80 rounded-lg border border-gray-200 p-2">
    <div className="flex items-center gap-2">
      <div className="p-1.5 bg-white rounded-lg">
        <Icon className="w-3.5 h-3.5 text-gray-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xxs text-gray-500 truncate">{label}</p>
        <p className={`text-xs font-semibold truncate ${valueColor}`}>{value}</p>
      </div>
    </div>
  </div>
);

// Employee Header Component
const EmployeeHeader = ({ employee, details, status, net, onToggle, isOpen }) => {

  const { data: response } = useQuery({
    queryKey: ['employee', details],
    queryFn: async () => {
      const res = await EMPLOYEE_ENDPOINTS.getEmployee(details);
      return res;
    },
    enabled: !!details, // only fetch if details exists
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const firstName = response?.personalDetails?.firstName || response?.firstName || response?.learnerName || '';
  const lastName = response?.personalDetails?.lastName || response?.lastName || response?.surname || '';

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 min-w-0">
        <div className="h-7 w-7 rounded-lg bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm shrink-0">
          <span className="text-white text-xs font-bold">
            {firstName?.charAt(0)}{lastName?.charAt(0)}
          </span>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-900 truncate capitalize">
              {firstName} {lastName}
            </span>
            <StatusBadge status={status} />
          </div>
          <div className="flex items-center gap-2 text-xxs text-gray-500 mt-0.5">
            <span className="flex items-center gap-1">
              <BanknotesIcon className="w-3 h-3" />
              Net: R{net?.toLocaleString() || 0}
            </span>
          </div>
        </div>
      </div>
      
      <button
        onClick={onToggle}
        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        {isOpen ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
      </button>
    </div>
  );
};

// Earnings/Deductions Row Component
const LineItemRow = ({ item, type, onUpdate, onDelete, canEdit }) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [typeValue, setTypeValue] = React.useState(item.type);
  const [amountValue, setAmountValue] = React.useState(item.amount);

  const earningTypes = ['basic', 'overtime', 'bonus', 'allowance', 'commission', 'stipend', 'other'];
  const deductionTypes = ['tax', 'uif', 'sdl', 'pension', 'medical', 'loan', 'leave', 'other'];

  const types = type === 'earning' ? earningTypes : deductionTypes;

  const handleSave = () => {
    onUpdate({
      ...item,
      type: typeValue,
      amount: Number(amountValue || 0)
    });
    setIsEditing(false);
  };

  if (!canEdit) {
    return (
      <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-100">
        <span className="text-xxs text-gray-600 capitalize">{item.type}</span>
        <span className={`text-xxs font-medium ${type === 'earning' ? 'text-green-600' : 'text-red-500'}`}>
          R{item.amount?.toLocaleString() || 0}
        </span>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-blue-200 shadow-sm">
        <select
          value={typeValue}
          onChange={(e) => setTypeValue(e.target.value)}
          className="flex-1 px-2 py-1 text-xxs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {types.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <input
          type="number"
          value={amountValue}
          onChange={(e) => setAmountValue(e.target.value)}
          className="w-20 px-2 py-1 text-xxs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Amount"
        />
        <button
          onClick={handleSave}
          className="p-1 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
        >
          <CheckCircleIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsEditing(false)}
          className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <XCircleIcon className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-100 hover:border-gray-200 transition-colors group">
      <span className="text-xxs text-gray-600 capitalize">{item.type}</span>
      <div className="flex items-center gap-2">
        <span className={`text-xxs font-medium ${type === 'earning' ? 'text-green-600' : 'text-red-500'}`}>
          R{item.amount?.toLocaleString() || 0}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsEditing(true)}
            className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <PencilIcon className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDelete(item._id)}
            className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <TrashIcon className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

function AddLineItemButton({ label, onClick, icon: Icon }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xxs border border-green-200 rounded-lg text-green-700 hover:bg-green-50 transition-colors"
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </motion.button>
  );
}

export default function PayrunDetail() {
  const [employeePanels, setEmployeePanels] = React.useState({});

  const { id } = useParams();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();

  // Hooks: queries & mutations
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['payrun', id],
    queryFn: async () => {
      const response = await PAYRUN_ENDPOINTS.getPayrun(id);
      return response;
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to fetch payrun',
        { variant: 'error' }
      );
    }
  });

  // Payrun actions mutations
  const calculate = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.calculatePayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun calculated successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to calculate payrun',
        { variant: 'error' }
      );
    }
  });

  const submit = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.submitForApproval(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun submitted for approval!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to submit payrun',
        { variant: 'error' }
      );
    }
  });

  const approve = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.approvePayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun approved successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to approve payrun',
        { variant: 'error' }
      );
    }
  });

  const process = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.processPayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun processed successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to process payrun',
        { variant: 'error' }
      );
    }
  });

  const disburse = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.disburseWallets(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Wallets disbursed successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to disburse wallets',
        { variant: 'error' }
      );
    }
  });

  const markPaid = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.markPaid(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun marked as paid!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to mark payrun as paid',
        { variant: 'error' }
      );
    }
  });

  // Earnings mutations
  const earningAdd = useMutation({
    mutationFn: ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/earnings`, payload),
    onSuccess: () => refetch()
  });

  const earningUpdate = useMutation({
    mutationFn: ({ empId, earningId, payload }) =>
      API.put(`/payruns/${id}/employees/${empId}/earnings/${earningId}`, payload),
    onSuccess: () => refetch()
  });

  const earningDelete = useMutation({
    mutationFn: ({ empId, earningId }) =>
      API.delete(`/payruns/${id}/employees/${empId}/earnings/${earningId}`),
    onSuccess: () => refetch()
  });

  // Deductions mutations
  const deductionAdd = useMutation({
    mutationFn: ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/deductions`, payload),
    onSuccess: () => refetch()
  });

  const deductionUpdate = useMutation({
    mutationFn: ({ empId, deductionId, payload }) =>
      API.put(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`, payload),
    onSuccess: () => refetch()
  });

  const deductionDelete = useMutation({
    mutationFn: ({ empId, deductionId }) =>
      API.delete(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`),
    onSuccess: () => refetch()
  });

  const download = async (type) => {
    try {
        const api = type === 'eft' ? PAYRUN_ENDPOINTS.exportEFT : PAYRUN_ENDPOINTS.exportCSV;
        const response = await fetch(api(id));
        
        if (!response.ok) throw new Error('Download failed');
        
        const blob = await response.blob();
        const contentDisposition = response.headers.get('Content-Disposition');
        
        let filename = type === 'eft' ? 'eft.txt' : 'batch.csv';
        if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/);
            if (filenameMatch) filename = filenameMatch[1];
        }
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('Download failed:', error);
        alert('Download failed. Please try again.');
    }
  };

  const [employeeDetailsById, setEmployeeDetailsById] = React.useState({});

  const canEdit = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewFinancials = canEdit;
  const canViewAllEmployees = canEdit;
  const isEmployeeView = isEmployee(currentUser) || isLearner(currentUser);

  const payrun = data?.payrun || data;
  const status = (payrun?.status || '').toLowerCase();

  const employeeIds = React.useMemo(() => {
    if (!payrun?.employees) return [];
    return payrun.employees
      .map((emp) => emp?.employee?._id || emp?.employeeId || emp?.userId || emp?._id)
      .filter(Boolean);
  }, [payrun]);

  React.useEffect(() => {
    if (employeeIds.length === 0) return;
    let cancelled = false;

    (async () => {
      try {
        const results = await Promise.all(
          employeeIds.map((eid) => EMPLOYEE_ENDPOINTS.getEmployee(eid))
        );
        if (cancelled) return;
        const map = {};
        employeeIds.forEach((eid, idx) => {
          const res = results[idx];
          const user = res?.user || res;
          if (user && user._id) {
            map[eid] = user;
          }
        });
        setEmployeeDetailsById((prev) => ({ ...prev, ...map }));
      } catch (e) {
        console.error('Failed to fetch employee details:', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [employeeIds]);

  const getEmployeeId = React.useCallback(
    (emp) => emp?.employee?._id || emp?.employeeId || emp?.userId || emp?._id,
    []
  );

  const getEmployeeDetails = React.useCallback(
    (emp) =>
      emp?.employee || employeeDetailsById[getEmployeeId(emp)] || {},
    [employeeDetailsById, getEmployeeId]
  );

  const getFirstName = React.useCallback(
    (details) =>
      details?.personalDetails?.firstName ??
      details?.firstName ??
      details?.learnerName ??
      '',
    []
  );

  const getLastName = React.useCallback(
    (details) =>
      details?.personalDetails?.lastName ??
      details?.lastName ??
      details?.surname ??
      '',
    []
  );

  const formatDate = (date) => {
    const d = new Date(date);
    if (isNaN(d)) return date;
    return d.toISOString().split('T')[0];
  };

  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const getPayPeriodDisplay = React.useCallback(
    (pr) => {
      if (!pr?.payPeriod) return null;
      if (typeof pr.payPeriod === 'string') return pr.payPeriod;
  
      if (typeof pr.payPeriod === 'object') {
        const { startDate, endDate } = pr.payPeriod;
        const parts = [];
  
        if (startDate && endDate) {
          parts.push(`${formatDate(startDate)} - ${formatDate(endDate)}`);
        }
  
        if (pr.payDay) {
          if (!isNaN(pr.payDay)) {
            parts.push(`Pay day: ${getOrdinal(Number(pr.payDay))}`);
          } else {
            parts.push(`Pay day: ${pr.payDay}`);
          }
        }
  
        return parts.join(' • ');
      }
  
      return null;
    },
    []
  );
  
  const payPeriodDisplay = getPayPeriodDisplay(payrun);

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mb-3"></div>
        <p className="text-xs text-gray-500">Loading payrun details...</p>
      </div>
    );
  }

  if (error) return <div className="p-4 text-xs text-red-600">{error.message}</div>;

  const getVisibleEmployees = () => {
    if (canViewAllEmployees) {
      return payrun.employees || [];
    }
    if (isEmployeeView) {
      return (payrun.employees || []).filter((emp) => {
        const eid = getEmployeeId(emp);
        return eid === currentUser?._id;
      });
    }
    return [];
  };

  const togglePanel = (empId, panel) => {
    setEmployeePanels((prev) => ({
      ...prev,
      [empId]: { ...prev[empId], [panel]: !prev[empId]?.[panel] },
    }));
  };
  
  const visibleEmployees = getVisibleEmployees();

  const getActionButtons = () => {
    const buttons = [];

    if (!canEdit) return buttons;

    if (status === 'draft') {
      buttons.push(
        <ActionButton key="calculate" onClick={() => calculate.mutate()} icon={CalculatorIcon} variant="primary">
          Calculate
        </ActionButton>,
        <ActionButton key="submit" onClick={() => submit.mutate()} icon={CheckCircleIcon} variant="success">
          Submit for Approval
        </ActionButton>
      );
    }

    if (status === 'pending_approval' || status === 'submitted') {
      buttons.push(
        <ActionButton key="approve" onClick={() => approve.mutate()} icon={CheckCircleIcon} variant="success">
          Approve
        </ActionButton>,
        <ActionButton key="recalculate" onClick={() => calculate.mutate()} icon={CalculatorIcon} variant="primary">
          Recalculate
        </ActionButton>
      );
    }

    if (status === 'approved') {
      buttons.push(
        <ActionButton key="process" onClick={() => process.mutate()} icon={BanknotesIcon} variant="purple">
          Process Payments
        </ActionButton>,
        <ActionButton key="recalculate" onClick={() => calculate.mutate()} icon={CalculatorIcon} variant="primary">
          Recalculate
        </ActionButton>
      );
    }

    if (status === 'processed') {
      buttons.push(
        <ActionButton key="disburse" onClick={() => disburse.mutate()} icon={BanknotesIcon} variant="warning">
          Disburse to Wallets
        </ActionButton>,
        <ActionButton key="mark-paid" onClick={() => markPaid.mutate()} icon={CheckCircleIcon} variant="success">
          Mark as Paid
        </ActionButton>
      );
    }

    if (status === 'disbursed') {
      buttons.push(
        <ActionButton key="mark-paid" onClick={() => markPaid.mutate()} icon={CheckCircleIcon} variant="success">
          Mark as Paid
        </ActionButton>
      );
    }

    if (status !== 'draft') {
      buttons.push(
        <ActionButton key="export-eft" onClick={() => download('eft')} icon={DocumentArrowDownIcon} variant="indigo">
          Export EFT
        </ActionButton>,
        <ActionButton key="export-csv" onClick={() => download('csv')} icon={DocumentArrowDownIcon} variant="indigo">
          Export CSV
        </ActionButton>
      );
    } else {
      buttons.push(
        <ActionButton key="export-eft" disabled icon={DocumentArrowDownIcon} variant="disabled">
          Export EFT
        </ActionButton>,
        <ActionButton key="export-csv" disabled icon={DocumentArrowDownIcon} variant="disabled">
          Export CSV
        </ActionButton>
      );
    }

    return buttons;
  };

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

      {/* Header Section */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-sm">
              <DocumentTextIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm font-bold text-gray-900 capitalize">{payrun.name}</h1>
                <StatusBadge status={payrun.status} />
              </div>
              <div className="flex items-center gap-2 mt-1 text-xxs text-gray-500 flex-wrap">
                {payrun.frequency && (
                  <span className="capitalize bg-gray-100 px-2 py-0.5 rounded-full">
                    {payrun.frequency}
                  </span>
                )}
                {payPeriodDisplay && (
                  <span className="flex items-center gap-1">
                    <span>📅</span>
                    {payPeriodDisplay}
                  </span>
                )}
              </div>
              {isEmployeeView && (
                <p className="text-xxs text-blue-600 bg-blue-50 px-2 py-1 rounded-lg mt-2 inline-flex items-center gap-1">
                  <UserGroupIcon className="w-3 h-3" />
                  Viewing your personal payroll data
                </p>
              )}
            </div>
          </div>
          
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              {getActionButtons()}
            </div>
          )}
        </div>
      </motion.div>

      {/* Employee Summary for Employee View */}
      {isEmployeeView && visibleEmployees.length > 0 && (
        <motion.div variants={itemVariants} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <UserGroupIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-blue-900">Your Payroll Summary</h3>
                <p className="text-xxs text-blue-700 mt-0.5">Period: {payPeriodDisplay}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-blue-900">
                R{visibleEmployees[0]?.totals?.net?.toLocaleString() || 0}
              </div>
              <div className="text-xxs text-blue-600">Net Pay</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Group Totals */}
      {canViewFinancials && (
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <BanknotesIcon className="w-4 h-4 text-green-600" />
            </div>
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Group Totals</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            <StatCard 
              label="Total Gross" 
              value={`R${payrun.totals?.totalGross?.toLocaleString() || 0}`}
              icon={CurrencyDollarIcon}
              valueColor="text-green-600"
            />
            <StatCard 
              label="Total Deductions" 
              value={`R${payrun.totals?.totalDeductions?.toLocaleString() || 0}`}
              icon={CalculatorIcon}
              valueColor="text-red-500"
            />
            <StatCard 
              label="Total Net" 
              value={`R${payrun.totals?.totalNet?.toLocaleString() || 0}`}
              icon={BanknotesIcon}
              valueColor={payrun.totals?.totalNet >= 0 ? 'text-green-700' : 'text-red-600'}
            />
            <StatCard 
              label="Employer Total" 
              value={`R${payrun.totals?.totalEmployer?.toLocaleString() || 0}`}
              icon={UserGroupIcon}
              valueColor="text-blue-600"
            />
            <StatCard 
              label="Employees" 
              value={payrun.totals?.employeeCount || payrun.employees?.length || 0}
              icon={UserGroupIcon}
            />
            <StatCard 
              label="Employer Relief" 
              value={`R${payrun.totals?.totalEmployerRelief?.toLocaleString() || 0}`}
              icon={DocumentTextIcon}
              valueColor={payrun.totals?.totalEmployerRelief > 0 ? 'text-green-500' : 'text-gray-500'}
            />
          </div>
        </motion.div>
      )}

      {/* Employees Section */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <UserGroupIcon className="w-4 h-4 text-green-600" />
              </div>
              <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">
                {isEmployeeView ? 'Your Payroll Details' : 'Employees'}
              </h2>
            </div>
            {!canViewAllEmployees && isEmployeeView && (
              <span className="text-xxs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {visibleEmployees.length} of {payrun.employees?.length || 0} employees
              </span>
            )}
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {visibleEmployees.map((emp) => {
            const details = getEmployeeDetails(emp);
            const employment = details?.employmentDetails || {};
            const salary = emp.totals?.gross ?? 0;
            const method = employment?.paymentMethod || 'bank';
            const salaryType = data.payrun?.frequency || '';
            const net = emp.totals?.net || 0;
            const employeeId = getEmployeeId(emp);
            const isOpen = employeePanels[employeeId]?.main || false;

            const totalEarnings = emp.earnings?.reduce((t, e) => t + (e.amount || 0), 0) || 0;
            const totalDeductions = emp.deductions?.reduce((t, d) => t + (d.amount || 0), 0) || 0;

            return (
              <motion.div 
                key={emp._id} 
                variants={itemVariants}
                className="px-4 py-3 hover:bg-gray-50/50 transition-colors"
              >
                <EmployeeHeader
                  employee={emp}
                  details={details}
                  status={payrun.status}
                  net={net}
                  isOpen={isOpen}
                  onToggle={() => togglePanel(employeeId, 'main')}
                />

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 space-y-3 pl-9">
                        {/* Summary Row */}
                        <div className="flex flex-wrap items-center gap-2 text-xxs">
                          <span className="text-gray-500">Gross:</span>
                          <span className="text-green-600 font-medium">R{emp.totals?.gross?.toLocaleString()}</span>
                          <span className="text-gray-300">|</span>
                          <span className="text-gray-500">Deductions:</span>
                          <span className="text-red-500 font-medium">R{emp.totals?.deductions?.toLocaleString()}</span>
                          <span className="text-gray-300">|</span>
                          <span className="text-gray-500">Net:</span>
                          <span className={`font-medium ${net >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                            R{net.toLocaleString()}
                          </span>
                          {typeof emp.totals?.employerContributions === 'number' && (
                            <>
                              <span className="text-gray-300">|</span>
                              <span className="text-gray-500">Employer:</span>
                              <span className="text-blue-600 font-medium">
                                R{emp.totals?.employerContributions?.toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Details Row */}
                        <div className="text-xxs text-gray-400 bg-gray-50/80 p-2 rounded-lg">
                          Salary: R{typeof salary === 'number' ? salary.toLocaleString() : 0} • 
                          Method: {method} • 
                          Type: {salaryType}
                        </div>

                        {/* Earnings Section */}
                        {(status === 'draft' || status === 'submitted' || status === 'pending_approval') && canEdit ? (
                          <>
                            <div className="bg-gray-50/80 rounded-lg p-3">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xxs font-medium text-gray-700">Earnings</span>
                                  <span className="text-xxs text-gray-400">Total: R{totalEarnings.toLocaleString()}</span>
                                </div>
                                <AddLineItemButton
                                  label="Add Earning"
                                  icon={PlusIcon}
                                  onClick={() =>
                                    earningAdd.mutate({
                                      empId: employeeId,
                                      payload: {
                                        type: 'basic',
                                        amount: 0,
                                        description: 'Basic salary'
                                      }
                                    })
                                  }
                                />
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {(emp.earnings || []).map((ear) => (
                                  <LineItemRow
                                    key={ear._id}
                                    item={ear}
                                    type="earning"
                                    onUpdate={(updated) =>
                                      earningUpdate.mutate({
                                        empId: employeeId,
                                        earningId: ear._id,
                                        payload: updated
                                      })
                                    }
                                    onDelete={(id) =>
                                      earningDelete.mutate({
                                        empId: employeeId,
                                        earningId: id
                                      })
                                    }
                                    canEdit={true}
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="bg-gray-50/80 rounded-lg p-3">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xxs font-medium text-gray-700">Deductions</span>
                                  <span className="text-xxs text-gray-400">Total: R{totalDeductions.toLocaleString()}</span>
                                </div>
                                <AddLineItemButton
                                  label="Add Deduction"
                                  icon={PlusIcon}
                                  onClick={() =>
                                    deductionAdd.mutate({
                                      empId: employeeId,
                                      payload: {
                                        type: 'tax',
                                        amount: 0,
                                        description: 'Income tax'
                                      }
                                    })
                                  }
                                />
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {(emp.deductions || []).map((d) => (
                                  <LineItemRow
                                    key={d._id}
                                    item={d}
                                    type="deduction"
                                    onUpdate={(updated) =>
                                      deductionUpdate.mutate({
                                        empId: employeeId,
                                        deductionId: d._id,
                                        payload: updated
                                      })
                                    }
                                    onDelete={(id) =>
                                      deductionDelete.mutate({
                                        empId: employeeId,
                                        deductionId: id
                                      })
                                    }
                                    canEdit={true}
                                  />
                                ))}
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            {(emp.earnings?.length > 0 || emp.deductions?.length > 0) && (
                              <>
                                {emp.earnings?.length > 0 && (
                                  <div className="bg-gray-50/80 rounded-lg p-3">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="text-xxs font-medium text-gray-700">Earnings</span>
                                      <span className="text-xxs text-gray-400">Total: R{totalEarnings.toLocaleString()}</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {(emp.earnings || []).map((ear) => (
                                        <LineItemRow
                                          key={ear._id}
                                          item={ear}
                                          type="earning"
                                          canEdit={false}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {emp.deductions?.length > 0 && (
                                  <div className="bg-gray-50/80 rounded-lg p-3">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="text-xxs font-medium text-gray-700">Deductions</span>
                                      <span className="text-xxs text-gray-400">Total: R{totalDeductions.toLocaleString()}</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {(emp.deductions || []).map((d) => (
                                        <LineItemRow
                                          key={d._id}
                                          item={d}
                                          type="deduction"
                                          canEdit={false}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}