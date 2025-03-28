import React from 'react';
import { CiEdit } from 'react-icons/ci';

function TradeTestInfo({ learnerData }) {
  return (
    <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Trade Test Information</h3>
        <CiEdit size={30} className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <dl><dt className="font-semibold text-gray-800">Trade Test Stages</dt><dd className="text-gray-500 text-sm">{learnerData?.tradeTestStages || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Trade Test Date</dt><dd className="text-gray-500 text-sm">{new Date(learnerData?.tradeTestDate).toLocaleDateString() || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Not Yet Competent Reason</dt><dd className="text-gray-500 text-sm">{learnerData?.notYetCompetentReason || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Trade Test Centre</dt><dd className="text-gray-500 text-sm">{learnerData?.tradeTestCentre || 'Not provided'}</dd></dl>
        <dl><dt className="font-semibold text-gray-800">Trade Test Accreditation</dt><dd className="text-gray-500 text-sm">{learnerData?.tradeTestAccreditation || 'Not provided'}</dd></dl>
      </div>
    </div>
  );
}

export default TradeTestInfo;
