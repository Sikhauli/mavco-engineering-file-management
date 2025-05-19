import React from 'react';
import { CiEdit } from 'react-icons/ci';

function LearnerInfo({ learnerData }) {
  return (
    <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Learner Information</h3>
        <CiEdit size={30} className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <dl><dt className="font-semibold text-gray-800">Learner Name</dt><dd className="text-gray-500 text-sm">{learnerData?.learnerName || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Other Names</dt><dd className="text-gray-500 text-sm">{learnerData?.otherNames || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Surname</dt><dd className="text-gray-500 text-sm">{learnerData?.surname || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">ID Number</dt><dd className="text-gray-500 text-sm">{learnerData?.idNumber || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Passport Number</dt><dd className="text-gray-500 text-sm">{learnerData?.passportNumber || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Date of Birth</dt><dd className="text-gray-500 text-sm">{new Date(learnerData?.dateOfBirth).toLocaleDateString() || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Citizenship</dt><dd className="text-gray-500 text-sm">{learnerData?.citizenship || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Race</dt><dd className="text-gray-500 text-sm">{learnerData?.race || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Gender</dt><dd className="text-gray-500 text-sm">{learnerData?.gender || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">PWD</dt><dd className="text-gray-500 text-sm">{learnerData?.pwd || 'Not provided'}</dd></dl>
      </div>
    </div>
  );
}

export default LearnerInfo;
