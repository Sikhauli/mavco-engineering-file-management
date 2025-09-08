import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
  API,
  LEARNER_ENDPOINTS,
  USER_TYPES,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

// Modal
import AddAnnouncementModal from '../modals/addAnnouncement';

// icons
import { BsThreeDotsVertical } from 'react-icons/bs';
import { HiOutlineChatBubbleOvalLeftEllipsis } from "react-icons/hi2";

const AnnouncementsTab = () => {


  const [openModal, setOpenModal] = useState(false);
  // const [announcement, setAnnouncements] = useState(false);
  
  const [announcements, setAnnouncements] = useState([
    { id: 1, title: 'Holiday Notice', content: 'College will be closed on Friday for maintenance.', date: '2023-11-05', author: 'Principal' },
    { id: 2, title: 'Exam Schedule', content: 'Final exam schedule has been posted. Check your timetable.', date: '2023-11-01', author: 'Admin' },
  ]);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const toggleAnnouncementModel = () => setOpenModal(!openModal);

  const fetchAnnouncements = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(LEARNER_ENDPOINTS.get)
        .then((response) => {
          setAnnouncements(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  }

  return (
    <div className="bg-transparent rounded-lg shadow-sm p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-800">Announcements</h2>
        <button 
          onClick={() => setOpenModal(!openModal)}
          className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium w-full md:w-auto justify-center"
        >
          <HiOutlineChatBubbleOvalLeftEllipsis size={14} />
          <span className='text-xs'> New Announcement</span>
        </button>
      </div>

      <div className="overflow-hidden"> 
        <div className="h-full overflow-y-auto pr-2 space-y-6">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className="relative bg-white border border-gray-100 rounded-2xl p-6 shadow-xs hover:shadow-sm transition-all duration-300 hover:-translate-y-0.5 group overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-green-400 to-purple-500" />
              
              <div className="flex justify-between items-start pl-4">
                <div className="pr-4">
                  <h3 className="text-xl font-semibold text-gray-900 group-hover:text-green-600 transition-colors duration-200 capitalize">
                    {announcement.title}
                  </h3>
                  <p className="mt-3 text-gray-600 leading-relaxed">
                    {announcement.content}
                  </p>
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-full whitespace-nowrap ml-4">
                  {announcement.date}
                </span>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center text-sm">
                <span className="text-gray-500">
                  Posted by{" "}
                  <span className="font-medium text-gray-700 hover:text-green-500 transition-colors cursor-pointer">
                    {announcement.author}
                  </span>
                </span>
                <button className="text-gray-400 hover:text-gray-600 hover:bg-gray-50 p-1.5 rounded-full transition-colors duration-150">
                  <BsThreeDotsVertical size={18} />
                </button>
              </div>

              {/* Hover effect */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-green-50/20 to-purple-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <AddAnnouncementModal 
        isOpen={openModal} 
        handleOpen={toggleAnnouncementModel}
        fetchAnnouncements={fetchAnnouncements}
        setAnnouncements={setAnnouncements}
        announcements={announcements}
      />

    </div>
  );
};

export default AnnouncementsTab;