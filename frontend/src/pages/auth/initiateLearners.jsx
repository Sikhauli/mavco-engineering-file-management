import React, {useRef, useEffect, useState} from 'react';

// icons
import { FiUser, FiMail, FiPhone, FiHome, FiMapPin, FiUserCheck, FiLoader, FiArrowLeft, FiChevronRight, FiLock } from 'react-icons/fi';
import { IoMdArrowBack } from "react-icons/io";

import { useNavigate } from "react-router-dom";
import {
  API,
  AUTH_ENDPOINTS,
  LEARNER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";

import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";

const LearnerForm = () => {
  const { 
    control, 
    handleSubmit, 
    formState: { errors }, 
    reset 
  } = useForm({
    defaultValues: {
      idNumber: '',
      email: '',
      phoneNumber: '',
      address: {
        street: '',
        city: '',
        province: '',
        zipCode: ''
      },
      nextOfKin: {
        name: '',
        phoneNumber: ''
      }
    }
  });

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [verificationStep, setVerificationStep] = React.useState(false);
  const [verificationCode, setVerificationCode] = React.useState('');
  const [verificationToken, setVerificationToken] = React.useState('')

  const [passwordStep, setPasswordStep] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const inputRefs = React.useRef([]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);

      // Format data to match backend requirements
      const formattedData = {
        ...data,
        email: data.email.toLowerCase().trim(),
        phoneNumber: data.phoneNumber.trim(),
        address: {
          street: data.address.street.trim(),
          city: data.address.city.trim(),
          province: data.address.province.trim(),
          zipCode: data.address.zipCode.trim()
        },
        nextOfKin: {
          name: data.nextOfKin.name.toLowerCase().trim(),
          phoneNumber: data.nextOfKin.phoneNumber.trim()
        }
      };
   
     API.post(LEARNER_ENDPOINTS.initiate, formattedData)
        .then((response) => {
          // navigate("/")
          setVerificationToken(response.data.verificationToken)
          setVerificationStep(true);
          enqueueSnackbar(response.data.message, { variant: "info" });
        })  
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() =>
          {
            dispatch(hideLoading());
            setIsSubmitting(false)
          }
        );
      };

  const handleVerification = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updated = {
      verificationToken,
      verificationCode 
    }

    API.post(LEARNER_ENDPOINTS.verify, updated)
    .then((response) => {
      setPasswordStep(true);
      enqueueSnackbar(response.data.message, { variant: "success" });
    })  
    .catch((error) => {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    })
      .finally(() => {
        reset();
        setIsSubmitting(false);
      }
    )
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    if (password !== confirmPassword) {
      enqueueSnackbar("Passwords don't match", { variant: "error" });
      setIsSubmitting(false);
      return;
    }
  
    try {
      const response = await API.post(LEARNER_ENDPOINTS.complete, {
        verificationToken,
        password
      });
      
      enqueueSnackbar(response.data.message, { variant: "success" });
      reset();
      navigate("/");
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Password Step
  if (passwordStep) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden border border-green-100">
          {/* Header */}
          <div className="bg-green-500 p-6 text-center">
            <div className="mx-auto flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <FiLock className="text-white text-2xl" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Create Password</h2>
            <p className="text-green-100 text-sm">Create a secure password for your account</p>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              {/* Password Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                  placeholder="Enter password"
                  required
                  minLength={8}
                />
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Confirm Password *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                  placeholder="Confirm password"
                  required
                  minLength={8}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !password || !confirmPassword}
                className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <FiLoader className="animate-spin mr-2" />
                    Creating Account...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }


  // Verification State
  if (verificationStep) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden border border-green-100">
          {/* Header */}
          <div className="bg-green-500 p-6 text-center">
            <div className="mx-auto flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <FiMail className="text-white text-2xl" />
            </div>
            <h2 className="text-xl font-bold text-white mb-1">Verify Your Email</h2>
            <p className="text-green-100 text-sm">We've sent a 6-digit code to your email</p>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            <form onSubmit={handleVerification} className="space-y-6">
              {/* Code Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-600">Verification Code</label>
                <div className="flex justify-center space-x-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <input
                      key={i}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={verificationCode[i] || ''}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        if (value || value === '') {
                          const newCode = [...verificationCode];
                          newCode[i] = value;
                          setVerificationCode(newCode.join(''));
                          
                          // Auto-focus next input
                          if (value && i < 5 && e.target.nextSibling) {
                            e.target.nextSibling.focus();
                          }
                        }
                      }}
                      onKeyDown={(e) => {
                        // Handle backspace to move to previous input
                        if (e.key === 'Backspace' && !verificationCode[i] && i > 0 && e.target.previousSibling) {
                          e.target.previousSibling.focus();
                        }
                      }}
                      ref={(el) => (i === 0 ? (inputRefs.current[0] = el) : null)}
                      className="w-12 h-12 text-center text-xl text-gray-500 font-semibold border border-gray-300 rounded-lg focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                      autoFocus={i === 0}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500 text-center">
                  Didn't receive code? <button type="button" className="text-green-600 hover:text-green-800 font-medium">Resend</button>
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || verificationCode.length < 6}
                className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <FiLoader className="animate-spin mr-2" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Account
                    <FiChevronRight className="ml-2" />
                  </>
                )}
              </button>

              {/* Back Link */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setVerificationStep(false);
                    setVerificationCode('');
                  }}
                  className="text-sm text-green-600 hover:text-green-800 font-medium inline-flex items-center"
                >
                  <FiArrowLeft className="mr-1" />
                  Back to form
                </button>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 text-center border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Having trouble? <a href="#" className="text-green-600 hover:text-green-800 font-medium">Contact support</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main Form
  return (
    <>
    <div className="flex flex-col md:flex-row items-center justify-center w-screen min-h-screen gap-4 p-4 bg-gray-50">
      <button
        className='fixed md:static top-4 left-4 z-50 md:z-auto md:mr-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-md transition-colors duration-200'
        onClick={() => navigate(-1)}
      >
        <IoMdArrowBack className="text-lg" />
      </button>
 

      <div className="w-full md:w-[90vw] max-w-md mx-auto my-4 md:my-0 bg-white rounded-lg shadow-sm border border-gray-200 p-5 h-auto md:max-h-[90vh] md:h-auto">
        <div className="text-center mb-4">
          <div className="mx-auto flex items-center justify-center w-8 h-8 bg-green-50 rounded-full mb-2">
            <FiUser className="text-green-500 text-xs" />
          </div>
          <h2 className="text-xs font-medium text-gray-800">Learner Registration</h2>
          <p className="text-[0.65rem] text-gray-500 mt-0.5">Fill in all required details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 100px)' }}>
          {/* ID Number */}
          <div>
            <label className="block text-[0.65rem] font-medium text-gray-700 mb-1">ID Number *</label>
            <Controller
              name="idNumber"
              control={control}
              rules={{ required: 'Required' }}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400 text-[0.65rem]" />
                  </div>
                  <input
                    {...field}
                    type="text"
                    className={`w-full text-[0.65rem] text-gray-700 pl-6 pr-2 py-1.5 border ${errors.idNumber ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                    placeholder="13-digit ID"
                  />
                </div>
              )}
            />
            {errors.idNumber && (
              <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.idNumber.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-[0.65rem] font-medium text-gray-700 mb-1">Email *</label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email'
                }
              }}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <FiMail className="text-gray-400 text-[0.65rem]" />
                  </div>
                  <input
                    {...field}
                    type="email"
                    className={`w-full text-[0.65rem] text-gray-700 pl-6 pr-2 py-1.5 border ${errors.email ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                    placeholder="email@example.com"
                  />
                </div>
              )}
            />
            {errors.email && (
              <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-[0.65rem] font-medium text-gray-700 mb-1">Phone *</label>
            <Controller
              name="phoneNumber"
              control={control}
              rules={{
                required: 'Required',
                pattern: {
                  value: /^\+?[\d\s-]{10,}$/,
                  message: 'Invalid phone'
                }
              }}
              render={({ field }) => (
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <FiPhone className="text-gray-400 text-[0.65rem]" />
                  </div>
                  <input
                    {...field}
                    type="tel"
                    className={`w-full text-[0.65rem] text-gray-700 pl-6 pr-2 py-1.5 border ${errors.phoneNumber ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                    placeholder="+1234567890"
                  />
                </div>
              )}
            />
            {errors.phoneNumber && (
              <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.phoneNumber.message}</p>
            )}
          </div>

          {/* Address */}
          <div className="pt-1">
            <div className="flex items-center space-x-1 mb-1">
              <FiMapPin className="text-gray-400 text-[0.65rem]" />
              <span className="text-[0.65rem] font-medium text-gray-700">Address</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div>
                <Controller
                  name="address.street"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border border-gray-200 rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none"
                      placeholder="Street"
                    />
                  )}
                />
              </div>
              <div>
                <Controller
                  name="address.city"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border border-gray-200 rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none"
                      placeholder="City"
                    />
                  )}
                />
              </div>
              <div>
                <Controller
                  name="address.province"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className="w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border border-gray-200 rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none"
                      placeholder="Province"
                    />
                  )}
                />
              </div>
              <div>
                <Controller
                  name="address.zipCode"
                  control={control}
                  rules={{
                    pattern: {
                      value: /^\d{4}$/,
                      message: '4 digits'
                    }
                  }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      maxLength={4}
                      className={`w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border ${errors.address?.zipCode ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                      placeholder="Zip"
                    />
                  )}
                />
                {errors.address?.zipCode && (
                  <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.address.zipCode.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Next of Kin */}
          <div className="pt-1">
            <div className="flex items-center space-x-1 mb-1">
              <FiUserCheck className="text-gray-400 text-[0.65rem]" />
              <span className="text-[0.65rem] font-medium text-gray-700">Next of Kin</span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <div>
                <Controller
                  name="nextOfKin.name"
                  control={control}
                  rules={{ required: 'Required' }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="text"
                      className={`w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border ${errors.nextOfKin?.name ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                      placeholder="Full Name"
                    />
                  )}
                />
                {errors.nextOfKin?.name && (
                  <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.nextOfKin.name.message}</p>
                )}
              </div>
              <div>
                <Controller
                  name="nextOfKin.phoneNumber"
                  control={control}
                  rules={{
                    required: 'Required',
                    pattern: {
                      value: /^\+?[\d\s-]{10,}$/,
                      message: 'Invalid phone'
                    }
                  }}
                  render={({ field }) => (
                    <input
                      {...field}
                      type="tel"
                      className={`w-full text-[0.65rem] text-gray-700 px-2 py-1.5 border ${errors.nextOfKin?.phoneNumber ? 'border-red-200' : 'border-gray-200'} rounded focus:ring-0.5 focus:ring-green-200 focus:border-green-400 outline-none`}
                      placeholder="Phone"
                    />
                  )}
                />
                {errors.nextOfKin?.phoneNumber && (
                  <p className="mt-0.5 text-[0.6rem] text-red-500">{errors.nextOfKin.phoneNumber.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-3 py-1.5 px-3 text-[0.65rem] font-medium text-white bg-green-500 hover:bg-green-600 rounded focus:outline-none focus:ring-0.5 focus:ring-green-300 disabled:opacity-70"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Registration'}
          </button>
        </form>
      </div>
      <div className="hidden md:block w-[80vw] max-w-2xl max-h-[90vh] h-screen bg-green-600 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-green-600/90 to-green-700/90 flex items-center justify-center p-10">
            <div className="text-center text-white">
              <h3 className="text-3xl font-bold mb-4">Join Our Learning Community</h3>
              <p className="text-lg mb-8">Register today to access exclusive learning resources and opportunities</p>
              <div className="flex justify-center">
                <div className="w-16 h-1 bg-white/50 rounded-full"></div>
              </div>
            </div>
          </div>
          <img 
            src="https://images.stockcake.com/public/4/a/3/4a312d4d-ae44-40b0-857d-a7153682e61a_large/collaborative-tech-workshop-stockcake.jpg"
            alt="Learning community"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
      </div>
    </div> 
  </>
  );
};

export default LearnerForm;