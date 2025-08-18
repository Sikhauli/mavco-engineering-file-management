import React from 'react';
import { FiEdit2, FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiUserCheck } from 'react-icons/fi';

function LearnerInfo({ learnerData }) {
  
  // Helper functions
  const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : '';
  const formatDate = (date) => date ? new Date(date).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  }) : 'Not provided';

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-emerald-50">
      {/* Header with green accent */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-5">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-700 rounded-lg">
              <FiUser className="text-white text-xl" />
            </div>
            <h2 className="text-xl font-bold text-white">Learner Profile</h2>
          </div>
          <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-all duration-200">
            <FiEdit2 className="text-white text-lg" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Column 1 */}
        <div className="space-y-6">
          {/* Personal Info Card */}
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <h3 className="flex items-center text-sm font-semibold text-emerald-800 mb-4">
              <span className="w-1 h-4 bg-emerald-500 mr-2 rounded-full"></span>
              PERSONAL INFORMATION
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField 
                label="Full Name" 
                value={`${capitalize(learnerData?.learnerName)} ${capitalize(learnerData?.surname)}`} 
              />
              <InfoField label="Other Names" value={capitalize(learnerData?.otherNames)} />
              <InfoField label="ID Number" value={learnerData?.idNumber} />
              <InfoField label="Passport" value={learnerData?.passportNumber} />
              <InfoField 
                label="Date of Birth" 
                icon={<FiCalendar className="text-emerald-500" />} 
                value={formatDate(learnerData?.dateOfBirth)}
              />
              <InfoField label="Citizenship" value={capitalize(learnerData?.citizenship)} />
              <InfoField label="Race" value={capitalize(learnerData?.race)} />
              <InfoField label="Gender" value={capitalize(learnerData?.gender)} />
              <InfoField 
                label="Disability Status" 
                value={learnerData?.pwd} 
                highlight={learnerData?.pwd}
              />
            </div>
          </div>

          {/* Contact Info Card */}
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <h3 className="flex items-center text-sm font-semibold text-emerald-800 mb-4">
              <span className="w-1 h-4 bg-emerald-500 mr-2 rounded-full"></span>
              CONTACT DETAILS
            </h3>
            <div className="space-y-4">
              <InfoField 
                label="Email" 
                icon={<FiMail className="text-emerald-500" />} 
                value={learnerData?.email?.toLowerCase()} 
                link={`mailto:${learnerData?.email}`}
              />
              <InfoField 
                label="Phone" 
                icon={<FiPhone className="text-emerald-500" />} 
                value={learnerData?.phoneNumber} 
                link={`tel:${learnerData?.phoneNumber}`}
              />
            </div>
          </div>
        </div>

        {/* Column 2 */}
        <div className="space-y-6">
          {/* Next of Kin Card */}
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <h3 className="flex items-center text-sm font-semibold text-emerald-800 mb-4">
              <span className="w-1 h-4 bg-emerald-500 mr-2 rounded-full"></span>
              NEXT OF KIN
              <FiUserCheck className="ml-2 text-emerald-600" />
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField label="Full Name" value={capitalize(learnerData?.nextOfKin?.name)} />
              <InfoField 
                label="Phone" 
                value={learnerData?.nextOfKin?.phoneNumber} 
                link={`tel:${learnerData?.nextOfKin?.phoneNumber}`}
              />
            </div>
          </div>

          {/* Address Card */}
          <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
            <h3 className="flex items-center text-sm font-semibold text-emerald-800 mb-4">
              <span className="w-1 h-4 bg-emerald-500 mr-2 rounded-full"></span>
              ADDRESS
              <FiMapPin className="ml-2 text-emerald-600" />
            </h3>
            {learnerData?.address ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoField label="Street" value={learnerData.address.street} />
                <InfoField label="City" value={capitalize(learnerData.address.city)} />
                <InfoField label="Province" value={capitalize(learnerData.address.province)} />
                <InfoField 
                  label="Zip Code" 
                  value={learnerData.address.zipCode} 
                  status={learnerData.address.zipCode && !/^\d{4}$/.test(learnerData.address.zipCode) ? 'error' : null}
                />
              </div>
            ) : (
              <div className="text-center py-4 text-emerald-800/50">
                No address information available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Enhanced InfoField component
const InfoField = ({ label, value, icon, link, status, highlight }) => {
  if (!value) value = 'Not provided';
  
  return (
    <div className="space-y-1">
      <div className="flex items-center text-xs font-medium text-emerald-700/80">
        {icon && <span className="mr-2">{icon}</span>}
        {label}
      </div>
      {link ? (
        <a 
          href={link} 
          className={`block text-sm ${highlight ? 'font-semibold text-emerald-600' : 'text-gray-700'} hover:text-emerald-600 transition-colors`}
        >
          {value}
        </a>
      ) : (
        <div className={`text-sm ${highlight ? 'font-semibold text-emerald-600' : 'text-gray-700'} ${status === 'error' ? 'text-rose-500' : ''}`}>
          {value}
          {status === 'error' && <span className="text-xs text-rose-400 ml-1">(invalid format)</span>}
        </div>
      )}
    </div>
  );
};

export default LearnerInfo;