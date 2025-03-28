
// import React, { useEffect, useState } from 'react';
// import { CiEdit } from 'react-icons/ci';
// import { HiOutlineMail } from 'react-icons/hi';
// import { FaPhoneAlt, FaUserGraduate } from 'react-icons/fa';
// import { useSnackbar } from 'notistack';
// import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
// import { useDispatch, useSelector } from 'react-redux';
// import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
// import PersonalModal from './modals/personalModal';




// function Payslips() {

//   const [open, setOpen] = useState(false);
//   const [user, setUser] = useState([]);
//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();
//   const currentUser = useSelector((state) => state.user.value);
//   const { id } = useParams();
  
//   const fetchLearnersData = () => {
//     if (currentUser) {
//       dispatch(showLoading());
//       API.get(`${LEARNER_ENDPOINTS.get}${id}`)
//         .then((response) => {
//           setUser(response.data);
//         })
//         .catch((error) => {
//           // Handle errors
//         })
//         .finally(() => {
//           dispatch(hideLoading());
//         });
//     }
//   };
  
//   useEffect(() => {
//     fetchLearnersData();
//   }, [currentUser]);
  

//   return (
//     <>
//       {/* Employee Header Section */}
//       <div className="px-4 md:py-8 border border-gray-300 shadow-lg my-4 rounded">
//         <div className='flex justify-between item-center mb-8'>
//           <p className="text-black text-lg font-bold sm:text-xl">Payslip History</p>
//           <div className=''>
//             <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
//           </div>
//         </div>

//         {/* Payslip History Section */}
//   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 lg:gap-16">
//    <div className="space-y-4">
//         <dl className="space-y-2">
//         <dt className="font-semibold text-gray-900 dark:text-white">March 2025</dt>
//         <dd className="text-gray-400 dark:text-gray-400 text-xs">
//             <span className="font-semibold">Gross Salary:</span> $7,500 <br />
//             <span className="font-semibold">Net Salary:</span> $6,500 <br />
//             <a href="#" className="text-blue-500 text-xs">Download Payslip (PDF)</a>
//         </dd>
//         </dl>
//   </div>
//   <div className="space-y-4">
//     <dl className="space-y-2">
//       <dt className="font-semibold text-gray-900 dark:text-white">February 2025</dt>
//       <dd className="text-gray-400 dark:text-gray-400 text-xs">
//         <span className="font-semibold">Gross Salary:</span> $7,500 <br />
//         <span className="font-semibold">Net Salary:</span> $6,300 <br />
//         <a href="#" className="text-blue-500 text-xs">Download Payslip (PDF)</a>
//       </dd>
//     </dl>
//   </div>
//   <div className="space-y-4">
//     <dl className="space-y-2">
//       <dt className="font-semibold text-gray-900 dark:text-white">January 2025</dt>
//       <dd className="text-gray-400 dark:text-gray-400 text-xs">
//         <span className="font-semibold">Gross Salary:</span> $7,500 <br />
//         <span className="font-semibold">Net Salary:</span> $6,200 <br />
//         <a href="#" className="text-blue-500 text-xs">Download Payslip (PDF)</a>
//       </dd>
//     </dl>
//   </div>
//   <div className="space-y-4">
//     <dl className="space-y-2">
//       <dt className="font-semibold text-gray-900 dark:text-white">January 2025</dt>
//       <dd className="text-gray-400 dark:text-gray-400 text-xs">
//         <span className="font-semibold">Gross Salary:</span> $7,500 <br />
//         <span className="font-semibold">Net Salary:</span> $6,200 <br />
//         <a href="#" className="text-blue-500 text-xs">Download Payslip (PDF)</a>
//       </dd>
//     </dl>
//   </div>
// </div>

//       </div>

//       {/* Payslip Upload Section */}
//       <div className="px-4 md:py-8 leading-none border border-gray-300 shadow-lg my-4 rounded">
//         <div className='flex justify-between'>
//           <p className='text-black text-xl font-bold sm:text-2xl'>Upload New Payslip</p>
//           <div className=''>
//             <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
//           </div>
//         </div>

