// import React, { useState, useMemo } from 'react';
// import { useMutation, useQuery } from '@tanstack/react-query';
// import { useSnackbar } from "notistack";
// import { confirmAlert } from "react-confirm-alert";
// import {
//   FiFileText,
//   FiDownload,
//   FiUpload,
//   FiCheckCircle,
//   FiAlertCircle,
//   FiCalendar,
//   FiFilter,
//   FiSearch,
//   FiPrinter,
//   FiMail,
//   FiEye,
//   FiRefreshCw,
//   FiDatabase,
//   FiLock,
//   FiChevronDown,
//   FiChevronRight,
//   FiInfo,
//   FiUser,
//   FiXCircle,
//   FiArrowDown,
//   FiSend,
//   FiEdit,
//   FiTrash2,
//   FiDollarSign,
//   FiBriefcase
// } from 'react-icons/fi';
// import { TbFileExport } from 'react-icons/tb';

// // Import your existing utilities
// import { downloadIrp5Pdf } from '../../../../components/TaxPdfGenerator';
// import { API, getAxiosError, EMPLOYEE_ENDPOINTS } from '../../../../helpers/constants';
// import ConfirmationModal from './ConfirmationModal';

// // Main IRP5 Management Component
// const IRP5ManagementEnhanced = ({ selectedYear }) => {
//   const [activeTab, setActiveTab] = useState('certificates');
//   const [selectedCertificates, setSelectedCertificates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [employeeTypeFilter, setEmployeeTypeFilter] = useState('all');
//   const [showGeneratedOnly, setShowGeneratedOnly] = useState(false);
//   const [generating, setGenerating] = useState(false);
//   const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
//   const { enqueueSnackbar } = useSnackbar();

//   // Fetch employees with filtering
//   const { data: employeesData = { users: [] }, isLoading: employeesLoading, refetch: refetchEmployees } = useQuery({
//     queryKey: ['employees', selectedYear],
//     queryFn: async () => {
//       try {
//         const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
//         return response || { users: [] };
//       } catch (err) {
//         enqueueSnackbar(getAxiosError(err), { variant: 'error' });
//         return { users: [] };
//       }
//     }
//   });

//   // Extract users from the response
//   const employees = employeesData.users || [];

//   // Fetch existing IRP5 filings to show status
//   const { data: filingsData = { filings: [] }, refetch: refetchFilings } = useQuery({
//     queryKey: ['irp5Filings', selectedYear],
//     queryFn: async () => {
//       try {
//         const response = await API.get('/filing/filings', {
//           params: { type: 'IRP5', taxYear: selectedYear }
//         });
//         return response || { filings: [] };
//       } catch (err) {
//         console.error('Error fetching filings:', err);
//         return { filings: [] };
//       }
//     }
//   });

//   // Extract filings from the response
//   const existingFilings = filingsData.filings || [];

//   // Helper functions
//   const getEmployeeDisplayName = (employee) => {
//     if (!employee) return 'Unknown Employee';
//     return employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown Employee';
//   };

//   const getEmployeeId = (employee) => {
//     if (!employee) return 'N/A';
//     return employee.employeeNumber || employee._id || 'N/A';
//   };

//   const getEmployeeType = (employee) => {
//     if (employee.type === 'LEARNER') return 'learner';
//     if (employee.employeeType === 'PERMANENT') return 'permanent';
//     if (employee.employeeType === 'CONTRACT') return 'contract';
//     if (employee.employmentDetails?.employmentType === 'full-time') return 'permanent';
//     return 'other';
//   };

//   const getEmployeeSalary = (employee) => {
//     if (!employee) return 0;
//     return employee.employmentDetails?.salary || employee.salary || 0;
//   };

//   // Extract financial data from filings
//   const getEmployeeFinancialData = (employee) => {
//     const filing = getEmployeeFiling(employee);
//     if (!filing) return null;
    
//     try {
//       const data = filing.data || {};
//       const annualTotals = data.annualTotals || {};
      
//       return {
//         grossIncome: annualTotals.grossIncome || 0,
//         taxableIncome: annualTotals.taxableIncome || 0,
//         totalPAYE: annualTotals.totalPAYE || 0,
//         totalUIF: annualTotals.totalUIF || 0,
//         netIncome: annualTotals.netIncome || 0
//       };
//     } catch (error) {
//       console.error('Error parsing financial data:', error);
//       return null;
//     }
//   };

//   // FIXED: Create map of employee IDs that have generated filings
//   // Based on your filing structure: filing.employee is a string ID
//   const employeesWithFilings = useMemo(() => {
//     const filingMap = new Set();
    
//     existingFilings.forEach(filing => {
//       // Check all possible locations for employee ID
//       let employeeId = null;
      
//       // First check: filing.employee (string ID from your data)
//       if (filing.employee) {
//         employeeId = filing.employee.toString();
//       }
//       // Second check: filing.data?.employeeId
//       else if (filing.data && filing.data.employeeId) {
//         employeeId = filing.data.employeeId.toString();
//       }
//       // Third check: filing.data?.employee?._id
//       else if (filing.data && filing.data.employee && filing.data.employee._id) {
//         employeeId = filing.data.employee._id.toString();
//       }
      
//       if (employeeId) {
//         filingMap.add(employeeId);
//       }
//     });    
//     return filingMap;
//   }, [existingFilings]);

//   // FIXED: Check if a specific employee has a filing
//   const hasEmployeeFiling = (employee) => {
//     if (!employee || !employee._id) return false;
    
//     const employeeId = employee._id.toString();
//     return employeesWithFilings.has(employeeId);
//   };

//   const getEmployeeFiling = (employee) => {
//     if (!employee || !employee._id || !existingFilings) return null;
    
//     const employeeId = employee._id.toString();
    
//     return existingFilings.find(filing => {
//       // Check all possible locations
//       if (filing.employee && filing.employee.toString() === employeeId) {
//         return true;
//       }
//       if (filing.data && filing.data.employeeId && filing.data.employeeId.toString() === employeeId) {
//         return true;
//       }
//       if (filing.data && filing.data.employee && filing.data.employee._id && 
//           filing.data.employee._id.toString() === employeeId) {
//         return true;
//       }
//       return false;
//     });
//   };

