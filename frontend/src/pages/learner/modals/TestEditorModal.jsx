import { useState, useEffect } from 'react';

import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";

import { 
  BsCalendar, 
  BsClock, 
  BsArrowLeft, 
  BsPerson,
  BsPersonBadge,
  BsCardText,
  BsBook,
  BsInfoCircle,
  BsHourglassSplit,
  BsArrowRight,
  BsCheckCircle
} from 'react-icons/bs';
import { FiUser, FiFileText } from 'react-icons/fi';
import { RiShieldUserLine } from 'react-icons/ri';
import { TiTickOutline } from "react-icons/ti";

// modal
import InputDropdown from '../sub-components/SubjectDropdown' 

export default function TestEditorModal({
  isOpen,
  handleClose,
  fetchTest,
  currentTest,
}) {

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1 fields
    title: '',
    subject: '',
    date: '',
    time: '',
    duration: 60,
    description: '',
    status: 'upcoming',
    passingScore: 75,
    // Step 2 fields
    assessorName: '',
    assessorSurname: '',
    assessorID: '',
    moderatorName: '',
    moderatorSurname: '',
    moderatorID: ''
  });
  
  const subjects = [
    "Bricklaying",
    "Carpentry", 
    "Plastering",
    "Plumbing",
  ];

  // Set form data when currentTest changes
  useEffect(() => {
    if (currentTest) {
      setFormData({
        title: currentTest.title || '',
        subject: currentTest.subject || '',
        date: currentTest.date || '',
        time: currentTest.time || '',
        duration: currentTest.duration || 60,
        description: currentTest.description || '',
        status: currentTest.status || 'upcoming',
        passingScore: currentTest.passingScore || 75,
        assessorName: currentTest.assessorName || '',
        assessorSurname: currentTest.assessorSurname || '',
        assessorID: currentTest.assessorID || '',
        moderatorName: currentTest.moderatorName || '',
        moderatorSurname: currentTest.moderatorSurname || '',
        moderatorID: currentTest.moderatorID || ''
      });
    } else {
      // Reset form for new test
      setFormData({
        title: '',
        subject: '',
        date: '',
        time: '',
        duration: 60,
        description: '',
        status: 'upcoming',
        passingScore: 75,
        assessorName: '',
        assessorSurname: '',
        assessorID: '',
        moderatorName: '',
        moderatorSurname: '',
        moderatorID: ''
      });
    }
  }, [currentTest]);

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      subject: '',
      date: '',
      time: '',
      duration: 60,
      description: '',
      status: 'upcoming',
      passingScore: 75,
      assessorName: '',
      assessorSurname: '',
      assessorID: '',
      moderatorName: '',
      moderatorSurname: '',
      moderatorID: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNextStep = () => {
    if (!formData.title || !formData.subject || !formData.date || !formData.time) {
      enqueueSnackbar('Please fill all required fields', { variant: 'error' });
      return;
    }
    setCurrentStep(2);
  };

  const handlePrevStep = () => {
    setCurrentStep(1);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    dispatch(showLoading());
    try {
      const endpoint = currentTest 
        ? `${EXAM_ENDPOINTS.update}${currentTest._id}`  // Update endpoint
        : EXAM_ENDPOINTS.add;  // Create endpoint

      const method = currentTest ? 'patch' : 'post';

      const response = await API[method](endpoint, {
        ...formData,
        createdBy: currentUser._id,
      });

      enqueueSnackbar(
        currentTest ? 'Test updated successfully' : 'Test created successfully', 
        { variant: "success" }
      );
      fetchTest();
    } catch (error) {
      enqueueSnackbar(
        currentTest ? 'Failed to update test' : 'Failed to create test', 
        { variant: "error" }
      );
    } finally {
      dispatch(hideLoading());
      setCurrentStep(1);
      resetForm()
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="test-editor-modal"
      tabIndex="-1"
      aria-hidden={!isOpen}
      className={`${isOpen ? 'flex' : 'hidden'} fixed inset-0 z-50 bg-black/30 backdrop-blur-sm justify-center items-center w-full h-full`}
    >
      <div className="relative p-4 w-full max-w-md">
        <div className="relative bg-white rounded-lg shadow-sm w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-green-500 rounded-t">
            <div className="flex items-center">
              {currentStep === 2 && (
                <button
                  onClick={handlePrevStep}
                  className="mr-2 text-white hover:text-gray-200"
                >
                  <BsArrowLeft size={16} />
                </button>
              )}
              <h3 className="text-sm font-semibold text-white flex items-center">
                <FiFileText className="mr-2" size={14} />
                {currentTest ? 'Edit Test' : 'Create New Test'} (Step {currentStep}/2)
              </h3>
            </div>
            <button
              className="text-white hover:text-gray-300"
              onClick={() => {
                handleClose();
                setCurrentStep(1);
              }}
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <form className="p-4" >
            {currentStep === 1 ? (
              <>
                {/* Step 1: Basic Test Information */}
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                    <BsCardText className="mr-2" size={14} />
                    Title*
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                    required
                  />
                </div>

                <div className='mb-4'>
                  <InputDropdown 
                    subjects={subjects}
                    formData={formData}
                    setFormData={setFormData}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                      <BsCalendar className="mr-2" size={14} />
                      Date*
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                      <BsClock className="mr-2" size={14} />
                      Time*
                    </label>
                    <input
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      required
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsHourglassSplit className="mr-2" size={14} />
                        Duration (min)
                      </label>
                      <input
                        type="number"
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        min="1"
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <TiTickOutline className="mr-2" size={14} />
                        Pass Score (%)*
                      </label>
                      <input
                        type="number"
                        name="passingScore"
                        value={formData.passingScore}
                        onChange={handleInputChange}
                        min="1"
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsCheckCircle className="mr-2" size={14} />
                        Status
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      >
                        <option value="upcoming">Upcoming</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                    <BsInfoCircle className="mr-2" size={14} />
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                {/* Step 2: Assessor and Moderator Information */}
                <div className="mb-6">
                  <h4 className="text-xs font-semibold text-gray-700 mb-3 border-b pb-2 flex items-center">
                    <FiUser className="mr-2" size={14} />
                    Assessor Information
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsPerson className="mr-2" size={12} />
                        First Name
                      </label>
                      <input
                        type="text"
                        name="assessorName"
                        value={formData.assessorName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsPerson className="mr-2" size={12} />
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="assessorSurname"
                        value={formData.assessorSurname}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                      <BsPersonBadge className="mr-2" size={14} />
                      ID Number
                    </label>
                    <input
                      type="text"
                      name="assessorID"
                      value={formData.assessorID}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-xs font-semibold text-gray-700 mb-3 border-b pb-2 flex items-center">
                    <RiShieldUserLine className="mr-2" size={14} />
                    Moderator Information
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsPerson className="mr-2" size={12} />
                        First Name
                      </label>
                      <input
                        type="text"
                        name="moderatorName"
                        value={formData.moderatorName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                        <BsPerson className="mr-2" size={12} />
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="moderatorSurname"
                        value={formData.moderatorSurname}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
                      <BsPersonBadge className="mr-2" size={14} />
                      ID Number
                    </label>
                    <input
                      type="text"
                      name="moderatorID"
                      value={formData.moderatorID}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2">
              {currentStep === 1 ? (
                <>
                  <button
                    type="button"
                    onClick={ () => {
                        handleClose();
                        setCurrentStep(1);
                      }
                    }
                    className="px-3 py-2 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="px-3 py-2 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center"
                  >
                    Next <BsArrowRight className="ml-2" size={12} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-3 py-2 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onSubmit}
                    className="px-3 py-2 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center"
                  >
                    <FiFileText className="mr-2" size={12} />
                    Create Test
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}