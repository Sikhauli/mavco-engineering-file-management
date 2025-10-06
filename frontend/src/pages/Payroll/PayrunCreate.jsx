// import React, { useMemo, useState } from 'react';
// import { useMutation, useQuery } from 'react-query';
// import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError } from '../../helpers/constants';
// import { useNavigate } from 'react-router-dom';
// import AddPayrollData from './AddPayrollData';

// export default function PayrunCreate() {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({
//     name: '',
//     payPeriod: { startDate: '', endDate: '', payDate: '' },
//     employeeIds: [],
//   });
//   const [selectedEmployees, setSelectedEmployees] = useState([]);
//   const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
//   const [notification, setNotification] = useState(null);
//   const [search, setSearch] = useState('');
//   const [page, setPage] = useState(1);
//   const [typeFilter, setTypeFilter] = useState('');

//   const showNotification = (message, type = 'error') => {
//     setNotification({ message, type });
//     setTimeout(() => setNotification(null), 4000);
//   };

//   // Get all employees with search and pagination - increased limit to 20
//   const { data: employees, isLoading, error } = useQuery(
//     ['employees', { search, page, type: typeFilter }],
//     async () => {
//       try {
//         const response = await EMPLOYEE_ENDPOINTS.getEmployees({
//           search, 
//           page, 
//           limit: 20,
//           type: typeFilter,
//         });
//         return response;
//       } catch (err) {
//         throw new Error(getAxiosError(err));
//       }
//     },
//     {
//       onError: (err) => {
//         showNotification(err.message, 'error');
//       }
//     }
//   );

//   // Get existing payruns to filter out employees already in payruns
//   const { data: existingPayruns } = useQuery(
//     'existingPayruns',
//     () => PAYRUN_ENDPOINTS.getPayruns({ limit: 100 }),
//     {
//       onError: (err) => {
//         console.error('Failed to fetch payruns:', err);
//       }
//     }
//   );

//   // Filter employees - only show those not in existing payruns
//   const availableEmployees = useMemo(() => {
//     if (!employees) return [];
    
//     const employeesInPayruns = new Set();
//     existingPayruns?.payruns?.forEach(payrun => {
//       payrun.employeeIds?.forEach(empId => {
//         employeesInPayruns.add(empId);
//       });
//     });

//     return employees.filter(emp => !employeesInPayruns.has(emp._id));
//   }, [employees, existingPayruns]);

//   const create = useMutation(() => PAYRUN_ENDPOINTS.createPayrun(form), {
//     onSuccess: (res) => {
//       const payrun = res?.payrun || res;
//       navigate(`/payroll/payruns/${payrun._id}`);
//     },
//     onError: (err) => {
//       showNotification(err.message, 'error');
//     }
//   });

//   const onSubmit = (e) => {
//     e.preventDefault();
//     if (selectedEmployees.length === 0) {
//       showNotification('Please select at least one employee', 'error');
//       return;
//     }
//     const employeeIds = selectedEmployees.map(e => e._id);
//     setForm(prev => ({ ...prev, employeeIds }));
//     create.mutate();
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-3 sm:p-4">
//       <div className="max-w-4xl mx-auto">
//         {/* Header */}
//         <div className="mb-4 sm:mb-6">
//           <button 
//             onClick={() => navigate(-1)}
//             className="flex items-center gap-1 text-gray-500 mb-3 text-xs hover:text-gray-700 transition-colors"
//           >
//             <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
//             </svg>
//             Back
//           </button>
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
//             <div>
//               <h1 className="text-lg sm:text-xl font-semibold text-gray-900">Create Payrun</h1>
//               <p className="mt-1 text-xs text-gray-500 max-w-2xl">
//                 Set up pay period and select available employees for payroll processing
//               </p>
//             </div>
//             {selectedEmployees.length > 0 && (
//               <div className="mt-2 sm:mt-0 px-3 py-1 bg-green-50 border border-green-200 rounded-lg">
//                 <span className="text-xs font-medium text-green-700">
//                   {selectedEmployees.length} selected
//                 </span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Notification */}
//         {notification && (
//           <div className={`mb-4 p-3 rounded-lg text-xs ${
//             notification.type === 'error' 
//               ? 'bg-red-50 border border-red-200 text-red-700' 
//               : 'bg-green-50 border border-green-200 text-green-700'
//           }`}>
//             {notification.message}
//           </div>
//         )}