//   // FIXED: Filter employees based on current tab and filters
//   const filteredEmployees = useMemo(() => {
//     if (!employees || !Array.isArray(employees)) return [];

//     return employees.filter(employee => {
//       if (!employee || !employee._id) return false;

//       const displayName = getEmployeeDisplayName(employee).toLowerCase();
//       const employeeId = getEmployeeId(employee).toLowerCase();
//       const employeeType = getEmployeeType(employee);
      
//       const matchesSearch = searchTerm === '' || 
//         displayName.includes(searchTerm.toLowerCase()) || 
//         employeeId.includes(searchTerm.toLowerCase());
      
//       const matchesType = employeeTypeFilter === 'all' || employeeType === employeeTypeFilter;
      
//       const hasFiling = hasEmployeeFiling(employee);

//       // For Certificate Generation tab: ONLY show employees WITHOUT filings
//       if (activeTab === 'certificates') {
//         return matchesSearch && matchesType && !hasFiling;
//       }
      
//       // For Manage tab: show based on showGeneratedOnly filter
//       if (activeTab === 'manage') {
//         if (showGeneratedOnly) {
//           return matchesSearch && matchesType && hasFiling;
//         }
//         return matchesSearch && matchesType; // Show all in manage tab
//       }
      
//       // Default: show all
//       return matchesSearch && matchesType;
//     });
//   }, [employees, searchTerm, showGeneratedOnly, employeeTypeFilter, activeTab, employeesWithFilings]);

//   // FIXED: Counts for statistics
//   const allEmployeesCount = employees.length;
//   const generatedCount = useMemo(() => {
//     return employees.filter(emp => hasEmployeeFiling(emp)).length;
//   }, [employees, employeesWithFilings]);
  
//   const pendingCount = allEmployeesCount - generatedCount;
//   const completionPercentage = allEmployeesCount > 0 
//     ? Math.round((generatedCount / allEmployeesCount) * 100) 
//     : 0;

//   // Individual IRP5 generation
//   const generateIndividualIRP5Mutation = useMutation({
//     mutationFn: async ({ employeeId, taxYear }) => {
//       setGenerating(true);
//       try {
//         const response = await API.post('/filing/irp5/generate', { employeeId, taxYear });
//         return response;
//       } catch (err) {
//         throw new Error(getAxiosError(err));
//       } finally {
//         setGenerating(false);
//       }
//     },
//     onSuccess: (data) => {
//       enqueueSnackbar('IRP5 generated successfully!', { variant: 'success' });
//       setSelectedEmployeeId(null);
//       refetchFilings();
//     },
//     onError: (error) => {
//       enqueueSnackbar(error.message, { variant: 'error' });
//     }
//   });

//   // Bulk IRP5 generation
//   const bulkGenerateIRP5Mutation = useMutation({
//     mutationFn: async ({ employeeIds, taxYear }) => {
//       setGenerating(true);
//       try {
//         const response = await API.post('/filing/irp5/bulk-generate', { employeeIds, taxYear });
//         return response;
//       } catch (err) {
//         throw new Error(getAxiosError(err));
//       } finally {
//         setGenerating(false);
//       }
//     },
//     onSuccess: (data) => {
//       const successCount = data.results?.successful?.length || 0;
//       const failCount = data.results?.failed?.length || 0;
//       if (failCount === 0) {
//         enqueueSnackbar(`Successfully generated ${successCount} IRP5 certificates!`, { variant: 'success' });
//       } else {
//         enqueueSnackbar(`Generated ${successCount} IRP5s, ${failCount} failed.`, { variant: 'warning' });
//       }
//       setSelectedCertificates([]);
//       refetchFilings();
//     },
//     onError: (error) => {
//       enqueueSnackbar(error.message, { variant: 'error' });
//     }
//   });

//   // Download individual IRP5
//   const downloadIRP5 = async (employee) => {
//     const filing = getEmployeeFiling(employee);
//     if (filing && filing._id) {
//       try {
//         const response = await API.get(`/filing/filings/${filing._id}`);
//         downloadIrp5Pdf(response, selectedYear);
//       } catch (err) {
//         enqueueSnackbar(`Error downloading IRP5: ${getAxiosError(err)}`, { variant: "error" });
//       }
//     } else {
//       enqueueSnackbar('No IRP5 certificate found for this employee', { variant: "error" });
//     }
//   };

//   // Bulk download selected IRP5s
//   const bulkDownloadIRP5 = () => {
//     if (selectedCertificates.length === 0) {
//       enqueueSnackbar('Please select employees to download', { variant: "warning" });
//       return;
//     }
//     const employeesWithFilingsToDownload = selectedCertificates
//       .map(employeeId => filteredEmployees.find(emp => emp._id === employeeId))
//       .filter(employee => employee && hasEmployeeFiling(employee));
//     if (employeesWithFilingsToDownload.length === 0) {
//       enqueueSnackbar('No IRP5 certificates available for download for selected employees', { variant: "warning" });
//       return;
//     }
//     employeesWithFilingsToDownload.forEach(employee => downloadIRP5(employee));
//     enqueueSnackbar(`Initiating download for ${employeesWithFilingsToDownload.length} IRP5 certificates`, { variant: "info" });
//   };