//         <div className="mt-4">
//           <p className="text-gray-700 dark:text-gray-300 text-xs">Please upload your new payslip here. Supported file formats: PDF, DOCX, JPG, PNG</p>
          
//           <div className="mt-4">
//             <input
//               type="file"
//               accept=".pdf, .docx, .jpg, .png"
//               className="block w-full text-sm text-gray-900 dark:text-white dark:bg-gray-700 dark:border-gray-600 rounded-lg border border-gray-300 cursor-pointer focus:outline-none"
//             />
//           </div>

//           <div className="mt-4">
//             <button
//               type="button"
//               className="text-white bg-blue-500 hover:bg-blue-700 rounded-lg py-2 px-4 text-sm"
//             >
//               Upload Payslip
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Payslip Details Section */}
//       <div className="px-4 md:py-8 leading-none border border-gray-300 shadow-lg my-4 rounded">
//         <div className='flex justify-between'>
//           <p className='text-black text-xl font-bold sm:text-2xl'>Payslip Details</p>
//           <div className=''>
//             <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
//           </div>
//         </div>

//         <div className="mt-4">
//           <p className="text-gray-700 dark:text-gray-300 text-xs">Here are the details for your current payslip. Please review carefully.</p>

//           <div className="mt-4">
//             <dl className="space-y-4">
//               <div>
//                 <dt className="font-semibold text-gray-900 dark:text-white">Base Salary</dt>
//                 <dd className="text-gray-400 dark:text-gray-400 text-xs">$7,000</dd>
//               </div>
//               <div>
//                 <dt className="font-semibold text-gray-900 dark:text-white">Bonus</dt>
//                 <dd className="text-gray-400 dark:text-gray-400 text-xs">$500</dd>
//               </div>
//               <div>
//                 <dt className="font-semibold text-gray-900 dark:text-white">Overtime</dt>
//                 <dd className="text-gray-400 dark:text-gray-400 text-xs">$200</dd>
//               </div>
//               <div>
//                 <dt className="font-semibold text-gray-900 dark:text-white">Deductions</dt>
//                 <dd className="text-gray-400 dark:text-gray-400 text-xs">
//                   <span className="font-semibold">Health Insurance:</span> -$100 <br />
//                   <span className="font-semibold">Retirement Fund:</span> -$200
//                 </dd>
//               </div>
//             </dl>

//             <div className="mt-4">
//               <p className="font-semibold text-gray-900 dark:text-white">Total Deductions: -$300</p>
//               <p className="font-semibold text-gray-900 dark:text-white">Net Salary: $6,500</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

// export default Payslips;




import React from 'react';
import { CiEdit } from 'react-icons/ci';

function Payslips({ learnerData }) {
  return (
    <>
      {/* Payslip History */}
      <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Trade Test Information</h3>
          <CiEdit
            size={30}
            className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <dl>
            <dt className="font-semibold text-gray-800">Trade Test Date</dt>
            <dd className="text-gray-500 text-sm">
              {new Date(learnerData?.tradeTestDate).toLocaleDateString() || 'Not provided'}
            </dd>
          </dl>
          <dl>
            <dt className="font-semibold text-gray-800">Certification Date</dt>
            <dd className="text-gray-500 text-sm">
              {new Date(learnerData?.certificationDate).toLocaleDateString() || 'Not provided'}
            </dd>
          </dl>
          <dl>
            <dt className="font-semibold text-gray-800">Competent Date</dt>
            <dd className="text-gray-500 text-sm">
              {new Date(learnerData?.competentDate).toLocaleDateString() || 'Not provided'}
            </dd>
          </dl>
          <dl>
            <dt className="font-semibold text-gray-800">Certification Number</dt>
            <dd className="text-gray-500 text-sm">{learnerData?.certificationNumber || 'Not provided'}</dd>
          </dl>
        </div>
      </div>
    </>
  );
}

export default Payslips;
