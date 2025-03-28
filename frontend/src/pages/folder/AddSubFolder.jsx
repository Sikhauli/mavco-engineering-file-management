import React, { useState, useEffect } from "react";
import {
  API,
  FOLDER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

function AddSubFolder({ open, handleOpen, fetchFolders, folder, navigate }) {

  const [folderData, setFolderData] = useState([]);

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
    dispatch(showLoading());
    const updatedFolderData = {
      ...folderData,
      editor: currentUser._id,
      folder: folder
    };  
    API.post(FOLDER_ENDPOINTS.add, updatedFolderData)
      .then((response) => {
        enqueueSnackbar("Successfully created folder!", {
          variant: "success",
        });
        fetchFolders()
        navigate(0)
        handleOpen();
      })
      .catch((error) =>
      enqueueSnackbar(getAxiosError(error), {
        variant: "error",
      })
      )
      .finally(() => {
        dispatch(hideLoading());
        handleOpen();
      })
  };

  return (
    <>
        <div
          id="crud-modal"
          tabIndex="-1"
          aria-hidden={!open}
          className={`${
            open ? "flex" : "hidden"
          } overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-gray-100 bg-opacity-50 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%-1rem)] max-h-full`}
        >
          <div className="relative p-2 w-full max-w-md max-h-full">
            {/* Modal content */}
          <div className="relative bg-gray-200 rounded-lg shadow-sm w-screen max-w-md mx-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 bg-green-500">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Create Sub Folder
              </h3>
              <div
                type="button"
                className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
                onClick={handleOpen} 
              >
                <svg
                  className="w-3 h-3"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 14 14"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                  />
                </svg>
                <span className="sr-only">Close modal</span>
              </div>
            </div>

            {/* Modal body */}
            <form className="p-4 md:p-5">
              <div className="grid gap-4 mb-4 grid-cols-2">
                <div className="col-span-2">
                  <label
                    htmlFor="name"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >
                    Folder Name
                  </label>
                  <input
                    type="text"
                    name="title"
                    id="name"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    placeholder="Type folder name"
                    required
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label
                    htmlFor="category"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >
                    Privacy
                  </label>
                  <select
                    id="status"
                    name="status"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500  p-2 border border-green-500 rounded-lg"
                  >
                    <option>Select privacy</option>
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                    <option value="SELECTED">SELECTED</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label
                    htmlFor="description"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                  >
                    Folder Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows="4"
                    onChange={onChange}
                    className="block p-2 w-full text-sm text-gray-900 bg-gray-50 rounded-lg focus:border-green-500"
                    placeholder="Write folder description here"
                  ></textarea>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={submit}
                  type="submit"
                  className="text-white inline-flex items-center bg-green-500 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center p-2"
                >
                  <svg
                    className="me-1 -ms-1 w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <p className="text-xs">
                      Submit
                  </p>
                </button>
                <button
                  type="button"
                  data-autofocus
                  onClick={handleOpen}
                  className="mt-3 inline-flex w-full justify-center rounded-md bg-red-500 px-3 py-2 text-xs font-semibold text-gray-700 ring-1 shadow-xs ring-gray-300 ring-inset hover:bg-gray-50 sm:mt-0 sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default AddSubFolder;