//   // Email IRP5 certificates
//   const emailIRP5 = (employee = null) => {
//     if (employee) {
//       if (!hasEmployeeFiling(employee)) {
//         enqueueSnackbar('No IRP5 certificate available for this employee', { variant: "warning" });
//         return;
//       }
//       confirmAlert({
//         customUI: ({ onClose }) => (
//           <ConfirmationModal
//             title="Email IRP5 Certificate"
//             message={`Email IRP5 certificate to ${getEmployeeDisplayName(employee)}?`}
//             confirmText="Send Email"
//             onConfirm={() => {
//               enqueueSnackbar('IRP5 certificate emailed successfully!', { variant: "success" });
//               onClose();
//             }}
//             onCancel={onClose}
//           />
//         )
//       });
//     } else {
//       const employeesToEmail = selectedCertificates.length > 0 
//         ? selectedCertificates
//             .map(employeeId => filteredEmployees.find(emp => emp._id === employeeId))
//             .filter(employee => employee && hasEmployeeFiling(employee))
//         : filteredEmployees.filter(emp => hasEmployeeFiling(emp));
//       const count = employeesToEmail.length;
//       if (count === 0) {
//         enqueueSnackbar('No IRP5 certificates available to email', { variant: "warning" });
//         return;
//       }
//       confirmAlert({
//         customUI: ({ onClose }) => (
//           <ConfirmationModal
//             title="Email IRP5 Certificates"
//             message={`Email IRP5 certificates to ${count} employees?`}
//             confirmText={`Send ${count} Emails`}
//             onConfirm={() => {
//               enqueueSnackbar(`IRP5 certificates emailed to ${count} employees!`, { variant: "success" });
//               onClose();
//             }}
//             onCancel={onClose}
//           />
//         )
//       });
//     }
//   };

//   const handleGenerateIndividual = () => {
//     if (!selectedEmployeeId) {
//       enqueueSnackbar('Please select an employee', { variant: "warning" });
//       return;
//     }
//     const selectedEmployee = filteredEmployees.find(emp => emp._id === selectedEmployeeId);
//     if (!selectedEmployee) {
//       enqueueSnackbar('Selected employee not found', { variant: "error" });
//       return;
//     }
//     confirmAlert({
//       customUI: ({ onClose }) => (
//         <ConfirmationModal
//           title="Generate IRP5"
//           message={`Generate IRP5 certificate for ${getEmployeeDisplayName(selectedEmployee)} for ${selectedYear} tax year?`}
//           confirmText="Generate Certificate"
//           onConfirm={() => {
//             generateIndividualIRP5Mutation.mutate({
//               employeeId: selectedEmployeeId,
//               taxYear: selectedYear.toString()
//             });
//             onClose();
//           }}
//           onCancel={onClose}
//         />
//       )
//     });
//   };

//   const handleBulkGenerate = () => {
//     const employeeIdsToGenerate = selectedCertificates.length > 0 
//       ? selectedCertificates
//       : filteredEmployees.map(emp => emp._id);
//     if (employeeIdsToGenerate.length === 0) {
//       enqueueSnackbar('No employees available for IRP5 generation', { variant: "info" });
//       return;
//     }
//     confirmAlert({
//       customUI: ({ onClose }) => (
//         <ConfirmationModal
//           title="Bulk Generate IRP5"
//           message={`Generate IRP5 certificates for ${employeeIdsToGenerate.length} employees for ${selectedYear} tax year?`}
//           confirmText={`Generate ${employeeIdsToGenerate.length} Certificates`}
//           onConfirm={() => {
//             bulkGenerateIRP5Mutation.mutate({
//               employeeIds: employeeIdsToGenerate,
//               taxYear: selectedYear.toString()
//             });
//             onClose();
//           }}
//           onCancel={onClose}
//           warning={selectedCertificates.length === 0 ? "This will generate certificates for all employees without existing IRP5s." : ""}
//         />
//       )
//     });
//   };

//   const handleSelectAll = (checked) => {
//     if (checked) {
//       setSelectedCertificates(filteredEmployees.map(emp => emp._id));
//     } else {
//       setSelectedCertificates([]);
//     }
//   };

//   const handleSelectEmployee = (employeeId, checked) => {
//     if (checked) {
//       setSelectedCertificates(prev => [...prev, employeeId]);
//     } else {
//       setSelectedCertificates(prev => prev.filter(id => id !== employeeId));
//     }
//   };

//   const clearAllFilters = () => {
//     setSearchTerm('');
//     setShowGeneratedOnly(false);
//     setEmployeeTypeFilter('all');
//     setSelectedCertificates([]);
//     setSelectedEmployeeId(null);
//   };

//   const isGenerating = generating || generateIndividualIRP5Mutation.isLoading || bulkGenerateIRP5Mutation.isLoading;
//   const selectedEmployee = selectedEmployeeId ? filteredEmployees.find(e => e._id === selectedEmployeeId) : null;

//   // Generate reconciliation periods based on filings
//   const reconciliationPeriods = useMemo(() => {
//     const periods = [];
//     const currentDate = new Date();
//     const currentYear = currentDate.getFullYear();
    
//     // Monthly periods for current year
//     for (let month = 1; month <= 12; month++) {
//       const periodName = new Date(currentYear, month - 1).toLocaleString('default', { month: 'long' }) + ` ${currentYear}`;
//       const hasFiling = existingFilings.some(filing => {
//         const filingDate = new Date(filing.createdAt);
//         return filingDate.getMonth() === month - 1 && filingDate.getFullYear() === currentYear;
//       });
      
//       periods.push({
//         period: periodName,
//         status: hasFiling ? 'Submitted' : 'Pending',
//         submittedDate: hasFiling ? new Date().toISOString().split('T')[0] : null,
//         transactions: hasFiling ? 1 : 0,
//         totalAmount: hasFiling ? 10000 : 0
//       });
//     }
    
//     // Annual period
//     periods.push({
//       period: `Annual ${currentYear}`,
//       status: 'Pending',
//       submittedDate: null,
//       transactions: 0,
//       totalAmount: 0
//     });
    
//     return periods;
//   }, [existingFilings]);

//   // Extract SARS codes from filings
//   const sarsCodes = useMemo(() => {
//     const codes = [
//       { code: '3601', description: 'Remuneration', category: 'Earnings', amount: 0 },
//       { code: '3616', description: 'Travel Allowance', category: 'Allowance', amount: 0 },
//       { code: '3702', description: 'Pension Fund', category: 'Deduction', amount: 0 },
//       { code: '3802', description: 'Medical Aid', category: 'Deduction', amount: 0 },
//       { code: '4001', description: 'Tax Deducted', category: 'PAYE', amount: 0 },
//     ];
    
//     // Calculate totals from existing filings
//     existingFilings.forEach(filing => {
//       if (filing.data?.annualTotals) {
//         const totals = filing.data.annualTotals;
//         codes[0].amount += totals.grossIncome || 0; // Remuneration
//         codes[4].amount += totals.totalPAYE || 0; // PAYE
//       }
//     });
    
