import { useState, useEffect } from 'react'
import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";


export default function Modal({ open, handleOpen, fetchUserData }) {

    const [imagePreview, setImagePreview] = useState(null);
    const [userData, setUserData] = useState([]);

    const currentUser = useSelector((state) => state.user.value);

    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch();

    const getImage = (e) => {
        e?.preventDefault();
        const file = e.target.files[0];   
        if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    
        setUserData((prev) => ({
          ...prev,
          file: file, 
        }));
        }
    };

    const onChange = (e) => {
        e?.preventDefault();

        setUserData((prev) => ({
        ...prev,
        [e.target.name]: e.target.value,
        }));
    };

    const submitUpdate = (e) => {
      e.preventDefault();

      const formData = new FormData();

      for (const key in userData) {
        if (userData.hasOwnProperty(key) && key !== 'file') {
          formData.append(key, userData[key]);
        }
      }
      const addressFields = [
        { key: 'zipCode', value: userData.zip },
        { key: 'street', value: userData.street },
        { key: 'city', value: userData.city },
        { key: 'province', value: userData.province }
      ];

      addressFields.forEach(field => {
        if (field.value != null) {
          formData.append(`address[${field.key}]`, field.value);
        }
      });
     
      // Add the file only once
      if (userData.file) {
       formData.append('file', userData.file);
      }

      let taxInformation = {
        taxNumber: userData?.taxNumber,
        taxRate: userData?.taxRate,
        taxFilingStatus:  userData?.taxFilingStatus,
      };

      if (userData?.taxNumber) {
        formData.append('taxInformation[taxNumber]', taxInformation.taxNumber);
      }
      
      if (userData?.taxRate) {
        formData.append('taxInformation[taxRate]', taxInformation.taxRate);
      }
      
      if (userData?.taxFilingStatus) {
        formData.append('taxInformation[taxFilingStatus]', taxInformation.taxFilingStatus);
      }
      
      dispatch(showLoading());   
      API.patch(`${USER_ENDPOINTS.update}${currentUser._id}`, formData)
      .then((response) => {
          enqueueSnackbar("User updated Successfully!", {
            variant: "success",
          });        })
        .catch((error) =>
        enqueueSnackbar(getAxiosError(error), {
          variant: "error",
        })
        )
        .finally(() => {
          dispatch(hideLoading());
          setUserData(null)
          fetchUserData()
          handleOpen();
        })
    };

  return (

    <div
        id="crud-modal"
        tabIndex="-1"
        aria-hidden={!open}
        className={`${
            open ? "flex" : "hidden"
        } overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-gray-100 bg-opacity-50 left-0 z-50 justify-center items-center w-full md:inset-0 h-[calc(100%-1rem)] w-full max-h-full`}
    >
    <div className="relative w-full max-w-3xl max-h-full">
      {/* Modal content */}
    <div className="relative bg-gray-200 rounded-lg shadow-sm w-screen max-w-3xl mx-auto">
      {/* Modal header */}
      <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600 border-gray-200 bg-green-500">
       <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Update Users Info
        </h3>
        <h6 className='text-xs'> Keep your records up-to-date and organized.</h6>
       </div>
     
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

      {/* Modal body */}
      <form className="p-4 md:p-5">
        <div className="space-y-4 pb-6">
  
         <div className="flex gap-4">
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                    Phone number
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. 079 378 0296"
                    name="phoneNumber"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                    Qualification
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. Bsc Computer Science"
                    name="qualification"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
         </div>

            <div className="border border-gray-100 p-1 rounded-lg" >
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 font-medium text-gray-900 dark:text-white border-b"
                >
                    Home Address
                </label>
            <div className="grid grid-cols-2 gap-4">
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-xs font-medium text-gray-900 dark:text-white "
                >
                    Province
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. Gauteng"
                    name="province"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-xs font-medium text-gray-900 dark:text-white "
                >
                    City
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. sandton"
                    name="city"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-xs font-medium text-gray-900 dark:text-white "
                >
                    Street
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. Thabo mbeki street"
                    name="street"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-xs font-medium text-gray-900 dark:text-white "
                >
                    Zip code
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. 0182"
                    name="zip"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
            </div>
            </div>
            <div className="flex gap-4">
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                    ID Number
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. 2505101234567"
                    name="identityNumber"
                    onChange={onChange}
                    pattern="^\d{13}$"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
                <div className="w-full">
                <label
                    variant="small"
                    color="blue-gray"
                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                    Tax Number
                </label>
                <input
                    color="gray"
                    size="lg"
                    placeholder="eg. 0123456789"
                    name="taxNumber"
                    onChange={onChange}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 p-2 border border-green-500 rounded-lg"
                    containerProps={{
                    className: "!min-w-full",
                    }}
                    labelProps={{
                    className: "hidden",
                    }}
                />
                </div>
            </div>
            <div className="p-4 md:p-5 mx-auto">
            <div className="flex justify-center border-2 border-green-500 rounded-lg shadow-lg p-4 transition-all duration-300 ease-in-out hover:scale-102">
            <div className="flex justify-between items-center gap-16 mb-4">
            <div>
                <p className="text-black text-md font-medium mb-2">Upload Profile Image</p>
                <p className="text-sm text-gray-600">Choose a clear image for your profile</p>
            </div>
            <div className="p-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-600 transition-all duration-300 ease-in-out">
            <input
                onChange={getImage}
                className="text-xs inline-block text-black w-1/2 opacity-0 cursor-pointer"
                name="file"
                type="file"
                accept="image/*"
            />
            {!imagePreview && ( 
            <div className="text-center text-gray-500 font-semibold">
                <p>Click or Drag to Upload</p>
            </div>
            )}
            
            {imagePreview && (
                <div className="mt-4 flex justify-center items-center">
                <img
                    src={imagePreview}
                    alt="Profile Preview"
                    className="w-24 h-24 object-cover rounded-full border-4 border-green-500 shadow-lg"
                />
                </div>
            )}
            </div>
            </div>
            </div>
            </div>
            </div>
           <div className="px-4 pt-3 gap-2 sm:flex sm:flex-row-reverse sm:px-6">
          <button
            type="submit"
            onClick={submitUpdate}
            className="text-white inline-flex items-center bg-green-500 hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center p-2"
          >
            <p className="text-xs">
            Update User 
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
  )
}

