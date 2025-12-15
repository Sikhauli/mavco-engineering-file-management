// import React from 'react';
// import { DocumentArrowDownIcon, EnvelopeIcon, EyeIcon } from '@heroicons/react/24/outline';
// import StatusBadge from './StatusBadge';

// const EmployeeSelectionTable = ({ 
//   employees, 
//   selectedEmployees, 
//   onSelectAll, 
//   onSelectEmployee, 
//   loading,
//   existingFilings,
//   selectedYear,
//   viewMode = 'list'
// }) => {
//   const allSelected = employees.length > 0 && selectedEmployees.length === employees.length;
//   const someSelected = selectedEmployees.length > 0 && !allSelected;

//   const getEmployeeFilingStatus = (employeeId) => {
//     const filing = existingFilings?.find(f => 
//       f.employee === employeeId && f.taxYear === selectedYear.toString()
//     );
//     return filing ? filing.status : 'not-generated';
//   };

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-32">
//         <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
//       </div>
//     );
//   }

//   if (employees.length === 0) {
//     return (
//       <div className="text-center py-8 bg-gray-50 rounded-lg">
//         <p className="text-xs text-gray-500">No employees found</p>
//       </div>
//     );
//   }

//   if (viewMode === 'grid') {
//     return (
//       <div className="bg-gray-50 rounded-lg p-4">
//         <div className="flex items-center mb-4 p-3 bg-white rounded border shadow-sm">
//           <input
//             type="checkbox"
//             checked={allSelected}
//             ref={input => {
//               if (input) {
//                 input.indeterminate = someSelected;
//               }
//             }}
//             onChange={(e) => onSelectAll(e.target.checked)}
//             className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
//           />
//           <span className="ml-3 text-sm font-medium text-gray-700">
//             Select All Employees ({employees.length})
//           </span>
//           <span className="ml-auto text-xs text-gray-500">
//             {selectedEmployees.length} selected
//           </span>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
//           {employees.map(employee => {
//             const status = getEmployeeFilingStatus(employee._id);
//             const isSelected = selectedEmployees.includes(employee._id);
            
//             return (
//               <div 
//                 key={employee._id} 
//                 className={`p-3 bg-white rounded-lg border transition-all duration-200 ${
//                   isSelected 
//                     ? 'border-green-500 bg-green-50 shadow-sm' 
//                     : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
//                 }`}
//               >
//                 <div className="flex items-start justify-between mb-2">
//                   <input
//                     type="checkbox"
//                     checked={isSelected}
//                     onChange={(e) => onSelectEmployee(employee._id, e.target.checked)}
//                     className="h-4 w-4 text-green-600 rounded focus:ring-green-500 mt-0.5"
//                   />
//                   <StatusBadge status={status} />
//                 </div>
                
//                 <div className="space-y-1">
//                   <h4 className="text-sm font-medium text-gray-900 line-clamp-1 uppercase">
//                     {getEmployeeDisplayName(employee)}
//                   </h4>
//                   {getEmployeeId(employee) && (
//                     <p className="text-xs text-gray-500">ID: {getEmployeeId(employee)}</p>
//                   )}
//                   {employee.taxNumber && (
//                     <p className="text-xs text-gray-500">Tax: {employee.taxNumber}</p>
//                   )}
//                 </div>

//                 <div className="mt-3 flex gap-1">
//                   <button 
//                     onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
//                     disabled={status === 'not-generated'}
//                     className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                     title="Download IRP5"
//                   >
//                     <DocumentArrowDownIcon className="w-3 h-3" />
//                   </button>
//                   <button 
//                     onClick={() => {/* Email functionality */}}
//                     disabled={status === 'not-generated'}
//                     className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                     title="Email IRP5"
//                   >
//                     <EnvelopeIcon className="w-3 h-3" />
//                   </button>
//                   <button 
//                     onClick={() => {/* View details */}}
//                     className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
//                     title="View Details"
//                   >
//                     <EyeIcon className="w-3 h-3" />
//                   </button>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     );
//   }