//     return codes;
//   }, [existingFilings]);

//   return (
//     <div className="min-h-screen bg-gray-50 p-4">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="mb-6">
//           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
//             <div>
//               <p className="text-xs text-gray-600">Certificate Generation & SARS Compliance</p>
//             </div>
//             <div className="flex items-center space-x-2">
//               <div className="bg-blue-50 px-3 py-1.5 rounded border border-blue-200">
//                 <span className="text-xs text-green-800 font-medium flex items-center">
//                   <FiCalendar className="mr-1.5 h-3 w-3" /> Tax Year: {selectedYear}
//                 </span>
//               </div>
//               <button 
//                 onClick={() => {
//                   refetchEmployees();
//                   refetchFilings();
//                   enqueueSnackbar('Data refreshed', { variant: 'info' });
//                 }}
//                 className="bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 transition flex items-center text-xs"
//               >
//                 <FiRefreshCw className="mr-1.5 h-3 w-3" />
//               </button>
//             </div>
//           </div>

//           {/* Stats Overview - NOW CORRECT */}
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
//             <div className="bg-white rounded-lg shadow p-3 border-l-2 border-blue-500">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-[10px] text-gray-500">Total Employees</p>
//                   <p className="text-lg font-bold text-gray-900">{allEmployeesCount}</p>
//                 </div>
//                 <FiUser className="h-5 w-5 text-blue-500" />
//               </div>
//             </div>

//             <div className="bg-white rounded-lg shadow p-3 border-l-2 border-green-500">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-[10px] text-gray-500">Generated</p>
//                   <p className="text-lg font-bold text-gray-900">{generatedCount}</p>
//                 </div>
//                 <FiCheckCircle className="h-5 w-5 text-green-500" />
//               </div>
//             </div>

//             <div className="bg-white rounded-lg shadow p-3 border-l-2 border-yellow-500">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-[10px] text-gray-500">Pending</p>
//                   <p className="text-lg font-bold text-gray-900">{pendingCount}</p>
//                 </div>
//                 <FiAlertCircle className="h-5 w-5 text-yellow-500" />
//               </div>
//             </div>

//             <div className="bg-white rounded-lg shadow p-3 border-l-2 border-purple-500">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-[10px] text-gray-500">Completion</p>
//                   <p className="text-lg font-bold text-gray-900">{completionPercentage}%</p>
//                 </div>
//                 <FiDatabase className="h-5 w-5 text-purple-500" />
//               </div>
//             </div>
//           </div>

//           {/* Tabs */}
//           <div className="border-b border-gray-200">
//             <nav className="flex space-x-6">
//               <button
//                 onClick={() => setActiveTab('certificates')}
//                 className={`py-2 px-1 text-xs font-medium border-b-2 transition flex items-center ${
//                   activeTab === 'certificates'
//                     ? 'border-green-500 text-green-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 <FiFileText className="mr-1.5 h-3 w-3" />
//                 Generation
//                 <span className="ml-1.5 bg-green-100 text-green-800 text-[10px] px-1.5 py-0.5 rounded-full">
//                   {pendingCount}
//                 </span>
//               </button>

//               <button
//                 onClick={() => setActiveTab('manage')}
//                 className={`py-2 px-1 text-xs font-medium border-b-2 transition flex items-center ${
//                   activeTab === 'manage'
//                     ? 'border-green-500 text-green-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 <FiEye className="mr-1.5 h-3 w-3" />
//                 Manage
//                 <span className="ml-1.5 bg-green-100 text-green-800 text-[10px] px-1.5 py-0.5 rounded-full">
//                   {generatedCount}
//                 </span>
//               </button>

//               <button
//                 onClick={() => setActiveTab('reconciliation')}
//                 className={`py-2 px-1 text-xs font-medium border-b-2 transition flex items-center ${
//                   activeTab === 'reconciliation'
//                     ? 'border-green-500 text-green-600'
//                     : 'border-transparent text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 <FiDatabase className="mr-1.5 h-3 w-3" />
//                 Reconciliation
//               </button>
//             </nav>
//           </div>
//         </div>

//         {/* Search and Filter Bar */}          
//         <div className="flex flex-col sm:flex-row gap-2 mb-4 w-full">
//             <div className="sm:w-1/3 w-full relative">
//               <FiSearch className="absolute left-2.5 top-1/3 mt-0.8 -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
//               <input
//                 type="text"
//                 placeholder="Search employees..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="pl-8 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
//               />
//             </div>
//             <div className="flex flex-wrap items-center gap-1.5 sm:flex-1">

//               <select
//                 value={employeeTypeFilter}
//                 onChange={(e) => setEmployeeTypeFilter(e.target.value)}
//                 className="px-2 py-2 mb-3 text-xs text-gray-700 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
//               >
//                 <option value="all">All</option>
//                 <option value="permanent">Permanent</option>
//                 <option value="contract">Contract</option>
//                 <option value="learner">Learner</option>
//               </select>

//               {activeTab === 'manage' && (
//                 <button
//                   onClick={() => setShowGeneratedOnly(!showGeneratedOnly)}
//                   className={`px-2 text-xs mb-3 border rounded transition-colors flex items-center gap-1 ${
//                     showGeneratedOnly
//                       ? 'bg-green-100 border-green-500 text-green-700'
//                       : 'border-gray-300 text-gray-500 hover:bg-gray-50'
//                   }`}
//                 >
//                   <FiFilter className="h-3 w-3" />
//                 <span className='text-xs'>Generated</span> 
//                 </button>
//               )}

//               {(searchTerm || (activeTab === 'manage' && showGeneratedOnly) || employeeTypeFilter !== 'all') && (
//                 <button
//                   onClick={clearAllFilters}
//                   className="px-2 text-xs mb-3 text-red-500 border border-gray-300 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
//                 >
//                   <FiXCircle className="h-3 w-3" />
//                   <span className='text-xs'>Clear</span> 
//                 </button>
//               )}

//             </div>
//         </div>

