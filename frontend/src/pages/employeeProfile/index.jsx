import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSnackbar } from 'notistack';
import {
  API,
  PAYROLL_ENDPOINTS,
  getAxiosError,
  isAdmin,
  isHR
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import useEmployee from '../../hooks/useEmployee';
import EmployeeModal from './modal/EditEmployeeModal';
import {
  FiMail, FiPhone, FiUser, FiCreditCard, FiBriefcase, 
  FiHash, FiMapPin, FiMap, FiGlobe, FiEdit2, FiArrowLeft,
  FiFileText
} from "react-icons/fi";
import { MdOutlineAccountBalanceWallet, MdOutlineFingerprint } from "react-icons/md";

const EmployeeProfile = ({ user }) => {
  
  const [activeModal, setActiveModal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const { id } = useParams();
  const { employee, fetchEmployeeData } = useEmployee();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  const profileData = id ? employee : user;
  const isEditingOwnProfile = !id || currentUser?._id === id;
  const canEditSensitiveInfo = isAdmin(currentUser) || isHR(currentUser);
  const canEditBasicInfo = canEditSensitiveInfo || isEditingOwnProfile;

  useEffect(() => {
    if (id) {
      fetchEmployeeData(id);
    }
  }, [id]);

  const handleSectionClick = (category) => {
    setActiveModal(category);
  };

  const getEmployeeName = (filename) => {
    const match = filename.match(/^([^_]+)_([^_]+)_/);
    return match && match[2] ? `${match[1]} ${match[2]}`.replace(/_/g, ' ') : 'Employee';
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const InfoRow = ({ label, value, icon }) => (
    <div className="flex flex-col p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2 mb-1">
        {icon && <span className="text-green-500">{icon}</span>}
        <span className="text-sm font-medium text-gray-600">{label}</span>
      </div>
      <span className="ml-6 text-sm text-gray-800 font-semibold">
        {value || <span className="italic text-gray-400">Not provided</span>}
      </span>
    </div>
  );

  const EmployeeTaxSection = () => {
    const taxInfo = profileData?.taxInformation || {};
    
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Tax Information</h3>
          {canEditBasicInfo && (
            <button
              onClick={() => handleSectionClick('tax')}
              className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 transition-colors"
            >
              <FiEdit2 size={14} />
              Edit
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoRow 
            label="Tax Number" 
            value={taxInfo.taxNumber || 'Not provided'} 
            icon={<FiHash size={16} />}
          />

          <InfoRow 
            label="Filing Status" 
            value={taxInfo.taxFilingStatus || 'Not provided'} 
            icon={<FiFileText size={16} />}
          />

        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-6">        
        <div className="flex justify-between items-start">
          <div className='flex gap-2 items-center'>
            <button 
              onClick={() => navigate(-1)}
              className="flex items-center border border-green-500 gap-2 text-gray-600 hover:text-gray-800 transition-colors p-2 rounded-lg"
            >
              <FiArrowLeft size={18} />
            </button>
            <p className="text-gray-600 text-2xl capitalize">
              {isEditingOwnProfile ? "Your Profile" : `${profileData?.firstName}'s Profile`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Profile Information</h3>
              {canEditBasicInfo && (
                <button
                  onClick={() => handleSectionClick('profile')}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 transition-colors"
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              )}
            </div>

            <div className="text-center mb-6">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-tr from-green-100 to-purple-100 p-1.5 mb-4">
                <div className="w-full h-full rounded-full border-4 border-white bg-white flex items-center justify-center overflow-hidden">
                  {profileData?.avatar ? (
                    <img
                      src={profileData.avatar}
                      alt="Employee Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      <FiUser className="text-gray-400" size={32} />
                    </div>
                  )}
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-800 capitalize mb-1">
                {profileData?.firstName} {profileData?.lastName}
              </h2>
              <p className="text-gray-600 font-medium mb-3">
                {profileData?.jobTitle || "Job Not Provided"}
              </p>

              <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                profileData?.status === 'Active' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {profileData?.status}
              </div>
            </div>

            <div className="space-y-3 mt-14">
              <InfoRow 
                label="Email" 
                value={profileData?.email} 
                icon={<FiMail size={16} />}
              />
              <InfoRow 
                label="Phone" 
                value={profileData?.phoneNumber} 
                icon={<FiPhone size={16} />}
              />
              <InfoRow 
                label="Employee Type" 
                value={profileData?.employeeType} 
                icon={<FiUser size={16} />}
              />
              <InfoRow 
                label="Department" 
                value={profileData?.department} 
                icon={<FiBriefcase size={16} />}
              />
              <InfoRow 
                label="ID" 
                value={profileData?.identityNumber} 
                icon={<MdOutlineFingerprint size={16} />}
                highlight
              />
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Address Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Address Information</h3>
              {canEditBasicInfo && (
                <button
                  onClick={() => handleSectionClick('address')}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 transition-colors"
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoRow 
                label="Street" 
                value={profileData?.address?.street} 
                icon={<FiMap size={16} />}
              />
              <InfoRow 
                label="City" 
                value={profileData?.address?.city} 
                icon={<FiMapPin size={16} />}
              />
              <InfoRow 
                label="Province" 
                value={profileData?.address?.province} 
                icon={<FiGlobe size={16} />}
              />
              <InfoRow 
                label="Zip Code" 
                value={profileData?.address?.zipCode} 
                icon={<FiHash size={16} />}
              />
            </div>
          </div>

          {/* Banking Details Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Banking Details</h3>
              {canEditBasicInfo && (
                <button
                  onClick={() => handleSectionClick('banking')}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 transition-colors"
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoRow 
                label="Bank Name" 
                value={profileData?.bankingDetails?.bankName} 
                icon={<FiCreditCard size={16} />}
              />
              <InfoRow 
                label="Branch Code" 
                value={profileData?.bankingDetails?.branchCode} 
                icon={<FiHash size={16} />}
              />
              <InfoRow 
                label="Account Number" 
                value={profileData?.bankingDetails?.bankAccountNumber} 
                icon={<MdOutlineAccountBalanceWallet size={16} />}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <EmployeeTaxSection />
            {/* <PayslipSection /> */}
          </div>

          {/* Salary Information - Admin/HR Only */}
          {/* <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Salary Information</h3>
              {canEditSensitiveInfo ? (
                <button
                  onClick={() => handleSectionClick('salary')}
                  className="flex items-center gap-1 text-sm text-green-600 hover:text-green-700 transition-colors"
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              ) : (
                <span className="text-sm text-gray-400 flex items-center gap-1">
                  <FiLock size={12} />
                  Admin/HR only
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <InfoCard
                label="Base Salary"
                value={`R${profileData?.salary?.baseSalary?.toLocaleString() || '0'}`}
                icon={<GiTakeMyMoney size={18} />}
              />
              <InfoCard
                label="Bonus"
                value={`R${profileData?.salary?.bonus?.toLocaleString() || '0'}`}
                icon={<FiCalendar size={18} />}
              />
              <InfoCard
                label="Overtime"
                value={`R${profileData?.salary?.overtime?.toLocaleString() || '0'}`}
                icon={<FiCalendar size={18} />}
              />
              <InfoCard
                label="Net Salary"
                value={`R${profileData?.salary?.netSalary?.toLocaleString() || '0'}`}
                icon={<MdOutlineAccountBalanceWallet size={18} />}
                highlight
              />
            </div>

            <h4 className="text-md font-semibold text-gray-800 mb-4">Deductions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <InfoCard
                label="Tax"
                value={`-R${profileData?.taxInformation?.monthlyTax?.toLocaleString() || '0'}`}
                icon={<TbTax size={18} />}
                variant="danger"
              />
              <InfoCard
                label="UIF"
                value={`-R${profileData?.salary?.deductions?.uif?.toLocaleString() || '0'}`}
                icon={<RiRefund2Fill size={18} />}
                variant="danger"
              />
              <InfoCard
                label="Skills Development"
                value={`-R${profileData?.salary?.deductions?.sdl?.toLocaleString() || '0'}`}
                icon={<FiFileText size={18} />}
                variant="danger"
              />
              <InfoCard
                label="Retirement Fund"
                value={`-R${profileData?.salary?.deductions?.retirementFund?.toLocaleString() || '0'}`}
                icon={<CiMedicalCase size={18} />}
                variant="danger"
              />
              <InfoCard
                label="Medical Aid"
                value={`-R${profileData?.salary?.deductions?.medicalAid?.toLocaleString() || '0'}`}
                icon={<CiMedicalCase size={18} />}
                variant="danger"
              />
            </div>
          </div> */}
        </div>
      </div>

      {/* Edit Modal */}
      {activeModal && (
        <EmployeeModal
          category={activeModal}
          data={{
            ...profileData,
            ...profileData?.address,
            ...profileData?.taxInfo,
            ...profileData?.salary,
            ...profileData?.banking
          }}
          onClose={(success) => {
            setActiveModal(null);
            if (id) fetchEmployeeData(id);
          }}
        />
      )}
    </div>
  );
};

export default EmployeeProfile;