//   // List View
//   return (
//     <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
//       <div className="flex items-center mb-3 p-3 bg-white rounded border shadow-sm">
//         <input
//           type="checkbox"
//           checked={allSelected}
//           ref={input => {
//             if (input) {
//               input.indeterminate = someSelected;
//             }
//           }}
//           onChange={(e) => onSelectAll(e.target.checked)}
//           className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
//         />
//         <span className="ml-3 text-sm font-medium text-gray-700">
//           Select All Employees ({employees.length})
//         </span>
//         <span className="ml-auto text-xs text-gray-500">
//           {selectedEmployees.length} selected
//         </span>
//       </div>

//       <div className="space-y-2">
//         {employees.map(employee => {
//           const status = getEmployeeFilingStatus(employee._id);
          
//           return (
//             <div 
//               key={employee._id} 
//               className={`flex items-center p-3 bg-white rounded border transition-all duration-200 ${
//                 selectedEmployees.includes(employee._id)
//                   ? 'border-green-500 bg-green-50 shadow-sm' 
//                   : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
//               }`}
//             >
//               <input
//                 type="checkbox"
//                 checked={selectedEmployees.includes(employee._id)}
//                 onChange={(e) => onSelectEmployee(employee._id, e.target.checked)}
//                 className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
//               />
              
//               <div className="ml-3 flex-1 min-w-0">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <span className="text-sm font-medium text-gray-900">
//                       {employee.personalDetails?.firstName} {employee.personalDetails?.lastName}
//                     </span>
//                     {employee.employeeId && (
//                       <span className="text-xs text-gray-500 ml-2">({employee.employeeId})</span>
//                     )}
//                   </div>
//                   <StatusBadge status={status} />
//                 </div>
                
//                 <div className="flex items-center gap-4 mt-1">
//                   {employee.taxNumber && (
//                     <span className="text-xs text-gray-500">Tax: {employee.taxNumber}</span>
//                   )}
//                   <span className="text-xs text-gray-500">
//                     {employee.personalDetails?.idNumber || 'ID not set'}
//                   </span>
//                 </div>
//               </div>

//               <div className="flex gap-1 ml-3">
//                 <button 
//                   onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
//                   disabled={status === 'not-generated'}
//                   className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
//                   title="Download IRP5"
//                 >
//                   <DocumentArrowDownIcon className="w-4 h-4" />
//                 </button>
//                 <button 
//                   onClick={() => {/* Email functionality */}}
//                   disabled={status === 'not-generated'}
//                   className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
//                   title="Email IRP5"
//                 >
//                   <EnvelopeIcon className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// };

// export default EmployeeSelectionTable;



import React from 'react';
import { DocumentArrowDownIcon, EnvelopeIcon, EyeIcon } from '@heroicons/react/24/outline';
import StatusBadge from './StatusBadge';

