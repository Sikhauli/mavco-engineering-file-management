import React, {useRef, useEffect, useState} from 'react';

// icons
import { FiUser, FiMail, FiPhone, FiHome, FiMapPin, FiUserCheck, FiLoader, FiArrowLeft, FiChevronRight, FiLock } from 'react-icons/fi';
import { IoMdArrowBack } from "react-icons/io";

import { useNavigate } from "react-router-dom";
import {
  API,
  LEARNER_ENDPOINTS,
  getAxiosError,

} from "../../helpers/constants";

import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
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
          setVerificationToken(response.verificationToken)
          setVerificationStep(true);
          enqueueSnackbar(response.message, { variant: "info" });
          console.log(response)
        })  
        .catch((error) => {
          console.log(error)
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
      enqueueSnackbar(response.message, { variant: "success" });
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
      
      enqueueSnackbar(response.message, { variant: "success" });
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


// import React, {useRef, useEffect, useState} from 'react';
// import { FiUser, FiMail, FiPhone, FiMapPin, FiUserCheck, FiLoader, FiArrowLeft, FiChevronRight, FiLock, FiCheck, FiBookOpen, FiAward, FiUsers, FiGlobe, FiClock, FiHelpCircle } from 'react-icons/fi';
// import { IoMdArrowBack } from "react-icons/io";
// import { useNavigate } from "react-router-dom";
// import {
//   API,
//   LEARNER_ENDPOINTS,
//   getAxiosError
// } from "../../helpers/constants";
// import { useForm, Controller } from 'react-hook-form';
// import { useDispatch, useSelector } from "react-redux";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { useSnackbar } from "notistack";

// const LearnerForm = () => {
//   const { 
//     control, 
//     handleSubmit, 
//     formState: { errors }, 
//     reset 
//   } = useForm({
//     defaultValues: {
//       idNumber: '',
//       email: '',
//       phoneNumber: '',
//       address: {
//         street: '',
//         city: '',
//         province: '',
//         zipCode: ''
//       },
//       nextOfKin: {
//         name: '',
//         phoneNumber: ''
//       }
//     }
//   });

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [verificationStep, setVerificationStep] = useState(false);
//   const [verificationCode, setVerificationCode] = useState('');
//   const [verificationToken, setVerificationToken] = useState('');
//   const [passwordStep, setPasswordStep] = useState(false);
//   const [password, setPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [step, setStep] = useState(1);

//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const inputRefs = useRef([]);

//   const onSubmit = async (data) => {
//     setIsSubmitting(true);
//     dispatch(showLoading());

//     const formattedData = {
//       ...data,
//       email: data.email.toLowerCase().trim(),
//       phoneNumber: data.phoneNumber.trim(),
//       address: {
//         street: data.address.street.trim(),
//         city: data.address.city.trim(),
//         province: data.address.province.trim(),
//         zipCode: data.address.zipCode.trim()
//       },
//       nextOfKin: {
//         name: data.nextOfKin.name.toLowerCase().trim(),
//         phoneNumber: data.nextOfKin.phoneNumber.trim()
//       }
//     };

//     API.post(LEARNER_ENDPOINTS.initiate, formattedData)
//       .then((response) => {
//         setVerificationToken(response.verificationToken);
//         setVerificationStep(true);
//         enqueueSnackbar(response.message, { variant: "info" });
//       })  
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//       })
//       .finally(() => {
//         dispatch(hideLoading());
//         setIsSubmitting(false);
//       });
//   };

//   const handleVerification = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);

//     const updated = {
//       verificationToken,
//       verificationCode 
//     };

//     API.post(LEARNER_ENDPOINTS.verify, updated)
//       .then((response) => {
//         setPasswordStep(true);
//         enqueueSnackbar(response.message, { variant: "success" });
//       })  
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//       })
//       .finally(() => {
//         setIsSubmitting(false);
//       });
//   };

//   const handlePasswordSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);
  
//     if (password !== confirmPassword) {
//       enqueueSnackbar("Passwords don't match", { variant: "error" });
//       setIsSubmitting(false);
//       return;
//     }
  
//     try {
//       const response = await API.post(LEARNER_ENDPOINTS.complete, {
//         verificationToken,
//         password
//       });
      
//       enqueueSnackbar(response.message, { variant: "success" });
//       reset();
//       navigate("/");
//     } catch (error) {
//       enqueueSnackbar(getAxiosError(error), { variant: "error" });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Password Step
//   if (passwordStep) {
//     return (
//       <div className="h-screen w-screen bg-gray-50 p-2">
//         <div className="h-full flex bg-white rounded-lg shadow-sm overflow-hidden">
//           <div className="w-2/3 border-r border-gray-200">
//             <div className="h-full p-4">
//               <div className="flex items-center justify-between mb-4">
//                 <button
//                   onClick={() => navigate(-1)}
//                   className="flex items-center text-gray-600 hover:text-gray-800 text-[10px] transition-colors"
//                 >
//                   <IoMdArrowBack className="mr-1 text-[10px]" />
//                   <span className="text-[10px] font-medium">Back</span>
//                 </button>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3.5 h-3.5 bg-gray-300 rounded-full flex items-center justify-center">
//                     <span className="text-gray-400 text-[8px]">1</span>
//                   </div>
//                   <div className="w-3.5 h-3.5 bg-gray-300 rounded-full flex items-center justify-center">
//                     <span className="text-gray-400 text-[8px]">2</span>
//                   </div>
//                   <div className="w-3.5 h-3.5 bg-green-500 rounded-full flex items-center justify-center">
//                     <span className="text-white text-[8px] font-medium">3</span>
//                   </div>
//                 </div>
//               </div>

//               <div className="max-w-xs mx-auto pt-8">
//                 <div className="text-center mb-5">
//                   <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2">
//                     <FiLock className="text-green-500 text-xs" />
//                   </div>
//                   <h2 className="text-xs font-semibold text-gray-800 mb-1">Secure Your Account</h2>
//                   <p className="text-[10px] text-gray-500">Create a strong password</p>
//                 </div>

//                 <form onSubmit={handlePasswordSubmit} className="space-y-3">
//                   <div>
//                     <label className="block text-[10px] font-medium text-gray-700 mb-1">Password *</label>
//                     <input
//                       type="password"
//                       value={password}
//                       onChange={(e) => setPassword(e.target.value)}
//                       className="w-full px-3 py-2 text-[10px] border border-gray-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-100 outline-none transition-colors"
//                       placeholder="Enter password"
//                       required
//                       minLength={8}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-[10px] font-medium text-gray-700 mb-1">Confirm Password *</label>
//                     <input
//                       type="password"
//                       value={confirmPassword}
//                       onChange={(e) => setConfirmPassword(e.target.value)}
//                       className="w-full px-3 py-2 text-[10px] border border-gray-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-100 outline-none transition-colors"
//                       placeholder="Confirm password"
//                       required
//                       minLength={8}
//                     />
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={isSubmitting || !password || !confirmPassword}
//                     className="w-full py-2 px-3 bg-green-500 hover:bg-green-600 text-white text-[10px] font-medium rounded focus:outline-none focus:ring-1 focus:ring-green-300 disabled:opacity-70 flex items-center justify-center transition-all"
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <FiLoader className="animate-spin mr-1 text-[9px]" />
//                         <span>Creating Account...</span>
//                       </>
//                     ) : (
//                       <span>Complete Registration</span>
//                     )}
//                   </button>
//                 </form>
//               </div>
//             </div>
//           </div>

//           <div className="w-1/3 bg-gradient-to-b from-green-50 to-white p-4">
//             <div className="h-full flex flex-col">
//               <div className="mb-4">
//                 <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center mb-2">
//                   <FiLock className="text-green-600 text-sm" />
//                 </div>
//                 <h3 className="text-xs font-semibold text-gray-800 mb-1">Password Guidelines</h3>
//               </div>

//               <div className="space-y-2 mb-4">
//                 <div className="flex items-start">
//                   <FiCheck className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">At least 8 characters</span>
//                 </div>
//                 <div className="flex items-start">
//                   <FiCheck className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">Include letters & numbers</span>
//                 </div>
//                 <div className="flex items-start">
//                   <FiCheck className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">Use special characters</span>
//                 </div>
//               </div>

//               <div className="mt-auto">
//                 <div className="bg-green-50 border border-green-100 rounded p-2">
//                   <p className="text-[10px] text-gray-600 italic">
//                     A strong password protects your personal information and learning progress.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Verification State
//   if (verificationStep) {
//     return (
//       <div className="h-screen w-screen bg-gray-50 p-2">
//         <div className="h-full flex bg-white rounded-lg shadow-sm overflow-hidden">
//           <div className="w-2/3 border-r border-gray-200">
//             <div className="h-full p-4">
//               <div className="flex items-center justify-between mb-4">
//                 <button
//                   onClick={() => navigate(-1)}
//                   className="flex items-center text-gray-600 hover:text-gray-800 text-[10px] transition-colors"
//                 >
//                   <IoMdArrowBack className="mr-1 text-[10px]" />
//                   <span className="text-[10px] font-medium">Back</span>
//                 </button>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3.5 h-3.5 bg-gray-300 rounded-full flex items-center justify-center">
//                     <span className="text-gray-400 text-[8px]">1</span>
//                   </div>
//                   <div className="w-3.5 h-3.5 bg-green-500 rounded-full flex items-center justify-center">
//                     <span className="text-white text-[8px] font-medium">2</span>
//                   </div>
//                   <div className="w-3.5 h-3.5 bg-gray-300 rounded-full flex items-center justify-center">
//                     <span className="text-gray-400 text-[8px]">3</span>
//                   </div>
//                 </div>
//               </div>

//               <div className="max-w-xs mx-auto pt-8">
//                 <div className="text-center mb-5">
//                   <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2">
//                     <FiMail className="text-green-500 text-xs" />
//                   </div>
//                   <h2 className="text-xs font-semibold text-gray-800 mb-1">Verify Your Email</h2>
//                   <p className="text-[10px] text-gray-500">Enter the 6-digit code we sent</p>
//                 </div>

//                 <form onSubmit={handleVerification} className="space-y-4">
//                   <div className="space-y-2">
//                     <label className="block text-[10px] font-medium text-gray-700">Verification Code</label>
//                     <div className="flex justify-center space-x-1.5">
//                       {[0, 1, 2, 3, 4, 5].map((i) => (
//                         <input
//                           key={i}
//                           type="text"
//                           inputMode="numeric"
//                           maxLength={1}
//                           value={verificationCode[i] || ''}
//                           onChange={(e) => {
//                             const value = e.target.value.replace(/\D/g, '');
//                             if (value || value === '') {
//                               const newCode = [...verificationCode];
//                               newCode[i] = value;
//                               setVerificationCode(newCode.join(''));
                              
//                               if (value && i < 5 && e.target.nextSibling) {
//                                 e.target.nextSibling.focus();
//                               }
//                             }
//                           }}
//                           onKeyDown={(e) => {
//                             if (e.key === 'Backspace' && !verificationCode[i] && i > 0 && e.target.previousSibling) {
//                               e.target.previousSibling.focus();
//                             }
//                           }}
//                           ref={(el) => (i === 0 ? (inputRefs.current[0] = el) : null)}
//                           className="w-8 h-8 text-center text-[10px] font-semibold border border-gray-300 rounded focus:border-green-500 focus:ring-1 focus:ring-green-100 outline-none transition-colors"
//                           autoFocus={i === 0}
//                         />
//                       ))}
//                     </div>
//                     <p className="text-[9px] text-gray-500 text-center pt-1">
//                       Didn't receive? <button type="button" className="text-green-600 hover:text-green-800 font-medium">Resend</button>
//                     </p>
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={isSubmitting || verificationCode.length < 6}
//                     className="w-full py-2 px-3 bg-green-500 hover:bg-green-600 text-white text-[10px] font-medium rounded focus:outline-none focus:ring-1 focus:ring-green-300 disabled:opacity-70 flex items-center justify-center transition-all"
//                   >
//                     {isSubmitting ? (
//                       <>
//                         <FiLoader className="animate-spin mr-1 text-[9px]" />
//                         <span>Verifying...</span>
//                       </>
//                     ) : (
//                       <>
//                         <span>Verify & Continue</span>
//                         <FiChevronRight className="ml-1 text-[9px]" />
//                       </>
//                     )}
//                   </button>
//                 </form>
//               </div>
//             </div>
//           </div>

//           <div className="w-1/3 bg-gradient-to-b from-green-50 to-white p-4">
//             <div className="h-full flex flex-col">
//               <div className="mb-4">
//                 <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center mb-2">
//                   <FiMail className="text-green-600 text-sm" />
//                 </div>
//                 <h3 className="text-xs font-semibold text-gray-800 mb-1">Email Verification</h3>
//               </div>

//               <div className="space-y-2 mb-4">
//                 <div className="flex items-start">
//                   <FiClock className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">Code expires in 10 minutes</span>
//                 </div>
//                 <div className="flex items-start">
//                   <FiHelpCircle className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">Check spam folder if missing</span>
//                 </div>
//                 <div className="flex items-start">
//                   <FiCheck className="text-green-500 mt-0.5 mr-1.5 flex-shrink-0 text-[9px]" />
//                   <span className="text-[10px] text-gray-700">Ensure email is correct</span>
//                 </div>
//               </div>

//               <div className="mt-auto">
//                 <div className="bg-green-50 border border-green-100 rounded p-2">
//                   <p className="text-[10px] text-gray-600 italic">
//                     Verification ensures your account security and access to all features.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Main Form - Improved Design
//   return (
//     <div className="h-screen w-screen bg-gray-50 p-2">
//       <div className="h-full flex bg-white rounded-lg shadow-sm overflow-hidden">
//         {/* Left Panel - Form */}
//         <div className="w-2/3 border-r border-gray-200">
//           <div className="h-full p-4 flex flex-col">
//             {/* Clean Header */}
//             <div className="mb-4">
//               <div className="flex items-center justify-between mb-3">
//                 <button
//                   onClick={() => navigate(-1)}
//                   className="flex items-center text-gray-600 hover:text-gray-700 text-[10px] transition-colors"
//                 >
//                   <IoMdArrowBack className="mr-1 text-[10px]" />
//                   <span className="text-[10px]">Go Back</span>
//                 </button>
                
//                 <div className="flex items-center space-x-1.5">
//                   <div className="flex items-center">
//                     <div className="w-3.5 h-3.5 bg-green-500 rounded-full flex items-center justify-center">
//                       <FiUser className="text-white text-[8px]" />
//                     </div>
//                     <span className="ml-1 text-[10px] text-green-600 font-medium">Registration</span>
//                   </div>
//                   <span className="text-[10px] text-gray-300">→</span>
//                   <div className="flex items-center">
//                     <div className="w-3.5 h-3.5 bg-gray-200 rounded-full flex items-center justify-center">
//                       <FiMail className="text-gray-400 text-[8px]" />
//                     </div>
//                     <span className="ml-1 text-[10px] text-gray-400">Verify</span>
//                   </div>
//                   <span className="text-[10px] text-gray-300">→</span>
//                   <div className="flex items-center">
//                     <div className="w-3.5 h-3.5 bg-gray-200 rounded-full flex items-center justify-center">
//                       <FiLock className="text-gray-400 text-[8px]" />
//                     </div>
//                     <span className="ml-1 text-[10px] text-gray-400">Password</span>
//                   </div>
//                 </div>
//               </div>
              
//               {/* Progress Indicator */}
//               <div className="h-0.5 w-full bg-gray-100 rounded-full overflow-hidden mb-1">
//                 <div className="h-0.5 bg-green-500 rounded-full w-1/3"></div>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-[9px] text-green-600 font-medium">Step 1</span>
//                 <span className="text-[9px] text-gray-400">Step 2</span>
//                 <span className="text-[9px] text-gray-400">Step 3</span>
//               </div>
//             </div>

//             {/* Form Content */}
//             <div className="flex-1 overflow-auto pr-1">
//               <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
//                 {/* Personal Details Section */}
//                 <div className="space-y-3">
//                   <div className="flex items-center">
//                     <div className="w-6 h-6 bg-green-50 rounded flex items-center justify-center mr-2">
//                       <FiUser className="text-green-500 text-[10px]" />
//                     </div>
//                     <h3 className="text-xs font-semibold text-gray-800">Personal Details</h3>
//                   </div>
                  
//                   <div className="grid grid-cols-2 gap-3">
//                     {/* ID Number */}
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">
//                         ID Number <span className="text-red-500">*</span>
//                       </label>
//                       <Controller
//                         name="idNumber"
//                         control={control}
//                         rules={{ required: 'Required' }}
//                         render={({ field }) => (
//                           <div className="relative">
//                             <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
//                               <FiUser className="text-gray-400 text-[9px]" />
//                             </div>
//                             <input
//                               {...field}
//                               type="text"
//                               className={`w-full pl-8 pr-2.5 py-2 text-[10px] border ${errors.idNumber ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                               placeholder="13-digit ID"
//                             />
//                           </div>
//                         )}
//                       />
//                       {errors.idNumber && (
//                         <p className="mt-0.5 text-[9px] text-red-500">{errors.idNumber.message}</p>
//                       )}
//                     </div>

//                     {/* Email */}
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">
//                         Email <span className="text-red-500">*</span>
//                       </label>
//                       <Controller
//                         name="email"
//                         control={control}
//                         rules={{
//                           required: 'Required',
//                           pattern: {
//                             value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//                             message: 'Invalid email'
//                           }
//                         }}
//                         render={({ field }) => (
//                           <div className="relative">
//                             <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
//                               <FiMail className="text-gray-400 text-[9px]" />
//                             </div>
//                             <input
//                               {...field}
//                               type="email"
//                               className={`w-full pl-8 pr-2.5 py-2 text-[10px] border ${errors.email ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                               placeholder="you@example.com"
//                             />
//                           </div>
//                         )}
//                       />
//                       {errors.email && (
//                         <p className="mt-0.5 text-[9px] text-red-500">{errors.email.message}</p>
//                       )}
//                     </div>
//                   </div>

//                   {/* Phone */}
//                   <div>
//                     <label className="block text-[10px] font-medium text-gray-700 mb-1">
//                       Phone Number <span className="text-red-500">*</span>
//                     </label>
//                     <Controller
//                       name="phoneNumber"
//                       control={control}
//                       rules={{
//                         required: 'Required',
//                         pattern: {
//                           value: /^\+?[\d\s-]{10,}$/,
//                           message: 'Invalid phone'
//                         }
//                       }}
//                       render={({ field }) => (
//                         <div className="relative">
//                           <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
//                             <FiPhone className="text-gray-400 text-[9px]" />
//                           </div>
//                           <input
//                             {...field}
//                             type="tel"
//                             className={`w-full pl-8 pr-2.5 py-2 text-[10px] border ${errors.phoneNumber ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                             placeholder="+27 12 345 6789"
//                           />
//                         </div>
//                       )}
//                     />
//                     {errors.phoneNumber && (
//                       <p className="mt-0.5 text-[9px] text-red-500">{errors.phoneNumber.message}</p>
//                     )}
//                   </div>
//                 </div>

//                 {/* Address Section */}
//                 <div className="space-y-3">
//                   <div className="flex items-center">
//                     <div className="w-6 h-6 bg-green-50 rounded flex items-center justify-center mr-2">
//                       <FiMapPin className="text-green-500 text-[10px]" />
//                     </div>
//                     <h3 className="text-xs font-semibold text-gray-800">Address Information</h3>
//                   </div>
                  
//                   <div className="grid grid-cols-2 gap-3">
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">Street Address</label>
//                       <Controller
//                         name="address.street"
//                         control={control}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="text"
//                             className="w-full px-2.5 py-2 text-[10px] border border-gray-300 rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors"
//                             placeholder="Street"
//                           />
//                         )}
//                       />
//                     </div>
                    
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">City</label>
//                       <Controller
//                         name="address.city"
//                         control={control}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="text"
//                             className="w-full px-2.5 py-2 text-[10px] border border-gray-300 rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors"
//                             placeholder="City"
//                           />
//                         )}
//                       />
//                     </div>
                    
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">Province</label>
//                       <Controller
//                         name="address.province"
//                         control={control}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="text"
//                             className="w-full px-2.5 py-2 text-[10px] border border-gray-300 rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors"
//                             placeholder="Province"
//                           />
//                         )}
//                       />
//                     </div>
                    
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">Postal Code</label>
//                       <Controller
//                         name="address.zipCode"
//                         control={control}
//                         rules={{
//                           pattern: {
//                             value: /^\d{4}$/,
//                             message: '4 digits'
//                           }
//                         }}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="text"
//                             maxLength={4}
//                             className={`w-full px-2.5 py-2 text-[10px] border ${errors.address?.zipCode ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                             placeholder="1234"
//                           />
//                         )}
//                       />
//                       {errors.address?.zipCode && (
//                         <p className="mt-0.5 text-[9px] text-red-500">{errors.address.zipCode.message}</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Next of Kin Section */}
//                 <div className="space-y-3">
//                   <div className="flex items-center">
//                     <div className="w-6 h-6 bg-green-50 rounded flex items-center justify-center mr-2">
//                       <FiUserCheck className="text-green-500 text-[10px]" />
//                     </div>
//                     <h3 className="text-xs font-semibold text-gray-800">Emergency Contact</h3>
//                   </div>
                  
//                   <div className="grid grid-cols-2 gap-3">
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">
//                         Full Name <span className="text-red-500">*</span>
//                       </label>
//                       <Controller
//                         name="nextOfKin.name"
//                         control={control}
//                         rules={{ required: 'Required' }}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="text"
//                             className={`w-full px-2.5 py-2 text-[10px] border ${errors.nextOfKin?.name ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                             placeholder="Full name"
//                           />
//                         )}
//                       />
//                       {errors.nextOfKin?.name && (
//                         <p className="mt-0.5 text-[9px] text-red-500">{errors.nextOfKin.name.message}</p>
//                       )}
//                     </div>
                    
//                     <div>
//                       <label className="block text-[10px] font-medium text-gray-700 mb-1">
//                         Phone <span className="text-red-500">*</span>
//                       </label>
//                       <Controller
//                         name="nextOfKin.phoneNumber"
//                         control={control}
//                         rules={{
//                           required: 'Required',
//                           pattern: {
//                             value: /^\+?[\d\s-]{10,}$/,
//                             message: 'Invalid phone'
//                           }
//                         }}
//                         render={({ field }) => (
//                           <input
//                             {...field}
//                             type="tel"
//                             className={`w-full px-2.5 py-2 text-[10px] border ${errors.nextOfKin?.phoneNumber ? 'border-red-200' : 'border-gray-300'} rounded focus:ring-1 focus:ring-green-100 focus:border-green-500 outline-none transition-colors`}
//                             placeholder="+27 12 345 6789"
//                           />
//                         )}
//                       />
//                       {errors.nextOfKin?.phoneNumber && (
//                         <p className="mt-0.5 text-[9px] text-red-500">{errors.nextOfKin.phoneNumber.message}</p>
//                       )}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Submit Section */}
//                 <div className="pt-4 border-t border-gray-100">
//                   <div className="flex items-center justify-between">
//                     <div className="text-[9px] text-gray-500">
//                       <span className="text-red-500">*</span> Required fields
//                     </div>
                    
//                     <button
//                       type="submit"
//                       disabled={isSubmitting}
//                       className="py-2 px-4 bg-green-500 hover:bg-green-600 text-white text-[10px] font-medium rounded focus:outline-none focus:ring-1 focus:ring-green-300 disabled:opacity-70 flex items-center justify-center transition-all group"
//                     >
//                       {isSubmitting ? (
//                         <>
//                           <FiLoader className="animate-spin mr-1.5 text-[9px]" />
//                           <span>Processing...</span>
//                         </>
//                       ) : (
//                         <>
//                           <span>Continue to Verification</span>
//                           <FiChevronRight className="ml-1.5 text-[9px] group-hover:translate-x-0.5 transition-transform" />
//                         </>
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>

//         {/* Right Panel - Info */}
//         <div className="w-1/3 bg-gradient-to-b from-green-50 to-white p-4">
//           <div className="h-full flex flex-col">
//             <div className="mb-4">
//               <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-2">
//                 <FiBookOpen className="text-green-600 text-sm" />
//               </div>
//               <h2 className="text-sm font-semibold text-gray-800 mb-1">Start Your Learning Journey</h2>
//               <p className="text-xs text-gray-600">
//                 Complete registration to access our comprehensive learning platform.
//               </p>
//             </div>

//             <div className="space-y-3 mb-4">
//               <div className="flex items-center">
//                 <div className="w-7 h-7 bg-green-100 rounded flex items-center justify-center mr-2">
//                   <FiAward className="text-green-600 text-xs" />
//                 </div>
//                 <div>
//                   <h4 className="text-xs font-medium text-gray-800 mb-0.5">Certified Programs</h4>
//                   <p className="text-[10px] text-gray-500">Industry-recognized qualifications</p>
//                 </div>
//               </div>
              
//               <div className="flex items-center">
//                 <div className="w-7 h-7 bg-green-100 rounded flex items-center justify-center mr-2">
//                   <FiUsers className="text-green-600 text-xs" />
//                 </div>
//                 <div>
//                   <h4 className="text-xs font-medium text-gray-800 mb-0.5">Expert Instructors</h4>
//                   <p className="text-[10px] text-gray-500">Learn from professionals</p>
//                 </div>
//               </div>
              
//               <div className="flex items-center">
//                 <div className="w-7 h-7 bg-green-100 rounded flex items-center justify-center mr-2">
//                   <FiGlobe className="text-green-600 text-xs" />
//                 </div>
//                 <div>
//                   <h4 className="text-xs font-medium text-gray-800 mb-0.5">Flexible Schedule</h4>
//                   <p className="text-[10px] text-gray-500">Learn at your own pace</p>
//                 </div>
//               </div>
//             </div>

//             <div className="mb-4">
//               <div className="grid grid-cols-3 gap-2">
//                 <div className="bg-white border border-gray-200 rounded p-2 text-center">
//                   <div className="text-sm font-semibold text-gray-800 mb-0.5">10K+</div>
//                   <div className="text-[10px] text-gray-500">Learners</div>
//                 </div>
//                 <div className="bg-white border border-gray-200 rounded p-2 text-center">
//                   <div className="text-sm font-semibold text-gray-800 mb-0.5">98%</div>
//                   <div className="text-[10px] text-gray-500">Success</div>
//                 </div>
//                 <div className="bg-white border border-gray-200 rounded p-2 text-center">
//                   <div className="text-sm font-semibold text-gray-800 mb-0.5">24/7</div>
//                   <div className="text-[10px] text-gray-500">Support</div>
//                 </div>
//               </div>
//             </div>

//             <div className="mt-auto">
//               <div className="bg-green-50 border border-green-100 rounded p-2">
//                 <div className="flex items-center justify-between mb-1">
//                   <span className="text-xs font-medium text-gray-700">Registration Progress</span>
//                   <span className="text-xs text-green-600 font-medium">Step 1 of 3</span>
//                 </div>
//                 <div className="h-1 bg-green-100 rounded-full">
//                   <div className="h-1 bg-green-500 rounded-full w-1/3"></div>
//                 </div>
//                 <p className="text-[10px] text-gray-600 mt-1.5">
//                   Fill in your details to proceed to the next step.
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LearnerForm;





