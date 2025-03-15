import React, { useState, useEffect } from 'react' 
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  API,
  UPLOAD_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";

import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { FaFileUpload } from "react-icons/fa";

function AddFolderDocument({ open, handleOpen, currentUser, folderDatas, fetchFolderFiles }) {
  
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [documents, setDocuments] = useState([]);

  const navigate = useNavigate();

  const getImage = (e) => {
    e?.preventDefault();
    setDocuments((prev) => {
      return {
        ...prev,
        [e.target.name]: Array.from(e.target?.files),
      };
    });
  };
  
  const submitDocument = (e) => {
    e.preventDefault();
    dispatch(showLoading());
    const formData = new FormData();
    if (documents) {
      documents.files.forEach((file, index) => {
        formData.append("files", file);
      });
    }
    if (currentUser) {
      formData.append("editor", currentUser?._id);
      formData.append("folder", folderDatas?._id);
    }
    API.post(UPLOAD_ENDPOINTS.folder, formData)
      .then((response) => {
        fetchFolderFiles(folderDatas)
        enqueueSnackbar("Successfully uploaded documents!", {
          variant: "success",
        });       
       })
      .catch((error) =>
      enqueueSnackbar(getAxiosError(error), {
        variant: "error",
      })
      )
      .finally(() => {
        navigate(0)
        setDocuments([]);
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
                Add Document To The Folder
              </h3>
              <button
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
              </button>
            </div>
            <p className="my-4 text-xs px-4 text-black text-center">The document you post is gonna be public and availbale to everyone in your comapny</p>
            {/* Modal body */}
            <form className="p-4 md:p-5" onSubmit={submitDocument}>
              <div className="border border-green-500 p-2">                
                <div className="flex justify-between my-6">
                <div className="">
                  <p className="text-black text-sm">Upload files here</p>
                  <input
                    radius="sm"
                    onChange={getImage}
                    className="text-xs inline-block text-black"
                    name="files"
                    type="file"
                    accept='*/*'
                    multiple
                  />
                </div>
              </div>
              </div>
              <div className='flex gap-2'>
                <button
                  type="submit"
                  onClick={submitDocument}
                  className="text-black mt-4 inline-flex items-center bg-transparent border border-green-500 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2 gap-2 text-center p-2"
                >
                  <FaFileUpload size={15}/>
                  <p className="text-xs">
                      Submit
                  </p>
                </button>
                <button
                  type='button'
                  onClick={handleOpen}
                  className="text-white mt-4 inline-flex items-center bg-red-500 hover:bg-red-700 focus:ring-4 focus:outline-none font-medium rounded-lg text-sm px-5 py-2 gap-2 text-center p-2"
                >
                  <p className="text-xs">
                    Close
                  </p>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default AddFolderDocument
