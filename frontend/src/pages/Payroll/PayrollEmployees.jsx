// import React, { useState } from 'react';
// import { useQuery } from 'react-query';
// import { Link } from 'react-router-dom';
// import { PlusIcon, MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline';
// import { EMPLOYEE_ENDPOINTS } from '../../helpers/constants';

// const Employees = () => {
//   const [search, setSearch] = useState('');
//   const [page, setPage] = useState(1);

//   const { data, isLoading, error } = useQuery(
//     ['employees', { search, page }],
//     () => EMPLOYEE_ENDPOINTS.getEmployees({ search, page, limit: 10 })
//   );

//   const handleSearch = (e) => {
//     e.preventDefault();
//     setPage(1);
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="rounded-md bg-red-50 p-4">
//         <div className="flex">
//           <div className="ml-3">
//             <h3 className="text-sm font-medium text-red-800">
//               Error loading employees
//             </h3>
//             <div className="mt-2 text-sm text-red-700">
//               {error.response?.data?.message || error.message}
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="md:flex md:items-center md:justify-between">
//         <div className="flex-1 min-w-0">
//           <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
//             Employees
//           </h2>
//         </div>
//         <div className="mt-4 flex md:mt-0 md:ml-4">
//           <Link
//             to="/employees/new"
//             className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//           >
//             <PlusIcon className="h-4 w-4 mr-2" />
//             Add Employee
//           </Link>
//         </div>
//       </div>

//       {/* Search */}
//       <div className="bg-white shadow sm:rounded-lg">
//         <div className="px-4 py-5 sm:p-6">
//           <form onSubmit={handleSearch} className="flex space-x-4">
//             <div className="flex-1">
//               <div className="relative">
//                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                   <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
//                 </div>
//                 <input
//                   type="text"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
//                   placeholder="Search employees..."
//                 />
//               </div>
//             </div>
//             <button
//               type="submit"
//               className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//             >
//               Search
//             </button>
//           </form>
//         </div>
//       </div>

//       {/* Employee List */}
//       <div className="bg-white shadow overflow-hidden sm:rounded-md">
//         <ul className="divide-y divide-gray-200">
//           {data?.employees?.map((employee) => (
//             <li key={employee._id}>
//               <Link to={`/employees/${employee._id}`} className="block hover:bg-gray-50">
//                 <div className="px-4 py-4 flex items-center justify-between sm:px-6">
//                   <div className="flex items-center">
//                     <div className="flex-shrink-0">
//                       <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
//                         <span className="text-sm font-medium text-gray-700">
//                           {employee.personalDetails.firstName[0]}{employee.personalDetails.lastName[0]}
//                         </span>
//                       </div>
//                     </div>
//                     <div className="ml-4">
//                       <div className="text-sm font-medium text-gray-900">
//                         {employee.personalDetails.firstName} {employee.personalDetails.lastName}
//                       </div>
//                       <div className="text-sm text-gray-500">
//                         {employee.employmentDetails.position} • {employee.employeeId}
//                       </div>
//                     </div>
//                   </div>
//                   <div className="flex items-center">
//                     <div className="text-sm text-gray-900">
//                       R{employee.employmentDetails.salary?.toLocaleString()}
//                     </div>
//                     <div className="ml-4">
//                       <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                         employee.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
//                       }`}>
//                         {employee.isActive ? 'Active' : 'Inactive'}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </Link>
//             </li>
//           ))}
//           {(!data?.employees || data.employees.length === 0) && (
//             <li>
//               <div className="px-4 py-12 text-center sm:px-6">
//                 <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
//                 <h3 className="mt-2 text-sm font-medium text-gray-900">No employees</h3>
//                 <p className="mt-1 text-sm text-gray-500">
//                   Get started by adding your first employee.
//                 </p>
//                 <div className="mt-6">
//                   <Link
//                     to="/employees/new"
//                     className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                   >
//                     <PlusIcon className="h-4 w-4 mr-2" />
//                     Add Employee
//                   </Link>
//                 </div>
//               </div>
//             </li>
//           )}
//         </ul>