//         <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
//           <form onSubmit={onSubmit} className="p-4 sm:p-6 space-y-6">
//             {/* Payrun Details */}
//             <div className="space-y-4">
//               <h2 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2">
//                 Payrun Details
//               </h2>
              
//               <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                 {/* Payrun Name */}
//                 <div>
//                   <label className="block text-xs font-medium text-gray-600 mb-2">
//                     Payrun Name
//                   </label>
//                   <input 
//                     value={form.name} 
//                     onChange={(e) => setForm({ ...form, name: e.target.value })} 
//                     className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                     placeholder="Enter payrun name"
//                     required
//                   />
//                 </div>

//                 {/* Pay Period */}
//                 <div className="lg:col-span-2">
//                   <label className="block text-xs font-medium text-gray-600 mb-3">
//                     Pay Period
//                   </label>
//                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">Start Date</label>
//                       <input 
//                         type="date" 
//                         value={form.payPeriod.startDate} 
//                         onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, startDate: e.target.value } })} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">End Date</label>
//                       <input 
//                         type="date" 
//                         value={form.payPeriod.endDate} 
//                         onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, endDate: e.target.value } })} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                         required
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">Pay Date</label>
//                       <input 
//                         type="date" 
//                         value={form.payPeriod.payDate} 
//                         onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, payDate: e.target.value } })} 
//                         className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                         required
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Employee Selection */}
//             <div className="space-y-4">
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
//                 <h2 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2">
//                   Employee Selection
//                 </h2>
//                 <div className="mt-2 sm:mt-0 flex items-center gap-3 text-xs text-gray-500">
//                   {availableEmployees.length > 0 && (
//                     <span>
//                       {availableEmployees.length} available
//                     </span>
//                   )}
//                   {selectedEmployees.length > 0 && (
//                     <span className="text-green-600 font-medium">
//                       {selectedEmployees.length} selected
//                     </span>
//                   )}
//                 </div>
//               </div>

//               {/* Search and Filters */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                 <div>
//                   <label className="block text-xs font-medium text-gray-600 mb-2">
//                     Search Employees
//                   </label>
//                   <input
//                     type="text"
//                     placeholder="Search by name or employee ID..."
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-medium text-gray-600 mb-2">
//                     Filter by Type
//                   </label>
//                   <select
//                     value={typeFilter}
//                     onChange={(e) => setTypeFilter(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
//                   >
//                     <option value="">All Types</option>
//                     <option value="full-time">Full Time</option>
//                     <option value="part-time">Part Time</option>
//                     <option value="contractor">Contractor</option>
//                   </select>
//                 </div>
//               </div>

