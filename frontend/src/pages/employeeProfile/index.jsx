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
  FiCalendar, FiHash, FiMapPin, FiMap, FiGlobe, FiEdit2, FiArrowLeft,
  FiPercent, FiFileText, FiCheckCircle, FiEye, FiDownload, FiSearch,
  FiChevronLeft, FiChevronRight, FiFile, FiLock
} from "react-icons/fi";
import { GiTakeMyMoney } from "react-icons/gi";
import { MdOutlineAccountBalanceWallet } from "react-icons/md";
import { RiRefund2Fill } from "react-icons/ri";
import { CiMedicalCase } from "react-icons/ci";
import { TbTax } from "react-icons/tb";

const EmployeeProfile = ({ user }) => {
  
  const [activeModal, setActiveModal] = useState(null);
  const [paySlips, setPayslips] = useState([]);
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
    dispatch(showLoading());
    const userId = id ? id : user?._id;
    API.get(`${PAYROLL_ENDPOINTS.getPayslip}${userId}`)
      .then((response) => {
        setPayslips(response.data);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: 'error' });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  }, [id, user]);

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

  const processedDocuments = paySlips.map(doc => ({
    ...doc,
    employeeName: getEmployeeName(doc.filename),
    shortDate: new Date(doc.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }));

  const filteredDocuments = processedDocuments.filter(doc => 
    doc.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const currentDocuments = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleDownload = (url, filename) => {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'payslip.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.open(url, '_blank');
    }
  };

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

  const InfoCard = ({ label, value, icon, highlight, variant }) => {
    const colorClass = highlight
      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-400'
      : variant === 'danger'
      ? 'bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-400'
      : 'bg-gray-50 border-l-4 border-gray-300';

    return (
      <div className={`p-4 rounded-r-lg ${colorClass} shadow-sm`}>
        <div className="flex items-center gap-2 mb-2">
          {icon && <span className="text-gray-500">{icon}</span>}
          <span className="text-sm font-medium text-gray-600">{label}</span>
        </div>
        <span className={`text-lg font-semibold ${highlight ? 'text-green-700' : variant === 'danger' ? 'text-red-700' : 'text-gray-800'}`}>
          {value}
        </span>
      </div>
    );
  };

  const DocumentItem = ({ document }) => (
    <div className="flex items-center justify-between p-4 hover:bg-green-50 transition-colors duration-150 rounded-lg">
      <div className="flex items-center min-w-0 flex-1">
        <div className="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
          <FiFile className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {document.employeeName || 'Employee Payslip'}
          </h3>
          <div className="flex items-center text-xs text-gray-500 gap-2 mt-1">
            <span className="flex items-center">
              <FiCalendar className="mr-1" /> {document.shortDate}
            </span>
          </div>
        </div>
      </div>
      <div className="flex space-x-2">
        <button 
          onClick={() => window.open(document.viewUrl, '_blank')}
          className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-100 rounded-full transition-colors"
          title="View"
        >
          <FiEye className="h-4 w-4" />
        </button>
        <button
          onClick={() => handleDownload(document.downloadUrl, document.filename)}
          className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-100 rounded-full transition-colors"
          title="Download"
        >
          <FiDownload className="h-4 w-4" />
        </button>
      </div>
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
            label="Tax Rate" 
            value={taxInfo.taxRate ? `${taxInfo.taxRate}%` : 'Not set'} 
            icon={<FiPercent size={16} />}
          />
          <InfoRow 
            label="Filing Status" 
            value={taxInfo.taxFilingStatus || 'Not provided'} 
            icon={<FiFileText size={16} />}
          />
          <InfoRow 
            label="Estimated Annual Tax" 
            value={`R${(taxInfo.taxAmount || 0).toLocaleString()}`} 
            icon={<TbTax size={16} />}
          />
          <InfoRow 
            label="Last Payment" 
            value={new Date().toLocaleDateString()} 
            icon={<FiCalendar size={16} />}
          />
          <InfoRow 
            label="Payment Status" 
            value={<span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">Up to date</span>} 
            icon={<FiCheckCircle size={16} />}
          />
        </div>
      </div>
    );
  };

  const PayslipSection = () => (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Payslips</h3>
        <span className="text-sm text-gray-500">{paySlips.length} payslips</span>
      </div>

      {paySlips.length > 0 ? (
        <>
          <div className="mb-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 text-gray-500 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="Search payslips..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            {currentDocuments.map((document, index) => (
              <DocumentItem key={index} document={document} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredDocuments.length)} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredDocuments.length)} of{' '}
                {filteredDocuments.length} payslips
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`p-1 rounded ${currentPage === 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  <FiChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`p-1 rounded ${currentPage === totalPages ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FiFile className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-2">No payslips available</p>
        </div>
      )}
    </div>
  );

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

            <div className="space-y-3">
              <InfoRow 
                label="Employee ID" 
                value={profileData?.employeeNumber} 
                icon={<FiHash size={16} />}
              />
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
                label="Joined" 
                value={new Date(profileData?.createdAt).toLocaleDateString()} 
                icon={<FiCalendar size={16} />}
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

          {/* Salary Information - Admin/HR Only */}
          <div className="bg-white rounded-xl shadow-sm p-6">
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
          </div>
        </div>
      </div>

      {/* Tax Information and Payslips */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EmployeeTaxSection />
        <PayslipSection />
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