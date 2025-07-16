import React, { useState, useEffect } from 'react' 
import FileUpload from "../../../components/FileUpload";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  API,
  UPLOAD_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

function AddDocument({ open, handleOpen, currentUser, fetchFiles }) {
  
  const [resetUpload, setResetUpload] = useState(false);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [documents, setDocuments] = useState([]);

  const navigate = useNavigate();
  const { id } = useParams();

  const handleFileSelect = (selectedFile) => {
    setDocuments(selectedFile);
  };

  const submitDocument = (e) => {
    e.preventDefault();
    dispatch(showLoading());
    const formData = new FormData();
    if (documents && documents.length > 0) {
      documents.forEach((file, index) => {
        formData.append("files", file);
      });
    }
    if (currentUser) {
      formData.append("editor", currentUser?._id);
      formData.append("owner", id);
    }
    API.post(UPLOAD_ENDPOINTS.owner, formData)
      .then((response) => {
        enqueueSnackbar("Successfully uploaded documents!", {
          variant: "success",
        });  
        fetchFiles()
      })
      .catch((error) =>
      enqueueSnackbar(getAxiosError(error), {
        variant: "error",
      })
      )
      .finally(() => {
        setDocuments([]);
        setResetUpload(prev => !prev);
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
          className={`${open ? 'flex' : 'hidden'} overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-opacity-50 backdrop-blur-sm left-0 z-50 justify-center items-center w-full h-full md:inset-0 max-h-full`}
        >
          <div className="relative p-2 w-full max-w-md max-h-full">
            {/* Modal content */}
          <div className="relative bg-gray-200 rounded-lg shadow-sm w-screen max-w-md mx-auto">
            {/* Modal header */}
            <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 bg-green-500">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Add Public Document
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
            <p className="my-4 text-xs px-4 text-black text-center">The document you post is gonna be public and availbale to everyone in your comapny</p>
            {/* Modal body */}
            <form className="p-4 md:p-5" >
              <div className="">                
                <FileUpload onFileSelect={handleFileSelect} reset={resetUpload}/>
              </div>
              <div className='flex gap-4 '>
                <button
                  type="submit"
                  onClick={submitDocument}
                  className="text-white mt-4 inline-flex items-center bg-green-500 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2 gap-2 text-center p-2"
                >
                  <img width="20" height="20" src="https://img.icons8.com/windows/32/FFFFFF/submit-document.png" alt="submit-document"/>
                  <p className="text-xs">
                      Submit
                  </p>
                </button>
                <button
                  onClick={handleOpen} 
                  className="text-white mt-4 inline-flex items-center bg-red-500 hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2 gap-2 text-center p-2"
                >
                  <p className="text-xs">
                  Cancel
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

export default AddDocument
