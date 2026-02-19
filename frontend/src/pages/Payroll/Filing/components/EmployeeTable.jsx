import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DocumentArrowDownIcon, 
  EnvelopeIcon, 
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  UserIcon,
  IdentificationIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import StatusBadge from './StatusBadge';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2
    }
  }
};

// Grid Card Component
const EmployeeGridCard = ({ 
  employee, 
  isSelected, 
  onSelect, 
  status, 
  hasFiling,
  selectedYear,
  getEmployeeDisplayName,
  getEmployeeId,
  showStatus
}) => {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className={`relative p-3 rounded-xl border-2 transition-all duration-200 ${
        isSelected 
          ? 'border-green-500 bg-gradient-to-br from-green-50/50 to-transparent shadow-md' 
          : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
      }`}
    >
      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute top-2 right-2">
          <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircleIcon className="w-3 h-3 text-white" />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelect(employee._id, e.target.checked)}
            className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500 focus:ring-1"
          />
          {showStatus && (
            <StatusBadge status={hasFiling ? 'generated' : 'pending'} />
          )}
        </div>
      </div>

      {/* Employee Avatar/Initials */}
      <div className="flex items-center gap-2 mb-2">
        <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${
          isSelected ? 'bg-green-100' : 'bg-gray-100'
        }`}>
          <span className={`text-xs font-semibold ${
            isSelected ? 'text-green-700' : 'text-gray-600'
          }`}>
            {getEmployeeDisplayName?.(employee)?.split(' ').map(n => n.charAt(0)).join('').slice(0, 2).toUpperCase() || 'EM'}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-xs font-semibold text-gray-900 truncate">
            {getEmployeeDisplayName ? getEmployeeDisplayName(employee) : 
              `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 
              'Unknown Employee'}
          </h4>
        </div>
      </div>

      {/* Employee Details */}
      <div className="space-y-1.5 mb-3">
        {getEmployeeId && getEmployeeId(employee) && (
          <div className="flex items-center gap-1.5 text-xxs text-gray-500">
            <IdentificationIcon className="w-3 h-3" />
            <span className="truncate">ID: {getEmployeeId(employee)}</span>
          </div>
        )}
        {employee.taxNumber && (
          <div className="flex items-center gap-1.5 text-xxs text-gray-500">
            <CurrencyDollarIcon className="w-3 h-3" />
            <span className="truncate">Tax: {employee.taxNumber}</span>
          </div>
        )}
        {employee.personalDetails?.idNumber && (
          <div className="flex items-center gap-1.5 text-xxs text-gray-500">
            <UserIcon className="w-3 h-3" />
            <span className="truncate">ID No: {employee.personalDetails.idNumber}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-1">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
          disabled={!hasFiling}
          className="flex flex-col items-center justify-center p-1.5 text-xxs font-medium rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-gray-50 text-gray-600 hover:bg-gray-100"
          title="Download IRP5"
        >
          <DocumentArrowDownIcon className="w-3.5 h-3.5 mb-0.5" />
          <span>Download</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {/* Email functionality */}}
          disabled={!hasFiling}
          className="flex flex-col items-center justify-center p-1.5 text-xxs font-medium rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-gray-50 text-gray-600 hover:bg-gray-100"
          title="Email IRP5"
        >
          <EnvelopeIcon className="w-3.5 h-3.5 mb-0.5" />
          <span>Email</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {/* View details */}}
          className="flex flex-col items-center justify-center p-1.5 text-xxs font-medium rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
          title="View Details"
        >
          <EyeIcon className="w-3.5 h-3.5 mb-0.5" />
          <span>View</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

// List Row Component
const EmployeeListRow = ({ 
  employee, 
  isSelected, 
  onSelect, 
  hasFiling,
  selectedYear,
  getEmployeeDisplayName,
  getEmployeeId,
  showStatus
}) => {
  return (
    <motion.div
      variants={itemVariants}
      className={`flex items-center p-2.5 rounded-lg border transition-all duration-200 ${
        isSelected
          ? 'border-green-500 bg-green-50/50 shadow-sm' 
          : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
      }`}
    >
      <input
        type="checkbox"
        checked={isSelected}
        onChange={(e) => onSelect(employee._id, e.target.checked)}
        className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500 focus:ring-1 shrink-0"
      />
      
      <div className="ml-2 flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className={`shrink-0 w-6 h-6 rounded flex items-center justify-center ${
            isSelected ? 'bg-green-100' : 'bg-gray-100'
          }`}>
            <span className={`text-xxs font-semibold ${
              isSelected ? 'text-green-700' : 'text-gray-600'
            }`}>
              {getEmployeeDisplayName?.(employee)?.split(' ').map(n => n.charAt(0)).join('').slice(0, 2).toUpperCase() || 'EM'}
            </span>
          </div>
          
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-900 truncate">
                {getEmployeeDisplayName ? getEmployeeDisplayName(employee) : 
                  `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 
                  'Unknown Employee'}
              </span>
              {showStatus && (
                <StatusBadge status={hasFiling ? 'generated' : 'pending'} />
              )}
            </div>
            
            <div className="flex items-center gap-3 mt-0.5">
              {getEmployeeId && getEmployeeId(employee) && (
                <span className="text-xxs text-gray-500 flex items-center gap-1">
                  <IdentificationIcon className="w-2.5 h-2.5" />
                  {getEmployeeId(employee)}
                </span>
              )}
              {employee.taxNumber && (
                <span className="text-xxs text-gray-500 flex items-center gap-1">
                  <CurrencyDollarIcon className="w-2.5 h-2.5" />
                  Tax: {employee.taxNumber}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 ml-2 shrink-0">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
          disabled={!hasFiling}
          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          title="Download IRP5"
        >
          <DocumentArrowDownIcon className="w-3.5 h-3.5" />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {/* Email functionality */}}
          disabled={!hasFiling}
          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          title="Email IRP5"
        >
          <EnvelopeIcon className="w-3.5 h-3.5" />
        </motion.button>
      </div>
    </motion.div>
  );
};

