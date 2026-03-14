import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useSnackbar } from "notistack";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useDispatch, useSelector } from 'react-redux';

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusIcon, 
  FunnelIcon, 
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { PAYRUN_ENDPOINTS, API, getAxiosError, isAdmin, isFinance, isHR, isEmployee, isLearner } from '../../helpers/constants';
import { format, parseISO } from 'date-fns';

// Icons
import { 
  AiOutlineClockCircle as Clock, 
  AiFillCheckCircle as CheckCircle, 
  AiOutlineCloseCircle as XCircle,
  AiOutlineExclamationCircle as ExclamationCircle 
} from 'react-icons/ai';
import { BsCalendar3, BsPeople, BsCurrencyDollar } from 'react-icons/bs';
import { FiRefreshCw, FiTrash2 } from 'react-icons/fi';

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

// Status configuration
const statusConfig = {
  draft: { 
    bg: 'bg-gray-100', 
    text: 'text-gray-700', 
    border: 'border-gray-200',
    icon: Clock,
    label: 'Draft'
  },
  pending_approval: { 
    bg: 'bg-yellow-100', 
    text: 'text-yellow-700', 
    border: 'border-yellow-200',
    icon: ExclamationCircle,
    label: 'Pending Approval'
  },
  submitted: { 
    bg: 'bg-yellow-100', 
    text: 'text-yellow-700', 
    border: 'border-yellow-200',
    icon: ExclamationCircle,
    label: 'Submitted'
  },
  approved: { 
    bg: 'bg-blue-100', 
    text: 'text-blue-700', 
    border: 'border-blue-200',
    icon: CheckCircle,
    label: 'Approved'
  },
  processed: { 
    bg: 'bg-green-100', 
    text: 'text-green-700', 
    border: 'border-green-200',
    icon: CheckCircle,
    label: 'Processed'
  },
  on_going: { 
    bg: 'bg-emerald-100', 
    text: 'text-emerald-700', 
    border: 'border-emerald-200',
    icon: Clock,
    label: 'On Going'
  },
  paid: { 
    bg: 'bg-purple-100', 
    text: 'text-purple-700', 
    border: 'border-purple-200',
    icon: CheckCircle,
    label: 'Paid'
  },
  cancelled: { 
    bg: 'bg-red-100', 
    text: 'text-red-700', 
    border: 'border-red-200',
    icon: XCircle,
    label: 'Cancelled'
  }
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig.draft;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xxs font-medium ${config.bg} ${config.text} ${config.border}`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color = 'green' }) => {
  const colors = {
    green: 'from-green-50 to-emerald-50 text-green-600 border-green-200',
    blue: 'from-blue-50 to-indigo-50 text-blue-600 border-blue-200',
    purple: 'from-purple-50 to-pink-50 text-purple-600 border-purple-200',
    amber: 'from-amber-50 to-orange-50 text-amber-600 border-amber-200',
  };

  return (
    <motion.div 
      whileHover={{ y: -1 }}
      className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-white/60 rounded-lg">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Payrun Card Component
const PayrunCard = ({ payrun, canViewFinancials, deletePayrun }) => {
  const [isHovered, setIsHovered] = useState(false);
  const startDate = payrun.payPeriod?.startDate ? format(parseISO(payrun.payPeriod.startDate), 'MMM d, yyyy') : '';
  const endDate = payrun.payPeriod?.endDate ? format(parseISO(payrun.payPeriod.endDate), 'MMM d, yyyy') : '';

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    confirmAlert({
      title: "Delete Payrun",
      message: `Are you sure you want to delete "${payrun.name}"? This action cannot be undone.`,
      buttons: [
        {
          label: "Cancel",
          className: "px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50",
          onClick: () => {}
        },
        {
          label: "Delete",
          className: "px-3 py-1.5 text-xs font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700",
          onClick: async () => {
            await deletePayrun(payrun._id);
          }
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };

  return (
    <motion.div 
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative group"
    >
      <Link to={`/payroll/payruns/${payrun._id}`} className="block">
        <div className="px-3 py-3 hover:bg-green-50/50 transition-colors relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              {/* Avatar/Icon */}
              <div className="shrink-0">
                <div className="h-8 w-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow transition-shadow">
                  <BsCurrencyDollar className="w-4 h-4 text-white" />
                </div>
              </div>

              {/* Payrun Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-semibold text-gray-900 truncate group-hover:text-green-600 transition-colors">
                    {payrun.name}
                  </h3>
                  <StatusBadge status={payrun.status} />
                </div>
                
                <div className="flex items-center gap-2 mt-1 text-xxs text-gray-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <BsCalendar3 className="w-3 h-3" />
                    {startDate} - {endDate}
                  </span>
                  {payrun.frequency && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span className="capitalize bg-gray-100 px-1.5 py-0.5 rounded-full">
                        {payrun.frequency}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <span className="flex items-center gap-1 text-xxs text-gray-400">
                    <BsPeople className="w-3 h-3" />
                    {payrun.totals?.employeeCount || 0} employees
                  </span>
                  
                  {canViewFinancials && payrun.totals?.totalEmployerRelief > 0 && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span className="text-xxs text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        ETI: R{payrun.totals.totalEmployerRelief?.toLocaleString()}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Amount, Actions and Chevron */}
            <div className="flex items-center gap-2 shrink-0">
              {canViewFinancials ? (
                <div className="text-right mr-1">
                  <div className="text-xs font-bold text-gray-900">
                    R{payrun.totals?.totalNet?.toLocaleString()}
                  </div>
                  <div className="text-xxs text-gray-500">
                    Net Total
                  </div>
                </div>
              ) : (
                <div className="text-xs font-medium text-green-600 mr-1">
                  View Details
                </div>
              )}
              
              {/* Delete Button - Shown on hover */}
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={handleDelete}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Payrun"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
              </motion.button>
              
              <ChevronRightIcon className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
            </div>
          </div>
        </div>
      </Link>

      {/* Hover accent line */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ scaleX: 0 }}
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Filter Bar Component
const FilterBar = ({ statusFilter, onStatusChange, onRefresh, totalCount }) => {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
            <FunnelIcon className="h-3.5 w-3.5 text-gray-400" />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              onStatusChange(e.target.value);
            }}
            className="pl-8 pr-8 py-2 text-xs w-full bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 appearance-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="processed">Processed</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <motion.button
          whileHover={{ rotate: 180 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRefresh}
          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
          title="Refresh"
        >
          <FiRefreshCw className="h-4 w-4" />
        </motion.button>

        {totalCount > 0 && (
          <div className="px-2 py-1 bg-green-50 rounded-lg border border-green-200">
            <span className="text-xxs font-medium text-green-700">
              {totalCount} total
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// Pagination Component
const Pagination = ({ page, totalPages, total, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="bg-white px-3 py-3 flex items-center justify-between border-t border-gray-200">
      <div className="flex-1 flex justify-between items-center">
        <p className="text-xxs text-gray-600">
          Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
          <span className="font-medium">{Math.min(page * 10, total)}</span>{' '}
          of <span className="font-medium">{total}</span> results
        </p>
        
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-xxs font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            Previous
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-xxs font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ canCreate, onCreate }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="px-4 py-10 text-center"
  >
    <div className="relative inline-block">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
        <BsCurrencyDollar className="w-6 h-6 text-gray-400" />
      </div>
      <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
        <PlusIcon className="w-3 h-3 text-green-600" />
      </div>
    </div>
    
    <h3 className="text-xs font-semibold text-gray-700 mt-3">No payruns yet</h3>
    <p className="text-xxs text-gray-400 mt-1">Get started by creating your first payrun.</p>
    
    {canCreate && (
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onCreate}
        className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors border border-green-200"
      >
        <PlusIcon className="w-3.5 h-3.5" />
        New Payrun
      </motion.button>
    )}
  </motion.div>
);

const Payruns = () => {

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = useSelector((state) => state.user.value);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [notification, setNotification] = useState(null);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  
  // Role-based access control
  const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewFinancials = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const isEmployeeView = isEmployee(currentUser) || isLearner(currentUser);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // useQuery for payruns
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['payruns', { status: statusFilter, page }],
    queryFn: async () => {
      try {
        const response = await API.get('/payruns', {
          params: { status: statusFilter, page, limit: 10 }
        });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    keepPreviousData: true,
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });
  
  const deletePayrun = useMutation({
    mutationFn: async (id) => {
      try {
        const response = await PAYRUN_ENDPOINTS.deletePayrun(id);        
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },

    onMutate: () => {
      dispatch(showLoading());
    },

    onSuccess: () => {
      enqueueSnackbar("Payrun deleted successfully!", {
        variant: "success",
      });

      // 🔥 Refetch payruns automatically
      queryClient.invalidateQueries(['payruns']);
    },

    onError: (error) => {
      enqueueSnackbar(error.message, { variant: "error" });
    },

    onSettled: () => {
      dispatch(hideLoading());
    },
  });

  // useMutation for calculating a payrun
  const calculateMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/calculate`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun calculated successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for submitting a payrun
  const submitMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun submitted for approval!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for approving a payrun
  const approveMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun approved successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // useMutation for processing a payrun
  const processMutation = useMutation({
    mutationFn: (payrunId) => API.post(`/payruns/${payrunId}/process`),
    onSuccess: () => {
      queryClient.invalidateQueries(['payruns']);
      showNotification('Payrun processed successfully!');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  const handleAction = (payrun, action) => {
    const actions = {
      calculate: () => calculateMutation.mutate(payrun._id),
      submit: () => {
        if (window.confirm('Submit this payrun for approval?')) {
          submitMutation.mutate(payrun._id);
        }
      },
      approve: () => {
        if (window.confirm('Approve this payrun? This action cannot be undone.')) {
          approveMutation.mutate(payrun._id);
        }
      },
      process: () => {
        if (window.confirm('Process this payrun? Payslips will be generated.')) {
          processMutation.mutate(payrun._id);
        }
      }
    };

    actions[action]?.();
  };

  // Calculate stats
  const payruns = data?.payruns || [];
  const stats = {
    total: data?.total || 0,
    draft: payruns.filter(p => p.status === 'draft').length,
    pending: payruns.filter(p => p.status === 'pending_approval' || p.status === 'submitted').length,
    processed: payruns.filter(p => p.status === 'processed' || p.status === 'paid').length
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mb-3"></div>
        <p className="text-xs text-gray-500">Loading payruns...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-lg bg-red-50 p-3 border border-red-200">
        <div className="flex items-start gap-2">
          <XCircle className="h-4 w-4 text-red-400 shrink-0" />
          <div className="text-xxs text-red-800">{error.message}</div>
        </div>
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
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 20 }}
            className="fixed top-4 right-4 z-50 max-w-sm"
          >
            <div className={`rounded-lg shadow-lg border ${
              notification.type === 'error' 
                ? 'bg-red-50 border-red-200' 
                : 'bg-green-50 border-green-200'
            }`}>
              <div className="p-3 flex items-start gap-2">
                <div className="shrink-0">
                  {notification.type === 'error' ? (
                    <XCircle className="h-4 w-4 text-red-400" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-xxs font-medium ${
                    notification.type === 'error' ? 'text-red-800' : 'text-green-800'
                  }`}>
                    {notification.message}
                  </p>
                </div>
                <button
                  onClick={() => setNotification(null)}
                  className="shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors"
                >
                  <XMarkIcon className="h-3 w-3 text-gray-500" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-gray-900">Payruns</h1>
          <p className="text-xxs text-gray-500 mt-0.5">Manage and process your payroll runs</p>
        </div>
        
        {canCreatePayruns && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/payroll/payruns/create')}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-xxs font-medium hover:from-green-700 hover:to-emerald-700 transition-all shadow-sm"
          >
            <PlusIcon className="h-4 w-4" />
            New Payrun
          </motion.button>
        )}
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={BsCurrencyDollar} label="Total" value={stats.total} color="green" />
        <StatCard icon={Clock} label="Draft" value={stats.draft} color="blue" />
        <StatCard icon={ExclamationCircle} label="Pending" value={stats.pending} color="amber" />
        <StatCard icon={CheckCircle} label="Processed" value={stats.processed} color="purple" />
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <FilterBar
          statusFilter={statusFilter}
          onStatusChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          onRefresh={refetch}
          totalCount={data?.total}
        />
      </motion.div>

      {/* Payrun List */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {payruns.length > 0 ? (
          <>
            <div className="divide-y divide-gray-100">
              {payruns.map((payrun) => (
                <PayrunCard
                  key={payrun._id}
                  payrun={payrun}
                  canViewFinancials={canViewFinancials}
                  deletePayrun={deletePayrun.mutateAsync}
                />
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              page={page}
              totalPages={data?.totalPages}
              total={data?.total}
              onPageChange={setPage}
            />
          </>
        ) : (
          <EmptyState
            canCreate={canCreatePayruns}
            onCreate={() => navigate('/payroll/payruns/create')}
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default Payruns;