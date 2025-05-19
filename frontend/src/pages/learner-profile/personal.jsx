// import React, { useEffect, useState } from 'react'
// import { CiEdit } from "react-icons/ci";
import { useParams } from 'react-router-dom';
// import PersonalModal from "./modals/personalModal"

// import {
//   API,
//   USER_ENDPOINTS,
//   COMPANY_NAME,
//   getAxiosError,
//   isSuperUser,
//   isAdmin,
//   isPermitted,
//   LEARNER_ENDPOINTS
// } from "../../helpers/constants";

// import { useDispatch, useSelector } from "react-redux";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { useSnackbar } from "notistack";

// import { HiOutlineMail } from "react-icons/hi";
// import { FaPhoneAlt, FaUserGraduate } from "react-icons/fa";
// import { FaUserTie } from "react-icons/fa";

// function Personal() {

//   const [open, setOpen] = useState(false);
//   const [user, setUser] = useState([]);

//   const handleOpen = () => setOpen(!open);

//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();
//   const currentUser = useSelector((state) => state.user.value);
//   const { id } = useParams();

//     // const fetchUserData = () => {
//     //   if (currentUser) {
//     //     dispatch(showLoading());
//     //     API.get(`${USER_ENDPOINTS.get}${id}`)
//     //       .then((response) => {
//     //         setUser(response.data);
//     //       })
//     //       .catch((error) => {
//     //         // enqueueSnackbar(getAxiosError(error), { variant: "error" });
//     //       })
//     //       .finally(() => {
//     //         dispatch(hideLoading());
//     //       });
//     //   }
//     // };

//     const fetchLearnersData = () => {
//       if (currentUser) {
//         dispatch(showLoading());
//         API.get(`${LEARNER_ENDPOINTS.get}${id}`)
//           .then((response) => {
//             setUser(response.data);
//           })
//           .catch((error) => {
//             // enqueueSnackbar(getAxiosError(error), { variant: "error" });
//           })
//           .finally(() => {
//             dispatch(hideLoading());
//           });
//       }
//     };

//     useEffect(() => {
//       // fetchUserData()
//       fetchLearnersData()
//     }, [currentUser])
    
// console.log( JSON.stringify(user))


//   return (
//     <>
//       <div className="px-4 md:py-8 border border-gray-300 shadow-lg my-4 rounded">
//         <div className='flex justify-between item-center mb-8'>
//           <div className="flex space-x-4">
//             { user?.avatar ? (
//               <img className="h-20 w-20 rounded-lg border border-gray-300" src={`${import.meta.env.VITE_API_URL}${user?.avatar}`} alt="profile avatar" />
//             ):(
//               <img className="h-20 w-20 rounded-lg border-2 border-gray-300 shadow-sm" src='https://img.freepik.com/free-psd/3d-illustration-with-online-avatar_23-2151303093.jpg?t=st=1742197065~exp=1742200665~hmac=629a2ed120746c6f0d13b842cbf560b7a649b7245e3aef638420f1e57ab8d7e2&w=740' alt="profile avatar" />
//             )}
//             <div>
//               <span className="mb-2 inline-block rounded bg-gray-600 px-2.5 py-0.5 text-xs font-medium text-primary-800 dark:bg-primary-900 dark:text-primary-300 ">{user?.type}</span>
//               <h2 className="flex items-center text-xl font-bold leading-none text-gray-900 dark:text-black sm:text-2xl capitalize">{`${user?.firstName} ${user?.lastName}`}</h2>
//               <p className="text-sm text-gray-500 dark:text-gray-400">{user?.lastName} at {import.meta.env.COMPANY_NAME}</p>
//             </div>
//           </div>
//         <div className=''>
//             <CiEdit 
//               size={40} 
//               className='text-black  border border-gray-500 p-3 rounded-full'
//               onClick={handleOpen}
//               />
//         </div>
//         </div>
//         <div class="mb-4 grid gap-4 sm:grid-cols-2 sm:gap-8 lg:gap-16">
//             <div class="space-y-4">
//             <dl class="">
//                 <dt class="font-semibold text-gray-900 dark:text-black">Email Address</dt>
//                 <dd class="flex items-center gap-1 text-gray-400 dark:text-gray-500 text-xs">
//                   <HiOutlineMail size={18}/>
//                   {user?.email}
//                 </dd>
//             </dl>
//             <dl>
//                 <dt class="font-semibold text-gray-900 dark:text-black">Home Address</dt>
//                 <dd class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
//                 <svg class="hidden h-5 w-5 shrink-0 text-gray-400 dark:text-gray-500 lg:inline" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
//                     <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5" />
//                 </svg>
//                 {user?.address?.province ? (
//                     <div>
//                       {`${user?.address?.province}, ${user?.address?.city}, ${user?.address?.street}, ${user?.address?.zipCode}`}
//                     </div>
//                   ) : (
//                     <p>Add the home address</p>
//                 )}
//                 </dd>
//             </dl>
//             </div>
//             <div class="space-y-4">
//             <dl>
//                 <dt class="font-semibold text-gray-900 dark:text-black">Phone Number</dt>
//                 <dd class="flex items-center gap-1 text-gray-500 text-xs dark:text-gray-400">
//                   <FaPhoneAlt size={14}/>
//                   {user?.phoneNumber}
//                 </dd>
//             </dl>
//             <dl>
//                 <dt class="mb-1 font-semibold text-gray-900 dark:text-black">Qualification</dt>
//                 <dd class="flex items-center gap-1 text-gray-500 dark:text-gray-400">
//                   <FaUserGraduate size={14}/>
//                   <p class="text-xs text-gray-500 dark:text-gray-400">{user?.qualification}</p>
//                 </dd>
//             </dl>
//             </div>
//         </div>
//       </div>