const EmployeeSelectionTable = ({ 
  employees, 
  selectedEmployees, 
  onSelectAll, 
  onSelectEmployee, 
  loading,
  existingFilings,
  selectedYear,
  viewMode = 'list',
  getEmployeeDisplayName, // Add this prop
  getEmployeeId, // Add this prop
  showStatus = false, // Optional: control status badge display
  hasEmployeeFiling // Optional: for filing check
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
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500">No employees found</p>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center mb-4 p-3 bg-white rounded border shadow-sm">
          <input
            type="checkbox"
            checked={allSelected}
            ref={input => {
              if (input) {
                input.indeterminate = someSelected;
              }
            }}
            onChange={(e) => onSelectAll(e.target.checked)}
            className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
          />
          <span className="ml-3 text-sm font-medium text-gray-700">
            Select All Employees ({employees.length})
          </span>
          <span className="ml-auto text-xs text-gray-500">
            {selectedEmployees.length} selected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {employees.map(employee => {
            const status = getEmployeeFilingStatus(employee._id);
            const isSelected = selectedEmployees.includes(employee._id);
            const hasFiling = hasEmployeeFiling ? hasEmployeeFiling(employee) : false;
            
            return (
              <div 
                key={employee._id} 
                className={`p-3 bg-white rounded-lg border transition-all duration-200 ${
                  isSelected 
                    ? 'border-green-500 bg-green-50 shadow-sm' 
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => onSelectEmployee(employee._id, e.target.checked)}
                    className="h-4 w-4 text-green-600 rounded focus:ring-green-500 mt-0.5"
                  />
                  {showStatus && (
                    <StatusBadge status={hasFiling ? 'generated' : 'pending'} />
                  )}
                </div>
                
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-1 uppercase">
                    {getEmployeeDisplayName ? getEmployeeDisplayName(employee) : 
                      `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 
                      'Unknown Employee'}
                  </h4>
                  {getEmployeeId && getEmployeeId(employee) && (
                    <p className="text-xs text-gray-500">ID: {getEmployeeId(employee)}</p>
                  )}
                  {employee.taxNumber && (
                    <p className="text-xs text-gray-500">Tax: {employee.taxNumber}</p>
                  )}
                  {employee.personalDetails?.idNumber && (
                    <p className="text-xs text-gray-500">ID No: {employee.personalDetails.idNumber}</p>
                  )}
                </div>

                <div className="mt-3 flex gap-1">
                  <button 
                    onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
                    disabled={!hasFiling}
                    className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Download IRP5"
                  >
                    <DocumentArrowDownIcon className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={() => {/* Email functionality */}}
                    disabled={!hasFiling}
                    className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Email IRP5"
                  >
                    <EnvelopeIcon className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={() => {/* View details */}}
                    className="flex-1 flex items-center justify-center px-2 py-1 text-xs text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                    title="View Details"
                  >
                    <EyeIcon className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
      <div className="flex items-center mb-3 p-3 bg-white rounded border shadow-sm">
        <input
          type="checkbox"
          checked={allSelected}
          ref={input => {
            if (input) {
              input.indeterminate = someSelected;
            }
          }}
          onChange={(e) => onSelectAll(e.target.checked)}
          className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
        />
        <span className="ml-3 text-sm font-medium text-gray-700">
          Select All Employees ({employees.length})
        </span>
        <span className="ml-auto text-xs text-gray-500">
          {selectedEmployees.length} selected
        </span>
      </div>

      <div className="space-y-2">
        {employees.map(employee => {
          const status = getEmployeeFilingStatus(employee._id);
          const hasFiling = hasEmployeeFiling ? hasEmployeeFiling(employee) : false;
          
          return (
            <div 
              key={employee._id} 
              className={`flex items-center p-3 bg-white rounded border transition-all duration-200 ${
                selectedEmployees.includes(employee._id)
                  ? 'border-green-500 bg-green-50 shadow-sm' 
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedEmployees.includes(employee._id)}
                onChange={(e) => onSelectEmployee(employee._id, e.target.checked)}
                className="h-4 w-4 text-green-600 rounded focus:ring-green-500"
              />
              
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-gray-900">
                      {getEmployeeDisplayName ? getEmployeeDisplayName(employee) : 
                        `${employee.personalDetails?.firstName || ''} ${employee.personalDetails?.lastName || ''}`.trim() || 
                        'Unknown Employee'}
                    </span>
                    {getEmployeeId && getEmployeeId(employee) && (
                      <span className="text-xs text-gray-500 ml-2">({getEmployeeId(employee)})</span>
                    )}
                  </div>
                  {showStatus && (
                    <StatusBadge status={hasFiling ? 'generated' : 'pending'} />
                  )}
                </div>
                
                <div className="flex items-center gap-4 mt-1">
                  {employee.taxNumber && (
                    <span className="text-xs text-gray-500">Tax: {employee.taxNumber}</span>
                  )}
                  <span className="text-xs text-gray-500">
                    {employee.personalDetails?.idNumber || 'ID not set'}
                  </span>
                </div>
              </div>

              <div className="flex gap-1 ml-3">
                <button 
                  onClick={() => window.open(`/api/filing/irp5/download?employeeId=${employee._id}&taxYear=${selectedYear}`, '_blank')}
                  disabled={!hasFiling}
                  className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  title="Download IRP5"
                >
                  <DocumentArrowDownIcon className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => {/* Email functionality */}}
                  disabled={!hasFiling}
                  className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  title="Email IRP5"
                >
                  <EnvelopeIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EmployeeSelectionTable;