import React from 'react';
import { FiEdit2, FiCalendar, FiAward, FiAlertTriangle, FiMapPin } from 'react-icons/fi';

function TradeTestInfo({ learnerData }) {
  // Format date with proper handling
  const formatDate = (date) => {
    if (!date) return 'Not provided';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-emerald-50">
      {/* Header with green accent */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-700 rounded-lg">
            <FiAward className="text-white text-xl" />
          </div>
          <h2 className="text-xl font-bold text-white">Trade Test Details</h2>
        </div>
        <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200">
          <FiEdit2 className="text-white text-lg" />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Test Information Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-4">
            <FiAward className="text-emerald-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wider">Test Details</h3>
          </div>
          
          <div className="space-y-4">
            <InfoField 
              label="Trade Test Stages" 
              value={learnerData?.tradeTestStages} 
            />
            <InfoField 
              label="Trade Test Date" 
              icon={<FiCalendar className="text-emerald-500" />}
              value={formatDate(learnerData?.tradeTestDate)} 
            />
            <InfoField 
              label="Trade Test Centre" 
              icon={<FiMapPin className="text-emerald-500" />}
              value={learnerData?.tradeTestCentre} 
            />
          </div>
        </div>

        {/* Accreditation & Results Card */}
        <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
          <div className="flex items-center space-x-2 text-emerald-700 mb-4">
            <FiAlertTriangle className="text-emerald-600" />
            <h3 className="text-sm font-semibold uppercase tracking-wider">Results & Accreditation</h3>
          </div>
          
          <div className="space-y-4">
            <InfoField 
              label="Trade Test Accreditation" 
              value={learnerData?.tradeTestAccreditation} 
            />
            <InfoField 
              label="Not Yet Competent Reason" 
              value={learnerData?.notYetCompetentReason} 
              highlight={learnerData?.notYetCompetentReason}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Enhanced InfoField component
const InfoField = ({ label, value, icon, highlight }) => (
  <div>
    <div className="flex items-center text-xs font-medium text-emerald-700/80 mb-1">
      {icon && <span className="mr-2">{icon}</span>}
      {label}
    </div>
    <div className={`text-sm ${highlight ? 'text-rose-600' : 'text-gray-800'} ${!value && 'text-gray-400'}`}>
      {value || 'Not provided'}
    </div>
  </div>
);

export default TradeTestInfo;