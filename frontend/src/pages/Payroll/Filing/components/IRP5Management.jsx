import React, { useState, useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiFileText,
  FiDownload,
  FiUpload,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiFilter,
  FiSearch,
  FiPrinter,
  FiMail,
  FiEye,
  FiRefreshCw,
  FiDatabase,
  FiLock,
  FiChevronDown,
  FiChevronRight,
  FiInfo,
  FiUser,
  FiXCircle,
  FiArrowDown,
  FiSend,
  FiEdit,
  FiTrash2,
  FiDollarSign,
  FiBriefcase,
  FiUsers,
  FiPieChart,
  FiTrendingUp,
  FiShield
} from 'react-icons/fi';
import { TbFileExport, TbFileImport } from 'react-icons/tb';

// Import your existing utilities
import { downloadIrp5Pdf } from '../../../../components/TaxPdfGenerator';
import { API, getAxiosError, EMPLOYEE_ENDPOINTS } from '../../../../helpers/constants';
import ConfirmationModal from './ConfirmationModal';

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

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color = 'blue', trend, subtitle }) => {
  const colors = {
    blue: 'from-blue-50 to-indigo-50 border-blue-200 text-blue-600',
    green: 'from-green-50 to-emerald-50 border-green-200 text-green-600',
    yellow: 'from-yellow-50 to-amber-50 border-yellow-200 text-yellow-600',
    purple: 'from-purple-50 to-pink-50 border-purple-200 text-purple-600',
    red: 'from-red-50 to-rose-50 border-red-200 text-red-600'
  };

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-white/60 rounded-lg">
            <Icon className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
            <p className="text-sm font-bold text-gray-800">{value}</p>
            {subtitle && <p className="text-xxs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {trend && (
          <span className={`text-xxs font-medium px-1.5 py-0.5 rounded-full ${
            trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
    </motion.div>
  );
};

// Status Badge Component
const StatusBadge = ({ status, size = 'sm' }) => {
  const config = {
    generated: { 
      bg: 'bg-green-50', 
      text: 'text-green-700', 
      border: 'border-green-200',
      icon: FiCheckCircle,
      label: 'Generated'
    },
    pending: { 
      bg: 'bg-yellow-50', 
      text: 'text-yellow-700', 
      border: 'border-yellow-200',
      icon: FiAlertCircle,
      label: 'Pending'
    },
    submitted: { 
      bg: 'bg-blue-50', 
      text: 'text-blue-700', 
      border: 'border-blue-200',
      icon: FiCheckCircle,
      label: 'Submitted'
    },
    error: { 
      bg: 'bg-red-50', 
      text: 'text-red-700', 
      border: 'border-red-200',
      icon: FiXCircle,
      label: 'Error'
    }
  };

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-xxs',
    md: 'px-2 py-1 text-xs'
  };

  const statusKey = status?.toLowerCase() || 'pending';
  const { bg, text, border, icon: Icon, label } = config[statusKey] || config.pending;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${sizeClasses[size]} ${bg} ${text} ${border}`}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
};

// Type Badge Component
const TypeBadge = ({ type }) => {
  const colors = {
    permanent: 'bg-blue-50 text-blue-700 border-blue-200',
    contract: 'bg-purple-50 text-purple-700 border-purple-200',
    learner: 'bg-green-50 text-green-700 border-green-200',
    other: 'bg-gray-50 text-gray-700 border-gray-200'
  };

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xxs font-medium border ${colors[type] || colors.other}`}>
      {type}
    </span>
  );
};

// Search Bar Component
const SearchBar = ({ searchTerm, onSearchChange, filters, onFilterChange, onClear }) => {
  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <div className="relative flex-1">
        <FiSearch className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
        <input
          type="text"
          placeholder="Search employees..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8 pr-3 py-2 text-xs w-full bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
        />
        {searchTerm && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <FiXCircle className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.employeeType}
          onChange={(e) => onFilterChange('employeeType', e.target.value)}
          className="px-2 py-2 text-xs border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
        >
          <option value="all">All Types</option>
          <option value="permanent">Permanent</option>
          <option value="contract">Contract</option>
          <option value="learner">Learner</option>
        </select>

        {filters.showGeneratedOnly && (
          <button
            onClick={() => onFilterChange('showGeneratedOnly', false)}
            className="inline-flex items-center gap-1 px-2 py-2 bg-green-100 text-green-700 rounded-lg text-xxs border border-green-200"
          >
            <FiCheckCircle className="w-3 h-3" />
            Generated Only
          </button>
        )}

        {(searchTerm || filters.employeeType !== 'all' || filters.showGeneratedOnly) && (
          <button
            onClick={onClear}
            className="px-2 py-2 text-xxs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1"
          >
            <FiXCircle className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

// Employee Card Component (for Generation tab)
const EmployeeCard = ({ 
  employee, 
  isSelected, 
  isSelectedForGeneration,
  onSelect,
  onSelectForGeneration,
  getEmployeeDisplayName,
  getEmployeeId,
  getEmployeeType,
  getEmployeeSalary
}) => {
  return (
    <motion.div
      variants={itemVariants}
      className={`border rounded-lg p-3 transition-all ${
        isSelectedForGeneration 
          ? 'border-green-500 bg-green-50/50 shadow-sm' 
          : 'border-gray-200 hover:border-green-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelect(employee._id, e.target.checked)}
            className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500 shrink-0"
          />
          
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="shrink-0 w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded flex items-center justify-center">
                <span className="text-xxs font-bold text-white">
                  {getEmployeeDisplayName(employee).split(' ').map(n => n.charAt(0)).join('').slice(0, 2).toUpperCase()}
                </span>
              </div>
              <h4 className="text-xs font-medium text-gray-900 truncate">{getEmployeeDisplayName(employee)}</h4>
            </div>
            
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xxs text-gray-500">ID: {getEmployeeId(employee)}</span>
              <TypeBadge type={getEmployeeType(employee)} />
              {getEmployeeSalary(employee) > 0 && (
                <span className="text-xxs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">
                  R {getEmployeeSalary(employee).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => onSelectForGeneration(employee._id)}
          className={`px-2 py-1 text-xxs rounded-lg transition-colors ${
            isSelectedForGeneration
              ? 'bg-green-600 text-white'
              : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          {isSelectedForGeneration ? 'Selected' : 'Select'}
        </button>
      </div>
    </motion.div>
  );
};

// Employee Row Component (for Manage tab)
const EmployeeRow = ({ 
  employee, 
  isSelected, 
  onSelect,
  hasFiling,
  financialData,
  filing,
  onDownload,
  onEmail,
  getEmployeeDisplayName,
  getEmployeeId
}) => {
  return (
    <motion.tr 
      variants={itemVariants}
      className="hover:bg-gray-50/80 transition-colors"
    >
      <td className="px-3 py-2.5 whitespace-nowrap">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={(e) => onSelect(employee._id, e.target.checked)}
          className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500"
          disabled={!hasFiling}
        />
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <div className="shrink-0 w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <span className="text-xxs font-bold text-white">
              {getEmployeeDisplayName(employee).split(' ').map(n => n.charAt(0)).join('').slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-900">{getEmployeeDisplayName(employee)}</div>
            <div className="text-xxs text-gray-500">{employee.email || 'No email'}</div>
          </div>
        </div>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <span className="text-xs text-gray-600">{getEmployeeId(employee)}</span>
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        {hasFiling && financialData ? (
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xxs">
              <span className="text-gray-500">Gross:</span>
              <span className="font-medium text-gray-700">R {financialData.grossIncome?.toLocaleString() || '0'}</span>
            </div>
            <div className="flex items-center gap-2 text-xxs">
              <span className="text-gray-500">PAYE:</span>
              <span className="font-medium text-red-600">R {financialData.totalPAYE?.toLocaleString() || '0'}</span>
            </div>
            <div className="flex items-center gap-2 text-xxs">
              <span className="text-gray-500">Net:</span>
              <span className="font-medium text-green-600">R {financialData.netIncome?.toLocaleString() || '0'}</span>
            </div>
          </div>
        ) : (
          <span className="text-xxs text-gray-400">No data</span>
        )}
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        <StatusBadge status={hasFiling ? 'generated' : 'pending'} size="sm" />
        {filing && (
          <div className="text-xxs text-gray-400 mt-1">
            {new Date(filing.generatedAt || filing.createdAt).toLocaleDateString()}
          </div>
        )}
      </td>
      
      <td className="px-3 py-2.5 whitespace-nowrap">
        {hasFiling ? (
          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onDownload(employee)}
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Download"
            >
              <FiDownload className="w-3.5 h-3.5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onEmail(employee)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Email"
            >
              <FiMail className="w-3.5 h-3.5" />
            </motion.button>
          </div>
        ) : (
          <span className="text-xxs text-gray-400">Generate required</span>
        )}
      </td>
    </motion.tr>
  );
};

// Period Row Component (for Reconciliation tab)
const PeriodRow = ({ period, onDownload, onSubmit }) => {
  return (
    <motion.div 
      variants={itemVariants}
      className="border border-gray-200 rounded-lg p-3 hover:border-green-300 transition-all"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            period.status === 'Submitted' ? 'bg-green-500' :
            period.status === 'In Progress' ? 'bg-yellow-500' : 'bg-gray-300'
          }`} />
          <div>
            <h4 className="text-xs font-medium text-gray-900">{period.period}</h4>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-xxs text-gray-500">{period.transactions} filings</span>
              {period.totalAmount > 0 && (
                <span className="text-xxs font-medium text-gray-700">
                  R {period.totalAmount.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {period.status === 'Submitted' ? (
            <>
              <span className="text-xxs text-green-600">Submitted {period.submittedDate}</span>
              <button 
                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                onClick={onDownload}
                title="View"
              >
                <FiEye className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => onSubmit(period.period)}
              className={`px-3 py-1.5 rounded-lg text-xxs font-medium transition-colors ${
                period.status === 'In Progress'
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {period.status === 'In Progress' ? 'Submit Now' : 'Prepare'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Main Component
const IRP5ManagementEnhanced = ({ selectedYear }) => {
  const [activeTab, setActiveTab] = useState('certificates');
  const [selectedCertificates, setSelectedCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    employeeType: 'all',
    showGeneratedOnly: false
  });
  const [generating, setGenerating] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const { enqueueSnackbar } = useSnackbar();

  // Fetch employees
  const { data: employeesData = { users: [] }, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
    queryKey: ['employees', selectedYear],
    queryFn: async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
        return response || { users: [] };
      } catch (err) {
        enqueueSnackbar(getAxiosError(err), { variant: 'error' });
        return { users: [] };
      }
    }
  });

  const employees = employeesData.users || [];

  // Fetch existing IRP5 filings
  const { data: filingsData = { filings: [] }, refetch: refetchFilings } = useQuery({
    queryKey: ['irp5Filings', selectedYear],
    queryFn: async () => {
      try {
        const response = await API.get('/filing/filings', {
          params: { type: 'IRP5', taxYear: selectedYear }
        });
        return response || { filings: [] };
      } catch (err) {
        console.error('Error fetching filings:', err);
        return { filings: [] };
      }
    }
  });

  const existingFilings = useMemo(() => filingsData.filings || [], [filingsData.filings]);

  // Helper functions
  const getEmployeeDisplayName = (employee) => {
    if (!employee) return 'Unknown Employee';
    return employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown Employee';
  };

  const getEmployeeId = (employee) => {
    if (!employee) return 'N/A';
    return employee.employeeNumber || employee._id || 'N/A';
  };

  const getEmployeeType = (employee) => {
    if (employee.type === 'LEARNER') return 'learner';
    if (employee.employeeType === 'PERMANENT') return 'permanent';
    if (employee.employeeType === 'CONTRACT') return 'contract';
    if (employee.employmentDetails?.employmentType === 'full-time') return 'permanent';
    return 'other';
  };

  const getEmployeeSalary = (employee) => {
    if (!employee) return 0;
    return employee.employmentDetails?.salary || employee.salary || 0;
  };

  // Create map of employee IDs that have generated filings
  const employeesWithFilings = useMemo(() => {
    const filingMap = new Set();
    
    existingFilings.forEach(filing => {
      let employeeId = null;
      
      if (filing.employee) {
        employeeId = filing.employee.toString();
      } else if (filing.data && filing.data.employeeId) {
        employeeId = filing.data.employeeId.toString();
      } else if (filing.data && filing.data.employee && filing.data.employee._id) {
        employeeId = filing.data.employee._id.toString();
      }
      
      if (employeeId) {
        filingMap.add(employeeId);
      }
    });    
    return filingMap;
  }, [existingFilings]);

  const hasEmployeeFiling = (employee) => {
    if (!employee || !employee._id) return false;
    return employeesWithFilings.has(employee._id.toString());
  };

  const getEmployeeFiling = (employee) => {
    if (!employee || !employee._id || !existingFilings) return null;
    
    const employeeId = employee._id.toString();
    
    return existingFilings.find(filing => {
      if (filing.employee && filing.employee.toString() === employeeId) return true;
      if (filing.data && filing.data.employeeId && filing.data.employeeId.toString() === employeeId) return true;
      if (filing.data && filing.data.employee && filing.data.employee._id && 
          filing.data.employee._id.toString() === employeeId) return true;
      return false;
    });
  };

  const getEmployeeFinancialData = (employee) => {
    const filing = getEmployeeFiling(employee);
    if (!filing) return null;
    
    try {
      const data = filing.data || {};
      const annualTotals = data.annualTotals || {};
      
      return {
        grossIncome: annualTotals.grossIncome || 0,
        taxableIncome: annualTotals.taxableIncome || 0,
        totalPAYE: annualTotals.totalPAYE || 0,
        totalUIF: annualTotals.totalUIF || 0,
        netIncome: annualTotals.netIncome || 0
      };
    } catch (error) {
      console.error('Error parsing financial data:', error);
      return null;
    }
  };

  // Filter employees based on current tab and filters
  const filteredEmployees = useMemo(() => {
    if (!employees || !Array.isArray(employees)) return [];

    return employees.filter(employee => {
      if (!employee || !employee._id) return false;

      const displayName = getEmployeeDisplayName(employee).toLowerCase();
      const employeeId = getEmployeeId(employee).toLowerCase();
      const employeeType = getEmployeeType(employee);
      
      const matchesSearch = searchTerm === '' || 
        displayName.includes(searchTerm.toLowerCase()) || 
        employeeId.includes(searchTerm.toLowerCase());
      
      const matchesType = filters.employeeType === 'all' || employeeType === filters.employeeType;
      
      const hasFiling = hasEmployeeFiling(employee);

      if (activeTab === 'certificates') {
        return matchesSearch && matchesType && !hasFiling;
      }
      
      if (activeTab === 'manage') {
        if (filters.showGeneratedOnly) {
          return matchesSearch && matchesType && hasFiling;
        }
        return matchesSearch && matchesType;
      }
      
      return matchesSearch && matchesType;
    });
  }, [employees, searchTerm, filters, activeTab, employeesWithFilings]);

  // Counts for statistics
  const allEmployeesCount = employees.length;
  const generatedCount = useMemo(() => {
    return employees.filter(emp => hasEmployeeFiling(emp)).length;
  }, [employees, employeesWithFilings]);
  
  const pendingCount = allEmployeesCount - generatedCount;
  const completionPercentage = allEmployeesCount > 0 
    ? Math.round((generatedCount / allEmployeesCount) * 100) 
    : 0;

  // Mutations
  const generateIndividualIRP5Mutation = useMutation({
    mutationFn: async ({ employeeId, taxYear }) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/irp5/generate', { employeeId, taxYear });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    onSuccess: () => {
      enqueueSnackbar('IRP5 generated successfully!', { variant: 'success' });
      setSelectedEmployeeId(null);
      refetchFilings();
    },
    onError: (error) => {
      enqueueSnackbar(error.message, { variant: 'error' });
    }
  });

  const bulkGenerateIRP5Mutation = useMutation({
    mutationFn: async ({ employeeIds, taxYear }) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/irp5/bulk-generate', { employeeIds, taxYear });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    onSuccess: (data) => {
      const successCount = data.results?.successful?.length || 0;
      const failCount = data.results?.failed?.length || 0;
      if (failCount === 0) {
        enqueueSnackbar(`Successfully generated ${successCount} IRP5 certificates!`, { variant: 'success' });
      } else {
        enqueueSnackbar(`Generated ${successCount} IRP5s, ${failCount} failed.`, { variant: 'warning' });
      }
      setSelectedCertificates([]);
      refetchFilings();
    },
    onError: (error) => {
      enqueueSnackbar(error.message, { variant: 'error' });
    }
  });

  const downloadIRP5 = async (employee) => {
    const filing = getEmployeeFiling(employee);
    if (filing && filing._id) {
      try {
        const response = await API.get(`/filing/filings/${filing._id}`);
        downloadIrp5Pdf(response, selectedYear);
      } catch (err) {
        enqueueSnackbar(`Error downloading IRP5: ${getAxiosError(err)}`, { variant: "error" });
      }
    } else {
      enqueueSnackbar('No IRP5 certificate found for this employee', { variant: "error" });
    }
  };

  const bulkDownloadIRP5 = () => {
    if (selectedCertificates.length === 0) {
      enqueueSnackbar('Please select employees to download', { variant: "warning" });
      return;
    }
    const employeesWithFilingsToDownload = selectedCertificates
      .map(employeeId => filteredEmployees.find(emp => emp._id === employeeId))
      .filter(employee => employee && hasEmployeeFiling(employee));
    
    if (employeesWithFilingsToDownload.length === 0) {
      enqueueSnackbar('No IRP5 certificates available for download for selected employees', { variant: "warning" });
      return;
    }
    
    employeesWithFilingsToDownload.forEach(employee => downloadIRP5(employee));
    enqueueSnackbar(`Initiating download for ${employeesWithFilingsToDownload.length} IRP5 certificates`, { variant: "info" });
  };

  const emailIRP5 = (employee = null) => {
    if (employee) {
      if (!hasEmployeeFiling(employee)) {
        enqueueSnackbar('No IRP5 certificate available for this employee', { variant: "warning" });
        return;
      }
      confirmAlert({
        customUI: ({ onClose }) => (
          <ConfirmationModal
            title="Email IRP5 Certificate"
            message={`Email IRP5 certificate to ${getEmployeeDisplayName(employee)}?`}
            confirmText="Send Email"
            onConfirm={() => {
              enqueueSnackbar('IRP5 certificate emailed successfully!', { variant: "success" });
              onClose();
            }}
            onCancel={onClose}
          />
        )
      });
    } else {
      const employeesToEmail = selectedCertificates.length > 0 
        ? selectedCertificates
            .map(employeeId => filteredEmployees.find(emp => emp._id === employeeId))
            .filter(employee => employee && hasEmployeeFiling(employee))
        : filteredEmployees.filter(emp => hasEmployeeFiling(emp));
      
      const count = employeesToEmail.length;
      if (count === 0) {
        enqueueSnackbar('No IRP5 certificates available to email', { variant: "warning" });
        return;
      }
      
      confirmAlert({
        customUI: ({ onClose }) => (
          <ConfirmationModal
            title="Email IRP5 Certificates"
            message={`Email IRP5 certificates to ${count} employees?`}
            confirmText={`Send ${count} Emails`}
            onConfirm={() => {
              enqueueSnackbar(`IRP5 certificates emailed to ${count} employees!`, { variant: "success" });
              onClose();
            }}
            onCancel={onClose}
          />
        )
      });
    }
  };

  const handleGenerateIndividual = () => {
    if (!selectedEmployeeId) {
      enqueueSnackbar('Please select an employee', { variant: "warning" });
      return;
    }
    const selectedEmployee = filteredEmployees.find(emp => emp._id === selectedEmployeeId);
    if (!selectedEmployee) {
      enqueueSnackbar('Selected employee not found', { variant: "error" });
      return;
    }
    confirmAlert({
      customUI: ({ onClose }) => (
        <ConfirmationModal
          title="Generate IRP5"
          message={`Generate IRP5 certificate for ${getEmployeeDisplayName(selectedEmployee)} for ${selectedYear} tax year?`}
          confirmText="Generate Certificate"
          onConfirm={() => {
            generateIndividualIRP5Mutation.mutate({
              employeeId: selectedEmployeeId,
              taxYear: selectedYear.toString()
            });
            onClose();
          }}
          onCancel={onClose}
        />
      )
    });
  };

  const handleBulkGenerate = () => {
    const employeeIdsToGenerate = selectedCertificates.length > 0 
      ? selectedCertificates
      : filteredEmployees.map(emp => emp._id);
    
    if (employeeIdsToGenerate.length === 0) {
      enqueueSnackbar('No employees available for IRP5 generation', { variant: "info" });
      return;
    }
    
    confirmAlert({
      customUI: ({ onClose }) => (
        <ConfirmationModal
          title="Bulk Generate IRP5"
          message={`Generate IRP5 certificates for ${employeeIdsToGenerate.length} employees for ${selectedYear} tax year?`}
          confirmText={`Generate ${employeeIdsToGenerate.length} Certificates`}
          onConfirm={() => {
            bulkGenerateIRP5Mutation.mutate({
              employeeIds: employeeIdsToGenerate,
              taxYear: selectedYear.toString()
            });
            onClose();
          }}
          onCancel={onClose}
          warning={selectedCertificates.length === 0 ? "This will generate certificates for all employees without existing IRP5s." : ""}
        />
      )
    });
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCertificates(filteredEmployees.map(emp => emp._id));
    } else {
      setSelectedCertificates([]);
    }
  };

  const handleSelectEmployee = (employeeId, checked) => {
    if (checked) {
      setSelectedCertificates(prev => [...prev, employeeId]);
    } else {
      setSelectedCertificates(prev => prev.filter(id => id !== employeeId));
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setSelectedCertificates([]);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setFilters({ employeeType: 'all', showGeneratedOnly: false });
    setSelectedCertificates([]);
    setSelectedEmployeeId(null);
  };

  const isGenerating = generating || generateIndividualIRP5Mutation.isLoading || bulkGenerateIRP5Mutation.isLoading;
  const selectedEmployee = selectedEmployeeId ? filteredEmployees.find(e => e._id === selectedEmployeeId) : null;

  // Generate reconciliation periods
  const reconciliationPeriods = useMemo(() => {
    const periods = [];
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    for (let month = 1; month <= 12; month++) {
      const periodName = new Date(currentYear, month - 1).toLocaleString('default', { month: 'long' }) + ` ${currentYear}`;
      const hasFiling = existingFilings.some(filing => {
        const filingDate = new Date(filing.createdAt);
        return filingDate.getMonth() === month - 1 && filingDate.getFullYear() === currentYear;
      });
      
      periods.push({
        period: periodName,
        status: hasFiling ? 'Submitted' : 'Pending',
        submittedDate: hasFiling ? new Date().toISOString().split('T')[0] : null,
        transactions: hasFiling ? 1 : 0,
        totalAmount: hasFiling ? 10000 : 0
      });
    }
    
    periods.push({
      period: `Annual ${currentYear}`,
      status: 'Pending',
      submittedDate: null,
      transactions: 0,
      totalAmount: 0
    });
    
    return periods;
  }, [existingFilings]);

  // SARS codes
  const sarsCodes = useMemo(() => {
    const codes = [
      { code: '3601', description: 'Remuneration', category: 'Earnings', amount: 0 },
      { code: '3616', description: 'Travel Allowance', category: 'Allowance', amount: 0 },
      { code: '3702', description: 'Pension Fund', category: 'Deduction', amount: 0 },
      { code: '3802', description: 'Medical Aid', category: 'Deduction', amount: 0 },
      { code: '4001', description: 'Tax Deducted', category: 'PAYE', amount: 0 },
    ];
    
    existingFilings.forEach(filing => {
      if (filing.data?.annualTotals) {
        const totals = filing.data.annualTotals;
        codes[0].amount += totals.grossIncome || 0;
        codes[4].amount += totals.totalPAYE || 0;
      }
    });
    
    return codes;
  }, [existingFilings]);

  const calculateTotals = () => {
    let totalGross = 0;
    let totalPAYE = 0;
    let totalUIF = 0;
    let totalNet = 0;
    
    existingFilings.forEach(filing => {
      if (filing.data?.annualTotals) {
        const totals = filing.data.annualTotals;
        totalGross += totals.grossIncome || 0;
        totalPAYE += totals.totalPAYE || 0;
        totalUIF += totals.totalUIF || 0;
        totalNet += totals.netIncome || 0;
      }
    });
    
    return { totalGross, totalPAYE, totalUIF, totalNet };
  };

  const totals = calculateTotals();

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gray-50 p-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-5">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 p-4 shadow-lg">
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
            
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <FiFileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    IRP5 Certificate Management
                    <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs">
                      Tax Year {selectedYear}
                    </span>
                  </h2>
                  <p className="text-xxs text-green-100">Generate and manage IRP5 tax certificates</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                  <p className="text-xxs text-white">
                    <span className="font-semibold">{generatedCount}</span> Generated
                  </p>
                </div>
                <div className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                  <p className="text-xxs text-white">
                    <span className="font-semibold">{pendingCount}</span> Pending
                  </p>
                </div>
                <button 
                  onClick={() => {
                    refetchEmployees();
                    refetchFilings();
                    enqueueSnackbar('Data refreshed', { variant: 'info' });
                  }}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg backdrop-blur-sm transition-colors"
                >
                  <FiRefreshCw className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <StatCard 
            icon={FiUsers} 
            label="Total Employees" 
            value={allEmployeesCount} 
            color="blue"
          />
          <StatCard 
            icon={FiCheckCircle} 
            label="Generated" 
            value={generatedCount} 
            color="green"
          />
          <StatCard 
            icon={FiAlertCircle} 
            label="Pending" 
            value={pendingCount} 
            color="yellow"
          />
          <StatCard 
            icon={FiTrendingUp} 
            label="Completion" 
            value={`${completionPercentage}%`} 
            color="purple"
            subtitle={`${generatedCount} of ${allEmployeesCount}`}
          />
        </motion.div>

        {/* Tabs */}
        <motion.div variants={itemVariants} className="border-b border-gray-200 mb-4">
          <nav className="flex space-x-4">
            {[
              { id: 'certificates', label: 'Generation', icon: FiFileText, count: pendingCount },
              { id: 'manage', label: 'Manage', icon: FiEye, count: generatedCount },
              { id: 'reconciliation', label: 'Reconciliation', icon: FiDatabase, count: null }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-2 px-1 text-xs font-medium border-b-2 transition-all flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== null && (
                  <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xxs ${
                    activeTab === tab.id
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500"
                  />
                )}
              </button>
            ))}
          </nav>
        </motion.div>

        {/* Search and Filters */}
        <motion.div variants={itemVariants} className="mb-4">
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filters={filters}
            onFilterChange={handleFilterChange}
            onClear={clearAllFilters}
          />
        </motion.div>

        {/* Main Content */}
        {activeTab === 'certificates' && (
          <CertificateGenerationSection
            employees={filteredEmployees}
            selectedEmployeeId={selectedEmployeeId}
            selectedCertificates={selectedCertificates}
            onSelectEmployee={setSelectedEmployeeId}
            onSelectAll={handleSelectAll}
            onSelectCertificate={handleSelectEmployee}
            onGenerateIndividual={handleGenerateIndividual}
            onBulkGenerate={handleBulkGenerate}
            isLoading={employeesLoading || isGenerating}
            selectedYear={selectedYear}
            getEmployeeDisplayName={getEmployeeDisplayName}
            getEmployeeId={getEmployeeId}
            getEmployeeType={getEmployeeType}
            getEmployeeSalary={getEmployeeSalary}
            hasEmployeeFiling={hasEmployeeFiling}
          />
        )}

        {activeTab === 'manage' && (
          <ManageCertificatesSection
            employees={filteredEmployees}
            selectedCertificates={selectedCertificates}
            onSelectAll={handleSelectAll}
            onSelectCertificate={handleSelectEmployee}
            onDownload={downloadIRP5}
            onBulkDownload={bulkDownloadIRP5}
            onEmail={emailIRP5}
            onRefresh={refetchFilings}
            isLoading={employeesLoading}
            selectedYear={selectedYear}
            getEmployeeDisplayName={getEmployeeDisplayName}
            getEmployeeId={getEmployeeId}
            hasEmployeeFiling={hasEmployeeFiling}
            getEmployeeFinancialData={getEmployeeFinancialData}
            getEmployeeFiling={getEmployeeFiling}
            generatedCount={generatedCount}
            allEmployeesCount={allEmployeesCount}
            completionPercentage={completionPercentage}
          />
        )}

        {activeTab === 'reconciliation' && (
          <ReconciliationSection
            reconciliationPeriods={reconciliationPeriods}
            sarsCodes={sarsCodes}
            totals={totals}
            existingFilings={existingFilings}
            onDownload={() => {}}
            onExportToEasyFile={() => {
              enqueueSnackbar('Exporting to e@syFile format...', { variant: 'info' });
            }}
            onSubmitReconciliation={(period) => {
              enqueueSnackbar(`Submitting ${period} reconciliation...`, { variant: 'info' });
            }}
          />
        )}

        {/* Data Accuracy Warning */}
        <motion.div variants={itemVariants} className="mt-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <div className="p-1.5 bg-amber-100 rounded-lg shrink-0">
                <FiAlertCircle className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <h4 className="text-xs font-medium text-amber-800">Data Accuracy Required</h4>
                <p className="text-xxs text-amber-700 mt-0.5">
                  Ensure all earnings, deductions, and fringe benefits are correctly mapped to SARS source codes before generating certificates.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// Certificate Generation Section
const CertificateGenerationSection = ({
  employees,
  selectedEmployeeId,
  selectedCertificates,
  onSelectEmployee,
  onSelectAll,
  onSelectCertificate,
  onGenerateIndividual,
  onBulkGenerate,
  isLoading,
  selectedYear,
  getEmployeeDisplayName,
  getEmployeeId,
  getEmployeeType,
  getEmployeeSalary
}) => {
  const selectedEmployee = selectedEmployeeId ? employees.find(e => e._id === selectedEmployeeId) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Left Column - Employee List */}
      <div className="lg:col-span-2">
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                  <FiFileText className="w-4 h-4 text-green-600" />
                  Generate IRP5 Certificates
                </h3>
                <p className="text-xxs text-gray-500 mt-0.5">
                  {employees.length} employee(s) need certificates
                </p>
              </div>
              {employees.length > 0 && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedCertificates.length === employees.length && employees.length > 0}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                  />
                  <span className="text-xxs text-gray-600">Select All ({employees.length})</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-green-500 border-t-transparent mx-auto"></div>
                <p className="mt-3 text-xs text-gray-500">Loading employees...</p>
              </div>
            ) : employees.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 border border-dashed border-gray-200 rounded-lg"
              >
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                  <FiCheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-xs font-medium text-gray-700">All certificates generated</p>
                <p className="text-xxs text-gray-400 mt-1">No pending employees found</p>
              </motion.div>
            ) : (
              <div className="space-y-2">
                {employees.map((employee) => (
                  <EmployeeCard
                    key={employee._id}
                    employee={employee}
                    isSelected={selectedCertificates.includes(employee._id)}
                    isSelectedForGeneration={selectedEmployeeId === employee._id}
                    onSelect={onSelectCertificate}
                    onSelectForGeneration={onSelectEmployee}
                    getEmployeeDisplayName={getEmployeeDisplayName}
                    getEmployeeId={getEmployeeId}
                    getEmployeeType={getEmployeeType}
                    getEmployeeSalary={getEmployeeSalary}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Right Column - Actions */}
      <div className="space-y-3">
        {/* Individual Generation */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
            <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
              <FiUser className="w-4 h-4 text-green-600" />
              Individual Generation
            </h3>
          </div>
          <div className="p-4 space-y-3">
            <div className="space-y-1.5">
              <label className="block text-xxs font-medium text-gray-600 uppercase tracking-wider">
                Select Employee
              </label>
              <select
                value={selectedEmployeeId || ''}
                onChange={(e) => onSelectEmployee(e.target.value)}
                className="block w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-gray-50"
                disabled={isLoading || employees.length === 0}
              >
                <option value="">Choose an employee...</option>
                {employees.map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {getEmployeeDisplayName(employee)} - {getEmployeeId(employee)}
                  </option>
                ))}
              </select>
            </div>

            {selectedEmployee && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-200 rounded-lg p-3"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1 bg-white rounded-lg">
                    <FiUser className="w-3 h-3 text-green-600" />
                  </div>
                  <h4 className="text-xxs font-medium text-green-800">Selected Employee</h4>
                </div>
                <p className="text-xs font-medium text-green-900">{getEmployeeDisplayName(selectedEmployee)}</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <p className="text-xxs text-green-600">Employee ID</p>
                    <p className="text-xxs font-medium text-green-800">{getEmployeeId(selectedEmployee)}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-green-600">Monthly Salary</p>
                    <p className="text-xxs font-medium text-green-800">
                      R {getEmployeeSalary(selectedEmployee).toLocaleString()}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            <button
              onClick={onGenerateIndividual}
              disabled={!selectedEmployeeId || isLoading}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-xxs font-medium hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent"></div>
                  Generating...
                </>
              ) : (
                <>
                  <FiFileText className="w-3.5 h-3.5" />
                  Generate Certificate
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Bulk Generation */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
            <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
              <FiUsers className="w-4 h-4 text-green-600" />
              Bulk Generation
            </h3>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xxs text-gray-600">Selected Employees</span>
              <span className="text-xs font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full">
                {selectedCertificates.length}
              </span>
            </div>
            
            <button
              onClick={onBulkGenerate}
              disabled={isLoading || employees.length === 0}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg text-xxs font-medium hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent"></div>
                  Generating...
                </>
              ) : (
                <>
                  <FiFileText className="w-3.5 h-3.5" />
                  Generate {selectedCertificates.length > 0 ? selectedCertificates.length : employees.length} Certificates
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5 text-xxs text-gray-400">
              <FiInfo className="w-3 h-3" />
              <span>
                {selectedCertificates.length === 0
                  ? 'Will generate for all pending employees'
                  : 'Will generate for selected only'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Manage Certificates Section
const ManageCertificatesSection = ({
  employees,
  selectedCertificates,
  onSelectAll,
  onSelectCertificate,
  onDownload,
  onBulkDownload,
  onEmail,
  onRefresh,
  isLoading,
  selectedYear,
  getEmployeeDisplayName,
  getEmployeeId,
  hasEmployeeFiling,
  getEmployeeFinancialData,
  getEmployeeFiling,
  generatedCount,
  allEmployeesCount,
  completionPercentage
}) => {
  return (
    <div className="space-y-4">
      {/* Stats Summary */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xxs text-gray-500">Generated</p>
              <p className="text-lg font-bold text-gray-900">{generatedCount}</p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <FiCheckCircle className="w-4 h-4 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xxs text-gray-500">Pending</p>
              <p className="text-lg font-bold text-gray-900">{allEmployeesCount - generatedCount}</p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiAlertCircle className="w-4 h-4 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xxs text-gray-500">Total</p>
              <p className="text-lg font-bold text-gray-900">{allEmployeesCount}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiUsers className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xxs text-gray-500">Complete</p>
              <p className="text-lg font-bold text-gray-900">{completionPercentage}%</p>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiTrendingUp className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Certificate List */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                <FiFileText className="w-4 h-4 text-green-600" />
                IRP5 Certificates - Tax Year {selectedYear}
              </h3>
              <p className="text-xxs text-gray-500 mt-0.5">{employees.length} employee(s) in current view</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedCertificates.length === employees.length && employees.length > 0}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                />
                <span className="text-xxs text-gray-600">Select All</span>
              </div>
              <button
                onClick={onRefresh}
                className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Refresh"
              >
                <FiRefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-green-500 border-t-transparent mx-auto"></div>
              <p className="mt-3 text-xs text-gray-500">Loading certificates...</p>
            </div>
          ) : employees.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8 border border-dashed border-gray-200 rounded-lg"
            >
              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <FiFileText className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-xs font-medium text-gray-700">No employees found</p>
              <p className="text-xxs text-gray-400 mt-1">Try adjusting your filters</p>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">
                      <input type="checkbox" className="rounded border-gray-300 w-3.5 h-3.5" />
                    </th>
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">Financial Summary</th>
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-3 py-2 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {employees.map((employee) => {
                    const hasFiling = hasEmployeeFiling(employee);
                    const financialData = getEmployeeFinancialData(employee);
                    const filing = getEmployeeFiling(employee);

                    return (
                      <EmployeeRow
                        key={employee._id}
                        employee={employee}
                        isSelected={selectedCertificates.includes(employee._id)}
                        onSelect={onSelectCertificate}
                        hasFiling={hasFiling}
                        financialData={financialData}
                        filing={filing}
                        onDownload={onDownload}
                        onEmail={onEmail}
                        getEmployeeDisplayName={getEmployeeDisplayName}
                        getEmployeeId={getEmployeeId}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        <AnimatePresence>
          {selectedCertificates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="px-4 py-3 border-t border-gray-200 bg-gray-50/80"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-700">
                  {selectedCertificates.length} employee(s) selected
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={onBulkDownload}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xxs font-medium text-gray-600 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all"
                  >
                    <FiDownload className="w-3.5 h-3.5" />
                    Download
                  </button>
                  <button
                    onClick={() => onEmail()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xxs font-medium text-gray-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
                  >
                    <FiMail className="w-3.5 h-3.5" />
                    Email
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

// Reconciliation Section
const ReconciliationSection = ({ 
  reconciliationPeriods, 
  sarsCodes,
  totals,
  onDownload,
  onExportToEasyFile,
  onSubmitReconciliation 
}) => {
  return (
    <div className="space-y-4">
      {/* EMP501 Summary */}
      <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <h3 className="text-xs font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <FiDatabase className="w-4 h-4 text-green-600" />
          Employer Reconciliation (EMP501) Summary
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{reconciliationPeriods.length}</div>
            <div className="text-xxs text-gray-500">Periods</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">R {totals.totalGross.toLocaleString()}</div>
            <div className="text-xxs text-gray-500">Total Gross</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">R {totals.totalPAYE.toLocaleString()}</div>
            <div className="text-xxs text-gray-500">Total PAYE</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">R {totals.totalNet.toLocaleString()}</div>
            <div className="text-xxs text-gray-500">Total Net</div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column - Periods */}
        <div className="lg:col-span-2">
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                  <FiCalendar className="w-4 h-4 text-green-600" />
                  Monthly Reconciliation Periods
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={onExportToEasyFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xxs font-medium hover:bg-green-700 transition-all shadow-sm"
                  >
                    <TbFileExport className="w-3.5 h-3.5" />
                    Export e@syFile
                  </button>
                  <button className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xxs font-medium text-gray-600 hover:bg-gray-50 transition-all">
                    <TbFileImport className="w-3.5 h-3.5" />
                    Import CSV
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="space-y-2">
                {reconciliationPeriods.map((period) => (
                  <PeriodRow
                    key={period.period}
                    period={period}
                    onDownload={onDownload}
                    onSubmit={onSubmitReconciliation}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* SARS Codes */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
              <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                <FiShield className="w-4 h-4 text-green-600" />
                SARS Source Codes
              </h3>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {sarsCodes.map((code) => (
                  <div key={code.code} className="flex justify-between items-center border-b border-gray-100 pb-2 last:border-0">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xxs font-mono bg-gray-100 px-1.5 py-0.5 rounded">{code.code}</span>
                        <span className="text-xxs text-gray-500">{code.category}</span>
                      </div>
                      <p className="text-xs text-gray-700 mt-0.5">{code.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-semibold text-gray-900">
                        R {code.amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Filing Tools */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50/50">
              <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
                <FiPieChart className="w-4 h-4 text-green-600" />
                Filing Tools
              </h3>
            </div>
            <div className="p-4 space-y-2">
              <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-lg text-xxs font-medium hover:bg-green-700 transition-all shadow-sm">
                <FiCheckCircle className="w-3.5 h-3.5" />
                Run Validation
              </button>
              
              <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-green-600 text-green-600 rounded-lg text-xxs font-medium hover:bg-green-50 transition-all">
                <FiUpload className="w-3.5 h-3.5" />
                Submit to SARS
              </button>
              
              <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-600 rounded-lg text-xxs font-medium hover:bg-gray-50 transition-all">
                <FiPrinter className="w-3.5 h-3.5" />
                Print EMP501 Form
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default IRP5ManagementEnhanced;