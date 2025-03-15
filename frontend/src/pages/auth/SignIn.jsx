import react from "react"
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  API,
  AUTH_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";

import icon from "../../assets/mavco_new_dark.png"

export default function SignIn() {

  const currentUser = useSelector((state) => state.user.value);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [userData, setUserData] = useState({});

  const navigate = useNavigate();

  const onChange = (e) => {
    e?.preventDefault();

    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

    // retrieve user data on page refresh
    useEffect(() => {
      if (!currentUser) {
        dispatch(showLoading());
        API.get(AUTH_ENDPOINTS.authenticate)
          .then((response) => {
            const { password, ...temp } = response.data;
              dispatch(setUser(temp));
              handleRoutes(temp);
          })
          .finally(() => dispatch(hideLoading()));
      }
    }, [currentUser, dispatch]);
  
    const submit = (e) => {
      e.preventDefault();
      dispatch(showLoading());
      API.post(AUTH_ENDPOINTS.login, userData)
        .then((response) => {
          dispatch(setUser(response.data));
          navigate("/docs/management")
        })
        .catch((error) =>
          enqueueSnackbar(getAxiosError(error), {
            variant: "error",
          })
        )
        .finally(() => dispatch(hideLoading()));
    };


  return (
    <>
      <div className="flex min-h-full w-screen flex-1 flex-col justify-center px-6 py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-sm">
          <img
            alt="Mavco Company"
            src={icon}
            className="mx-auto h-20 w-auto"
          />
          <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Sign in to your account
          </h2>
        </div>

        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <form action="#" method="POST" className="space-y-6" onSubmit={submit}>
            <div>
              <label htmlFor="email" className="block text-sm/6 font-medium text-gray-900 dark:text-gray-100">
                Email address
              </label>
              <div className="mt-2">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  onChange={onChange}
                  autoComplete="email"
                  className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm/6 font-medium text-gray-900 dark:text-gray-100">
                  Password
                </label>
                <div className="text-sm">
                  <a href="#" className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Forgot password?
                  </a>
                </div>
              </div>
              <div className="mt-2">
                <input
                  id="password"
                  name="password"
                  type="password"
                  onChange={onChange}
                  required
                  autoComplete="current-password"
                  className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm/6 font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Sign in
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-sm/6 text-gray-500">
            Mavco Engineering,{' '}
            <a href="#" className="font-semibold text-indigo-600 hover:text-indigo-500">
              File management system
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
