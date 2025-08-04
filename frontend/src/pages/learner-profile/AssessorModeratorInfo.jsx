import React from 'react';
import { FiEdit2, FiUser, FiClipboard, FiCheckSquare } from 'react-icons/fi';

function AssessorModeratorInfo({ learnerData }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-emerald-50">
      {/* Header with green accent */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-700 rounded-lg">
            <FiClipboard className="text-white text-xl" />
          </div>
          <h2 className="text-xl font-bold text-white">Assessment Team</h2>
        </div>
        <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200">
          <FiEdit2 className="text-white text-lg" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Assessor Section */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-4">
            <FiUser className="text-emerald-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wider">Assessor Details</h3>
          </div>
          
          <div className="space-y-4">
            <InfoField 
              label="Full Name" 
              value={`${learnerData?.assessorName || ''} ${learnerData?.assessorSurname || ''}`.trim() || 'Not provided'} 
            />
            <InfoField 
              label="ID Number" 
              value={learnerData?.assessorID} 
            />
          </div>
        </div>

        {/* Moderator Section */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-4">
            <FiCheckSquare className="text-emerald-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wider">Moderator Details</h3>
          </div>
          
          <div className="space-y-4">
            <InfoField 
              label="Full Name" 
              value={`${learnerData?.moderatorName || ''} ${learnerData?.moderatorSurname || ''}`.trim() || 'Not provided'} 
            />
            <InfoField 
              label="ID Number" 
              value={learnerData?.moderatorID} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Reusable InfoField component
const InfoField = ({ label, value }) => (
  <div>
    <div className="text-xs font-medium text-emerald-700/80 mb-1">
      {label}
    </div>
    <div className={`text-sm ${value ? 'text-gray-800' : 'text-gray-400'}`}>
      {value || 'Not provided'}
    </div>
  </div>
);

export default AssessorModeratorInfo;