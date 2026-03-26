import { useState, useRef } from 'react';
import axios from 'axios';
import {
  API, 
  USER_ENDPOINTS,
  getAxiosError,
} from '../../../helpers/constants'

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";


const EmployeeModal = ({ category, data, onClose }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.value);

  // This ref will store our input values without causing re-renders
  const inputValues = useRef({});

  const handleChange = (e) => {
    // Store values in ref without triggering re-render
    inputValues.current[e.target.name] = e.target.value;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(showLoading());
    setError(null);

    try {
      let payload = {};

      // Use values from ref if they exist, otherwise fall back to original data
      const getValue = (name) => inputValues.current[name] ?? data[name];

      if (category === 'profile') {
        payload = {
          email: getValue('email'),
          jobTitle: getValue('jobTitle'),
          phoneNumber: getValue('phoneNumber'),
          department: getValue('department'),
          identityNumber: getValue('identityNumber')
        };
      } else if (category === 'address') {
        payload = {
          address: {
            street: getValue('street'),
            city: getValue('city'),
            province: getValue('province'),
            zipCode: getValue('zipCode')
          }
        };
      } else if (category === 'tax') {
        payload = {
          taxInformation: {
            taxNumber: getValue('taxNumber'),
          }
        };
      } else if (category === 'nextOfKin') {
        payload = {
          nextOfKin: {
            fullName: getValue('fullName'),
            relationship: getValue('relationship'),
            phoneNumber: getValue('phoneNumber'),
            email: getValue('email'),
            address: getValue('address')
          }
        };
      } else if (category === 'salary') {
        payload = {
          salary: {
            baseSalary: getValue('baseSalary'),
          }
        };
      } else if (category === 'banking') {
        payload = {
          bankingDetails: {
            bankName: getValue('bankName'),
            branchCode: getValue('branchCode'),
            bankAccountNumber: getValue('bankAccountNumber'),
          }
        };
      }
      await API.patch(`${USER_ENDPOINTS.update}${data._id}`, payload)
      enqueueSnackbar(`Successfully updated employee ${category}!`, {
        variant: "success",
      });
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), {
        variant: "error",
      })
    } finally {
      dispatch(hideLoading());
      onClose(true);
    }
  };

  const InputField = ({ label, name, type = 'text', defaultValue }) => (
    <div className="mb-4">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        id={name}
        defaultValue={defaultValue}
        onChange={handleChange}
        className="w-full px-3 py-2 border text-xs text-gray-500 border-gray-300 rounded-lg focus:ring-2 focus:transparent focus:border-transparent transition-all"
        required
      />
    </div>
   );
  const renderContent = () => {
    switch(category) {
      case 'profile':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Profile Information</h3>
            <InputField label="Email" name="email" type="email" defaultValue={data.email} />
            <InputField label="Job Title" name="jobTitle" defaultValue={data.jobTitle} />
            <InputField label="Phone" name="phoneNumber" defaultValue={data.phoneNumber} />
            <InputField label="Department" name="department" defaultValue={data.department} />
            <InputField label="identityNumber" name="identityNumber" defaultValue={data.identityNumber} /> 
          </div>
        );
      case 'address':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Address Information</h3>
            <InputField label="Street" name="street" defaultValue={data.address?.street} />
            <InputField label="City" name="city" defaultValue={data.address?.city} />
            <InputField label="Province" name="province" defaultValue={data.address?.province} />
            <InputField label="Zip Code" name="zipCode" defaultValue={data.address?.zipCode} />
          </div>
        );
      case 'nextOfKin':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Next of Kin Information</h3>
            <InputField 
              label="Full Name" 
              name="fullName" 
              defaultValue={data?.nextOfKin?.fullName} 
            />
            <InputField 
              label="Relationship" 
              name="relationship" 
              defaultValue={data?.nextOfKin?.relationship} 
              placeholder="e.g., Spouse, Parent, Sibling"
            />
            <InputField 
              label="Phone Number" 
              name="phoneNumber" 
              defaultValue={data?.nextOfKin?.phoneNumber} 
              type="tel"
            />
            <InputField 
              label="Email" 
              name="email" 
              defaultValue={data?.nextOfKin?.email} 
              type="email"
            />
          </div>
        );
      case 'tax':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Tax Information</h3>
            <InputField label="Tax Number" name="taxNumber" defaultValue={data.taxInformation?.taxNumber} />
          </div>
        );
      case 'salary':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Salary Information</h3>
            <InputField label="Base Salary" name="baseSalary" defaultValue={data.salary?.baseSalary} />
          </div>
        );
      case 'banking':
        return (
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Banking Details</h3>
            <InputField
              label="Bank Name"
              name="bankName"
              defaultValue={data.bankingDetails?.bankName}
            />
            <InputField
              label="Branch Code"
              name="branchCode"
              defaultValue={data.bankingDetails?.branchCode}
            />
            <InputField
              label="Account Number"
              name="bankAccountNumber"
              defaultValue={data.bankingDetails?.bankAccountNumber}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-opacity-30 backdrop-blur-sm"
        onClick={() => onClose(false)}
      />
      
      <form onSubmit={handleSubmit} className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden z-10">
        <div className="p-6">
          {renderContent()}
          
          {error && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded">
              {error}
            </div>
          )}
          
          <div className="mt-6 flex justify-end space-x-3">
            <button 
              type="button"
              onClick={() => onClose(false)}
              disabled={isLoading}
              className="px-4 py-2 border border-gray-300 text-red-500 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EmployeeModal;