//       <div className="px-4 md:py-8 leading-none border border-gray-300 shadow-lg my-4 rounded">
//        <div className='flex justify-between'>
//         <p className='text-black text-xl font-bold sm:text-2xl'> Tax Information </p>
//         <div className=''>
//             <CiEdit size={40} className='text-black  border border-gray-500 p-3 rounded-full'/>
//         </div>
//        </div>
//        <div className='grid grid-cols-2 my-4 '>
//          <dl className="">
//             <dt className="font-semibold text-gray-900 dark:text-black mb-2">ID Number</dt>
//             <dd className="text-gray-400 dark:text-gray-400 text-xs">{user?.identityNumber}</dd>
//          </dl>
//          <dl className="">
//             <dt className="font-semibold text-gray-900 dark:text-black mb-2">Tax Number</dt>
//             <dd className="text-gray-400 dark:text-gray-400 text-xs">{user?.taxInformation?.taxNumber}</dd>
//          </dl>
//        </div> 
        
//       </div>

//       <PersonalModal 
//         open={open} 
//         fetchUserData={fetchLearnersData}
//         handleOpen={handleOpen} 
//       />


//     </>
//   )
// }

// export default Personal



import React, { useEffect, useState } from 'react';
import { CiEdit } from 'react-icons/ci';
import { HiOutlineMail } from 'react-icons/hi';
import { FaPhoneAlt, FaUserGraduate } from 'react-icons/fa';
import { useSnackbar } from 'notistack';
import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
import { useDispatch, useSelector } from 'react-redux';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import PersonalModal from './modals/personalModal';

function Personal({learnerData}) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(learnerData);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const { id } = useParams();

  // const fetchLearnersData = () => {
  //   if (currentUser) {
  //     dispatch(showLoading());
  //     API.get(`${LEARNER_ENDPOINTS.get}${id}`)
  //       .then((response) => {
  //         setUser(response.data);
  //       })
  //       .catch((error) => {
  //         // Handle errors
  //       })
  //       .finally(() => {
  //         dispatch(hideLoading());
  //       });
  //   }
  // };

  // useEffect(() => {
  //   fetchLearnersData();
  // }, [currentUser]);


  return (
    <>
      {/* Profile Section */}
      <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            {user?.avatar ? (
              <img
                className="h-20 w-20 rounded-lg border-2 border-gray-300"
                src={`${import.meta.env.VITE_API_URL}${user?.avatar}`}
                alt="profile avatar"
              />
            ) : (
              <img
                className="h-20 w-20 rounded-lg border-2 border-gray-300"
                src="https://img.freepik.com/free-psd/3d-illustration-with-online-avatar_23-2151303093.jpg?w=740"
                alt="profile avatar"
              />
            )}
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{`${user?.firstName} ${user?.lastName}`}</h2>
              <p className="text-sm text-gray-500">{user?.role || 'No role assigned'}</p>
            </div>
          </div>
          <CiEdit
            size={30}
            className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
            onClick={() => setOpen(!open)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Personal Info */}
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-800">Email</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <HiOutlineMail size={18} />
                {user?.email || 'Not provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Phone</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <FaPhoneAlt size={18} />
                {user?.phoneNumber || 'Not provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Qualification</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <FaUserGraduate size={18} />
                {user?.qualification || 'Not provided'}
              </dd>
            </dl>
          </div>
          {/* Address Info */}
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-800">Address</dt>
              <dd className="text-gray-500 text-sm">
                {user?.address?.street
                  ? `${user?.address?.street}, ${user?.address?.city}, ${user?.address?.province}`
                  : 'No address provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Date of Birth</dt>
              <dd className="text-gray-500 text-sm">{user?.dateOfBirth || 'Not provided'}</dd>
            </dl>
          </div>
        </div>
      </div>

      {/* Tax Information */}
      <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Tax Information</h3>
          <CiEdit
            size={30}
            className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <dl>
            <dt className="font-semibold text-gray-800">ID Number</dt>
            <dd className="text-gray-500 text-sm">{user?.idNumber || 'Not provided'}</dd>
          </dl>
          <dl>
            <dt className="font-semibold text-gray-800">Tax Number</dt>
            <dd className="text-gray-500 text-sm">{user?.taxInformation?.taxNumber || 'Not provided'}</dd>
          </dl>
        </div>
      </div>

      {/* Personal Modal */}
      <PersonalModal open={open} handleOpen={() => setOpen(!open)} />
    </>
  );
}

export default Personal;