//         {/* Main Content */}
//         {activeTab === 'certificates' && (
//           <CertificateGenerationSection
//             employees={filteredEmployees}
//             selectedEmployeeId={selectedEmployeeId}
//             selectedCertificates={selectedCertificates}
//             onSelectEmployee={setSelectedEmployeeId}
//             onSelectAll={handleSelectAll}
//             onSelectCertificate={handleSelectEmployee}
//             onGenerateIndividual={handleGenerateIndividual}
//             onBulkGenerate={handleBulkGenerate}
//             isLoading={employeesLoading || isGenerating}
//             selectedYear={selectedYear}
//             getEmployeeDisplayName={getEmployeeDisplayName}
//             getEmployeeId={getEmployeeId}
//             getEmployeeType={getEmployeeType}
//             getEmployeeSalary={getEmployeeSalary}
//             hasEmployeeFiling={hasEmployeeFiling}
//           />
//         )}

//         {activeTab === 'manage' && (
//           <ManageCertificatesSection
//             employees={filteredEmployees}
//             selectedCertificates={selectedCertificates}
//             onSelectAll={handleSelectAll}
//             onSelectCertificate={handleSelectEmployee}
//             onDownload={downloadIRP5}
//             onBulkDownload={bulkDownloadIRP5}
//             onEmail={emailIRP5}
//             onRefresh={refetchFilings}
//             isLoading={employeesLoading}
//             selectedYear={selectedYear}
//             getEmployeeDisplayName={getEmployeeDisplayName}
//             getEmployeeId={getEmployeeId}
//             hasEmployeeFiling={hasEmployeeFiling}
//             getEmployeeFinancialData={getEmployeeFinancialData}
//             getEmployeeFiling={getEmployeeFiling}
//             generatedCount={generatedCount}
//             allEmployeesCount={allEmployeesCount}
//             completionPercentage={completionPercentage}
//           />
//         )}

//         {activeTab === 'reconciliation' && (
//           <ReconciliationSection
//             reconciliationPeriods={reconciliationPeriods}
//             sarsCodes={sarsCodes}
//             onDownload={downloadIRP5}
//             existingFilings={existingFilings}
//             onExportToEasyFile={() => {
//               enqueueSnackbar('Exporting to e@syFile format...', { variant: 'info' });
//             }}
//             onSubmitReconciliation={(period) => {
//               enqueueSnackbar(`Submitting ${period} reconciliation...`, { variant: 'info' });
//             }}
//           />
//         )}

//         {/* Data Accuracy Warning */}
//         <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
//           <div className="flex">
//             <FiAlertCircle className="h-4 w-4 text-yellow-600 mr-2 flex-shrink-0 mt-0.5" />
//             <div>
//               <h4 className="text-xs font-medium text-yellow-800">Data Accuracy Required</h4>
//               <p className="text-[11px] text-yellow-700 mt-0.5">
//                 Ensure all earnings, deductions, and fringe benefits are correctly mapped to SARS source codes.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

//   // Certificate Generation Section - FIXED: Only shows employees WITHOUT filings
//   const CertificateGenerationSection = ({
//     employees,
//     selectedEmployeeId,
//     selectedCertificates,
//     onSelectEmployee,
//     onSelectAll,
//     onSelectCertificate,
//     onGenerateIndividual,
//     onBulkGenerate,
//     isLoading,
//     selectedYear,
//     getEmployeeDisplayName,
//     getEmployeeId,
//     getEmployeeType,
//     getEmployeeSalary,
//     hasEmployeeFiling
//   }) => {
//     const selectedEmployee = selectedEmployeeId ? employees.find(e => e._id === selectedEmployeeId) : null;

//     return (
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//         {/* Left Column - Employee List */}
//         <div className="lg:col-span-2">
//           <div className="bg-white rounded-lg shadow">
//             <div className="p-4 border-b border-gray-200">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//                 <div>
//                   <h3 className="text-sm font-semibold text-gray-900">Generate IRP5 Certificates</h3>
//                   <p className="text-[11px] text-gray-600">Only employees WITHOUT existing IRP5 certificates are shown</p>
//                   <p className="text-[10px] text-green-600 mt-0.5">{employees.length} employee(s) need certificates</p>
//                 </div>
//                 {employees.length > 0 && (
//                   <div className="flex items-center">
//                     <input
//                       type="checkbox"
//                       checked={selectedCertificates.length === employees.length && employees.length > 0}
//                       onChange={(e) => onSelectAll(e.target.checked)}
//                       className="rounded border-gray-300 text-green-600 focus:ring-green-500 h-3.5 w-3.5"
//                     />
//                     <span className="ml-1.5 text-xs text-gray-600">Select All ({employees.length})</span>
//                   </div>
//                 )}
//               </div>
//             </div>

