import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, Sparkles, MoreVertical, ArrowUpRight, 
  ArrowDownRight, Target, Award, Wallet, Activity,
  Shield, Mail, Bell, Lock, User, Settings,
  Globe, Moon, Sun, Eye, EyeOff, Key,
  Clock, ToggleLeft, Download, Upload,
  CreditCard, Calendar, AlertCircle, CheckCircle,
  ChevronDown, Briefcase, FileText, TrendingUp,
  DollarSign, Users, PieChart, BarChart3,
  Edit3, Save, X, RefreshCw, Info, MapPin
} from 'lucide-react';

// API import
import { API } from "../../helpers/constants";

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

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  hover: {
    y: -2,
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.02)",
    transition: { duration: 0.2 }
  }
};

// Fetch company settings
const fetchCompanySettings = async (companyId) => {
  if (!companyId) throw new Error("Company ID is required");
  const response = await API.get(`/companies/${companyId}`);
  return response.data?.company || response.company || response;
};

// Save company settings
const saveCompanySettings = async ({ companyId, settings }) => {
  const response = await API.put(`/companies/${companyId}`, settings);
  return response.data || response;
};

// Fetch company's risk history
const fetchRiskHistory = async (companyId) => {
  const response = await API.get(`/companies/${companyId}/risk-history`);
  return response.data?.riskHistory || response.riskHistory || [];
};

// Fetch company statistics
const fetchCompanyStats = async (companyId) => {
  const response = await API.get(`/companies/${companyId}/stats`);
  return response.data?.stats || response.stats || {};
};

// Update risk settings for a company
const updateRiskSettings = async ({ companyId, fraudDetection }) => {
  const response = await API.put(`/companies/${companyId}/risk-settings`, { fraudDetection });
  return response.data || response;
};

// Utility function to clean company data for updates
const cleanCompanyDataForUpdate = (companyData) => {
  if (!companyData) return {};
  
  const {
    _id,
    createdAt,
    updatedAt,
    __v,
    riskScore,
    riskLevel,
    lastRiskAssessment,
    riskHistory,
    isActive,
    createdBy,
    transactionStats,
    ...cleanData
  } = companyData;
  
  return cleanData;
};

// Enhanced Input Component with modern styling
const InputField = ({
  label,
  id,
  value,
  onChange,
  disabled = false,
  type = "text",
  step,
  min,
  max,
  className = "",
  error = false,
  helperText = "",
  icon: Icon
}) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-xxs font-medium text-gray-600 uppercase tracking-wider">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon className="w-3.5 h-3.5" />
        </div>
      )}
      <input
        id={id}
        type={type}
        value={value || ""}
        onChange={onChange}
        disabled={disabled}
        step={step}
        min={min}
        max={max}
        className={`
          w-full ${Icon ? 'pl-9' : 'pl-3'} pr-3 py-2 text-gray-500 text-xs
          border rounded-lg bg-white
          transition-all duration-200
          ${disabled
            ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
            : error
              ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
              : "border-gray-200 hover:border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          }
          ${className}
        `}
      />
    </div>
    {helperText && (
      <p className={`text-xxs flex items-center gap-1 ${error ? 'text-red-600' : 'text-gray-500'}`}>
        {error && <AlertCircle className="w-3 h-3" />}
        {helperText}
      </p>
    )}
  </div>
);

// Select Field Component with modern styling
const SelectField = ({ label, id, value, onChange, disabled = false, options, error = false, icon: Icon }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-xxs font-medium text-gray-600 uppercase tracking-wider">
      {label}
    </label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
          <Icon className="w-3.5 h-3.5" />
        </div>
      )}
      <select
        id={id}
        value={value || ""}
        onChange={onChange}
        disabled={disabled}
        className={`
          w-full ${Icon ? 'pl-9' : 'pl-3'} pr-8 py-2 text-xs
          border rounded-lg bg-white appearance-none
          transition-all duration-200
          ${disabled
            ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
            : error
              ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
              : "border-gray-200 hover:border-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          }
        `}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