//         {/* Pagination */}
//         {data && data.totalPages > 1 && (
//           <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
//             <div className="flex-1 flex justify-between items-center">
//               <div>
//                 <p className="text-sm text-gray-700">
//                   Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
//                   <span className="font-medium">
//                     {Math.min(page * 10, data.total)}
//                   </span>{' '}
//                   of <span className="font-medium">{data.total}</span> results
//                 </p>
//               </div>
//               <div className="flex space-x-2">
//                 <button
//                   onClick={() => setPage(page - 1)}
//                   disabled={page === 1}
//                   className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Previous
//                 </button>
//                 <button
//                   onClick={() => setPage(page + 1)}
//                   disabled={page === data.totalPages}
//                   className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Next
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Employees;







import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { PlusIcon, MagnifyingGlassIcon, UsersIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { EMPLOYEE_ENDPOINTS } from '../../helpers/constants';

const Employees = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');

  const { data, isLoading, error } = useQuery(
    ['employees', { search, page, type: typeFilter }],
    () => EMPLOYEE_ENDPOINTS.getEmployees({ search, page, limit: 10, type: typeFilter })
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const getEmployeeType = (employee) => {
    if (employee.type === 'LEARNER' && employee.learnerProgress) {
      return 'Learner/Employee';
    }
    return employee.type;
  };

  const getEmployeeTypeBadge = (employee) => {
    const type = getEmployeeType(employee);
    const colors = {
      'EMPLOYEE': 'bg-blue-100 text-blue-800',
      'LEARNER': 'bg-green-100 text-green-800',
      'Learner/Employee': 'bg-purple-100 text-purple-800',
      'ADMIN': 'bg-orange-100 text-orange-800'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100 text-gray-800'}`}>
        {type}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error loading employees
            </h3>
            <div className="mt-2 text-sm text-red-700">
              {error.response?.data?.message || error.message}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Employees & Learners
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your team members and their development
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <Link
            to="/employees/new"
            className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add Employee
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white shadow sm:rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <form onSubmit={handleSearch} className="flex space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                      placeholder="Search employees..."
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Search
                </button>
              </form>
            </div>
            <div>
              <label htmlFor="typeFilter" className="block text-sm font-medium text-gray-700">
                Type
              </label>
              <select
                id="typeFilter"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
              >
                <option value="">All Types</option>
                <option value="EMPLOYEE">Employees</option>
                <option value="LEARNER">Learners</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Employee List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {data?.employees?.map((employee) => (
            <li key={employee._id}>
              <Link to={`/payroll/employees/${employee._id}`} className="block hover:bg-gray-50">
                <div className="px-4 py-4 flex items-center justify-between sm:px-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-700">
                          {employee.profile?.firstName?.[0]}{employee.profile?.lastName?.[0]}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {employee.profile?.firstName} {employee.profile?.lastName}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center space-x-2">
                        <span>{employee.employeeNumber}</span>
                        <span>•</span>
                        <span>{employee.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-sm text-gray-900">
                        {employee.employmentDetails?.position || 'No position'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.learnerProgress ? 'In Training' : 'No active training'}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getEmployeeTypeBadge(employee)}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {employee.status}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          {(!data?.employees || data.employees.length === 0) && (
            <li>
              <div className="px-4 py-12 text-center sm:px-6">
                <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No employees</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by adding your first team member.
                </p>
                <div className="mt-6">
                  <Link
                    to="/employees/new"
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    Add Employee
                  </Link>
                </div>
              </div>
            </li>
          )}
        </ul>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
                  <span className="font-medium">
                    {Math.min(page * 10, data.total)}
                  </span>{' '}
                  of <span className="font-medium">{data.total}</span> results
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === data.totalPages}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Employees;