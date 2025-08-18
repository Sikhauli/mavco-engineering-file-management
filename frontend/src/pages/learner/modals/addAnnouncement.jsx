import { useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import {
  API,
  LEARNER_ENDPOINTS,
  getAxiosError
} from "../../../helpers/constants";
import { showLoading, hideLoading } from "../../../redux/slices/loadingSlice";

export default function AddAnnouncementModal({ isOpen, handleOpen, fetchAnnouncements, announcements, setAnnouncements }) {

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: ''
  });

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const handleSubmit = (e) => {
    e.preventDefault();
    const announcement = {
      id: announcements.length + 1,
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      date: new Date().toISOString().split('T')[0],
      author: 'Teacher'
    };
    enqueueSnackbar("announcement saved", { variant: "success" });
    console.log("announcement :", announcement)
    setAnnouncements([announcement, ...announcements]);
    setNewAnnouncement({ title: '', content: '' });
    handleOpen();
  };

  const submit = (e) => {
    e.preventDefault();

    if (!newAnnouncement.title || !newAnnouncement.content) {
      return enqueueSnackbar("All fields are required.", { variant: "warning" });
    }

    if (newAnnouncement.title && newAnnouncement.content) {
        handleSubmit()
      return enqueueSnackbar("All fields are required.", { variant: "success" });
    }

    dispatch(showLoading());

    const payload = {
      ...newAnnouncement,
      editor: currentUser._id
    };

    API.post(LEARNER_ENDPOINTS.announcements, payload)
      .then(() => {
        enqueueSnackbar("Announcement added!", { variant: "success" });
        fetchAnnouncements(); // Refresh announcements
        setNewAnnouncement({ title: '', content: '' });
        handleOpen(); // Close modal
      })
      .catch((error) =>
        enqueueSnackbar(getAxiosError(error), { variant: "error" })
      )
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  return (
    <div
      id="announcement-modal"
      tabIndex="-1"
      aria-hidden={!isOpen}
      className={`${isOpen ? 'flex' : 'hidden'} fixed inset-0 z-50 bg-black/30 backdrop-blur-sm justify-center items-center w-full h-full`}
    >
      <div className="relative p-4 w-full max-w-md">
        <div className="relative bg-white rounded-lg shadow-sm w-full">
          <div className="flex items-center justify-between p-4 border-b bg-green-500 rounded-t">
            <h3 className="text-lg font-semibold text-white">Create Announcement</h3>
            <button
              className="text-white hover:text-gray-300"
              onClick={handleOpen}
            >
              ✕
            </button>
          </div>

          <form className="p-4" onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                className="w-full px-3 py-2 text-gray-500 border border-gray-300 rounded-md focus:ring-green-500 focus:outline-none text-sm"
                placeholder='Title ....'
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Content
              </label>
              <textarea
                rows="4"
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                className="w-full px-3 py-2 text-gray-500 border border-gray-300 rounded-md focus:ring-green-500 focus:outline-none text-sm"
                placeholder='Make your announcement here .....'
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-md"
              >
                Post
              </button>
              <button
                type="button"
                onClick={handleOpen}
                className="px-4 py-2 bg-red-600 hover:bg-gray-300 text-sm rounded-md"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
