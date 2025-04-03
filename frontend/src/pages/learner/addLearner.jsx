import { useState, useEffect } from 'react'
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  API,
  USER_ENDPOINTS,
  USER_TYPES,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";


export default function InviteEmployeeModal({ isOpen, handleOpen }) {

    const [emails, setEmails] = useState([]);
    const [error, setError] = useState(null);

    const currentUser = useSelector((state) => state.user.value);
    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch();

    const navigate = useNavigate();

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
    
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            const fileContent = reader.result;
            extractEmails(fileContent, 'emails');
          };
          reader.readAsText(file);
        }
      };
      const extractEmails = (text, name) => {
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
        const foundEmails = text.match(emailRegex);
      
        if (foundEmails) {
          setEmails((prev) => ({
            ...prev,
            [name]: [...prev[name] || [], ...foundEmails],
          }));
          setError(null);
        } else {
          setError('No emails found in the file.');
          setEmails([]);
        }
      };
      
    const onChange = (e) => {
        e?.preventDefault();
        setEmails((prev) => ({
        ...prev,
        [e.target.name]: e.target.value,
        }));
    };

    const submit = (e) => {
    e.preventDefault();
        const values = {
            emails,
            type: USER_TYPES[0]
        }
      dispatch(showLoading());   
      API.post(USER_ENDPOINTS.invite, values)
        .then((response) => {
          enqueueSnackbar("Invite email will be received in 5 minutes!", {
            variant: "success",
          });        })
        .catch((error) =>
        enqueueSnackbar(getAxiosError(error), {
          variant: "error",
        })
        )
        .finally(() => {
          setEmails([]);
          dispatch(hideLoading());
          handleOpen();
        })
    };

  return (

    <div
    id="crud-modal"
    tabIndex="-1"
    aria-hidden={!isOpen}
    className={`${isOpen ? 'flex' : 'hidden'} overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-gray-100 bg-opacity-50 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%-1rem)] max-h-full`}
  >
    <div className="relative p-2 w-full max-w-md max-h-full">
      {/* Modal content */}
      <div className="relative bg-gray-200 rounded-lg shadow-sm w-screen max-w-md mx-auto">
        {/* Modal header */}
        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 bg-green-500">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Invite Learners</h3>
          <div
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
            onClick={handleOpen}
          >
            <svg
              className="w-3 h-3 text-white"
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
        <form className="p-4 md:p-5" onSubmit={submit}>
          <div className="grid gap-4 mb-4 grid-cols-2">
            <div className="col-span-2">
              <label
                htmlFor="name"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="emails"
                onChange={onChange}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                placeholder="Employee email"
              />
            </div>
            <div className="col-span-2">
              <label
                htmlFor="file_input"
                className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
              >
                Upload file
              </label>
              <input
                className="block w-full p-2 text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                aria-describedby="file_input_help"
                id="file_input"
                type="file"
                accept=".txt,.csv"
                onChange={handleFileUpload}
              />
              <p className="mt-1 text-sm text-black dark:text-gray-300" id="file_input_help">
                txt or csv (files with emails).
              </p>
            </div>
          </div>

          {/* Show any error message */}
          {error && <p className="text-red-500 text-sm">{error}</p>}

          {/* Display extracted emails */}
          {emails.length > 0 && (
            <div className="mt-4">
              <h4 className="text-lg font-semibold">Extracted Emails:</h4>
              <ul className="list-disc pl-5 mt-2">
                {emails.map((email, index) => (
                  <li key={index} className="text-sm text-gray-700">{email}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="px-4 pt-3 gap-2 sm:flex sm:flex-row-reverse sm:px-6">
            <button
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
              <p className="text-xs">Send Invite</p>
            </button>
            <button
              type="button"
              data-autofocus
              onClick={() => handleOpen()}
              className="mt-3 inline-flex w-full justify-center rounded-md bg-red-500 px-3 py-2 text-xs font-semibold text-gray-700 ring-1 shadow-xs ring-gray-300 ring-inset hover:bg-gray-50 sm:mt-0 sm:w-auto"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
  )
}
