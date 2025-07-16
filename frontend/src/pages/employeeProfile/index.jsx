'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import useEmployee from '../../hooks/useEmployee';
import EmployeeModal from './modal/EditEmployeeModal';
import EmployeeTaxSection from './EmployeeTaxSection';
import PayslipViewer from '../../components/PayslipViewer'

import {
  Avatar,
  Badge,
  Button,
  Card,
  Divider,
  Flex,
  Grid,
  Heading,
  IconButton,
  Text,
  Tooltip
} from '../../components/ui';
import {
  Icons,
  formatDate,
  calculateAge,
  getStatusColor,
  statusColorClasses
} from '../../lib/utils';

import {
  API,
  FOLDER_ENDPOINTS,
  PAYROLL_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";

import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { 
  FiMail, FiPhone, FiUser, FiCreditCard, FiDollarSign, FiBriefcase, 
  FiCalendar, FiHash, FiMapPin, FiMap, FiGlobe, FiFileText, FiEye, FiDownload 
} from "react-icons/fi";
import { GiTakeMyMoney } from "react-icons/gi";
import { MdOutlineAccountBalanceWallet } from "react-icons/md";
import { RiRefund2Fill } from "react-icons/ri";
import { CiMedicalCase } from "react-icons/ci";

const EmployeeProfile = ({user}) => {

  const [activeModal, setActiveModal] = useState(null);
  const [refreshData, setRefreshData] = useState(false);
  const [paySlips, setPayslips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const router = useNavigate();
  const { id } = useParams();
  const { employee, fetchEmployeeData } = useEmployee();
  
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);

  const profileData = id ? employee : user;

  useEffect(() => {
    dispatch(showLoading());
    const userId = id ? id : user?._id
    API.get(`${PAYROLL_ENDPOINTS.getPayslip}${userId}`)
      .then((response) => {
        setPayslips(response.data);
      })
      .catch((error) => {
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  }, [id, user]);
  
  // Fetch employee data on mount
  useEffect(() => {
      if(id){
        fetchEmployeeData(id);
      }
  }, [id]);

  const handleSectionClick = (category) => {
    setActiveModal(category);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Grid columns={12} gap={6}>
        {/* Left Column - Profile */}
        <div className="col-span-12 md:col-span-8 space-y-6">
          <Card className="p-6 w-full md:w-auto shadow-lg rounded-lg bg-white">
            <Flex justify="between" align="center" className="mb-6">
              <Heading as="h2" size="lg" className="text-gray-800 font-semibold">
                Employee Profile
              </Heading>
              <button
                onClick={() => handleSectionClick('profile')}
                className='border border-green-500 rounded-lg text-gray-500 '
              >
                Edit
              </button>
            </Flex>

            <div className="relative group text-center">

            <div className="relative w-32 h-32 mx-auto mb-5 rounded-full p-1.5 bg-gradient-to-tr from-blue-100 to-purple-100 group-hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.3)] transition-all duration-300">
              <div className="relative w-full h-full overflow-hidden rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center bg-white">
                {profileData?.avatar ? (
                  <img
                    src={profileData?.avatar}
                    alt="Employee Avatar"
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <svg
                    className="w-16 h-16 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
            </div>

            {/* Name with animated underline */}
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-500 capitalize mb-1 inline-block relative">
              {profileData?.firstName} {profileData?.lastName}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
            </h3>

            {/* Job title with subtle animation */}
            <p className="text-gray-500 dark:text-gray-500 text-bold mb-3 transform group-hover:translate-y-0.5 transition-transform duration-200">
              {profileData?.jobTitle || "Job Not Provided"}
            </p>

              {/* Status badge with pulse animation for active status */}
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                  ${profileData?.status === 'Active' ? 'animate-pulse' : ''}
                  ${statusColorClasses[getStatusColor(profileData?.status)]}
                `}
              >
                {profileData?.status}
                {profileData?.status === 'Active' && (
                  <span className="ml-1.5 w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                )}
              </span>
            </div>

            <Divider className="my-4 border-gray-200" />

            <div className="grid grid-cols-3 gap-y-6 pt-6">
              <InfoRow label="Employee ID" value={profileData?.employeeNumber} icon={<FiHash />} />
              <InfoRow label="Email" value={profileData?.email} icon={<FiMail />} />
              <InfoRow label="Phone" value={profileData?.phoneNumber} icon={<FiPhone />} />
              <InfoRow label="Employee Type" value={profileData?.employeeType} icon={<FiUser />} />
              <InfoRow label="Department" value={profileData?.department} icon={<FiBriefcase />} />
              <InfoRow label="Joined" value={formatDate(profileData?.createdAt)} icon={<FiCalendar />} />
            </div>
          </Card>
  
          {/* Address Card */}
          <Card className="p-6">
            <Flex justify="between" align="center" className="mb-6">
              <Heading as="h3" size="md" className="mb-4">Address</Heading>
              <button
                onClick={() => handleSectionClick('address')}
                className='border border-green-500 rounded-lg text-gray-500 '
              >
                Edit
              </button>
            </Flex>
            <div className="grid grid-cols-4 space-y-3">
              <InfoRow label="Street" value={profileData?.address?.street} icon={<FiMap />} />
              <InfoRow label="City" value={profileData?.address?.city} icon={<FiMapPin />} />
              <InfoRow label="Province" value={profileData?.address?.province} icon={<FiGlobe />} />
              <InfoRow label="Zip Code" value={profileData?.address?.zipCode} icon={<FiMail />} />
            </div>
          </Card>

          {/* Banking Details Card */}
          <Card className="p-6">
            <Flex justify="between" align="center" className="mb-6">
              <Heading as="h3" size="md" className="mb-4">Banking Details</Heading>
              <button
                onClick={() => handleSectionClick('banking')}
                className="border border-green-500 rounded-lg text-gray-500 px-3 py-1"
              >
                Edit
              </button>
            </Flex>

            <div className="grid grid-cols-3 space-y-3">
              <InfoRow
                label="Bank Name"
                value={profileData?.bankingDetails?.bankName}
                icon={<FiCreditCard />}
              />
              <InfoRow
                label="Branch Code"
                value={profileData?.bankingDetails?.branchCode}
                icon={<FiHash />}
              />
              <InfoRow
                label="Account Number"
                value={profileData?.bankingDetails?.bankAccountNumber}
                icon={<MdOutlineAccountBalanceWallet />}
              />
            </div>
          </Card>
        </div>
  
        {/* Right Column - Details */}
        <div className="col-span-12 md:col-span-8 space-y-6">
          {/* Salary Information */}
          <Card className="p-6">
            <Flex justify="between" align="center" className="mb-6">
              <Heading as="h3" size="md" className="mb-4">Salary Information</Heading>
              {isAdmin(currentUser) && (
                <button
                  onClick={() => handleSectionClick('salary')}
                  className='border border-green-500 rounded-lg text-gray-500 '
                >
                  Edit
                </button>
              )}
    
            </Flex>
            <Grid columns={2} gap={4} className='grid grid-cols-4'>
              <InfoCard
                label="Base Salary"
                value={`R${profileData?.salary?.baseSalary?.toLocaleString() || '0'}`}
                icon={<GiTakeMyMoney  size={22}/>}
              />
              <InfoCard
                label="Bonus"
                value={`R${profileData?.salary?.bonus?.toLocaleString() || '0'}`}
                icon={<Icons.Gift />}
              />
              <InfoCard
                label="Overtime"
                value={`R${profileData?.salary?.overtime?.toLocaleString() || '0'}`}
                icon={<Icons.Clock />}
              />
              <InfoCard
                label="Net Salary"
                value={`R${profileData?.salary?.netSalary?.toLocaleString() || '0'}`}
                icon={<Icons.Wallet />}
                highlight
              />
            </Grid>
  
            <Divider className="my-6" />
  
            <Heading as="h4" size="sm" className="mb-3">Deductions</Heading>
            <Grid columns={2} gap={4} className='grid grid-cols-3'>
              <InfoCard
                label="Tax"
                value={`-R${profileData?.taxInformation?.monthlyTax?.toLocaleString() || '0'}`}
                icon={<CiMedicalCase size={20}/>}
                variant="danger"
              /> 
              <InfoCard
                label="UIF"
                value={`-R${profileData?.salary?.deductions?.uif?.toLocaleString() || '0'}`}
                icon={<RiRefund2Fill size={20}/>}
                variant="danger"
              />
              <InfoCard
                label="Skills development"
                value={`-R${profileData?.salary?.deductions?.sdl?.toLocaleString() || '0'}`}
                icon={<Icons.Heart />}
                variant="danger"
              />
              <InfoCard
                label="Retirement Fund"
                value={`-R${profileData?.salary?.deductions?.retirementFund?.toLocaleString() || '0'}`}
                icon={<Icons.Coin />}
                variant="danger"
              />
              <InfoCard
                label="Medical aid"
                value={`-R${profileData?.salary?.deductions?.medicalAid?.toLocaleString() || '0'}`}
                icon={<CiMedicalCase size={20}/>}
                variant="danger"
              /> 
            </Grid>
          </Card>
  
          {/* Tax Information */}
          <EmployeeTaxSection employee={profileData}  open={() => handleSectionClick('tax')}/>
  
          {/* Documents */}
          <PayslipViewer  documents={paySlips} profileData={profileData}/>

        </div>
      </Grid>
  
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
            fetchEmployeeData(id)
            if (success) setRefreshData(!refreshData);
          }}
        />
      )}
    </div>
  );
};

const InfoRow = ({ label, value, icon }) => (
  <div className="flex flex-col">
    <div className="flex items-center gap-2">
      {icon && <span className="text-blue-500 text-lg">{icon}</span>}
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </div>
    <span className="ml-6 mt-1 text-sm text-gray-900 font-semibold">
      {value || <span className="italic text-gray-400 ">Not provided</span>}
    </span>
  </div>
);

const InfoCard = ({ label, value, icon, highlight, variant }) => {
  const colorClass = highlight
    ? 'bg-primary-50 border-primary-200'
    : variant === 'danger'
    ? 'bg-red-50 border-red-200'
    : 'bg-gray-50 border-gray-200';

  return (
    <div className={`p-4 rounded-lg border ${colorClass}`}>
      <Flex align="center" gap={2} className="mb-2">
        {icon && <span className="text-gray-500">{icon}</span>}
        <Text size="sm" color="muted">
          {label}
        </Text>
      </Flex>
      <Text weight="semibold" size="lg">
        {value}
      </Text>
    </div>
  );
};


export default EmployeeProfile;