// Select All Header Component
const SelectAllHeader = ({ allSelected, someSelected, onSelectAll, total, selectedCount }) => (
  <div className="flex items-center p-3 bg-white rounded-lg border border-gray-200 shadow-sm mb-3">
    <div className="relative">
      <input
        type="checkbox"
        checked={allSelected}
        ref={input => {
          if (input) {
            input.indeterminate = someSelected;
          }
        }}
        onChange={(e) => onSelectAll(e.target.checked)}
        className="w-3.5 h-3.5 text-green-600 rounded border-gray-300 focus:ring-green-500 focus:ring-1"
      />
    </div>
    <span className="ml-2 text-xs font-medium text-gray-700">
      Select All Employees
    </span>
    <span className="ml-1 text-xxs text-gray-500">
      ({total})
    </span>
    <span className="ml-auto text-xxs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
      {selectedCount} selected
    </span>
  </div>
);

// Empty State Component
const EmptyState = () => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200"
  >
    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
      <UserIcon className="w-5 h-5 text-gray-400" />
    </div>
    <p className="text-xs font-medium text-gray-600">No employees found</p>
    <p className="text-xxs text-gray-400 mt-1">Try adjusting your filters</p>
  </motion.div>
);

// Loading State Component
const LoadingState = () => (
  <div className="flex justify-center items-center h-32">
    <div className="relative">
      <div className="animate-spin rounded-full h-6 w-6 border-2 border-green-500 border-t-transparent"></div>
    </div>
  </div>
);

const EmployeeSelectionTable = ({ 
  employees, 
  selectedEmployees, 
  onSelectAll, 
  onSelectEmployee, 
  loading,
  existingFilings,
  selectedYear,
  viewMode = 'list',
  getEmployeeDisplayName,
  getEmployeeId,
  showStatus = false,
  hasEmployeeFiling
}) => {
  const allSelected = employees.length > 0 && selectedEmployees.length === employees.length;
  const someSelected = selectedEmployees.length > 0 && !allSelected;

  const getEmployeeFilingStatus = (employeeId) => {
    const filing = existingFilings?.find(f => 
      f.employee === employeeId && f.taxYear === selectedYear.toString()
    );
    return filing ? filing.status : 'not-generated';
  };

  if (loading) {
    return <LoadingState />;
  }

  if (employees.length === 0) {
    return <EmptyState />;
  }

  const commonProps = {
    selectedYear,
    getEmployeeDisplayName,
    getEmployeeId,
    showStatus,
    onSelect: onSelectEmployee
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={`bg-gray-50 rounded-xl p-3 ${viewMode === 'list' ? 'max-h-96 overflow-y-auto' : ''}`}
    >
      {/* Select All Header */}
      <SelectAllHeader
        allSelected={allSelected}
        someSelected={someSelected}
        onSelectAll={onSelectAll}
        total={employees.length}
        selectedCount={selectedEmployees.length}
      />

      {/* Employee List/Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {employees.map(employee => {
            const status = getEmployeeFilingStatus(employee._id);
            const isSelected = selectedEmployees.includes(employee._id);
            const hasFiling = hasEmployeeFiling ? hasEmployeeFiling(employee) : false;
            
            return (
              <EmployeeGridCard
                key={employee._id}
                employee={employee}
                isSelected={isSelected}
                status={status}
                hasFiling={hasFiling}
                {...commonProps}
              />
            );
          })}
        </div>
      ) : (
        <div className="space-y-1.5">
          {employees.map(employee => {
            const isSelected = selectedEmployees.includes(employee._id);
            const hasFiling = hasEmployeeFiling ? hasEmployeeFiling(employee) : false;
            
            return (
              <EmployeeListRow
                key={employee._id}
                employee={employee}
                isSelected={isSelected}
                hasFiling={hasFiling}
                {...commonProps}
              />
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default EmployeeSelectionTable;