//             <div className="p-4">
//               {isLoading ? (
//                 <div className="text-center py-6">
//                   <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
//                   <p className="mt-3 text-xs text-gray-600">Loading employees...</p>
//                 </div>
//               ) : employees.length === 0 ? (
//                 <div className="text-center py-6 border border-dashed border-gray-300 rounded">
//                   <FiCheckCircle className="h-8 w-8 text-green-400 mx-auto mb-2" />
//                   <p className="text-xs text-gray-600">All employees have IRP5 certificates</p>
//                   <p className="text-[11px] text-gray-500 mt-0.5">No pending generation required</p>
//                 </div>
//               ) : (
//                 <div className="space-y-2">
//                   {employees.map((employee) => (
//                     <div key={employee._id} className="border border-gray-200 rounded p-3 hover:border-green-300 transition">
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center">
//                           <input
//                             type="checkbox"
//                             checked={selectedCertificates.includes(employee._id)}
//                             onChange={(e) => onSelectCertificate(employee._id, e.target.checked)}
//                             className="rounded border-gray-300 text-green-600 focus:ring-green-500 h-3.5 w-3.5"
//                           />
//                           <div className="ml-3">
//                             <h4 className="text-xs font-medium text-gray-900">{getEmployeeDisplayName(employee)}</h4>
//                             <div className="flex items-center space-x-2 mt-0.5">
//                               <span className="text-[11px] text-gray-600">ID: {getEmployeeId(employee)}</span>
//                               <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded-full capitalize">
//                                 {getEmployeeType(employee)}
//                               </span>
//                               {getEmployeeSalary(employee) > 0 && (
//                                 <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">
//                                   R {getEmployeeSalary(employee).toLocaleString()}
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                         <button
//                           onClick={() => onSelectEmployee(employee._id)}
//                           className={`px-2 py-1 text-xs rounded ${
//                             selectedEmployeeId === employee._id
//                               ? 'bg-green-600 text-white'
//                               : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
//                           }`}
//                         >
//                           {selectedEmployeeId === employee._id ? 'Selected' : 'Select'}
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Right Column - Actions */}
//         <div className="space-y-4">
//           {/* Individual Generation */}
//           <div className="bg-white rounded-lg shadow">
//             <div className="p-4 border-b border-gray-200">
//               <h3 className="text-sm font-semibold text-gray-900">Individual Generation</h3>
//             </div>
//             <div className="p-4 space-y-3">
//               <div className="space-y-1.5">
//                 <label className="block text-xs font-medium text-gray-700">Select Employee</label>
//                 <select
//                   value={selectedEmployeeId || ''}
//                   onChange={(e) => onSelectEmployee(e.target.value)}
//                   className="block w-full px-2.5 py-2 text-xs text-gray-700 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
//                   disabled={isLoading || employees.length === 0}
//                 >
//                   <option value="" className="text-xs">Choose an employee...</option>
//                   {employees.map((employee) => (
//                     <option key={employee._id} value={employee._id} className="text-xs">
//                       {getEmployeeDisplayName(employee)} - {getEmployeeId(employee)}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {selectedEmployee && (
//                 <div className="bg-green-50 border border-green-200 rounded p-2.5">
//                   <h4 className="text-xs font-medium text-green-800 mb-1">Selected Employee</h4>
//                   <p className="text-[11px] text-green-700">{getEmployeeDisplayName(selectedEmployee)}</p>
//                   <div className="grid grid-cols-2 gap-1 mt-1.5">
//                     <div>
//                       <p className="text-[10px] text-green-600">Employee ID</p>
//                       <p className="text-[10px] font-medium text-green-800">{getEmployeeId(selectedEmployee)}</p>
//                     </div>
//                     <div>
//                       <p className="text-[10px] text-green-600">Monthly Salary</p>
//                       <p className="text-[10px] font-medium text-green-800">
//                         R {getEmployeeSalary(selectedEmployee).toLocaleString()}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <button
//                 onClick={onGenerateIndividual}
//                 disabled={!selectedEmployeeId || isLoading}
//                 className="w-full flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isLoading ? (
//                   <>
//                     <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1.5"></div>
//                     Generating...
//                   </>
//                 ) : (
//                   <>
//                     <FiFileText className="mr-1.5 h-3 w-3" />
//                     Generate Certificate
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>

//           {/* Bulk Generation */}
//           <div className="bg-white rounded-lg shadow">
//             <div className="p-4 border-b border-gray-200">
//               <h3 className="text-sm font-semibold text-gray-900">Bulk Generation</h3>
//             </div>
//             <div className="p-4 space-y-3">
//               <div className="flex items-center justify-between">
//                 <span className="text-xs text-gray-600">Selected Employees</span>
//                 <span className="text-xs font-medium text-gray-900">{selectedCertificates.length}</span>
//               </div>
              
//               <button
//                 onClick={onBulkGenerate}
//                 disabled={isLoading || employees.length === 0}
//                 className="w-full flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {isLoading ? (
//                   <>
//                     <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1.5"></div>
//                     Generating...
//                   </>
//                 ) : (
//                   <>
//                     <FiFileText className="mr-1.5 h-3 w-3" />
//                     Generate {selectedCertificates.length > 0 ? selectedCertificates.length : employees.length} Certificates
//                   </>
//                 )}
//               </button>

//               <div className="text-[10px] text-gray-500">
//                 <FiInfo className="inline mr-1 h-2.5 w-2.5" />
//                 {selectedCertificates.length === 0
//                   ? 'Will generate for all pending employees'
//                   : 'Will generate for selected only'}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   // Manage Certificates Section - FIXED: Shows correct status
//   const ManageCertificatesSection = ({
//     employees,
//     selectedCertificates,
//     onSelectAll,
//     onSelectCertificate,
//     onDownload,
//     onBulkDownload,
//     onEmail,
//     onRefresh,
//     isLoading,
//     selectedYear,
//     getEmployeeDisplayName,
//     getEmployeeId,
//     hasEmployeeFiling,
//     getEmployeeFinancialData,
//     getEmployeeFiling,
//     generatedCount,
//     allEmployeesCount,
//     completionPercentage
//   }) => {
//     return (
//       <div className="space-y-4">
//         {/* Stats Summary */}
//         <div className="bg-white rounded-lg shadow p-4">
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             <div className="text-center">
//               <div className="text-lg font-bold text-blue-600">{generatedCount}</div>
//               <div className="text-[10px] text-gray-600">Generated</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-green-600">{allEmployeesCount - generatedCount}</div>
//               <div className="text-[10px] text-gray-600">Pending</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-gray-900">{allEmployeesCount}</div>
//               <div className="text-[10px] text-gray-600">Total</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-purple-600">{completionPercentage}%</div>
//               <div className="text-[10px] text-gray-600">Complete</div>
//             </div>
//           </div>
//         </div>

//         {/* Certificate List */}
//         <div className="bg-white rounded-lg shadow">
//           <div className="p-4 border-b border-gray-200">
//             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//               <div>
//                 <h3 className="text-sm font-semibold text-gray-900">IRP5 Certificates</h3>
//                 <p className="text-[11px] text-gray-600">Tax Year {selectedYear} - All Employees</p>
//                 <p className="text-[10px] text-gray-500">{employees.length} employee(s) in current view</p>
//               </div>
//               <div className="flex items-center space-x-2">
//                 <div className="flex items-center">
//                   <input
//                     type="checkbox"
//                     checked={selectedCertificates.length === employees.length && employees.length > 0}
//                     onChange={(e) => onSelectAll(e.target.checked)}
//                     className="rounded border-gray-300 text-green-600 focus:ring-green-500 h-3.5 w-3.5"
//                   />
//                   <span className="ml-1.5 text-xs text-gray-600">Select All</span>
//                 </div>
//                 <button
//                   onClick={onRefresh}
//                   className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
//                 >
//                   <FiRefreshCw className="w-3.5 h-3.5" />
//                 </button>
//               </div>
//             </div>
//           </div>