// Toggle Switch Component
const ToggleSwitch = ({ enabled, onChange, disabled = false, label }) => (
  <div className="flex items-center justify-between">
    <span className="text-xs text-gray-700">{label}</span>
    <button
      onClick={() => onChange(!enabled)}
      disabled={disabled}
      className={`
        relative inline-flex h-5 w-9 items-center rounded-full 
        transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${enabled ? 'bg-emerald-500' : 'bg-gray-300'}
      `}
    >
      <span
        className={`
          inline-block h-3 w-3 transform rounded-full bg-white transition-transform
          ${enabled ? 'translate-x-5' : 'translate-x-1'}
        `}
      />
    </button>
  </div>
);

// Risk Level Badge Component
const RiskBadge = ({ level }) => {
  const colors = {
    low: "bg-emerald-100 text-emerald-700 border-emerald-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    high: "bg-orange-100 text-orange-700 border-orange-200",
    critical: "bg-red-100 text-red-700 border-red-200"
  };
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-medium border ${colors[level] || colors.low}`}>
      {level?.toUpperCase()}
    </span>
  );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, subValue, trend = 'up', color = 'emerald' }) => {
  const colors = {
    emerald: 'from-emerald-500 to-teal-500',
    blue: 'from-blue-500 to-cyan-500',
    purple: 'from-purple-500 to-pink-500',
    amber: 'from-amber-500 to-orange-500'
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm hover:shadow-lg transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`p-2 rounded-lg bg-gradient-to-br ${colors[color]}`}>
          <Icon className="w-3.5 h-3.5 text-white" />
        </div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xxs font-medium ${
            trend === 'up' ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {subValue}
          </span>
        )}
      </div>
      <p className="text-xxs text-gray-500 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="text-sm font-bold text-gray-800">{value}</p>
    </motion.div>
  );
};

// Toast Notification Component
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className={`fixed top-4 right-4 p-4 rounded-xl border shadow-xl z-50 max-w-sm ${
        type === 'success' 
          ? 'bg-emerald-50 border-emerald-200' 
          : 'bg-red-50 border-red-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-1.5 rounded-lg ${
          type === 'success' ? 'bg-emerald-100' : 'bg-red-100'
        }`}>
          {type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
        </div>
        <div className="flex-1">
          <p className={`text-xs font-medium ${
            type === 'success' ? 'text-emerald-800' : 'text-red-800'
          }`}>
            {message}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

// Section Header Component
const SectionHeader = ({ title, description, icon: Icon }) => (
  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
    <div className="p-1.5 bg-emerald-100 rounded-lg">
      <Icon className="w-4 h-4 text-emerald-600" />
    </div>
    <div>
      <h2 className="text-xs font-semibold text-gray-800">{title}</h2>
      {description && <p className="text-xxs text-gray-400">{description}</p>}
    </div>
  </div>
);

const CompanySettingsUI = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});
  const [settings, setSettings] = useState(null);
  
  const currentUser = useSelector((state) => state.user.value);
  const queryClient = useQueryClient();

  // Custom font styles
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
      .font-sans { font-family: 'Inter', system-ui, sans-serif; }
      .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  // React Query hooks
  const { data: companyData, isLoading, error, refetch } = useQuery({
    queryKey: ['companySettings', currentUser?.company],
    queryFn: () => fetchCompanySettings(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Update local state when companyData changes
  useEffect(() => {
    if (companyData && !isEditing) {
      setSettings(companyData);
    }
  }, [companyData, isEditing]);

  // Fetch risk history
  const { data: riskHistory = [] } = useQuery({
    queryKey: ['riskHistory', currentUser?.company],
    queryFn: () => fetchRiskHistory(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Fetch company statistics
  const { data: companyStats } = useQuery({
    queryKey: ['companyStats', currentUser?.company],
    queryFn: () => fetchCompanyStats(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Mutation to save company settings
  const saveSettingsMutation = useMutation({
    mutationFn: saveCompanySettings,
    onSuccess: () => {
      queryClient.invalidateQueries(['companySettings', currentUser?.company]);
      queryClient.invalidateQueries(['companyStats', currentUser?.company]);
      setIsEditing(false);
      setErrors({});
      showToast('Company settings updated successfully');
      refetch();
    },
    onError: (error) => {
      showToast(error.message || 'Failed to update settings', 'error');
    },
  });

  // Mutation to update risk settings
  const updateRiskSettingsMutation = useMutation({
    mutationFn: updateRiskSettings,
    onSuccess: () => {
      queryClient.invalidateQueries(['companySettings', currentUser?.company]);
      showToast('Risk settings updated successfully');
    },
    onError: (error) => {
      showToast(error.message || 'Failed to update risk settings', 'error');
    },
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleChange = (e, section, field) => {
    let value;
    if (e.target.type === "checkbox") {
      value = e.target.checked;
    } else if (e.target.type === "number") {
      value = e.target.value === "" ? "" : parseFloat(e.target.value);
    } else {
      value = e.target.value;
    }

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }

    setSettings((prev) => {
      if (!prev) return prev;
      
      if (section) {
        return {
          ...prev,
          [section]: { 
            ...prev[section], 
            [field]: value 
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleNestedChange = (e, s1, s2, field) => {
    let value;
    if (e.target.type === "checkbox") {
      value = e.target.checked;
    } else if (e.target.type === "number") {
      value = e.target.value === "" ? "" : parseFloat(e.target.value);
    } else {
      value = e.target.value;
    }

    setSettings((prev) => ({
      ...prev,
      [s1]: {
        ...prev[s1],
        [s2]: { ...prev[s1][s2], [field]: value },
      },
    }));
  };

  const validateSettings = () => {
    if (!settings) return false;
    
    const newErrors = {};

    if (!settings?.name?.trim()) {
      newErrors.name = "Company name is required";
    }

    if (!settings?.legalName?.trim()) {
      newErrors.legalName = "Legal name is required";
    }

    if (!settings?.taxNumber?.trim()) {
      newErrors.taxNumber = "Tax number is required";
    }

    if (settings?.payrollSettings?.payDay) {
      const payDay = parseInt(settings.payrollSettings.payDay);
      if (isNaN(payDay) || payDay < 1 || payDay > 31) {
        newErrors.payDay = "Pay day must be between 1 and 31";
      }
    }

    if (settings?.payrollSettings?.overtimeRate) {
      const overtimeRate = parseFloat(settings.payrollSettings.overtimeRate);
      if (isNaN(overtimeRate) || overtimeRate < 1.0 || overtimeRate > 3.0) {
        newErrors.overtimeRate = "Overtime rate must be between 1.0 and 3.0";
      }
    }

    if (!settings?.bankDetails?.bankName?.trim()) {
      newErrors.bankName = "Bank name is required";
    }

    if (!settings?.bankDetails?.accountNumber?.trim()) {
      newErrors.accountNumber = "Account number is required";
    }

    if (!settings?.bankDetails?.branchCode?.trim()) {
      newErrors.branchCode = "Branch code is required";
    }

    if (!settings?.bankDetails?.accountType?.trim()) {
      newErrors.accountType = "Account type is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateSettings()) {
      showToast("Please fix validation errors", 'error');
      return;
    }

    const cleanSettings = cleanCompanyDataForUpdate(settings);
    saveSettingsMutation.mutate({
      companyId: currentUser?.company,
      settings: cleanSettings
    });
  };

  const handleRiskSettingsUpdate = async (newFraudDetection) => {
    updateRiskSettingsMutation.mutate({
      companyId: currentUser?.company,
      fraudDetection: newFraudDetection
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setErrors({});
    setSettings(companyData);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></div>
          <div className="absolute inset-0 h-8 w-8 animate-ping rounded-full border-2 border-emerald-200 opacity-20"></div>
        </div>
        <span className="ml-3 text-xs text-gray-600">Loading company settings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="inline-flex p-3 bg-red-100 rounded-xl mb-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <p className="text-sm font-medium text-gray-900 mb-1">Failed to load settings</p>
        <p className="text-xs text-gray-500 mb-3">{error.message}</p>
        <button 
          onClick={() => refetch()}
          className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-200 transition-colors inline-flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          Retry
        </button>
      </motion.div>
    );
  }

  if (!settings || !companyData) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex p-3 bg-gray-100 rounded-xl mb-3">
          <Building2 className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-900 mb-1">No company settings found</p>
        <p className="text-xs text-gray-500">Please contact support</p>
      </div>
    );
  }

  // Ensure nested objects exist
  const safeSettings = {
    ...settings,
    contact: settings.contact || {},
    address: settings.address || {},
    bankDetails: settings.bankDetails || {},
    payrollSettings: settings.payrollSettings || {
      fraudDetection: {},
      payFrequency: 'monthly',
      payDay: 25,
      overtimeRate: 1.5
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gray-50 p-4 md:p-6 font-sans"
    >
      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header with Enhanced Risk Overview */}
        <motion.div variants={itemVariants}>
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-5 shadow-lg">
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
            
            <div className="relative">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-lg font-bold text-white flex items-center gap-2">
                      {safeSettings.name}
                      <RiskBadge level={safeSettings.riskLevel} />
                    </h1>
                    <p className="text-xxs text-emerald-100">
                      {safeSettings.legalName} • {safeSettings.taxNumber}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {!isEditing ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-emerald-600 text-xs font-medium rounded-lg hover:bg-emerald-50 transition-colors shadow-sm"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Settings
                    </motion.button>
                  ) : (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleCancel}
                        disabled={saveSettingsMutation.isLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 text-white text-xs font-medium rounded-lg hover:bg-white/30 transition-colors backdrop-blur-sm"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSubmit}
                        disabled={saveSettingsMutation.isLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-emerald-600 text-xs font-medium rounded-lg hover:bg-emerald-50 transition-colors shadow-sm disabled:opacity-50"
                      >
                        {saveSettingsMutation.isLoading ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            Save Changes
                          </>
                        )}
                      </motion.button>
                    </>
                  )}
                </div>
              </div>

              {/* Enhanced Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center gap-1 text-xxs text-emerald-100 mb-1">
                    <Target className="w-3 h-3" />
                    Risk Score
                  </div>
                  <div className="text-lg font-bold text-white">
                    {((safeSettings.riskScore || 0) * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center gap-1 text-xxs text-emerald-100 mb-1">
                    <Shield className="w-3 h-3" />
                    Threshold
                  </div>
                  <div className="text-lg font-bold text-white">
                    {((safeSettings.payrollSettings?.fraudDetection?.riskThreshold || 0.8) * 100).toFixed(0)}%
                  </div>
                </div>
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center gap-1 text-xxs text-emerald-100 mb-1">
                    <Wallet className="w-3 h-3" />
                    Daily Limit
                  </div>
                  <div className="text-lg font-bold text-white">
                    R {(safeSettings.payrollSettings?.fraudDetection?.maxDailyAmount || 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <div className="flex items-center gap-1 text-xxs text-emerald-100 mb-1">
                    <Activity className="w-3 h-3" />
                    Detection
                  </div>
                  <div className="text-lg font-bold text-white">
                    {safeSettings.payrollSettings?.fraudDetection?.enabled ? 'Active' : 'Inactive'}
                  </div>
                </div>
              </div>

              {/* Financial Stats */}
              {companyStats?.financial && (
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/20">
                  <div>
                    <p className="text-xxs text-emerald-100">Total Processed</p>
                    <p className="text-sm font-semibold text-white">
                      R {companyStats.financial.totalProcessed?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100">Avg Payrun</p>
                    <p className="text-sm font-semibold text-white">
                      R {Math.round(companyStats.financial.averagePayrun || 0)?.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100">Completed</p>
                    <p className="text-sm font-semibold text-white">
                      {companyStats.financial.completedPayruns || 0} payruns
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* Main Settings Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Company Information */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Company Information" icon={Building2} />
              <div className="grid md:grid-cols-2 gap-3">
                <InputField 
                  label="Company Name" 
                  id="name" 
                  value={safeSettings.name} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, null, "name")}
                  error={errors.name}
                  helperText={errors.name}
                  icon={Building2}
                />
                <InputField 
                  label="Legal Name" 
                  id="legalName" 
                  value={safeSettings.legalName} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, null, "legalName")}
                  error={errors.legalName}
                  helperText={errors.legalName}
                  icon={FileText}
                />
                <InputField 
                  label="Tax Number" 
                  id="taxNumber" 
                  value={safeSettings.taxNumber} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, null, "taxNumber")}
                  error={errors.taxNumber}
                  helperText={errors.taxNumber}
                  icon={DollarSign}
                />
                <InputField 
                  label="UIF Number" 
                  id="uifNumber" 
                  value={safeSettings.uifNumber} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, null, "uifNumber")}
                  icon={Shield}
                />
                <InputField 
                  label="SDL Number" 
                  id="sdlNumber" 
                  value={safeSettings.sdlNumber} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, null, "sdlNumber")}
                  icon={Award}
                />
                <InputField 
                  label="Country" 
                  id="country" 
                  value={safeSettings.country} 
                  disabled={true}
                  icon={Globe}
                />
              </div>
            </motion.div>

            {/* Contact & Address */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Contact & Address" icon={Mail} />
              <div className="grid md:grid-cols-2 gap-3">
                <InputField 
                  label="Email" 
                  id="email" 
                  type="email" 
                  value={safeSettings.contact?.email} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "contact", "email")}
                  icon={Mail}
                />
                <InputField 
                  label="Phone" 
                  id="phone" 
                  type="tel" 
                  value={safeSettings.contact?.phone} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "contact", "phone")}
                  icon={Bell}
                />
                <InputField 
                  label="Street" 
                  id="street" 
                  value={safeSettings.address?.street} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "address", "street")}
                  icon={MapPin}
                />
                <InputField 
                  label="City" 
                  id="city" 
                  value={safeSettings.address?.city} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "address", "city")}
                  icon={Building2}
                />
                <InputField 
                  label="Province" 
                  id="province" 
                  value={safeSettings.address?.province} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "address", "province")}
                  icon={Globe}
                />
                <InputField 
                  label="Postal Code" 
                  id="postalCode" 
                  value={safeSettings.address?.postalCode} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "address", "postalCode")}
                  icon={FileText}
                />
              </div>
            </motion.div>

            {/* Bank Details */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Bank Details" icon={CreditCard} />
              <div className="grid md:grid-cols-2 gap-3">
                <InputField 
                  label="Bank Name" 
                  id="bankName" 
                  value={safeSettings.bankDetails?.bankName} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "bankDetails", "bankName")}
                  error={errors.bankName}
                  helperText={errors.bankName}
                  icon={Building2}
                />
                <InputField 
                  label="Account Number" 
                  id="accountNumber" 
                  value={safeSettings.bankDetails?.accountNumber} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "bankDetails", "accountNumber")}
                  error={errors.accountNumber}
                  helperText={errors.accountNumber}
                  icon={Key}
                />
                <InputField 
                  label="Branch Code" 
                  id="branchCode" 
                  value={safeSettings.bankDetails?.branchCode} 
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "bankDetails", "branchCode")}
                  error={errors.branchCode}
                  helperText={errors.branchCode}
                  icon={FileText}
                />
                <SelectField
                  label="Account Type"
                  id="accountType"
                  value={safeSettings.bankDetails?.accountType}
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "bankDetails", "accountType")}
                  error={errors.accountType}
                  icon={Wallet}
                  options={[
                    { value: '', label: 'Select Account Type' },
                    { value: 'savings', label: 'Savings' },
                    { value: 'cheque', label: 'Cheque' },
                    { value: 'transmission', label: 'Transmission' },
                    { value: 'business', label: 'Business' }
                  ]}
                />
              </div>
            </motion.div>

            {/* Payroll Settings */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Payroll Settings" icon={DollarSign} />
              <div className="grid md:grid-cols-3 gap-3">
                <SelectField
                  label="Pay Frequency"
                  id="payFrequency"
                  value={safeSettings.payrollSettings?.payFrequency}
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "payrollSettings", "payFrequency")}
                  icon={Clock}
                  options={[
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'bi-weekly', label: 'Bi-weekly' },
                    { value: 'monthly', label: 'Monthly' }
                  ]}
                />

                <InputField
                  label="Pay Day"
                  id="payDay"
                  type="number"
                  min="1"
                  max="31"
                  value={safeSettings.payrollSettings?.payDay}
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "payrollSettings", "payDay")}
                  error={errors.payDay}
                  helperText={errors.payDay}
                  icon={Calendar}
                />

                <InputField
                  label="Overtime Rate"
                  id="overtimeRate"
                  type="number"
                  step="0.1"
                  min="1.0"
                  max="3.0"
                  value={safeSettings.payrollSettings?.overtimeRate}
                  disabled={!isEditing}
                  onChange={(e) => handleChange(e, "payrollSettings", "overtimeRate")}
                  error={errors.overtimeRate}
                  helperText={errors.overtimeRate}
                  icon={TrendingUp}
                />
              </div>
            </motion.div>
          </div>

          {/* Sidebar Column */}
          <div className="space-y-4">
            {/* Fraud Detection Settings */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Fraud Detection" icon={Shield} />
              
              <div className="space-y-4">
                <ToggleSwitch
                  enabled={safeSettings.payrollSettings?.fraudDetection?.enabled || false}
                  onChange={(val) => handleNestedChange({ target: { type: "checkbox", checked: val } }, "payrollSettings", "fraudDetection", "enabled")}
                  disabled={!isEditing}
                  label="Enable Detection"
                />

                {safeSettings.payrollSettings?.fraudDetection?.enabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 pt-3 border-t border-gray-100"
                  >
                    <InputField
                      label="Max Daily Amount (ZAR)"
                      id="maxDailyAmount"
                      type="number"
                      value={safeSettings.payrollSettings.fraudDetection.maxDailyAmount}
                      disabled={!isEditing}
                      onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "maxDailyAmount")}
                      icon={Wallet}
                    />

                    <InputField
                      label="Risk Threshold"
                      id="riskThreshold"
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="1.0"
                      value={safeSettings.payrollSettings.fraudDetection.riskThreshold}
                      disabled={!isEditing}
                      onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "riskThreshold")}
                      icon={Activity}
                    />

                    <ToggleSwitch
                      enabled={safeSettings.payrollSettings.fraudDetection.allowForeignIP || false}
                      onChange={(val) => handleNestedChange({ target: { type: "checkbox", checked: val } }, "payrollSettings", "fraudDetection", "allowForeignIP")}
                      disabled={!isEditing}
                      label="Allow Foreign IPs"
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>

            {/* Recent Risk History */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Recent Risk Events" icon={AlertCircle} />
              
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {riskHistory?.slice(0, 5).map((event, index) => {
                  const riskLevel = event.score > 0.8 ? 'critical' : 
                                   event.score > 0.6 ? 'high' : 
                                   event.score > 0.3 ? 'medium' : 'low';
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-900 truncate">{event.reason}</p>
                        <p className="text-xxs text-gray-500">
                          {new Date(event.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right ml-2">
                        <p className="text-xs font-medium text-gray-900">{(event.score * 100).toFixed(1)}%</p>
                        <RiskBadge level={riskLevel} />
                      </div>
                    </motion.div>
                  );
                })}
                
                {(!riskHistory || riskHistory.length === 0) && (
                  <div className="text-center py-6">
                    <div className="inline-flex p-2 bg-gray-100 rounded-lg mb-2">
                      <CheckCircle className="w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500">No risk events recorded</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Stats */}
            <motion.div variants={cardVariants} whileHover="hover" className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <SectionHeader title="Company Stats" icon={BarChart3} />
              
              <div className="space-y-3">
                <StatCard
                  icon={Users}
                  label="Total Employees"
                  value={companyStats?.employeeCount || 0}
                  subValue="+12%"
                  trend="up"
                  color="emerald"
                />
                <StatCard
                  icon={DollarSign}
                  label="Payroll This Month"
                  value={`R ${(companyStats?.financial?.monthlyPayroll || 0).toLocaleString()}`}
                  subValue="+8%"
                  trend="up"
                  color="blue"
                />
                <StatCard
                  icon={Activity}
                  label="Risk Incidents"
                  value={riskHistory?.length || 0}
                  subValue="-2%"
                  trend="down"
                  color="amber"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CompanySettingsUI;