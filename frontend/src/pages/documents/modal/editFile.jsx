import React, { useState, useEffect } from 'react' 
import FileUpload from "../../../components/FileUpload";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  API,
  FOLDER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

function MoveDocument({open, handleOpen, currentUser, handleUpdateFileStatus, file }) {
  
  const [searchTerm, setSearchTerm] = useState("");
  const [folders, setFolders] = useState([]);
  const [filteredFolders, setFilteredFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const navigate = useNavigate();

  useEffect(() => {
    dispatch(showLoading());
    API.get(FOLDER_ENDPOINTS.get)
      .then((response) => {
        setFolders(response.data.folders);
        console.log(JSON.stringify(response.data.folders))
        setFilteredFolders(response.data.folders);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  }, []);

  console.log("selectedFolder :". selectedFolder)

    useEffect(() => {
    if (searchTerm && searchTerm?.length > 2) {
      dispatch(showLoading());
      API.get(
        `${FOLDER_ENDPOINTS.get}?keyword=${searchTerm}`
      )
        .then((response) => {
            setFilteredFolders(response.data.folders);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    } 
  }, [searchTerm]);
  
  const submit = (e) => {
    e.preventDefault();
    if (!selectedFolder) {
      enqueueSnackbar("Please select a folder!", { variant: "warning" });
      return;
    }
    handleUpdateFileStatus(file[0], currentUser, selectedFolder._id);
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
            <p className="my-4 text-xs px-4 text-black text-center">
                You are about to move this file. Ensure you select the correct destination folder, as this action may affect access and organization.
            </p>
            {/* Modal body */}
            <form className="p-4 md:p-5" >
              <div className="">                
              <div className="flex items-center mb-4">
                <input
                    type="text"
                    className="w-full p-2 border rounded-lg text-gray-700 focus:ring focus:ring-green-200"
                    placeholder="Search for a folder..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <ul className="max-h-40 overflow-y-auto border rounded-lg p-2">
                {filteredFolders.length > 0 ? (
                    filteredFolders.map((folder) => (
                    <li
                        key={folder._id}
                        className={`p-2 cursor-pointer rounded text-black text-[14px] ${
                        selectedFolder?._id === folder._id
                            ? "bg-green-500 text-black"
                            : "hover:bg-gray-200"
                        }`}
                        onClick={() => setSelectedFolder(folder)}
                    >
                        {folder.title}
                    </li>
                    ))
                ) : (
                    <li className="text-gray-500 text-center py-2">No folders found</li>
                )}
               </ul>
              </div>
              <div className='flex gap-4 '>
                <button
                  type="submit"
                  onClick={submit}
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

export default MoveDocument
