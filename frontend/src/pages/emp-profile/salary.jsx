
// import React from 'react';
// import { CiEdit } from 'react-icons/ci';

// function Payslips({ learnerData }) {
//   return (
//     <>
//       {/* Payslip History */}
//       <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
//         <div className="flex justify-between items-center mb-6">
//           <h3 className="text-xl font-semibold text-gray-800">Trade Test Information</h3>
//           <CiEdit
//             size={30}
//             className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
//           />
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//           <dl>
//             <dt className="font-semibold text-gray-800">Trade Test Date</dt>
//             <dd className="text-gray-500 text-sm">
//               {new Date(learnerData?.tradeTestDate).toLocaleDateString() || 'Not provided'}
//             </dd>
//           </dl>
//           <dl>
//             <dt className="font-semibold text-gray-800">Certification Date</dt>
//             <dd className="text-gray-500 text-sm">
//               {new Date(learnerData?.certificationDate).toLocaleDateString() || 'Not provided'}
//             </dd>
//           </dl>
//           <dl>
//             <dt className="font-semibold text-gray-800">Competent Date</dt>
//             <dd className="text-gray-500 text-sm">
//               {new Date(learnerData?.competentDate).toLocaleDateString() || 'Not provided'}
//             </dd>
//           </dl>
//           <dl>
//             <dt className="font-semibold text-gray-800">Certification Number</dt>
//             <dd className="text-gray-500 text-sm">{learnerData?.certificationNumber || 'Not provided'}</dd>
//           </dl>
//         </div>
//       </div>
//     </>
//   );
// }

// export default Payslips;





import React from 'react';
import { CiEdit } from 'react-icons/ci';

function AssessorModeratorInfo({ learnerData }) {
  return (
    <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Assessor & Moderator Information</h3>
        <CiEdit size={30} className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <dl><dt className="font-semibold text-gray-800">Assessor Name</dt><dd className="text-gray-500 text-sm">{learnerData?.assessorName || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Assessor Surname</dt><dd className="text-gray-500 text-sm">{learnerData?.assessorSurname || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Assessor ID</dt><dd className="text-gray-500 text-sm">{learnerData?.assessorID || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Moderator Name</dt><dd className="text-gray-500 text-sm">{learnerData?.moderatorName || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Moderator Surname</dt><dd className="text-gray-500 text-sm">{learnerData?.moderatorSurname || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Moderator ID</dt><dd className="text-gray-500 text-sm">{learnerData?.moderatorID || 'Not provided'}</dd></dl>
      </div>
    </div>
  );
}

export default AssessorModeratorInfo;