//               {isLoading ? (
//                 <div className="text-center py-8">
//                   <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
//                   <p className="mt-2 text-xs text-gray-500">Loading employees...</p>
//                 </div>
//               ) : error ? (
//                 <div className="text-center py-8 text-red-600 text-xs">
//                   <svg className="w-8 h-8 mx-auto mb-2 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
//                   </svg>
//                   Failed to load employees
//                 </div>
//               ) : availableEmployees.length === 0 ? (
//                 <div className="text-center py-8 border border-dashed border-gray-300 rounded">
//                   <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
//                   </svg>
//                   <p className="text-gray-500 text-xs">
//                     {search || typeFilter ? 'No employees found' : 'No available employees'}
//                   </p>
//                   {(search || typeFilter) && (
//                     <button
//                       type="button"
//                       onClick={() => { setSearch(''); setTypeFilter(''); }}
//                       className="mt-2 text-green-600 hover:text-green-700 text-xs font-medium"
//                     >
//                       Clear filters
//                     </button>
//                   )}
//                 </div>
//               ) : (
//                 <>
//                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto p-1">
//                     {availableEmployees.map(emp => {
//                       const checked = selectedEmployees.some(se => se._id === emp._id);
//                       return (
//                         <div
//                           key={emp._id}
//                           className={`p-3 border rounded-lg transition-all duration-200 ${
//                             checked 
//                               ? 'border-green-500 bg-green-50' 
//                               : 'border-gray-200 hover:border-gray-300'
//                           }`}
//                         >
//                           <label className="flex flex-col gap-2 cursor-pointer">
//                             <div className="flex items-start gap-2">
//                               <input
//                                 type="checkbox"
//                                 className="h-3 w-3 text-green-600 focus:ring-green-500 border-gray-300 rounded mt-0.5"
//                                 checked={checked}
//                                 onChange={(e) => {
//                                   setSelectedEmployees(prev => 
//                                     e.target.checked 
//                                       ? [...prev, emp] 
//                                       : prev.filter(p => p._id !== emp._id)
//                                   );
//                                 }}
//                               />
//                               <div className="flex-1 min-w-0">
//                                 <span className="block font-medium text-gray-900 text-xs">
//                                   {emp.firstName && emp.lastName
//                                     ? `${emp.firstName} ${emp.lastName}`
//                                     : `${emp.learnerName} ${emp.surname}`}
//                                 </span>
//                                 {emp.employeeId && (
//                                   <span className="block text-gray-500 text-[10px] mt-0.5">
//                                     ID: {emp.employeeId}
//                                   </span>
//                                 )}
//                                 {(emp.department || emp.type) && (
//                                   <span className="block text-gray-500 text-[10px]">
//                                     {emp.department || emp.type}
//                                   </span>
//                                 )}
//                               </div>
//                             </div>
//                             <div className="flex justify-between items-center">
//                               <span className={`text-[10px] px-1.5 py-0.5 rounded ${
//                                 emp.type === 'full-time' 
//                                   ? 'bg-blue-100 text-blue-700'
//                                   : emp.type === 'part-time'
//                                   ? 'bg-purple-100 text-purple-700'
//                                   : 'bg-orange-100 text-orange-700'
//                               }`}>
//                                 {emp.type || 'Employee'}
//                               </span>
//                               <button 
//                                 type="button" 
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setActiveEmployeeForPayroll(emp);
//                                 }}
//                                 className="px-2 py-1 bg-white border border-green-600 text-green-700 text-[10px] font-medium rounded hover:bg-green-50 transition-colors"
//                               >
//                                 Pay Data
//                               </button>
//                             </div>
//                           </label>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   {/* Pagination */}
//                   {employees?.pagination && employees.pagination.totalPages > 1 && (
//                     <div className="flex items-center justify-between border-t border-gray-200 pt-3">
//                       <button
//                         type="button"
//                         onClick={() => setPage(p => Math.max(1, p - 1))}
//                         disabled={page === 1}
//                         className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                       >
//                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
//                         </svg>
//                         Prev
//                       </button>
//                       <span className="text-xs text-gray-500">
//                         Page {page} of {employees.pagination.totalPages}
//                       </span>
//                       <button
//                         type="button"
//                         onClick={() => setPage(p => Math.min(employees.pagination.totalPages, p + 1))}
//                         disabled={page === employees.pagination.totalPages}
//                         className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                       >
//                         Next
//                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//                         </svg>
//                       </button>
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>

//             {/* Action Buttons */}
//             <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-gray-200">
//               <button 
//                 type="submit" 
//                 disabled={create.isLoading || selectedEmployees.length === 0}
//                 className="flex-1 px-4 py-2.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
//               >
//                 {create.isLoading ? (
//                   <>
//                     <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
//                     Creating...
//                   </>
//                 ) : (
//                   <>
//                     <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//                     </svg>
//                     Create Payrun
//                   </>
//                 )}
//               </button>
//               <button 
//                 type="button" 
//                 onClick={() => navigate(-1)}
//                 className="flex-1 px-4 py-2.5 bg-white border border-gray-300 text-gray-600 text-xs font-medium rounded hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-400"
//               >
//                 Cancel
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>

//       {/* Modal for adding per-employee payroll data */}
//       <AddPayrollData
//         employee={activeEmployeeForPayroll}
//         isOpen={!!activeEmployeeForPayroll}
//         onClose={() => setActiveEmployeeForPayroll(null)}
//         onSave={(payload) => {
//           setActiveEmployeeForPayroll(null);
//         }}
//       />
//     </div>
//   );
// }





import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';
import AddPayrollData from './AddPayrollData';

