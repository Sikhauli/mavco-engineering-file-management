import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiFingerPrint, HiOutlineMailOpen } from "react-icons/hi";
import { CgPassword } from "react-icons/cg";
import { MdArrowBack } from "react-icons/md";
import { API, AUTH_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

const ForgotPassword = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [values, setValues] = useState({});
    const [isValidEmail, setIsValidEmail] = useState(false);
    const [isCodeSent, setIsCodeSent] = useState(false);
    const [sentCode, setSentCode] = useState();

    const dispatch = useDispatch();
    const { enqueueSnackbar } = useSnackbar();
    const navigate = useNavigate();

    const onChange = (e) => {
        setValues((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const getCode = (e) => {
        setSentCode(e.target.value);
    };

    const handleShowPassword = () => setShowPassword((prev) => !prev);

    const confirmVarificationCode = (e) => {
        e.preventDefault();
        if (values && sentCode) {
            dispatch(showLoading());
            const { email } = values;
            API.post(`${AUTH_ENDPOINTS.validateCode}`, { email, code: sentCode })
                .then((response) => {
                    if (response.data?.code === sentCode) setIsValidEmail(true);
                    else
                        enqueueSnackbar("Invalid verification code.", { variant: "error" });
                })
                .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { variant: "error" });
                })
                .finally(() => dispatch(hideLoading()));
        }
    };

    const sendVarificationCode = (e) => {
        e.preventDefault();
        if (values && !sentCode) {
            dispatch(showLoading());
            const { email } = values;
            API.post(`${AUTH_ENDPOINTS.emailVerification}`, { email })
                .then(() => {
                    enqueueSnackbar(`Verification code is sent to ${values?.email}`, {
                        variant: "success",
                    });
                    setIsCodeSent(true);
                })
                .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { variant: "error" });
                })
                .finally(() => dispatch(hideLoading()));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        if (values && isValidEmail) {
            dispatch(showLoading());
            API.post(`${AUTH_ENDPOINTS.forgotPassword}`, values)
                .then(() => {
                    enqueueSnackbar(`Password updated successfully!`, {
                        variant: "success",
                    });
                    navigate("/auth/signin");
                })
                .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { variant: "error" });
                })
                .finally(() => dispatch(hideLoading()));
        }
    };

    return (
        <div className="min-h-screen min-w-screen flex justify-center items-center flex-col bg-gray-100">
            <form
                onSubmit={
                    isValidEmail
                        ? submit
                        : sentCode
                        ? confirmVarificationCode
                        : sendVarificationCode
                }
                className="bg-white p-8 rounded-lg shadow-md w-full max-w-md"
            >
                {/* Email */}
                {!isValidEmail && !isCodeSent && (
                    <>
                        <div className="mb-4 flex justify-center items-center">
                            <HiFingerPrint className="text-4xl text-gray-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-center mb-2 text-gray-900">
                            Forgot Password?
                        </h1>
                        <p className="text-sm text-center text-gray-500 mb-6">
                            No worries, we&#39;ll send you reset instructions.
                        </p>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            className="w-full p-3 border border-green-500 text-xs text-black rounded-lg mb-4"
                            onChange={onChange}
                        />
                        <button
                            type="submit"
                            className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
                        >
                            Reset Password
                        </button>
                    </>
                )}

                {/* Verification Code */}
                {isCodeSent && !isValidEmail && (
                    <>
                        <div className="mb-4 flex justify-center items-center">
                            <HiOutlineMailOpen className="text-4xl text-gray-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-center mb-2">
                            Password Reset
                        </h1>
                        <p className="text-sm text-center text-gray-500 mb-6">
                            We sent a code to {values?.email}.
                        </p>
                        <input
                            type="text"
                            name="verificationCode"
                            placeholder="Enter verification code"
                            className="w-full p-3 border rounded-lg mb-4 text-xs text-black"
                            onChange={getCode}
                        />
                        <button
                            type="submit"
                            className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
                        >
                            Continue
                        </button>
                    </>
                )}

                {/* Password */}
                {isValidEmail && (
                    <>
                        <div className="mb-4 flex justify-center items-center">
                            <CgPassword className="text-4xl text-gray-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-center mb-2">
                            Set New Password
                        </h1>
                        <p className="text-sm text-center text-gray-500 mb-6">
                            Must be at least 8 characters.
                        </p>
                        <div className="relative mb-4">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter new password"
                                className="w-full p-3 border rounded-lg text-xs text-black"
                                onChange={onChange}
                            />
                            <span
                                onClick={handleShowPassword}
                                className="absolute right-3 top-3 text-blue-500 cursor-pointer"
                            >
                                {showPassword ? "Hide" : "Show"}
                            </span>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
                        >
                            Reset Password
                        </button>
                    </>
                )}
            </form>

            <div className="mt-6">
                <Link
                    to="/auth/signin"
                    className="flex items-center text-green-500 hover:underline"
                >
                    <MdArrowBack className="mr-2" />
                    Back to sign in
                </Link>
            </div>
        </div>
    );
};

export default ForgotPassword;
