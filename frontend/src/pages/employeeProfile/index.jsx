import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSnackbar } from 'notistack';
import {
  API,
  PAYROLL_ENDPOINTS,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  isAllowed,
  isAdmin,
  isHR
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import useEmployee from '../../hooks/useEmployee';
import EmployeeModal from './modal/EditEmployeeModal';
import PayslipViewer from '../../components/PayslipViewer';
import {
  FiMail, FiPhone, FiUser, FiCreditCard, FiBriefcase, 
  FiHash, FiMapPin, FiMap, FiGlobe, FiEdit2, FiArrowLeft,
  FiFileText, FiAward, FiCalendar, FiClock, FiStar, FiLock,
  FiShield, FiUserCheck, FiCheckCircle, FiDollarSign, FiHeart,
} from "react-icons/fi";
import { 
  MdOutlineAccountBalanceWallet, 
  MdOutlineFingerprint,
  MdOutlineMoneyOff,
  MdAdminPanelSettings 
} from "react-icons/md";
import { 
  GiTakeMyMoney, 
  GiPayMoney, 
  GiReceiveMoney 
} from "react-icons/gi";
import { TbTax, TbReportMoney } from "react-icons/tb";
import { RiRefund2Fill } from "react-icons/ri";
import { CiMedicalCase, CiCalculator1 } from "react-icons/ci";
import { motion, AnimatePresence } from 'framer-motion';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Permission Badge Component
const PermissionBadge = ({ type }) => {
  const config = {
    admin: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', icon: MdAdminPanelSettings, label: 'Admin Only' },
    self: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: FiUserCheck, label: 'Self Service' },
    both: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', icon: FiShield, label: 'Admin & Self' }
  };

  const { bg, text, border, icon: Icon, label } = config[type] || config.self;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xxs font-medium ${bg} ${text} ${border}`}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    ACTIVE: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
    PENDING: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    INACTIVE: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
    BLOCKED: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
  };

  const config = statusConfig[status?.toUpperCase()] || statusConfig.INACTIVE;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border text-xxs font-medium ${config.bg} ${config.text} ${config.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {status || 'Unknown'}
    </span>
  );
};

// Info Row Component (compact)
const InfoRow = ({ label, value, icon: Icon }) => (
  <div className="flex items-start gap-2 p-2 bg-gray-50/80 rounded-lg border border-gray-100">
    {Icon && <div className="p-1 bg-white rounded-md text-green-600 shrink-0">{Icon}</div>}
    <div className="flex-1 min-w-0">
      <p className="text-xxs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
      <p className="text-xs font-medium text-gray-800 truncate">
        {value || <span className="italic text-gray-400">Not provided</span>}
      </p>
    </div>
  </div>
);

// Section Header Component with Permission Badge
const SectionHeader = ({ title, icon: Icon, onEdit, canEdit, permissionType = 'self' }) => (
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-2">
      <div className="p-1.5 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg shrink-0">
        <Icon className="w-4 h-4 text-green-600" />
      </div>
      <div className="flex items-center gap-2">
        <h3 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">{title}</h3>
        <PermissionBadge type={permissionType} />
      </div>
    </div>
    {canEdit && (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onEdit}
        className="flex items-center gap-1 px-2 py-1 bg-white border border-gray-200 rounded-lg text-xxs font-medium text-gray-600 hover:text-green-600 hover:border-green-200 hover:bg-green-50 transition-all shrink-0"
      >
        <FiEdit2 className="w-3 h-3" />
        Edit
      </motion.button>
    )}
  </div>
);


// Enhanced Quick Stats Component with real data
const QuickStats = ({ employee }) => {
  if (!employee) return null;

  // Calculate years active from start date
  const calculateYearsActive = () => {
    if (!employee.employmentDetails?.startDate) return '0';
    
    const startDate = new Date(employee.employmentDetails.startDate);
    const today = new Date();
    const years = today.getFullYear() - startDate.getFullYear();
    const months = today.getMonth() - startDate.getMonth();
    
    if (months < 0 || (months === 0 && today.getDate() < startDate.getDate())) {
      return (years - 1).toFixed(1);
    }
    return years.toFixed(1);
  };

  // Format salary
  const formatSalary = (salary) => {
    if (!salary) return 'R0';
    return `R${salary.toLocaleString()}`;
  };

  // Get employment type display
  const getEmploymentType = () => {
    const type = employee.employeeType || employee.employmentDetails?.employmentType;
    if (!type) return 'N/A';
    return type.charAt(0) + type.slice(1).toLowerCase();
  };

  const stats = [
    { 
      label: 'Employee ID', 
      value: employee.employeeNumber || 'N/A', 
      icon: FiUser, 
      color: 'blue',
      tooltip: 'Employee Number'
    },
    { 
      label: 'Status', 
      value: employee.status || 'N/A', 
      icon: FiCheckCircle, 
      color: employee.status === 'ACTIVE' ? 'green' : 'yellow',
      tooltip: 'Current employment status'
    },
    { 
      label: 'Monthly Salary', 
      value: formatSalary(employee.employmentDetails?.salary), 
      icon: FiDollarSign, 
      color: 'purple',
      tooltip: 'Gross monthly salary'
    },
    { 
      label: 'Department', 
      value: employee.department || 'N/A', 
      icon: FiBriefcase, 
      color: 'orange',
      tooltip: 'Current department'
    },
  ];

  // Additional metrics if you want to show more
  const additionalStats = [
    { 
      label: 'Years Active', 
      value: calculateYearsActive(), 
      suffix: 'yrs',
      icon: FiCalendar, 
      color: 'indigo' 
    },
    { 
      label: 'Leave Balance', 
      value: employee.leaveDaysLeft || 15, 
      suffix: 'days',
      icon: FiClock, 
      color: 'green' 
    },
    { 
      label: 'Employment Type', 
      value: getEmploymentType(), 
      icon: FiBriefcase, 
      color: 'purple' 
    },
    { 
      label: 'KYC Status', 
      value: employee.kycStatus || 'pending', 
      icon: FiShield, 
      color: employee.kycStatus === 'approved' ? 'green' : 'yellow' 
    },
  ];

  // You can choose which set to display, or combine them
  // For now, I'll show the first set (4 cards)
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
      {stats.map((stat, index) => (
        <div 
          key={index} 
          className="relative bg-white rounded-lg border border-gray-100 p-2 shadow-sm hover:shadow-md transition-all group"
          title={stat.tooltip}
        >
          <div className={`w-6 h-6 rounded-lg bg-${stat.color}-50 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform`}>
            <stat.icon className={`w-3.5 h-3.5 text-${stat.color}-600`} />
          </div>
          <p className="text-xxs text-gray-500">{stat.label}</p>
          <div className="flex items-baseline gap-1">
            <p className="text-sm font-bold text-gray-800 truncate max-w-[100px]">
              {stat.value}
            </p>
            {stat.suffix && (
              <span className="text-xxs text-gray-400">{stat.suffix}</span>
            )}
          </div>
          
          {/* Hover tooltip indicator */}
          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-xxs text-gray-400">ⓘ</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const EmployeeTaxSection = ({ profileData, canEdit, handleSectionClick, isAdminUser }) => {
  const taxInfo = profileData?.taxInformation || {};
  const permissionType = isAdminUser ? 'admin' : 'self';
  
  return (
    <div>
      <SectionHeader 
        title="Tax Information" 
        icon={FiFileText}
        onEdit={() => handleSectionClick('tax')}
        canEdit={canEdit}
        permissionType={permissionType}
      />
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <InfoRow 
          label="Tax Number" 
          value={taxInfo.taxNumber} 
          icon={<FiHash size={12} />}
        />

        <InfoRow 
          label="Monthly Tax" 
          value={taxInfo.monthlyTax ? `R${taxInfo.monthlyTax?.toLocaleString()}` : null} 
          icon={<TbTax size={12} />}
        />
      </div>
    </div>
  );
};

const EmployeeSalarySection = ({ profileData, canEdit, handleSectionClick, isAdminUser }) => {
  const salary = profileData?.employmentDetails?.salary || {};
  const deductions = salary?.deductions || {};
  const taxInfo = profileData?.taxInformation || {};
  const permissionType = 'admin'; // Salary is always admin-only
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <SectionHeader 
        title="Salary Information" 
        icon={GiPayMoney}
        onEdit={() => handleSectionClick('salary')}
        canEdit={canEdit}
        permissionType={permissionType}
      />
      
      {!isAdminUser && (
        <div className="mb-3 p-2 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-2">
          <FiLock className="w-3 h-3 text-gray-400 shrink-0" />
          <span className="text-xxs text-gray-500">Salary information is only visible to Admin/HR</span>
        </div>
      )}

      {isAdminUser ? (
        <>
          {/* Salary Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-lg p-2 border border-blue-200">
              <p className="text-xxs text-blue-600 font-medium mb-1">Base Salary</p>
              <p className="text-sm font-bold text-blue-800">R{salary?.toLocaleString() || '0'}</p>
            </div>
            <div className="bg-linear-to-br from-green-50 to-green-100 rounded-lg p-2 border border-green-200">
              <p className="text-xxs text-green-600 font-medium mb-1">Bonus</p>
              <p className="text-sm font-bold text-green-800">R{salary?.bonus?.toLocaleString() || '0'}</p>
            </div>
            <div className="bg-linear-to-br from-purple-50 to-purple-100 rounded-lg p-2 border border-purple-200">
              <p className="text-xxs text-purple-600 font-medium mb-1">Overtime</p>
              <p className="text-sm font-bold text-purple-800">R{salary?.overtime?.toLocaleString() || '0'}</p>
            </div>
            <div className="bg-linear-to-br from-emerald-50 to-emerald-100 rounded-lg p-2 border border-emerald-200">
              <p className="text-xxs text-emerald-600 font-medium mb-1">Net Salary</p>
              <p className="text-sm font-bold text-emerald-800">R{salary?.netSalary?.toLocaleString() || '0'}</p>
            </div>
          </div>

          {/* Deductions Section */}
          <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
            <MdOutlineMoneyOff className="w-3.5 h-3.5 text-red-500" />
            Deductions
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <InfoRow 
              label="Tax" 
              value={`-R${taxInfo?.monthlyTax?.toLocaleString() || '0'}`} 
              icon={<TbTax size={12} />}
            />
            <InfoRow 
              label="UIF" 
              value={`-R${deductions?.uif?.toLocaleString() || '0'}`} 
              icon={<RiRefund2Fill size={12} />}
            />
            <InfoRow 
              label="Retirement Fund" 
              value={`-R${deductions?.retirementFund?.toLocaleString() || '0'}`} 
              icon={<GiReceiveMoney size={12} />}
            />
            <InfoRow 
              label="Medical Aid" 
              value={`-R${deductions?.medicalAid?.toLocaleString() || '0'}`} 
              icon={<CiMedicalCase size={12} />}
            />
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center py-6">
          <p className="text-xs text-gray-400">Sign in as Admin or HR to view salary details</p>
        </div>
      )}
    </div>
  );
};

const EmployeeProfile = ({ user }) => {
  
  const [activeModal, setActiveModal] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [documents, setDocuments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  
  const { id } = useParams();
  const { employee, fetchEmployeeData } = useEmployee();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  // Determine if we're viewing own profile or another employee's
  const isOwnProfile = !id || currentUser?._id === id;
  const profileData = id ? employee : currentUser;

  // Permission checks
  const isAdminUser = isAllowed(currentUser);
  const isHRUser = isHR(currentUser);
  const canEditSensitiveInfo = isAdminUser || isHRUser;
  
  // Edit permissions per section
  const canEditProfile = isOwnProfile || canEditSensitiveInfo; // Both
  const canEditAddress = isOwnProfile || canEditSensitiveInfo; // Both
  const canEditBanking = isOwnProfile; // Self only (for account changes)
  const canEditTax = canEditSensitiveInfo; // Admin/HR only
  const canEditSalary = canEditSensitiveInfo; // Admin/HR only
  const canEditEmployment = canEditSensitiveInfo; // Admin/HR only

  useEffect(() => {
    if (id) {
      fetchEmployeeData(id);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.owner}?id=${id}`)
        .then((response) => {
          setDocuments(response);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  }, [])

  const handleSectionClick = (category) => {
    // Check if user has permission to edit this section
    let hasPermission = false;
    
    switch(category) {
      case 'profile':
        hasPermission = canEditProfile;
        break;
      case 'address':
        hasPermission = canEditAddress;
        break;
      case 'nextOfKin':
        hasPermission = canEditAddress;
        break;
      case 'banking':
        hasPermission = canEditBanking;
        break;
      case 'tax':
        hasPermission = canEditTax;
        break;
      case 'salary':
        hasPermission = canEditSalary;
        break;
      case 'employment':
        hasPermission = canEditEmployment;
        break;
      default:
        hasPermission = false;
    }
    
    if (hasPermission) {
      setActiveModal(category);
    } else {
      enqueueSnackbar("You don't have permission to edit this section", { variant: "error" });
    }
  };

  const handleModalClose = (success) => {
    setActiveModal(null);
    if (id && success) {
      // Only refetch if modal was closed with success
      fetchEmployeeData(id);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Loading state
  if (id && !employee) {
    return (
      <div className="min-h-screen bg-gray-50/80 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500/30 border-t-green-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm text-gray-500">Loading employee data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gray-50/80 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4">
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-4">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 p-4 shadow-lg">
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05, x: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(-1)}
                  className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-colors"
                >
                  <FiArrowLeft className="w-4 h-4 text-white" />
                </motion.button>
                <div>
                  <h1 className="text-sm font-bold text-white flex items-center gap-2 capitalize">
                    {isOwnProfile ? "Your Profile" : `${profileData?.firstName || 'Employee'}'s Profile`}
                    <StatusBadge status={profileData?.status} />
                  </h1>
                  <p className="text-xxs text-green-100">View and manage employee information</p>
                </div>
              </div>
              {canEditSensitiveInfo && (
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-lg text-xxs text-white border border-white/20 flex items-center gap-1">
                    <MdAdminPanelSettings className="w-3 h-3" />
                    Admin Access
                  </span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Stats - Only visible to Admin/HR or own profile */}
        {(canEditSensitiveInfo || isOwnProfile) && (
          <motion.div variants={itemVariants}>
            <QuickStats employee={profileData} />
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Profile Card - Left Column */}
          <motion.div variants={itemVariants} className="lg:col-span-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Profile Header with Cover */}
              <div className="h-16 bg-linear-to-r from-green-500 to-emerald-500 relative">
                <div className="absolute -bottom-8 left-4">
                  <div className="w-16 h-16 rounded-xl border-4 border-white bg-white shadow-lg overflow-hidden">
                    {profileData?.avatar ? (
                      <img
                        src={profileData.avatar}
                        alt="Employee Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-green-50 to-emerald-50 flex items-center justify-center">
                        <FiUser className="text-green-500" size={24} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-10 px-4 pb-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h2 className="text-sm font-bold text-gray-800 capitalize">
                      {profileData?.firstName} {profileData?.lastName}
                    </h2>
                    <p className="text-xxs text-gray-500">
                      {profileData?.jobTitle || "Job Not Provided"}
                    </p>
                  </div>
                  {canEditProfile && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleSectionClick('profile')}
                      className="p-1.5 bg-gray-100 hover:bg-green-100 rounded-lg text-gray-600 hover:text-green-600 transition-colors"
                      title="Edit Profile"
                    >
                      <FiEdit2 size={12} />
                    </motion.button>
                  )}
                </div>

                {/* Quick Info Badges */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xxs font-medium border border-blue-200">
                    {profileData?.employeeType || 'Employee'}
                  </span>
                  <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full text-xxs font-medium border border-purple-200">
                    {profileData?.department || 'No Dept'}
                  </span>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full text-xxs font-medium border border-amber-200">
                    ID: {profileData?.employeeNumber || 'N/A'}
                  </span>
                </div>

                {/* Contact Info */}
                <div className="space-y-2">
                  <InfoRow 
                    label="Email" 
                    value={profileData?.email} 
                    icon={<FiMail size={10} />}
                  />
                  <InfoRow 
                    label="Phone" 
                    value={profileData?.phoneNumber} 
                    icon={<FiPhone size={10} />}
                  />
                  <InfoRow 
                    label="Identity Number" 
                    value={profileData?.identityNumber} 
                    icon={<MdOutlineFingerprint size={10} />}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column - Details */}
          <motion.div variants={itemVariants} className="lg:col-span-4 space-y-4">
            {/* Address Card - Both can edit */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <SectionHeader 
                title="Address Information" 
                icon={FiMapPin}
                onEdit={() => handleSectionClick('address')}
                canEdit={canEditAddress}
                permissionType={isAdminUser ? 'both' : 'self'}
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <InfoRow 
                  label="Street" 
                  value={profileData?.address?.street} 
                  icon={<FiMap size={10} />}
                />
                <InfoRow 
                  label="City" 
                  value={profileData?.address?.city} 
                  icon={<FiMapPin size={10} />}
                />
                <InfoRow 
                  label="Province" 
                  value={profileData?.address?.province} 
                  icon={<FiGlobe size={10} />}
                />
                <InfoRow 
                  label="Zip Code" 
                  value={profileData?.address?.zipCode} 
                  icon={<FiHash size={10} />}
                />
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <SectionHeader 
                title="Next of Kin" 
                icon={FiUser}
                onEdit={() => handleSectionClick('nextOfKin')}
                canEdit={canEditAddress} // or appropriate permission
                permissionType={isAdminUser ? 'both' : 'self'}
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <InfoRow 
                  label="Full Name" 
                  value={profileData?.nextOfKin?.fullName || profileData?.emergencyContact?.name} 
                  icon={<FiUser size={10} />}
                />
                <InfoRow 
                  label="Relationship" 
                  value={profileData?.nextOfKin?.relationship || profileData?.emergencyContact?.relationship} 
                  icon={<FiHeart size={10} />}
                />
                <InfoRow 
                  label="Phone Number" 
                  value={profileData?.nextOfKin?.phoneNumber || profileData?.emergencyContact?.phone} 
                  icon={<FiPhone size={10} />}
                />
                <InfoRow 
                  label="Email" 
                  value={profileData?.nextOfKin?.email || profileData?.emergencyContact?.email} 
                  icon={<FiMail size={10} />}
                />
              </div>
            </div>

            {/* Banking Details Card - Self only */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <SectionHeader 
                title="Banking Details" 
                icon={FiCreditCard}
                onEdit={() => handleSectionClick('banking')}
                canEdit={canEditBanking}
                permissionType="self"
              />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <InfoRow 
                  label="Bank Name" 
                  value={profileData?.bankingDetails?.bankName} 
                  icon={<FiCreditCard size={10} />}
                />
                <InfoRow 
                  label="Branch Code" 
                  value={profileData?.bankingDetails?.branchCode} 
                  icon={<FiHash size={10} />}
                />
                <InfoRow 
                  label="Account Number" 
                  value={profileData?.bankingDetails?.bankAccountNumber} 
                  icon={<MdOutlineAccountBalanceWallet size={10} />}
                />
                <InfoRow 
                  label="Account Type" 
                  value={profileData?.bankingDetails?.accountType} 
                  icon={<GiPayMoney size={10} />}
                />
              </div>
            </div>

            {/* Tax Information Card - Admin only */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <EmployeeTaxSection 
                profileData={profileData}
                canEdit={canEditTax}
                handleSectionClick={handleSectionClick}
                isAdminUser={canEditSensitiveInfo}
              />
            </div>

            {/* Salary Information Card - Admin only */}
            {isAllowed(currentUser) && (
              <EmployeeSalarySection 
                profileData={profileData}
                canEdit={canEditSalary}
                handleSectionClick={handleSectionClick}
                isAdminUser={canEditSensitiveInfo}
              />
            )}

            {/* Documents */}
            {isAllowed(currentUser) && (
              <PayslipViewer  
                documents={documents} 
                profileData={profileData}
              />
            )}

          </motion.div>          
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {activeModal && (
          <EmployeeModal
            category={activeModal}
            data={{
              ...profileData,
              ...profileData?.address,
              ...profileData?.nextOfKin,
              ...profileData?.taxInformation,
              ...profileData?.salary,
              ...profileData?.bankingDetails
            }}
            onClose={handleModalClose}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EmployeeProfile;