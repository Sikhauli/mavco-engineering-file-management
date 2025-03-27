import { useState, useEffect } from 'react'
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  API,
  LEARNER_ENDPOINTS,
  COMPANY_NAME,
  USER_TYPES,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { Card, Typography, Button } from "@material-tailwind/react";
import CustomDatePicker from "../../components/date-picker"
import ListboxDropdown from "../../components/customDropdown"
import 'react-datepicker/dist/react-datepicker.css';

import { codes, gender, race, boolState, boolValue, ceta } from "../../helpers/const_data"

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

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [step, setStep] = useState("general");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (name, date) => {
    setFormData({ ...formData, [name]: date });
  };

  const handleDropdownChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  console.log("formData :", formData)

    const submit = (e) => {
    e.preventDefault();
    dispatch(showLoading());
        const values = {
          ...formData, 
            editor: currentUser._id
        }
        API.post(LEARNER_ENDPOINTS.add, values)
        .then((response) => {
        enqueueSnackbar("Learner has been added successfully 😊!", {
            variant: "success",
        });        })
        .catch((error) =>
        enqueueSnackbar(getAxiosError(error), {
        variant: "error",
        })
        )
        .finally(() => {
        // setFormData({});
        // navigate(0)
        dispatch(hideLoading());
        })
    };


  return (
    <Card className="max-w-screen mx-auto shadow-lg p-6 rounded-lg bg-white">
      <Typography variant="h2" className="text-center mb-16">Artisan Form</Typography>
      
      {step === "general" && (
        <div className="grid grid-cols-3 gap-4">
          <div className="relative">
            <ListboxDropdown 
                items={codes}
                name="Ofo code"
                selectedValue={formData.ofoCode}
                onChange={(value) => handleDropdownChange("ofoCode", value)}
            />
          </div>
          <div className="relative">
            <ListboxDropdown 
                items={boolValue}
                name="Ssp Needs"
                selectedValue={formData.sspNeeds}
                onChange={(value) => handleDropdownChange("sspNeeds", value)}
            />
          </div>
          <div className="relative">
            <ListboxDropdown 
                items={boolValue} 
                name="Pwd"
                selectedValue={formData.pwd}
                onChange={(value) => handleDropdownChange("pwd", value)}
            />
          </div>
          <div className="relative">
            <ListboxDropdown 
                items={race}
                name="Race"
                selectedValue={formData.race}
                onChange={(value) => handleDropdownChange("race", value)}
            />
          </div>
          <div className="relative">
            <ListboxDropdown 
                items={gender} 
                name="Gender"
                selectedValue={formData.gender}
                onChange={(value) => handleDropdownChange("gender", value)} 
            />
          </div>
          <div className="relative">
            <ListboxDropdown 
                items={boolValue} 
                name="SA citizenship"
                selectedValue={formData.citizenship}
                onChange={(value) => handleDropdownChange("citizenship", value)} 
            />
          </div>
          {["learnerName", "otherNames", "surname", "idNumber", "passportNumber", "municipality"].map((key) => (
            <div key={key} className="relative">
              <label className="block mb-2 text-sm font-medium text-gray-900">{key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}</label>
              <input
                type="text"
                id={key}
                name={key}
                value={formData[key]}
                onChange={handleChange}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                placeholder={`Enter ${key.replace(/([A-Z])/g, " $1").toLowerCase()}`}
              />
            </div>
          ))}

          {/* Date Field */}
          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Date of Birth</label>
            <CustomDatePicker
              selectedDate={formData.dateOfBirth}
              setSelectedDate={(date) => handleDateChange('dateOfBirth', date)}
            />
          </div>
      
        </div>
      )}

      {step === "trade" && (
        <div className="grid grid-cols-3 gap-4">

            <div className="relative">
                <ListboxDropdown 
                    items={ceta} 
                    name="Skills training"
                    selectedValue={formData.seta}
                    onChange={(value) => handleDropdownChange("seta", value)}
                />
            </div>
          {["knowledgeProvider", "knowledgeAccreditation", "practicalProvider", "practicalAccreditation", "leadEmployer", "employerApprovalNumber", "cancelationReason"].map((key) => (
            <div key={key} className="relative">
              <label className="block mb-2 text-sm font-medium text-gray-900">{key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}</label>
              <input
                type="text"
                id={key}
                name={key}
                value={formData[key]}
                onChange={handleChange}
                placeholder={`Enter ${key.replace(/([A-Z])/g, " $1").toLowerCase()}`}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
              />
            </div>
          ))}

          {/* Date Fields */}
          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Agreement Registration Date</label>
            <CustomDatePicker
              selectedDate={formData.agreementRegistrationDate}
              setSelectedDate={(date) => handleDateChange('agreementRegistrationDate', date)}
            />
          </div>

          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Agreement Cancellation Date</label>
            <CustomDatePicker
              selectedDate={formData.agreementCancelationDate}
              setSelectedDate={(date) => handleDateChange('agreementCancelationDate', date)}
            />
          </div>
          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Agreement completion Date</label>
            <CustomDatePicker
              selectedDate={formData.agreementCompletionDate}
              setSelectedDate={(date) => handleDateChange('agreementCompletionDate', date)}
            />
          </div>
        </div>
      )}

      {step === "certification" && (
        <div className="grid grid-cols-3 gap-4">
        {["tradeTestStages", "notYetCompetentReason", "tradeTestCentre", "tradeTestAccreditation", "assessorName", "assessorSurname", "assessorID", "moderatorName", "moderatorSurname", "moderatorID", "certificationNumber"].map((key) => (
          <div key={key} className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">{key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())}</label>
            <input
              type="text"
              id={key}
              name={key}
              value={formData[key]}
              onChange={handleChange}
              placeholder={`Enter ${key.replace(/([A-Z])/g, " $1").toLowerCase()}`}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            />
          </div>
        ))}
          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Certification Date</label>
            <CustomDatePicker
              selectedDate={formData.certificationDate}
              setSelectedDate={(date) => handleDateChange('certificationDate', date)}
            />
          </div> 
          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Competent Date</label>
            <CustomDatePicker
              selectedDate={formData.competentDate}
              setSelectedDate={(date) => handleDateChange('competentDate', date)}
            />
          </div> 

          <div className="relative">
            <label className="block mb-2 text-sm font-medium text-gray-900">Trade Test Date</label>
            <CustomDatePicker
              selectedDate={formData.tradeTestDate}
              setSelectedDate={(date) => handleDateChange('tradeTestDate', date)}
            />
          </div> 
        </div>
       )}

      <div className="flex justify-center mt-6">
        {step === "general" && (
          <Button color="blue" className="px-6" onClick={() => setStep("trade")}>Next</Button>
        )}
        {step === "trade" && (
          <>
            <Button color="gray" className="px-6 mr-2" onClick={() => setStep("general")}>Back</Button>
            <Button color="blue" className="px-6" onClick={() => setStep("certification")}>Next</Button>
          </>
        )}
        {step === "certification" && (
          <>
            <Button color="gray" className="px-6 mr-2" onClick={() => setStep("trade")}>Back</Button>
            <Button color="green" className="px-6" onClick={(e) => submit(e)}>Submit</Button>
          </>
        )}
      </div>
    </Card>
  );
};

export default ArtisanForm;
