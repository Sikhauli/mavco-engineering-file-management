import React, { useState } from "react";
import {
  API,
  FOLDER_ENDPOINTS,
  getAxiosError
} from "../../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { FaTimes, FaFolderPlus, FaLock, FaLockOpen, FaUsers } from "react-icons/fa";

function AddFolderDialog({ open, handleOpen, fetchFolders }) {
  const [folderData, setFolderData] = useState({});
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const onChange = (e) => {
    e?.preventDefault();
    setFolderData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    
    if (!folderData.title) {
      enqueueSnackbar("Please provide a folder name", {
        variant: "warning",
      });
      return;
    }
    
    dispatch(showLoading());
    const updatedFolderData = {
      ...folderData,
      editor: currentUser._id
    };  

    API.post(FOLDER_ENDPOINTS.add, updatedFolderData)
      .then((response) => {
        enqueueSnackbar("Folder created successfully!", {
          variant: "success",
        });
        fetchFolders();
      })
      .catch((error) =>
        enqueueSnackbar(getAxiosError(error), {
          variant: "error",
        })
      )
      .finally(() => {
        setFolderData({});
        dispatch(hideLoading());
        handleOpen();
      });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-60 backdrop-blur-sm transition-opacity">
      <div 
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-green-300 to-green-500">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg text-green-600">
              <FaFolderPlus size={20} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">
                Create New Folder
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Organize your documents efficiently
              </p>
            </div>
          </div>
          <button
            onClick={handleOpen}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-green-400"
          >
            <FaTimes size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Folder Name
            </label>
            <input
              type="text"
              name="title"
              id="title"
              onChange={onChange}
              className="p-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Marketing Materials"
              required
            />
          </div>

          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Privacy Settings
            </label>
            <div className="relative">
              <select
                id="status"
                name="status"
                onChange={onChange}
                className="pl-2  text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="">Select privacy level</option>
                <option value="OPEN">Open - Visible to everyone</option>
                <option value="CLOSED">Closed - Restricted access</option>
                <option value="SELECTED">Selected - Specific users only</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            
            <div className="mt-2 flex items-center text-xs text-gray-500">
              {folderData.status === "OPEN" && (
                <>
                  <FaLockOpen className="mr-1 text-green-500" />
                  <span>Everyone in your company can access this folder</span>
                </>
              )}
              {folderData.status === "CLOSED" && (
                <>
                  <FaLock className="mr-1 text-red-500" />
                  <span>Only you and administrators can access this folder</span>
                </>
              )}
              {folderData.status === "SELECTED" && (
                <>
                  <FaUsers className="mr-1 text-green-500" />
                  <span>You will select specific users who can access this folder</span>
                </>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              rows="3"
              onChange={onChange}
              className="pl-2 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
              placeholder="Describe the purpose or contents of this folder..."
            ></textarea>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={handleOpen}
              className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors flex items-center justify-center space-x-2"
            >
              <FaFolderPlus size={14} />
              <span>Create Folder</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddFolderDialog;