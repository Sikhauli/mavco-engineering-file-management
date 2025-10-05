import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from 'react' 
import { setUser } from "../../redux/slices/userSlice";

import {
  API,
  AUTH_ENDPOINTS,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted,
  dataGridStyle
} from "../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";


export default function DropdownMenu() {

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();

    const handleLogout = (e) => {
      if (e) e.preventDefault();
      confirmAlert({
        title: "Confirm Logout",
        message: "Are you sure you want to log out?",
        buttons: [
          {
            label: "Logout",
            className: "bg-red-500 hover:bg-red-600",
            onClick: () => performLogout()
          },
          {
            label: "Cancel",
            className: "bg-gray-500 hover:bg-gray-600"
          }
        ],
        closeOnEscape: true,
        closeOnClickOutside: true,
      });
    };
  
    const performLogout = () => {
      dispatch(showLoading());
      API.get(AUTH_ENDPOINTS.logout)
        .then(() => {
          enqueueSnackbar("Successfully logged out!", { variant: "success" });
          dispatch(setUser(null));
          navigate("/auth/signin");
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    };


  return (
    <Menu as="div" className="relative inline-block text-left">    
      <MenuButton className="">
        <div className="relative w-10 h-10 overflow-hidden bg-gray-100 rounded-full dark:bg-gray-600" id="menu-button" aria-expanded="true" aria-haspopup="true">
          <svg className="absolute w-12 h-12 text-gray-400 -left-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"></path>
          </svg>
        </div>
      </MenuButton>
      <MenuItems
        transition
        className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white ring-1 shadow-lg ring-black/5 transition focus:outline-hidden data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
      >
        <div className="py-1">
          <MenuItem>
            <a
              href=""
              onClick={() => navigate("/profile")}
              className="block px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:text-gray-900 data-focus:outline-hidden"
            >
              Profile
            </a>
          </MenuItem>
          <MenuItem>
            <a
              href="#"
              className="block px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:text-gray-900 data-focus:outline-hidden"
            >
              Support
            </a>
          </MenuItem>
          <form action="#" method="POST">
            <MenuItem>
              <button
                type="submit"
                onClick={handleLogout}
                className="block bg-red-500 hover:bg-red-900 w-full px-4 py-2 text-left text-sm text-gray-700 data-focus:bg-gray-100 data-focus:text-gray-900 data-focus:outline-hidden"
              >
                Sign out
              </button>
            </MenuItem>
          </form>
        </div>
      </MenuItems>
    </Menu>
  );
}