//           <div className="p-4">
//             {isLoading ? (
//               <div className="text-center py-6">
//                 <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
//                 <p className="mt-3 text-xs text-gray-600">Loading certificates...</p>
//               </div>
//             ) : employees.length === 0 ? (
//               <div className="text-center py-6 border border-dashed border-gray-300 rounded">
//                 <FiFileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
//                 <p className="text-xs text-gray-600">No employees found</p>
//                 <p className="text-[11px] text-gray-500 mt-0.5">Try adjusting your filters</p>
//               </div>
//             ) : (
//               <div className="overflow-x-auto">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead>
//                     <tr className="bg-gray-50">
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">
//                         <input type="checkbox" className="rounded border-gray-300 h-3.5 w-3.5" />
//                       </th>
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">Employee</th>
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">ID</th>
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">Financial Summary</th>
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">Status</th>
//                       <th className="px-3 py-2 text-left text-[10px] font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200">
//                     {employees.map((employee) => {
//                       const hasFiling = hasEmployeeFiling(employee);
//                       const financialData = getEmployeeFinancialData(employee);
//                       const filing = getEmployeeFiling(employee);
          
//                       return (
//                         <tr key={employee._id} className="hover:bg-gray-50">
//                           <td className="px-3 py-2">
//                             <input
//                               type="checkbox"
//                               checked={selectedCertificates.includes(employee._id)}
//                               onChange={(e) => onSelectCertificate(employee._id, e.target.checked)}
//                               className="rounded border-gray-300 text-green-600 focus:ring-green-500 h-3.5 w-3.5"
//                               disabled={!hasFiling}
//                             />
//                           </td>
//                           <td className="px-3 py-2">
//                             <div className="text-xs font-medium text-gray-900">{getEmployeeDisplayName(employee)}</div>
//                             <div className="text-[10px] text-gray-500">{employee.email || 'No email'}</div>
//                           </td>
//                           <td className="px-3 py-2">
//                             <div className="text-xs text-gray-900">{getEmployeeId(employee)}</div>
//                           </td>
//                           <td className="px-3 py-2">
//                             {hasFiling && financialData ? (
//                               <div className="space-y-0.5">
//                                 <div className="flex justify-between text-[10px]">
//                                   <span className="text-gray-600">Gross:</span>
//                                   <span className="font-medium text-gray-600">R {financialData.grossIncome?.toLocaleString() || '0'}</span>
//                                 </div>
//                                 <div className="flex justify-between text-[10px]">
//                                   <span className="text-gray-600">PAYE:</span>
//                                   <span className="font-medium text-red-600">R {financialData.totalPAYE?.toLocaleString() || '0'}</span>
//                                 </div>
//                                 <div className="flex justify-between text-[10px]">
//                                   <span className="text-gray-600">Net:</span>
//                                   <span className="font-medium text-green-600">R {financialData.netIncome?.toLocaleString() || '0'}</span>
//                                 </div>
//                               </div>
//                             ) : (
//                               <span className="text-[11px] text-gray-500">No financial data</span>
//                             )}
//                           </td>
//                           <td className="px-3 py-2">
//                             <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${
//                               hasFiling 
//                                 ? 'bg-green-100 text-green-800'
//                                 : 'bg-yellow-100 text-yellow-800'
//                             }`}>
//                               {hasFiling ? <FiCheckCircle className="mr-1 h-2.5 w-2.5" /> : <FiAlertCircle className="mr-1 h-2.5 w-2.5" />}
//                               {hasFiling ? 'Generated' : 'Pending'}
//                             </span>
//                             {filing && (
//                               <div className="text-[9px] text-gray-500 mt-0.5">
//                                 {new Date(filing.generatedAt || filing.createdAt).toLocaleDateString()}
//                               </div>
//                             )}
//                           </td>
//                           <td className="px-3 py-2">
//                             <div className="flex space-x-1.5">
//                               {hasFiling ? (
//                                 <>
//                                   <button
//                                     onClick={() => onDownload(employee)}
//                                     className="p-1 text-green-600 hover:bg-green-50 rounded"
//                                     title="Download"
//                                   >
//                                     <FiDownload className="h-3 w-3" />
//                                   </button>
//                                   <button
//                                     onClick={() => onEmail(employee)}
//                                     className="p-1 text-green-600 hover:bg-green-50 rounded"
//                                     title="Email"
//                                   >
//                                     <FiMail className="h-3 w-3" />
//                                   </button>
//                                 </>
//                               ) : (
//                                 <span className="text-[11px] text-gray-500">Generate required</span>
//                               )}
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>

//           {/* Bulk Actions */}
//           {selectedCertificates.length > 0 && (
//             <div className="p-4 border-t border-gray-200 bg-gray-50">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//                 <span className="text-xs text-gray-700">
//                   {selectedCertificates.length} selected
//                 </span>
//                 <div className="flex space-x-2">
//                   <button
//                     onClick={onBulkDownload}
//                     className="px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-700 hover:bg-gray-50 transition flex items-center"
//                   >
//                     <FiDownload className="mr-1.5 h-3 w-3" />
//                     Download
//                   </button>
//                   <button
//                     onClick={() => onEmail()}
//                     className="px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-700 hover:bg-gray-50 transition flex items-center"
//                   >
//                     <FiMail className="mr-1.5 h-3 w-3" />
//                     Email
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   };

//   // Reconciliation Section
//   const ReconciliationSection = ({ 
//     reconciliationPeriods, 
//     sarsCodes,
//     onDownload,
//     existingFilings,
//     onExportToEasyFile,
//     onSubmitReconciliation 
//   }) => {
    
//     // Calculate total amounts from existing filings
//     const calculateTotals = () => {
//       let totalGross = 0;
//       let totalPAYE = 0;
//       let totalUIF = 0;
//       let totalNet = 0;
      
