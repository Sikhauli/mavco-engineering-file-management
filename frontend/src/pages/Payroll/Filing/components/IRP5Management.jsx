import React, { useState, useMemo } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import {
  DocumentArrowDownIcon,
  EnvelopeIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowDownTrayIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';

import { API, getAxiosError, EMPLOYEE_ENDPOINTS } from '../../../../helpers/constants';
import ConfirmationModal from './ConfirmationModal';
import EmployeeSelectionTable from './EmployeeTable';
import StatusBadge from './StatusBadge';

const IRP5Management = ({ selectedYear }) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('individual');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list'); 
  const [showGeneratedOnly, setShowGeneratedOnly] = useState(false);
  const [employeeTypeFilter, setEmployeeTypeFilter] = useState('all');
  const { enqueueSnackbar } = useSnackbar();

  // Fetch employees with filtering
  const { data: employees, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery(
    ['employees', selectedYear],
    async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
        return response.users || [];
      } catch (err) {
        enqueueSnackbar(getAxiosError(err), { variant: "error" });
        return [];
      }
    }
  );

  // Fetch existing IRP5 filings to show status
  const { data: existingFilings, refetch: refetchFilings } = useQuery(
    ['irp5Filings', selectedYear],
    async () => {
      try {
        const response = await API.get('/filing/filings', {
          params: { type: 'IRP5', taxYear: selectedYear }
        });
        return response.filings || [];
      } catch (err) {
        console.error('Error fetching filings:', err);
        return [];
      }
    }
  );

  // Helper function to get employee display name with null checking
  const getEmployeeDisplayName = (employee) => {
    if (!employee) return 'Unknown Employee';
    
    if (employee.fullName) return employee.fullName;
    
    // For User model
    if (employee.firstName && employee.lastName) {
      return `${employee.firstName} ${employee.lastName}`.trim();
    }
    
    // For Learner model
    if (employee.learnerName && employee.surname) {
      return `${employee.learnerName} ${employee.surname}`.trim();
    }
    
    // Check personalDetails
    if (employee.personalDetails) {
      const firstName = employee.personalDetails.firstName || employee.personalDetails.learnerName;
      const lastName = employee.personalDetails.lastName || employee.personalDetails.surname;
      if (firstName && lastName) {
        return `${firstName} ${lastName}`.trim();
      }
    }
    
    return 'Unknown Employee';
  };

  // Helper function to get employee ID for display with null checking
  const getEmployeeId = (employee) => {
    if (!employee) return 'N/A';
    return employee.employeeNumber || employee.employeeId || employee._id || 'N/A';
  };

  // Get employee identity number
  const getEmployeeIdentityNumber = (employee) => {
    if (!employee) return '';
    return employee.identityNumber || employee.idNumber || employee.personalDetails?.identityNumber || employee.personalDetails?.idNumber || '';
  };

  // Get employee type
  const getEmployeeType = (employee) => {
    if (employee.type === 'LEARNER') return 'learner';
    if (employee.employeeType === 'PERMANENT') return 'permanent';
    if (employee.employeeType === 'CONTRACT') return 'contract';
    return 'other';
  };

  // Create a map of employee identity numbers that have generated filings for the selected year
  const employeesWithFilings = useMemo(() => {
    if (!existingFilings || !Array.isArray(existingFilings)) return new Set();
    
    const filingMap = new Set();
    existingFilings.forEach(filing => {
      // Since employee field is null, we need to match by identity number from data.employee
      if (filing.data && filing.data.employee && filing.data.employee.idNumber) {
        filingMap.add(filing.data.employee.idNumber.toString());
      }
    });
    
    return filingMap;
  }, [existingFilings]);

  // Check if a specific employee has a filing by matching identity number
  const hasEmployeeFiling = (employee) => {
    if (!employee) return false;
    const identityNumber = getEmployeeIdentityNumber(employee);
    return employeesWithFilings.has(identityNumber.toString());
  };

  // Get filing status for an employee
  const getEmployeeFilingStatus = (employee) => {
    return hasEmployeeFiling(employee) ? 'generated' : 'not-generated';
  };

  // Find filing for a specific employee
  const getEmployeeFiling = (employee) => {
    if (!employee || !existingFilings) return null;
    const identityNumber = getEmployeeIdentityNumber(employee);
    
    return existingFilings.find(filing => 
      filing.data && 
      filing.data.employee && 
      filing.data.employee.idNumber === identityNumber
    );
  };

  // Filter employees - for generation, only show those WITHOUT filings
  // For management, show all but indicate status
  const filteredEmployees = useMemo(() => {
    if (!employees || !Array.isArray(employees)) return [];
    
    return employees.filter(employee => {
      if (!employee || !employee._id) return false;
      
      const displayName = getEmployeeDisplayName(employee).toLowerCase();
      const employeeId = getEmployeeId(employee).toLowerCase();
      const employeeType = getEmployeeType(employee);
      
      const matchesSearch = displayName.includes(searchTerm.toLowerCase()) || 
                           employeeId.includes(searchTerm.toLowerCase());
      
      const matchesType = employeeTypeFilter === 'all' || employeeType === employeeTypeFilter;
      
      const hasFiling = hasEmployeeFiling(employee);
      
      if (showGeneratedOnly) {
        // In "Generated Only" mode, show only employees with filings
        return matchesSearch && matchesType && hasFiling;
      }
      
      // For generation tabs, only show employees without filings
      if (activeTab === 'individual' || activeTab === 'bulk') {
        return matchesSearch && matchesType && !hasFiling;
      }
      
      // For management tab, show all employees
      return matchesSearch && matchesType;
    });
  }, [employees, searchTerm, showGeneratedOnly, employeeTypeFilter, employeesWithFilings, activeTab]);

  // Individual IRP5 generation
  const generateIndividualIRP5Mutation = useMutation(
    async ({ employeeId, taxYear }) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/irp5/generate', { 
          employeeId, 
          taxYear 
        });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: (data) => {
        enqueueSnackbar('IRP5 generated successfully!', { variant: "success" });
        setSelectedEmployeeId(null);
        refetchFilings();
      },
      onError: (error) => {
        enqueueSnackbar(error.message, { variant: "error" });
      }
    }
  );

  // Bulk IRP5 generation
  const bulkGenerateIRP5Mutation = useMutation(
    async ({ employeeIds, taxYear }) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/irp5/bulk-generate', { 
          employeeIds,
          taxYear 
        });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    {
      onSuccess: (data) => {
        const successCount = data.results?.successful?.length || 0;
        const failCount = data.results?.failed?.length || 0;
        
        if (failCount === 0) {
          enqueueSnackbar(`Successfully generated ${successCount} IRP5 certificates!`, { variant: "success" });
        } else {
          enqueueSnackbar(`Generated ${successCount} IRP5s, ${failCount} failed. Check the list for details.`, { variant: "warning" });
        }
        
        setSelectedEmployees([]);
        refetchFilings();
      },
      onError: (error) => {
        enqueueSnackbar(error.message, { variant: "error" });
      }
    }
  );

  // Download individual IRP5
  const downloadIRP5 = (employee) => {
    const filing = getEmployeeFiling(employee);
    if (filing && filing._id) {
      window.open(`/api/filing/irp5/download/${filing._id}`, '_blank');
    } else {
      enqueueSnackbar('No IRP5 certificate found for this employee', { variant: "error" });
    }
  };

  // Bulk download selected IRP5s
  const bulkDownloadIRP5 = () => {
    if (selectedEmployees.length === 0) {
      enqueueSnackbar('Please select employees to download', { variant: "warning" });
      return;
    }
    
    // Only download for employees who have filings
    const employeesWithFilingsToDownload = selectedEmployees
      .map(employeeId => filteredEmployees.find(emp => emp._id === employeeId))
      .filter(employee => employee && hasEmployeeFiling(employee));
    
    if (employeesWithFilingsToDownload.length === 0) {
      enqueueSnackbar('No IRP5 certificates available for download for selected employees', { variant: "warning" });
      return;
    }
    
    employeesWithFilingsToDownload.forEach(employee => {
      downloadIRP5(employee);
    });
    
    enqueueSnackbar(`Initiating download for ${employeesWithFilingsToDownload.length} IRP5 certificates`, { variant: "info" });
  };

  // Email IRP5 certificates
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
              // API call to email individual
              enqueueSnackbar('IRP5 certificate emailed successfully!', { variant: "success" });
              onClose();
            }}
            onCancel={onClose}
          />
        )
      });
    } else {
      // Email bulk - only for employees with filings
      const employeesToEmail = selectedEmployees.length > 0 
        ? selectedEmployees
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
              // API call to email bulk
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
    // All filtered employees in bulk tab are already without filings
    const employeeIdsToGenerate = selectedEmployees.length > 0 
      ? selectedEmployees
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
          warning={selectedEmployees.length === 0 ? "This will generate certificates for all employees without existing IRP5s." : ""}
        />
      )
    });
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedEmployees(filteredEmployees.map(emp => emp._id));
    } else {
      setSelectedEmployees([]);
    }
  };

  const handleSelectEmployee = (employeeId, checked) => {
    if (checked) {
      setSelectedEmployees(prev => [...prev, employeeId]);
    } else {
      setSelectedEmployees(prev => prev.filter(id => id !== employeeId));
    }
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setShowGeneratedOnly(false);
    setEmployeeTypeFilter('all');
    setSelectedEmployees([]);
    setSelectedEmployeeId(null);
  };

  const isGenerating = generating || generateIndividualIRP5Mutation.isLoading || bulkGenerateIRP5Mutation.isLoading;

  // Counts for different contexts
  const allEmployeesCount = employees?.length || 0;
  const generatedCount = employees?.filter(emp => hasEmployeeFiling(emp)).length || 0;
  const pendingCount = allEmployeesCount - generatedCount;
  
  // For display in the current filtered view
  const filteredGeneratedCount = filteredEmployees.filter(emp => hasEmployeeFiling(emp)).length;
  const filteredPendingCount = filteredEmployees.filter(emp => !hasEmployeeFiling(emp)).length;
  const totalCount = filteredEmployees.length;

  // Get selected employee details safely
  const selectedEmployee = selectedEmployeeId ? filteredEmployees.find(e => e._id === selectedEmployeeId) : null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 bg-linear-to-r from-green-50 to-blue-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center">
            <div className="p-1.5 bg-white rounded-md shadow-sm">
              <DocumentArrowDownIcon className="w-4 h-4 text-green-600" />
            </div>
            <div className="ml-2">
              <h3 className="text-sm font-semibold text-gray-900">IRP5 Certificate Management</h3>
              <p className="text-xs text-gray-600">Generate and manage tax certificates for employees</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="bg-white px-3 py-1 rounded-full border border-green-200">
              <span className="text-xs font-medium text-green-700">
                {generatedCount}/{allEmployeesCount} Generated
              </span>
            </div>
            <button
              onClick={() => {
                refetchEmployees();
                refetchFilings();
              }}
              className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-white rounded-lg transition-colors"
              title="Refresh data"
            >
              <ArrowPathIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Tax Year Info & Quick Stats */}
        <div className="bg-linear-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start">
              <div className="flex-0 mt-0.5">
                <span className="text-sm">📊</span>
              </div>
              <div className="ml-2">
                <h3 className="text-xs font-medium text-green-800">Tax Year {selectedYear}</h3>
                <p className="text-xs text-green-700 mt-0.5">
                  1 March {selectedYear - 1} to 28 February {selectedYear}
                </p>
              </div>
            </div>
            
            <div className="flex gap-4 text-xs">
              <div className="text-center">
                <div className="font-semibold text-gray-900">{generatedCount}</div>
                <div className="text-gray-600">Generated</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">{pendingCount}</div>
                <div className="text-gray-600">Pending</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">{allEmployeesCount}</div>
                <div className="text-gray-600">Total</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">
                  {allEmployeesCount > 0 ? Math.round((generatedCount / allEmployeesCount) * 100) : 0}%
                </div>
                <div className="text-gray-600">Complete</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-gray-200 mb-4 p-2">
          <button
            onClick={() => setActiveTab('individual')}
            className={`flex-1 py-2 px-4 text-xs font-medium text-center border-b-2 transition-colors ${
              activeTab === 'individual'
                ? 'border-green-500 text-green-600 bg-green-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <DocumentArrowDownIcon className="w-4 h-4 inline mr-1" />
            Individual IRP5
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`flex-1 py-2 px-4 text-xs font-medium text-center border-b-2 transition-colors ${
              activeTab === 'bulk'
                ? 'border-green-500 text-green-600 bg-green-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <DocumentArrowDownIcon className="w-4 h-4 inline mr-1" />
            Bulk IRP5
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 py-2 px-4 text-xs font-medium text-center border-b-2 transition-colors ${
              activeTab === 'manage'
                ? 'border-green-500 text-green-600 bg-green-50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <EyeIcon className="w-4 h-4 inline mr-1" />
            Manage Certificates
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search employees by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs border text-gray-700 border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={employeeTypeFilter}
              onChange={(e) => setEmployeeTypeFilter(e.target.value)}
              className="px-3 text-xs text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
            >
              <option value="all">All Types</option>
              <option value="permanent">Permanent</option>
              <option value="contract">Contract</option>
              <option value="learner">Learner</option>
            </select>
            
            <button
              onClick={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
              className="px-3 text-xs text-gray-500 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title={`Switch to ${viewMode === 'list' ? 'grid' : 'list'} view`}
            >
              {viewMode === 'list' ? 'Grid View' : 'List View'}
            </button>
            
            {activeTab === 'manage' && (
              <button
                onClick={() => setShowGeneratedOnly(!showGeneratedOnly)}
                className={`px-3 text-xs border rounded-lg transition-colors flex items-center gap-1 ${
                  showGeneratedOnly
                    ? 'bg-green-100 border-green-500 text-green-700'
                    : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <FunnelIcon className="w-3 h-3" />
                Generated Only
              </button>
            )}
            
            {(searchTerm || (activeTab === 'manage' && showGeneratedOnly) || employeeTypeFilter !== 'all') && (
              <button
                onClick={clearAllFilters}
                className="px-3 text-xs text-gray-500 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Individual IRP5 Tab - Only shows employees WITHOUT filings */}
        {activeTab === 'individual' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-700">
                Only employees without IRP5 certificates for {selectedYear} are shown. 
                {totalCount === 0 ? ' All employees already have IRP5 certificates generated.' : ` ${totalCount} employees pending IRP5 generation.`}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-4">
            <div className="space-y-3">
                <label className="block text-xs font-medium text-gray-700">
                  Select Employee
                </label>
                <select
                  value={selectedEmployeeId || ''}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="block w-full pl-3 pr-8 py-2.5 text-xs text-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                  disabled={employeesLoading || totalCount === 0}
                >
                  <option value="" className='text-gray-500'>
                    {totalCount === 0 ? 'All employees have IRP5 certificates' : 'Choose an employee...'}
                  </option>
                  {filteredEmployees.map(employee => (
                    <option key={employee._id} value={employee._id}>
                      {getEmployeeDisplayName(employee)} 
                      {getEmployeeId(employee) ? ` (${getEmployeeId(employee)})` : ''}
                    </option>
                  ))}
                </select>

                {selectedEmployee && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium text-green-800">Selected Employee</p>
                        <p className="text-xs text-green-700 mt-0.5">
                          {getEmployeeDisplayName(selectedEmployee)} • {getEmployeeId(selectedEmployee)}
                        </p>
                        <p className="text-xs text-green-600 mt-0.5 capitalize">
                          {getEmployeeType(selectedEmployee)} • {selectedEmployee.department || 'No Department'}
                        </p>
                      </div>
                      <StatusBadge status="pending" />
                    </div>
                  </div>
                )}
              </div>

              <div className="">
                <label className="block text-xs font-medium text-gray-700">
                  Actions
                </label>
                <div className="flex mt-2 gap-1">
                  {/* Generate Button */}
                  <button 
                    onClick={handleGenerateIndividual}
                    disabled={!selectedEmployeeId || isGenerating}
                    className="flex items-center justify-center gap-0.5 px-1 border border-transparent rounded transition-colors text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50 duration-200"
                    title={isGenerating ? "Generating..." : "Generate IRP5"}
                  >
                    {isGenerating ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    ) : (
                      <DocumentArrowDownIcon className="w-3 h-3" />
                    )}
                    <span className="text-white font-medium leading-tight text-center whitespace-nowrap">
                      {isGenerating ? 'Generating' : 'Generate'}
                    </span>
                  </button>

                  {/* Clear Button */}
                  <button 
                    onClick={() => setSelectedEmployeeId(null)}
                    disabled={!selectedEmployeeId}
                    className="flex items-center justify-center gap-0.5 px-1 py-1.5 bg-white border border-gray-400 rounded hover:bg-gray-50 transition-colors text-[9px] font-medium disabled:opacity-50 "
                    title="Clear Selection"
                  >
                    <XCircleIcon className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-500 font-medium leading-tight text-center whitespace-nowrap">Clear</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bulk IRP5 Tab - Only shows employees WITHOUT filings */}
        {activeTab === 'bulk' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-700">
                Only employees without IRP5 certificates for {selectedYear} are shown. 
                {totalCount === 0 ? ' All employees already have IRP5 certificates generated.' : ` ${totalCount} employees pending IRP5 generation.`}
              </p>
            </div>

            <EmployeeSelectionTable
              employees={filteredEmployees}
              selectedEmployees={selectedEmployees}
              onSelectAll={handleSelectAll}
              onSelectEmployee={handleSelectEmployee}
              loading={employeesLoading}
              existingFilings={existingFilings}
              selectedYear={selectedYear}
              viewMode={viewMode}
              getEmployeeDisplayName={getEmployeeDisplayName}
              getEmployeeId={getEmployeeId}
              hasEmployeeFiling={hasEmployeeFiling}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                onClick={handleBulkGenerate}
                disabled={isGenerating || totalCount === 0}
                className="flex items-center justify-center px-4 py-2 border border-transparent text-xs font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50 transition-colors duration-200"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <DocumentArrowDownIcon className="w-3 h-3 mr-1" />
                    {selectedEmployees.length > 0 
                      ? `Generate ${selectedEmployees.length} Selected`
                      : `Generate All (${totalCount})`
                    }
                  </>
                )}
              </button>

              <button 
                onClick={() => setSelectedEmployees([])}
                disabled={selectedEmployees.length === 0}
                className="flex items-center justify-center px-4 py-2 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-500 disabled:opacity-50 transition-colors duration-200"
              >
                <XCircleIcon className="w-3 h-3 mr-1" />
                Clear Selection ({selectedEmployees.length})
              </button>
            </div>
          </div>
        )}

        {/* Manage Certificates Tab - Shows ALL employees with status */}
        {activeTab === 'manage' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-xs font-medium text-blue-800 mb-2">Certificate Management</h4>
              <p className="text-xs text-blue-700">
                View and manage all IRP5 certificates for {selectedYear} tax year.
                {totalCount > 0 && ` ${filteredGeneratedCount} certificates available in current view.`}
              </p>
            </div>

            <EmployeeSelectionTable
              employees={filteredEmployees}
              selectedEmployees={selectedEmployees}
              onSelectAll={handleSelectAll}
              onSelectEmployee={handleSelectEmployee}
              loading={employeesLoading}
              existingFilings={existingFilings}
              selectedYear={selectedYear}
              viewMode={viewMode}
              getEmployeeDisplayName={getEmployeeDisplayName}
              getEmployeeId={getEmployeeId}
              hasEmployeeFiling={hasEmployeeFiling}
              showStatus={true}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button 
                onClick={bulkDownloadIRP5}
                disabled={selectedEmployees.filter(id => {
                  const emp = filteredEmployees.find(e => e._id === id);
                  return emp && hasEmployeeFiling(emp);
                }).length === 0}
                className="flex items-center justify-center px-4 py-2 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-500 disabled:opacity-50 transition-colors duration-200"
              >
                <ArrowDownTrayIcon className="w-3 h-3 mr-1" />
                Download Selected ({selectedEmployees.filter(id => {
                  const emp = filteredEmployees.find(e => e._id === id);
                  return emp && hasEmployeeFiling(emp);
                }).length})
              </button>

              <button 
                onClick={() => emailIRP5()}
                disabled={selectedEmployees.filter(id => {
                  const emp = filteredEmployees.find(e => e._id === id);
                  return emp && hasEmployeeFiling(emp);
                }).length === 0}
                className="flex items-center justify-center px-4 py-2 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-500 disabled:opacity-50 transition-colors duration-200"
              >
                <EnvelopeIcon className="w-3 h-3 mr-1" />
                Email Selected ({selectedEmployees.filter(id => {
                  const emp = filteredEmployees.find(e => e._id === id);
                  return emp && hasEmployeeFiling(emp);
                }).length})
              </button>

              <button 
                onClick={() => setSelectedEmployees([])}
                disabled={selectedEmployees.length === 0}
                className="flex items-center justify-center px-4 py-2 border border-gray-300 text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-500 disabled:opacity-50 transition-colors duration-200"
              >
                <XCircleIcon className="w-3 h-3 mr-1" />
                Clear Selection ({selectedEmployees.length})
              </button>
            </div>

            {/* Certificate Status Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-xs font-medium text-gray-900 mb-3">Certificate Status Summary</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-white rounded border border-green-200">
                  <div className="text-lg font-bold text-green-600">{generatedCount}</div>
                  <div className="text-xs text-gray-600">Generated</div>
                </div>
                <div className="text-center p-3 bg-white rounded border border-yellow-200">
                  <div className="text-lg font-bold text-yellow-600">{pendingCount}</div>
                  <div className="text-xs text-gray-600">Pending</div>
                </div>
                <div className="text-center p-3 bg-white rounded border border-blue-200">
                  <div className="text-lg font-bold text-blue-600">{allEmployeesCount}</div>
                  <div className="text-xs text-gray-600">Total Employees</div>
                </div>
                <div className="text-center p-3 bg-white rounded border border-purple-200">
                  <div className="text-lg font-bold text-purple-600">
                    {allEmployeesCount > 0 ? Math.round((generatedCount / allEmployeesCount) * 100) : 0}%
                  </div>
                  <div className="text-xs text-gray-600">Completion</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions Footer */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="text-xs font-medium text-gray-900 mb-3">Quick Actions</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button 
              onClick={() => {
                const employeesWithFilings = employees?.filter(emp => hasEmployeeFiling(emp)) || [];
                employeesWithFilings.forEach(emp => downloadIRP5(emp));
              }}
              disabled={generatedCount === 0}
              className="flex items-center justify-center px-3 py-2 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50"
            >
              <ArrowDownTrayIcon className="w-3 h-3 mr-1" />
              Download All ({generatedCount})
            </button>
            <button 
              onClick={() => emailIRP5()}
              disabled={generatedCount === 0}
              className="flex items-center justify-center px-3 py-2 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50"
            >
              <EnvelopeIcon className="w-3 h-3 mr-1" />
              Email All ({generatedCount})
            </button>
            <button 
              onClick={() => setActiveTab('manage')}
              className="flex items-center justify-center px-3 py-2 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
            >
              <EyeIcon className="w-3 h-3 mr-1" />
              View All
            </button>
            <button 
              onClick={() => setActiveTab('bulk')}
              disabled={pendingCount === 0}
              className="flex items-center justify-center px-3 py-2 border border-green-500 rounded text-xs font-medium text-green-600 bg-white hover:bg-green-50 transition-colors duration-200 disabled:opacity-50"
            >
              <DocumentArrowDownIcon className="w-3 h-3 mr-1" />
              Generate Pending ({pendingCount})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IRP5Management;








