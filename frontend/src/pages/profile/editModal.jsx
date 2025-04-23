import { useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { FiX, FiUpload, FiUser, FiMapPin, FiCreditCard, FiFileText, FiCheck } from 'react-icons/fi';
import { motion, AnimatePresence } from "framer-motion";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { API, USER_ENDPOINTS, getAxiosError } from "../../helpers/constants";


export default function UserUpdateModal({ open, handleOpen }) {
    
  const [imagePreview, setImagePreview] = useState(null);
  const [userData, setUserData] = useState({});
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const getImage = (e) => {
      const file = e.target.files[0];   
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setImagePreview(reader.result);
          };
          reader.readAsDataURL(file);
          setUserData(prev => ({ ...prev, file }));
      }
  };

  const onChange = (e) => {
      setUserData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitUpdate = async (e) => {
      e.preventDefault();
      
      if (!userData || Object.keys(userData).length === 0) {
          enqueueSnackbar("Please fill in user data!", { variant: "error" });
          return;
      }

      const formData = new FormData();
      
      // Add regular fields
      Object.entries(userData).forEach(([key, value]) => {
          if (key !== 'file' && value != null) {
              formData.append(key, value);
          }
      });

      // Add address fields
      const addressFields = ['zip', 'street', 'city', 'province'];
      addressFields.forEach(field => {
          if (userData[field] != null) {
              formData.append(`address[${field}]`, userData[field]);
          }
      });
      
      // Add file if exists
      if (userData.file) {
          formData.append('file', userData.file);
      }

      dispatch(showLoading());
      try {
          await API.patch(`${USER_ENDPOINTS.update}${currentUser._id}`, formData);
          enqueueSnackbar("✨ User updated successfully!", { variant: "success" });
          handleOpen();
      } catch (error) {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
      } finally {
          dispatch(hideLoading());
          setUserData({});
          setImagePreview(null);
      }
  };

  return (

    <div
    id="crud-modal"
    tabIndex="-1"
    aria-hidden={!open}    
    className={`${open ? 'flex' : 'hidden'} overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-opacity-50 backdrop-blur-sm left-0 z-50 justify-center items-center w-full h-full md:inset-0 max-h-full`}
  >
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Update User Profile</h2>
              <p className="text-gray-500 mt-1 text-sm">Ensure all information is accurate and current</p>
            </div>
            <button 
              onClick={handleOpen}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="px-8 py-6 overflow-y-auto max-h-[70vh]">
          <form onSubmit={submitUpdate}>
            <div className="space-y-8">
              
              {/* Profile Section */}
              <div className="flex flex-col md:flex-row gap-8">
                {/* Profile Picture */}
                <div className="flex-shrink-0">
                  <div className="relative w-32 h-32 rounded-full bg-gray-100 overflow-hidden border-2 border-gray-200">
                    {imagePreview ? (
                      <img 
                        src={imagePreview} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <FiUser size={40} />
                      </div>
                    )}
                    <label className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs py-1 flex items-center justify-center cursor-pointer">
                      <FiUpload className="mr-1" size={12} />
                      Change
                      <input 
                        type="file" 
                        onChange={getImage}
                        accept="image/*"
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Personal Info */}
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        onChange={onChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="+27 79 378 0296"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                      <input
                        type="text"
                        name="qualification"
                        onChange={onChange}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="BSc Computer Science"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Section */}
              <div className="space-y-4">
                <h3 className="flex items-center text-lg font-medium text-gray-800">
                  <FiMapPin className="mr-2 text-blue-500" />
                  Address Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Street</label>
                    <input
                      type="text"
                      name="street"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="123 Main Street"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Sandton"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Province</label>
                    <input
                      type="text"
                      name="province"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Gauteng"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Postal Code</label>
                    <input
                      type="text"
                      name="zip"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="2196"
                    />
                  </div>
                </div>
              </div>

              {/* Legal & Financial Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="flex items-center text-lg font-medium text-gray-800">
                    <FiCreditCard className="mr-2 text-blue-500" />
                    Legal Information
                  </h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ID Number</label>
                    <input
                      type="text"
                      name="identityNumber"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="2505101234567"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center text-lg font-medium text-gray-800">
                    <FiFileText className="mr-2 text-blue-500" />
                    Financial Information
                  </h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tax Number</label>
                    <input
                      type="text"
                      name="taxNumber"
                      onChange={onChange}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0123456789"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleOpen}
                className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <FiCheck size={18} />
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


