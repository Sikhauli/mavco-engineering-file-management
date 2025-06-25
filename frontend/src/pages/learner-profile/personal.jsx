import React, { useEffect, useState } from 'react';
import { CiEdit } from 'react-icons/ci';
import { HiOutlineMail } from 'react-icons/hi';
import { FaPhoneAlt, FaUserGraduate } from 'react-icons/fa';
import { useSnackbar } from 'notistack';
import { API, LEARNER_ENDPOINTS } from '../../helpers/constants';
import { useDispatch, useSelector } from 'react-redux';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import PersonalModal from './modals/personalModal';

function Personal({learnerData}) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(learnerData);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);
  const { id } = useParams();

  // const fetchLearnersData = () => {
  //   if (currentUser) {
  //     dispatch(showLoading());
  //     API.get(`${LEARNER_ENDPOINTS.get}${id}`)
  //       .then((response) => {
  //         setUser(response.data);
  //       })
  //       .catch((error) => {
  //         // Handle errors
  //       })
  //       .finally(() => {
  //         dispatch(hideLoading());
  //       });
  //   }
  // };

  // useEffect(() => {
  //   fetchLearnersData();
  // }, [currentUser]);


  return (
    <>
      {/* Profile Section */}
      <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            {user?.avatar ? (
              <img
                className="h-20 w-20 rounded-lg border-2 border-gray-300"
                src={`${import.meta.env.VITE_API_URL}${user?.avatar}`}
                alt="profile avatar"
              />
            ) : (
              <img
                className="h-20 w-20 rounded-lg border-2 border-gray-300"
                src="https://img.freepik.com/free-psd/3d-illustration-with-online-avatar_23-2151303093.jpg?w=740"
                alt="profile avatar"
              />
            )}
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{`${user?.firstName} ${user?.lastName}`}</h2>
              <p className="text-sm text-gray-500">{user?.role || 'No role assigned'}</p>
            </div>
          </div>
          <CiEdit
            size={30}
            className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
            onClick={() => setOpen(!open)}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Personal Info */}
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-800">Email</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <HiOutlineMail size={18} />
                {user?.email || 'Not provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Phone</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <FaPhoneAlt size={18} />
                {user?.phoneNumber || 'Not provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Qualification</dt>
              <dd className="text-gray-500 text-sm flex items-center gap-2">
                <FaUserGraduate size={18} />
                {user?.qualification || 'Not provided'}
              </dd>
            </dl>
          </div>
          {/* Address Info */}
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-800">Address</dt>
              <dd className="text-gray-500 text-sm">
                {user?.address?.street
                  ? `${user?.address?.street}, ${user?.address?.city}, ${user?.address?.province}`
                  : 'No address provided'}
              </dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-800">Date of Birth</dt>
              <dd className="text-gray-500 text-sm">{user?.dateOfBirth || 'Not provided'}</dd>
            </dl>
          </div>
        </div>
      </div>

      {/* Tax Information */}
      <div className="px-6 py-8 bg-white shadow-lg rounded-md my-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Tax Information</h3>
          <CiEdit
            size={30}
            className="text-gray-700 cursor-pointer border border-gray-400 p-2 rounded-full"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <dl>
            <dt className="font-semibold text-gray-800">ID Number</dt>
            <dd className="text-gray-500 text-sm">{user?.idNumber || 'Not provided'}</dd>
          </dl>
          <dl>
            <dt className="font-semibold text-gray-800">Tax Number</dt>
            <dd className="text-gray-500 text-sm">{user?.taxInformation?.taxNumber || 'Not provided'}</dd>
          </dl>
        </div>
      </div>

      {/* Personal Modal */}
      <PersonalModal open={open} handleOpen={() => setOpen(!open)} />
    </>
  );
}

export default Personal;
