import React from 'react';
import { CiEdit } from 'react-icons/ci';

function AgreementInfo({ learnerData }) {
  return (
    <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Agreement Information</h3>
        <CiEdit size={30} className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <dl><dt className="font-semibold text-gray-800">Municipality</dt><dd className="text-gray-500 text-sm">{learnerData?.municipality || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">SETA</dt><dd className="text-gray-500 text-sm">{learnerData?.seta || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Knowledge Provider</dt><dd className="text-gray-500 text-sm">{learnerData?.knowledgeProvider || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Knowledge Accreditation</dt><dd className="text-gray-500 text-sm">{learnerData?.knowledgeAccreditation || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Practical Provider</dt><dd className="text-gray-500 text-sm">{learnerData?.practicalProvider || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Practical Accreditation</dt><dd className="text-gray-500 text-sm">{learnerData?.practicalAccreditation || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Lead Employer</dt><dd className="text-gray-500 text-sm">{learnerData?.leadEmployer || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Employer Approval Number</dt><dd className="text-gray-500 text-sm">{learnerData?.employerApprovalNumber || 'Not provided'}</dd></dl>
      </div>
    </div>
  );
}

export default AgreementInfo;