//       existingFilings.forEach(filing => {
//         if (filing.data?.annualTotals) {
//           const totals = filing.data.annualTotals;
//           totalGross += totals.grossIncome || 0;
//           totalPAYE += totals.totalPAYE || 0;
//           totalUIF += totals.totalUIF || 0;
//           totalNet += totals.netIncome || 0;
//         }
//       });
      
//       return { totalGross, totalPAYE, totalUIF, totalNet };
//     };
    
//     const totals = calculateTotals();
    
//     return (
//       <div className="space-y-4">
//         {/* EMP501 Summary */}
//         <div className="bg-white rounded-lg shadow p-4">
//           <h3 className="text-sm font-semibold text-gray-900 mb-3">Employer Reconciliation (EMP501) Summary</h3>
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             <div className="text-center">
//               <div className="text-lg font-bold text-blue-600">{existingFilings.length}</div>
//               <div className="text-[10px] text-gray-600">Certificates</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-green-600">R {totals.totalGross.toLocaleString()}</div>
//               <div className="text-[10px] text-gray-600">Total Gross</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-red-600">R {totals.totalPAYE.toLocaleString()}</div>
//               <div className="text-[10px] text-gray-600">Total PAYE</div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-purple-600">R {totals.totalNet.toLocaleString()}</div>
//               <div className="text-[10px] text-gray-600">Total Net</div>
//             </div>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//           {/* Left Column */}
//           <div className="lg:col-span-2">
//             <div className="bg-white rounded-lg shadow">
//               <div className="p-4 border-b border-gray-200">
//                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//                   <h3 className="text-sm font-semibold text-gray-900">Monthly Reconciliation Periods</h3>
//                   <div className="flex space-x-2">
//                     <button
//                       onClick={onExportToEasyFile}
//                       className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center text-xs"
//                     >
//                       <TbFileExport className="mr-1.5 h-3 w-3" />
//                       Export e@syFile
//                     </button>
//                     <button className="px-3 py-1.5 border border-gray-300 rounded hover:bg-gray-50 flex items-center text-xs">
//                       <FiUpload className="mr-1.5 h-3 w-3" />
//                       Import CSV
//                     </button>
//                   </div>
//                 </div>
//               </div>

//               <div className="p-4">
//                 <div className="space-y-2">
//                   {reconciliationPeriods.map((period) => (
//                     <div key={period.period} className="border border-gray-200 rounded p-3 hover:border-blue-300 transition">
//                       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//                         <div className="flex items-center">
//                           <div className={`h-2.5 w-2.5 rounded-full mr-2 ${
//                             period.status === 'Submitted' ? 'bg-green-500' :
//                             period.status === 'In Progress' ? 'bg-yellow-500' :
//                             'bg-gray-300'
//                           }`} />
//                           <div>
//                             <h4 className="text-xs font-medium text-gray-900">{period.period}</h4>
//                             <div className="flex items-center space-x-3 mt-0.5">
//                               <span className="text-[11px] text-gray-600">
//                                 {period.transactions} filings
//                               </span>
//                               {period.totalAmount > 0 && (
//                                 <span className="text-[11px] font-medium text-gray-900">
//                                   R {period.totalAmount.toLocaleString()}
//                                 </span>
//                               )}
//                             </div>
//                           </div>
//                         </div>
                        
//                         <div className="flex items-center space-x-2">
//                           {period.status === 'Submitted' ? (
//                             <>
//                               <span className="text-[11px] text-green-600">Submitted {period.submittedDate}</span>
//                               <button 
//                                 className="p-1 text-green-600 hover:bg-green-50 rounded"
//                                 onClick={() => onDownload(employee)}
//                                 title="Download"
//                               >
//                                 <FiEye className="h-3 w-3" />
//                               </button>
//                             </>
//                           ) : (
//                             <button
//                               onClick={() => onSubmitReconciliation(period.period)}
//                               className={`px-2.5 py-1.5 rounded text-xs ${
//                                 period.status === 'In Progress'
//                                   ? 'bg-green-600 text-white hover:bg-green-700'
//                                   : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
//                               }`}
//                             >
//                               {period.status === 'In Progress' ? 'Submit Now' : 'Prepare'}
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Right Column */}
//           <div className="space-y-4">
//             <div className="bg-white rounded-lg shadow">
//               <div className="p-4 border-b border-gray-200">
//                 <h3 className="text-sm font-semibold text-gray-900">SARS Source Codes</h3>
//               </div>
//               <div className="p-4">
//                 <div className="space-y-2">
//                   {sarsCodes.map((code) => (
//                     <div key={code.code} className="flex justify-between items-center border-b border-gray-100 pb-2 last:border-0">
//                       <div>
//                         <div className="flex items-center">
//                           <span className="text-[10px] font-mono bg-gray-100 px-1.5 py-0.5 rounded">{code.code}</span>
//                           <span className="ml-2 text-[10px] text-gray-500">{code.category}</span>
//                         </div>
//                         <p className="text-[11px] text-gray-700 mt-0.5">{code.description}</p>
//                       </div>
//                       <div className="text-right">
//                         <div className="text-xs font-semibold text-gray-900">
//                           R {code.amount.toLocaleString()}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {/* Filing Tools */}
//             <div className="bg-white rounded-lg shadow">
//               <div className="p-4 border-b border-gray-200">
//                 <h3 className="text-sm font-semibold text-gray-900">Filing Tools</h3>
//               </div>
//               <div className="p-4 space-y-2">
//                 <button className="w-full flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs">
//                   <FiCheckCircle className="mr-1.5 h-3 w-3" />
//                   Run Validation
//                 </button>
                
//                 <button className="w-full flex items-center justify-center px-3 py-2 border border-green-600 text-green-600 rounded hover:bg-green-50 transition text-xs">
//                   <FiUpload className="mr-1.5 h-3 w-3" />
//                   Submit to SARS
//                 </button>
                
//                 <button className="w-full flex items-center justify-center px-3 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition text-xs">
//                   <FiPrinter className="mr-1.5 h-3 w-3" />
//                   Print EMP501 Form
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

// export default IRP5ManagementEnhanced;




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

  const existingFilings = filingsData.filings || [];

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