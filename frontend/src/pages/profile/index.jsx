import React, { useEffect, useState } from 'react'

import { useNavigate } from 'react-router-dom';
import PersonalModal from "./editModal"

import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { CiEdit } from "react-icons/ci";
import { FaArrowLeft } from "react-icons/fa";

function Personal() {

  const [open, setOpen] = useState(false);
  const [user, setUser] = useState([]);

  const handleOpen = () => setOpen(!open);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

    const fetchUserData = () => {
      if (currentUser) {
        dispatch(showLoading());
        API.get(`${USER_ENDPOINTS.get}${currentUser?._id}`)
          .then((response) => {
            setUser(response.data);
          })
          .catch((error) => {
            enqueueSnackbar(getAxiosError(error), { variant: "error" });
          })
          .finally(() => {
            dispatch(hideLoading());
          });
      }
    };

    useEffect(() => {
      setUser(currentUser)
    }, [currentUser])
    

    return (
        <div className="bg-white w-screen p-8 max-w-screen overflow-x-hidden">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 bg-green-500"
            >
                <FaArrowLeft className="h-5 w-5" />
                <span>Back</span>
            </button>

            {/* Profile Section */}
            <div className="px-6 md:py-8 bg-white border border-gray-300 shadow-lg my-6 rounded-lg">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex space-x-6">
                        {user?.avatar ?(
                            <img className="h-20 w-20 rounded-lg border-2 border-gray-300 shadow-sm" src={`${import.meta.env.VITE_API_URL}${user?.avatar}`} alt="profile avatar" />
                        ):(
                            <img className="h-20 w-20 rounded-lg border-2 border-gray-300 shadow-sm" src='https://img.freepik.com/free-psd/3d-illustration-with-online-avatar_23-2151303093.jpg?t=st=1742197065~exp=1742200665~hmac=629a2ed120746c6f0d13b842cbf560b7a649b7245e3aef638420f1e57ab8d7e2&w=740' alt="profile avatar" />
                        )}
                        <div>
                            <span className="inline-block mb-2 rounded bg-gray-600 px-3 py-1 text-xs font-medium text-white">{user?.type}</span>
                            <h2 className="text-xl font-semibold text-gray-900 capitalize">{`${user?.firstName} ${user?.lastName}`}</h2>
                            {user?.position && user?.company ? (
                                <p className="text-sm text-gray-500">{user?.lastName} at <span className="font-medium text-gray-700">{user?.company?.name}</span></p>
                            ):(
                                <p className="text-sm text-gray-500"> Unkown at <span className="font-medium text-gray-700"> Unkown </span></p>
                            )}
                        </div>
                    </div>
                    <div>
                        <CiEdit 
                            size={40} 
                            className="text-black border border-gray-400 p-3 rounded-full cursor-pointer hover:bg-gray-200 transition-all"
                            onClick={handleOpen}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 my-4 gap-8">
                    {/* Profile Details */}
                    <div className="space-y-4">
                        <dl>
                            <dt className="font-semibold text-gray-900">Email Address</dt>
                            <dd className="text-gray-500 text-sm">{user?.email}</dd>
                        </dl>
                        <dl>
                            <dt className="font-semibold text-gray-900">Home Address</dt>
                            <dd className="text-sm text-gray-500">
                                {user?.address?.province ? (
                                    <div>{`${user?.address?.province}, ${user?.address?.city}, ${user?.address?.street}, ${user?.address?.zipCode}`}</div>
                                ) : (
                                    <p className="text-gray-400">Add the home address</p>
                                )}
                            </dd>
                        </dl>
                        <dl>
                            <dt className="font-semibold text-gray-900">Work Address</dt>
                            <dd className="text-sm text-gray-500">
                                {user?.company?.address?.province ? (
                                    <div>{`${user?.company?.address?.province}, ${user?.company?.address?.city}, ${user?.company?.address?.street}, ${user?.company?.address?.zipCode}`}</div>
                                ) : (
                                    <p className="text-gray-400">No work address</p>
                                )}
                            </dd>
                        </dl>
                    </div>

                    {/* More Profile Details */}
                    <div className="space-y-4">
                        <dl>
                            <dt className="font-semibold text-gray-900">Phone Number</dt>
                            <dd className="text-sm text-gray-500">{user?.phoneNumber}</dd>
                        </dl>
                        <dl>
                            <dt className="font-semibold text-gray-900">My Companies</dt>
                            <dd className="text-sm text-gray-500">{user?.company?.name}</dd>
                        </dl>
                        <dl>
                            <dt className="font-semibold text-gray-900">Qualification</dt>
                            <dd className="text-sm text-gray-500">{user?.qualification}</dd>
                        </dl>
                    </div>
                </div>
            </div>

            {/* Tax Information Section */}
            <div className="px-6 md:py-8 bg-white border border-gray-300 shadow-lg my-6 rounded-lg">
                <div className="flex justify-between items-center">
                    <p className="text-black text-xl font-semibold">Tax Information</p>
                </div>
                <div className="grid grid-cols-2 my-4 gap-8">
                    <dl>
                        <dt className="font-semibold text-gray-900">ID Number</dt>
                        <dd className="text-sm text-gray-500">{user?.identityNumber}</dd>
                    </dl>
                    <dl>
                        <dt className="font-semibold text-gray-900">Tax Number</dt>
                        <dd className="text-sm text-gray-500">{user?.taxInformation?.taxNumber}</dd>
                    </dl>
                </div>
            </div>

            {/* Personal Modal */}
            <PersonalModal open={open} handleOpen={handleOpen} />
        </div>
      );
    }
    

export default Personal