export default function PayrunCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    payPeriod: { startDate: '', endDate: '', payDate: '' },
    employeeIds: [],
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
  const [notification, setNotification] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');

  const showNotification = (message, type = 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Get all employees with search and pagination
  const { data: employeesResponse, isLoading, error } = useQuery(
    ['employees', { search, page, type: typeFilter }],
    async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({
          search, 
          page, 
          limit: 20,
          type: typeFilter,
        });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  // Get existing payruns to filter out employees already in payruns
  const { data: existingPayruns } = useQuery(
    'existingPayruns',
    () => PAYRUN_ENDPOINTS.getPayruns({ limit: 100 }),
    {
      onError: (err) => {
        console.error('Failed to fetch payruns:', err);
      }
    }
  );

  // Filter employees - only show those not in existing payruns
  const availableEmployees = useMemo(() => {
    const employeesList = employeesResponse?.users || employeesResponse?.data || employeesResponse || [];
    
    if (!employeesList || employeesList.length === 0) return [];
    
    const employeesInPayruns = new Set();
    existingPayruns?.payruns?.forEach(payrun => {
      payrun.employeeIds?.forEach(empId => {
        employeesInPayruns.add(empId);
      });
    });

    return employeesList.filter(emp => !employeesInPayruns.has(emp._id));
  }, [employeesResponse, existingPayruns]);

  const create = useMutation(
    async (submitData) => {
      console.log('Sending to API:', submitData);
      
      // Try different payload structures
      const payloads = [
        submitData, // Original structure
        {
          ...submitData,
          employees: submitData.employeeIds // Some APIs expect 'employees' instead of 'employeeIds'
        },
        {
          name: submitData.name,
          payPeriod: submitData.payPeriod,
          employees: submitData.employeeIds
        }
      ];

      let lastError;
      
      // Try each payload structure
      for (const payload of payloads) {
        try {
          console.log('Trying payload:', payload);
          const response = await PAYRUN_ENDPOINTS.createPayrun(payload);
          console.log('Success with payload:', payload);
          return response;
        } catch (err) {
          console.log('Failed with payload:', payload, err);
          lastError = err;
          // Continue to next payload
        }
      }
      
      // If all attempts failed, throw the last error
      throw lastError;
    },
    {
      onSuccess: (res) => {
        console.log('Create payrun success:', res);
        const payrun = res?.payrun || res;
        navigate(`/payroll/payruns/${payrun._id}`);
      },
      onError: (err) => {
        console.error('Create payrun error:', err);
        const errorMessage = getAxiosError(err);
        showNotification(errorMessage, 'error');
      }
    }
  );

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedEmployees.length === 0) {
      showNotification('Please select at least one employee', 'error');
      return;
    }
    
    // Validate that selected employees have valid _id fields
    const validEmployees = selectedEmployees.filter(emp => {
      if (!emp._id) {
        console.warn('Employee missing _id:', emp);
        return false;
      }
      return true;
    });

    if (validEmployees.length === 0) {
      showNotification('No valid employees selected (missing IDs)', 'error');
      return;
    }
    
    const employeeIds = validEmployees.map(e => e._id);
    
    console.log('Selected employees:', selectedEmployees);
    console.log('Valid employee IDs:', employeeIds);
    
    // Create the complete form data with updated employeeIds
    const submitData = {
      ...form,
      employeeIds: employeeIds
    };
    
    console.log('Submitting data:', submitData);
    
    // Update local state
    setForm(submitData);
    
    // Submit with the complete, updated data
    create.mutate(submitData);
  };

  // Debug: Log available employees structure
  React.useEffect(() => {
    if (availableEmployees.length > 0) {
      console.log('Available employees sample:', availableEmployees[0]);
    }
  }, [availableEmployees]);

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-gray-500 mb-3 text-xs hover:text-gray-700 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900">Create Payrun</h1>
              <p className="mt-1 text-xs text-gray-500 max-w-2xl">
                Set up pay period and select available employees for payroll processing
              </p>
            </div>
            {selectedEmployees.length > 0 && (
              <div className="mt-2 sm:mt-0 px-3 py-1 bg-green-50 border border-green-200 rounded-lg">
                <span className="text-xs font-medium text-green-700">
                  {selectedEmployees.length} selected
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div className={`mb-4 p-3 rounded-lg text-xs ${
            notification.type === 'error' 
              ? 'bg-red-50 border border-red-200 text-red-700' 
              : 'bg-green-50 border border-green-200 text-green-700'
          }`}>
            {notification.message}
          </div>
        )}

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <form onSubmit={onSubmit} className="p-4 sm:p-6 space-y-6">
            {/* Payrun Details */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2">
                Payrun Details
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Payrun Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Payrun Name
                  </label>
                  <input 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                    placeholder="Enter payrun name"
                    required
                  />
                </div>

                {/* Pay Period */}
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-3">
                    Pay Period
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                      <input 
                        type="date" 
                        value={form.payPeriod.startDate} 
                        onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, startDate: e.target.value } })} 
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">End Date</label>
                      <input 
                        type="date" 
                        value={form.payPeriod.endDate} 
                        onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, endDate: e.target.value } })} 
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Pay Date</label>
                      <input 
                        type="date" 
                        value={form.payPeriod.payDate} 
                        onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, payDate: e.target.value } })} 
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Employee Selection */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-sm font-medium text-gray-900 border-b border-gray-200 pb-2">
                  Employee Selection
                </h2>
                <div className="mt-2 sm:mt-0 flex items-center gap-3 text-xs text-gray-500">
                  {availableEmployees.length > 0 && (
                    <span>
                      {availableEmployees.length} available
                    </span>
                  )}
                  {selectedEmployees.length > 0 && (
                    <span className="text-green-600 font-medium">
                      {selectedEmployees.length} selected
                    </span>
                  )}
                </div>
              </div>

              {/* Search and Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Search Employees
                  </label>
                  <input
                    type="text"
                    placeholder="Search by name or employee ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Filter by Type
                  </label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-green-500 focus:border-green-500 text-gray-700"
                  >
                    <option value="">All Types</option>
                    <option value="full-time">Full Time</option>
                    <option value="part-time">Part Time</option>
                    <option value="contractor">Contractor</option>
                  </select>
                </div>
              </div>

              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                  <p className="mt-2 text-xs text-gray-500">Loading employees...</p>
                </div>
              ) : error ? (
                <div className="text-center py-8 text-red-600 text-xs">
                  <svg className="w-8 h-8 mx-auto mb-2 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  Failed to load employees
                </div>
              ) : availableEmployees.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-gray-300 rounded">
                  <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                  <p className="text-gray-500 text-xs">
                    {search || typeFilter ? 'No employees found' : 'No available employees'}
                  </p>
                  {(search || typeFilter) && (
                    <button
                      type="button"
                      onClick={() => { setSearch(''); setTypeFilter(''); }}
                      className="mt-2 text-green-600 hover:text-green-700 text-xs font-medium"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto p-1">
                    {availableEmployees.map(emp => {
                      const checked = selectedEmployees.some(se => se._id === emp._id);
                      return (
                        <div
                          key={emp._id}
                          className={`p-3 border rounded-lg transition-all duration-200 ${
                            checked 
                              ? 'border-green-500 bg-green-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <label className="flex flex-col gap-2 cursor-pointer">
                            <div className="flex items-start gap-2">
                              <input
                                type="checkbox"
                                className="h-3 w-3 text-green-600 focus:ring-green-500 border-gray-300 rounded mt-0.5"
                                checked={checked}
                                onChange={(e) => {
                                  setSelectedEmployees(prev => 
                                    e.target.checked 
                                      ? [...prev, emp] 
                                      : prev.filter(p => p._id !== emp._id)
                                  );
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <span className="block font-medium text-gray-900 text-xs">
                                  {emp.firstName && emp.lastName
                                    ? `${emp.firstName} ${emp.lastName}`
                                    : `${emp.learnerName} ${emp.surname}`}
                                </span>
                                {emp.employeeId && (
                                  <span className="block text-gray-500 text-[10px] mt-0.5">
                                    ID: {emp.employeeId}
                                  </span>
                                )}
                                {(emp.department || emp.type) && (
                                  <span className="block text-gray-500 text-[10px]">
                                    {emp.department || emp.type}
                                  </span>
                                )}
                                <span className="block text-gray-400 text-[10px]">
                                  DB ID: {emp._id}
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                                emp.type === 'full-time' 
                                  ? 'bg-blue-100 text-blue-700'
                                  : emp.type === 'part-time'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-orange-100 text-orange-700'
                              }`}>
                                {emp.type || 'Employee'}
                              </span>
                              <button 
                                type="button" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveEmployeeForPayroll(emp);
                                }}
                                className="px-2 py-1 bg-white border border-green-600 text-green-700 text-[10px] font-medium rounded hover:bg-green-50 transition-colors"
                              >
                                Pay Data
                              </button>
                            </div>
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {employeesResponse?.pagination && employeesResponse.pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                      <button
                        type="button"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Prev
                      </button>
                      <span className="text-xs text-gray-500">
                        Page {page} of {employeesResponse.pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPage(p => Math.min(employeesResponse.pagination.totalPages, p + 1))}
                        disabled={page === employeesResponse.pagination.totalPages}
                        className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded text-xs text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-gray-200">
              <button 
                type="submit" 
                disabled={create.isLoading || selectedEmployees.length === 0}
                className="flex-1 px-4 py-2.5 bg-green-600 text-white text-xs font-medium rounded hover:bg-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
              >
                {create.isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Create Payrun
                  </>
                )}
              </button>
              <button 
                type="button" 
                onClick={() => navigate(-1)}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-300 text-gray-600 text-xs font-medium rounded hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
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