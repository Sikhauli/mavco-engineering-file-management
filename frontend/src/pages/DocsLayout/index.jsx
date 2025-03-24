import React, { useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch } from 'react-redux';
import { setCurrentPage } from '../../redux/slices/currentPageSlice';
import { FaFileAlt, FaUser } from 'react-icons/fa';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Icon from "../../assets/mavco_new_dark.png";
import DropdownMenu from '../../components/dropdown';
import menuItems from "../../routes"
import { FiLogOut } from "react-icons/fi";


export default function Dashboard() {

  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname.includes('management')) {
      dispatch(setCurrentPage('File Management'));
    } else if (location.pathname.includes('employees')) {
      dispatch(setCurrentPage('Employees Management'));
    }
  }, [location, dispatch]);

  return (
    <div className="flex h-screen w-screen bg-gray-100 overflow-hidden">
      <aside 
        id="logo-sidebar" 
        className="fixed top-0 left-0 z-40 w-54 h-screen transition-transform -translate-x-full sm:translate-x-0"
        aria-label="Sidebar"
      >
        <div className="h-full flex flex-col px-3 py-4 bg-gray-50">
          <div className="flex items-center ps-2.5 mb-12">
            <img src={Icon} className="h-16 w-auto me-3" alt="Flowbite Logo" />
          </div>
          <div className="flex-grow overflow-y-auto space-y-2 font-medium pb-16"> 
            {menuItems.map((item, index) => (
              <div key={index}>
                <div 
                  className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group cursor-pointer"
                  onClick={() => navigate(item.path)}
                >
                  {item.icon}
                  <span className="ms-3 text-gray-900 hover:white text-[10px]">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center items-center gap-4 p-4 bg-gray-200 rounded-lg cursor-pointer">
            <FiLogOut className="w-5 h-5 text-red-500 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" />
            <p className="text-red-500 text-center text-xs ">Sign Out</p>
          </div>
        </div>
      </aside>
      {/* Main Content */}
      <div className="flex-1 flex flex-col p-1 overflow-y-auto ml-54">
        {/* Navbar */}
        <nav className="flex justify-end items-center gap-4 bg-white shadow-md p-4 flex justify-between items-center">
          <DropdownMenu />
        </nav>

        {/* Content */}
        <main className="flex-1 bg-transparent rounded-lg shadow-md">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
