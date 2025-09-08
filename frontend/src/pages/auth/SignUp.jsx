import React, {useState} from 'react'
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
     FaPhoneAlt,
     FaUser, 
     FaIdBadge, 
     FaEye, 
     FaEyeSlash, 
     FaLock,
     FaQuoteLeft
    } from 'react-icons/fa';
import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isLearner,
  isHR,
  isEmployee,
  isFinance,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { RiDoubleQuotesL } from "react-icons/ri";

function onboarding() {

    const [showPassword, setShowPassword] = useState(false);
    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch();
    const [userData, setUserData] = useState();

    const navigate = useNavigate();

    const onChange = (e) => {
        e?.preventDefault();

        setUserData((prev) => ({
        ...prev,
        [e.target.name]: e.target.value,
        }));
    };

    const handleRoutes = (user) => {
      if (!user) return navigate("/");
      switch (true) {
        case isAdmin(user):
          return navigate("/dashboard");
        case isHR(user):
          return navigate("/hr/dashboard");
        case isFinance(user):
          return navigate("/finance/dashboard");
        case isLearner(user):
          return navigate("/students/dashboard");
        case isEmployee(user):
          return navigate("/employee/dashboard");
        default:
          enqueueSnackbar("Unhandled user role", { variant: "warning" });
      }
    };

    const togglePasswordVisibility = () => {
      setShowPassword(!showPassword);
    };

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    
    const email = searchParams.get('email');

    const submit = (e) => {
      e.preventDefault();
      dispatch(showLoading());
      const updatedUserData = {
        ...userData,
        email
      };
      API.post(USER_ENDPOINTS.onbording, updatedUserData)
        .then((response) => {
        dispatch(setUser(response.data));
        handleRoutes(response.data)
        })
        .catch((error) =>
        enqueueSnackbar(getAxiosError(error), {
          variant: "error",
        })
        )
        .finally(() => dispatch(hideLoading()));
    };

    const handlePhoneNumberChange = (e) => {
        const phoneNumber = e.target.value;
        const regex = /^0\d{9}$/;

        if (!phoneNumber.startsWith('0')) {
            enqueueSnackbar('Phone number must start with 0.', {
                variant: "error",
            });
            return;
        }
        
        if (phoneNumber.length > 10) {
            enqueueSnackbar('Phone number cannot be more than 10 digits.', {
                variant: "error",
            });
            return;
        }
        onChange(e);  
    }
    

  return (
    <>
     <div class="font-[sans-serif] bg-white max-w-screen flex items-center mx-auto md:h-screen p-8">
      <div class="grid md:grid-cols-3 items-center shadow-[0_2px_10px_-3px_rgba(6,81,237,0.3)] rounded-xl overflow-hidden">
        <div class="max-md:order-1 flex flex-col justify-center md:space-y-16 space-y-8 max-md:mt-16 min-h-full bg-gradient-to-r from-gray-900 to-gray-700 lg:px-8 px-4 py-4">
          <div>
            <h4 class="text-white text-lg">Create Your Account</h4>
            <p class="text-[13px] text-gray-300 mt-3 leading-relaxed">Welcome to our registration page! Get started by creating your account.</p>
          </div>
          <div>
            <h4 class="text-white text-lg">Simple & Secure Registration</h4>
            <p class="text-[13px] text-gray-300 mt-1 leading-relaxed">Our registration process is designed to be straightforward and secure. We prioritize your privacy and data security.</p>
          </div>
        </div>

        <form class="md:col-span-2 w-full py-6 px-6 sm:px-16 max-md:max-w-xl mx-auto">
          <div class="mb-3">
            <h3 class="text-gray-800 text-xl font-bold">Create an account</h3>
          </div>

        {/* <!-- First Name Field --> */}
          <div class="space-y-2">
            <div>
                <label class="text-gray-600 text-sm mb-2 block">First Name</label>
                <div class="relative flex items-center">
                <input name="firstName" onChange={onChange} type="text" required className="text-gray-800 p-2 bg-white border border-gray-300 w-full text-sm pl-4 pr-8 py-2.5 rounded-md outline-blue-500" placeholder="Enter first name" />
                <FaUser className="w-4 h-4 absolute right-4 text-gray-400" />
                </div>
            </div>

            {/* <!-- Last Name Field --> */}
            <div>
                <label class="text-gray-600 text-sm mb-2 block">Last Name</label>
                <div class="relative flex items-center">
                <input name="lastName" onChange={onChange} type="text" required className="text-gray-800 p-2 bg-white border border-gray-300 w-full text-sm pl-4 pr-8 py-2.5 rounded-md outline-blue-500" placeholder="Enter last name" />
                <FaUser className="w-4 h-4 absolute right-4 text-gray-400" />
                </div>
            </div>

            {/* <!-- Employee Number Field --> */}
            <div>
                <label class="text-gray-600 text-sm mb-2 block">Employee Number</label>
                <div class="relative flex items-center">
                <input name="employeeNumber" onChange={onChange} type="text" required className="text-gray-800 bg-white p-2 border border-gray-300 w-full text-sm pl-4 pr-8 py-2.5 rounded-md outline-blue-500" placeholder="Enter employee number" />
                <FaIdBadge className="w-4 h-4 absolute right-4 text-gray-400" />
                </div>
            </div>
            
            <div>
                <label className="text-gray-600 text-sm mb-2 block">Phone Number</label>
                <div className="relative flex items-center">
                    <input
                    name="phoneNumber"
                    type="tel"
                    pattern="^0\d{9}$" 
                    required
                    onChange={handlePhoneNumberChange}
                    className="text-gray-800 bg-white p-2 border border-gray-300 w-full text-sm pl-4 pr-8 py-2.5 rounded-md outline-blue-500"
                    placeholder="Enter phone number"
                    autoComplete="off"
                    />
                    <FaPhoneAlt className="w-4 h-4 absolute right-4 text-gray-400" />
                </div>
            </div>
            {/* Password Field */}
            <div>
                <label class="text-gray-600 text-sm mb-2 block">Password</label>
                <div class="relative flex items-center">
                <input name="password" onChange={onChange} type={showPassword ? 'text' : 'password'} required className="text-gray-800 bg-white p-2 border border-gray-300 w-full text-sm pl-4 pr-8 py-2.5 rounded-md outline-blue-500" placeholder="Enter password" />
                <div
                    onClick={togglePasswordVisibility}
                    className="w-4 h-4 absolute right-4 text-gray-400 cursor-pointer"
                >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                </div>
                </div>
            </div>

            {/* remember me button */}
            <div class="flex items-center">
              <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 shrink-0 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
              <label for="remember-me" class="ml-3 block text-sm text-gray-600">
                I accept the <a href="javascript:void(0);" class="text-blue-600 font-semibold hover:underline ml-1">Terms and Conditions</a>
              </label>
            </div>
          </div> 

          <div class="mt-8">
            <button type="button" onClick={submit} className="w-full py-2.5 p-4 tracking-wider text-sm rounded-md text-white bg-gray-700 hover:bg-gray-800 focus:outline-none">
              Create an account
            </button>
          </div>
        </form>
      </div>
     </div>
    </>
  )
}

export default onboarding