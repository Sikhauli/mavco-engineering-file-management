import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from "framer-motion";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { API, LEARNER_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { codes, gender, race, boolState, boolValue, ceta } from "../../helpers/const_data";
import CustomDatePicker from "../../components/date-picker";
import ListboxDropdown from "../../components/customDropdown";
import 'react-datepicker/dist/react-datepicker.css';

const ArtisanForm = () => {
  const [formData, setFormData] = useState({
    ofoCode: "",
    tradeDescription: "",
    sspNeeds: "",
    learnerName: "",
    otherNames: "",
    surname: "",
    idNumber: "",
    passportNumber: "",
    dateOfBirth: "",  
    citizenship: "",
    race: "",
    gender: "",
    pwd: "",
    municipality: "",
    seta: "",
    knowledgeProvider: "",
    knowledgeAccreditation: "",
    practicalProvider: "",
    practicalAccreditation: "",
    leadEmployer: "",
    employerApprovalNumber: "",
    agreementRegistrationDate: "",
    agreementCancelationDate: "",
    cancelationReason: "",
    agreementCompletionDate: "",
    tradeTestStages: "",
    tradeTestDate: "",
    notYetCompetentReason: "",
    tradeTestCentre: "",
    tradeTestAccreditation: "",
    assessorName: "",
    assessorSurname: "",
    assessorID: "",
    moderatorName: "",
    moderatorSurname: "",
    moderatorID: "",
    competentDate: "",
    certificationDate: "",
    certificationNumber: "",
  });

  const [step, setStep] = useState("general");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (name, date) => {
    setFormData({ ...formData, [name]: date });
  };

  const handleDropdownChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    dispatch(showLoading());
    
    try {
      const values = { ...formData, editor: currentUser._id };
      await API.post(LEARNER_ENDPOINTS.add, values);
      
      enqueueSnackbar("✨ Learner added successfully!", { variant: "success" });
      setTimeout(() => navigate(0), 1500);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsSubmitting(false);
      dispatch(hideLoading());
    }
  };

  const fieldGroups = {
    general: [
      { type: "dropdown", name: "ofoCode", label: "Ofo Code", options: codes },
      { type: "dropdown", name: "sspNeeds", label: "SSP Needs", options: boolValue },
      { type: "dropdown", name: "pwd", label: "PWD", options: boolValue },
      { type: "dropdown", name: "race", label: "Race", options: race },
      { type: "dropdown", name: "gender", label: "Gender", options: gender },
      { type: "dropdown", name: "citizenship", label: "SA Citizenship", options: boolValue },
      { type: "input", name: "learnerName", label: "Learner Name" },
      { type: "input", name: "otherNames", label: "Other Names" },
      { type: "input", name: "surname", label: "Surname" },
      { type: "input", name: "idNumber", label: "ID Number" },
      { type: "input", name: "passportNumber", label: "Passport Number" },
      { type: "input", name: "municipality", label: "Municipality" },
      { type: "date", name: "dateOfBirth", label: "Date of Birth" }
    ],
    trade: [
      { type: "dropdown", name: "seta", label: "Skills Training", options: ceta },
      { type: "input", name: "knowledgeProvider", label: "Knowledge Provider" },
      { type: "input", name: "knowledgeAccreditation", label: "Knowledge Accreditation" },
      { type: "input", name: "practicalProvider", label: "Practical Provider" },
      { type: "input", name: "practicalAccreditation", label: "Practical Accreditation" },
      { type: "input", name: "leadEmployer", label: "Lead Employer" },
      { type: "input", name: "employerApprovalNumber", label: "Employer Approval Number" },
      { type: "input", name: "cancelationReason", label: "Cancellation Reason" },
      { type: "date", name: "agreementRegistrationDate", label: "Agreement Registration Date" },
      { type: "date", name: "agreementCancelationDate", label: "Agreement Cancellation Date" },
      { type: "date", name: "agreementCompletionDate", label: "Agreement Completion Date" }
    ],
    certification: [
      { type: "input", name: "tradeTestStages", label: "Trade Test Stages" },
      { type: "input", name: "notYetCompetentReason", label: "Not Yet Competent Reason" },
      { type: "input", name: "tradeTestCentre", label: "Trade Test Centre" },
      { type: "input", name: "tradeTestAccreditation", label: "Trade Test Accreditation" },
      { type: "input", name: "assessorName", label: "Assessor Name" },
      { type: "input", name: "assessorSurname", label: "Assessor Surname" },
      { type: "input", name: "assessorID", label: "Assessor ID" },
      { type: "input", name: "moderatorName", label: "Moderator Name" },
      { type: "input", name: "moderatorSurname", label: "Moderator Surname" },
      { type: "input", name: "moderatorID", label: "Moderator ID" },
      { type: "input", name: "certificationNumber", label: "Certification Number" },
      { type: "date", name: "certificationDate", label: "Certification Date" },
      { type: "date", name: "competentDate", label: "Competent Date" },
      { type: "date", name: "tradeTestDate", label: "Trade Test Date" }
    ]
  };


  const renderField = (field) => {
    switch (field.type) {
      case "dropdown":
        return (
          <ListboxDropdown
            items={field.options}
            name={field.label}
            selectedValue={formData[field.name]}
            onChange={(value) => handleDropdownChange(field.name, value)}
          />
        );
      case "date":
        return (
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
          <CustomDatePicker
            selectedDate={formData[field.name]}
            setSelectedDate={(date) => handleDateChange(field.name, date)}
            label={field.label}
          />
          </div>
        );
      default:
        return (
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
            <input
              type="text"
              name={field.name}
              value={formData[field.name]}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Form Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
            <h1 className="text-2xl font-bold text-center">Artisan Registration</h1>
            <div className="flex justify-center mt-4">
              <div className="flex space-x-8">
                {['general', 'trade', 'certification'].map((s, i) => (
                  <div key={s} className="flex flex-col items-center">
                    <div 
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${step === s ? 'bg-white text-green-600' : 'bg-green-400 text-white'}`}
                    >
                      {i + 1}
                    </div>
                    <span className="text-xs mt-1 capitalize">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: step === "general" ? 50 : step === "certification" ? -50 : 0 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: step === "general" ? -50 : step === "certification" ? 50 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {fieldGroups[step].map((field) => (
                    <div key={field.name}>
                      {renderField(field)}
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Form Navigation */}
            <div className="flex justify-between mt-8">
              {step !== "general" && (
                <button
                  onClick={() => setStep(step === "certification" ? "trade" : "general")}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 bg-red-500 hover:bg-red-600 transition-colors"
                >
                  Back
                </button>
              )}
              
              <div className="ml-auto">
                {step !== "certification" ? (
                  <button
                    onClick={() => setStep(step === "general" ? "trade" : "certification")}
                    className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={submit}
                    disabled={isSubmitting}
                    className={`px-6 py-2 rounded-md transition-colors ${isSubmitting ? 'bg-green-400' : 'bg-green-600 hover:bg-green-700'} text-white`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    ) : 'Submit'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ArtisanForm;