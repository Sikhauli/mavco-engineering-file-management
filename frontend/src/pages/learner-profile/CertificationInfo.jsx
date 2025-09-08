import React from 'react';
import { FiEdit2, FiCalendar, FiAward, FiCheckCircle } from 'react-icons/fi';


// Format date with proper handling
const formatDate = (date) => {
  if (!date) return 'Not provided';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

function CertificationInfo({ learnerData }) {
 
  

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-emerald-50">
      {/* Header with green accent */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-700 rounded-lg">
            <FiAward className="text-white text-xl" />
          </div>
          <h2 className="text-xl font-bold text-white">Certification Information</h2>
        </div>
        <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200">
          <FiEdit2 className="text-white text-lg" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Test Date Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-3">
            <FiCalendar className="text-emerald-600" />
            <h3 className="text-sm font-semibold">TEST DATE</h3>
          </div>
          <div className="text-lg font-medium text-gray-800">
            {formatDate(learnerData?.tradeTestDate)}
          </div>
        </div>

        {/* Certification Date Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-3">
            <FiAward className="text-emerald-600" />
            <h3 className="text-sm font-semibold">CERTIFICATION DATE</h3>
          </div>
          <div className="text-lg font-medium text-gray-800">
            {formatDate(learnerData?.certificationDate)}
          </div>
        </div>

        {/* Competent Date Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-3">
            <FiCheckCircle className="text-emerald-600" />
            <h3 className="text-sm font-semibold">COMPETENT DATE</h3>
          </div>
          <div className="text-lg font-medium text-gray-800">
            {formatDate(learnerData?.competentDate)}
          </div>
        </div>

        {/* Certification Number Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-3">
            <FiAward className="text-emerald-600" />
            <h3 className="text-sm font-semibold">CERTIFICATION NUMBER</h3>
          </div>
          <div className="text-lg font-medium text-gray-800">
            {learnerData?.certificationNumber || 'Not provided'}
          </div>
        </div>
      </div>

      {/* Status Badge (example) */}
      {learnerData?.certificationNumber && (
        <div className="px-6 pb-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
            <FiCheckCircle className="mr-1" />
            Certification Verified
          </span>
        </div>
      )}
    </div>
  );
}

export default CertificationInfo;