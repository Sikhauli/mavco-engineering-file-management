import React from 'react';
import { FiEdit2, FiHome, FiBook, FiBriefcase, FiCheckCircle } from 'react-icons/fi';

function AgreementInfo({ learnerData }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-emerald-50">
      {/* Header with green accent */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-700 rounded-lg">
            <FiCheckCircle className="text-white text-xl" />
          </div>
          <h2 className="text-xl font-bold text-white">Agreement Details</h2>
        </div>
        <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200">
          <FiEdit2 className="text-white text-lg" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Organization Section */}
        <div className="space-y-4">
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <div className="flex items-center space-x-2 text-emerald-700 mb-4">
              <FiHome className="text-emerald-600" />
              <h3 className="text-sm font-semibold uppercase tracking-wider">Organization</h3>
            </div>
            
            <div className="grid gap-4">
              <InfoField 
                label="Municipality" 
                value={learnerData?.municipality} 
              />
              <InfoField 
                label="SETA" 
                value={learnerData?.seta} 
              />
              <InfoField 
                label="Lead Employer" 
                value={learnerData?.leadEmployer} 
              />
              <InfoField 
                label="Employer Approval Number" 
                value={learnerData?.employerApprovalNumber} 
              />
            </div>
          </div>
        </div>

        {/* Provider Section */}
        <div className="space-y-4">
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <div className="flex items-center space-x-2 text-emerald-700 mb-4">
              <FiBook className="text-emerald-600" />
              <h3 className="text-sm font-semibold uppercase tracking-wider">Providers</h3>
            </div>
            
            <div className="grid gap-4">
              <InfoField 
                label="Knowledge Provider" 
                value={learnerData?.knowledgeProvider} 
              />
              <InfoField 
                label="Knowledge Accreditation" 
                value={learnerData?.knowledgeAccreditation} 
              />
              <InfoField 
                label="Practical Provider" 
                value={learnerData?.practicalProvider} 
              />
              <InfoField 
                label="Practical Accreditation" 
                value={learnerData?.practicalAccreditation} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Reusable InfoField component
const InfoField = ({ label, value }) => (
  <div>
    <dt className="text-xs font-medium text-emerald-700/80 mb-1">
      {label}
    </dt>
    <dd className={`text-sm ${value ? 'text-gray-800' : 'text-gray-400'}`}>
      {value || 'Not provided'}
    </dd>
  </div>
);

export default AgreementInfo;