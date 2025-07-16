import React, { useState, useEffect } from 'react';
import SettingsSidebar from '../../../components/payrollSettings/SettingsSidebar';
import GeneralSettings from '../../../components/payrollSettings/GeneralSettings';
import PaymentSettings from '../../../components/payrollSettings/PaymentSettings';
import TaxSettings from '../../../components/payrollSettings/TaxSettings';
import CompensationSettings from '../../../components/payrollSettings/CompensationSettings';
import DeductionsSettings from '../../../components/payrollSettings/DeductionsSettings';
import EmployeeAccessSettings from '../../../components/payrollSettings/EmployeeAccessSettings';
import AdvancedSettings from '../../../components/payrollSettings/AdvancedSettings';

// Hooks
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  PAYROLL_ENDPOINTS,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";

const SettingsPanel = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [companySettings, setCompanySettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();


  useEffect(() => {
    API.get(PAYROLL_ENDPOINTS.settings)        
      .then((response) => {
        setCompanySettings(prev => ({
          ...prev,
          ...response.data,
          name: typeof response.data.name === 'string' ? response.data.name : '',
          paymentSettings: {
            ...prev.paymentSettings,
            ...(response.data.paymentSettings || {})
          },
          taxSettings: {
            ...prev.taxSettings,
            ...(response.data.taxSettings || {})
          },
          compensationSettings: {
            ...prev.compensationSettings,
            ...(response.data.compensationSettings || {})
          },
          deductionsSettings: {
            ...prev.deductionsSettings,
            ...(response.data.deductionsSettings || {})
          },
          employeeAccessSettings: {
            ...prev.employeeAccessSettings,
            ...(response.data.employeeAccessSettings || {})
          },
          advancedSettings: {
            ...prev.advancedSettings,
            ...(response.data.advancedSettings || {})
          }
        }));
      })
      .catch((error) =>
          enqueueSnackbar(getAxiosError(error), {
            variant: "error",
          }
        )
      )
      .finally(() => {
          dispatch(hideLoading());
        }
      )
  }, []);

  const handleTopLevelInputChange = (field, value) => {
    setCompanySettings(prev => ({
      ...prev,
      [field]: value
    }));
  };
      
  const handleInputChange = (section, field, value) => {
    setCompanySettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleBankDetailsChange = (field, value) => {
    setCompanySettings(prev => ({
      ...prev,
      paymentSettings: {
        ...prev.paymentSettings,
        bankDetails: {
          ...prev.paymentSettings.bankDetails,
          [field]: value
        }
      }
    }));
  };

  const handleSaveSettings = () => {
    dispatch(showLoading());
    const updated = {
      ...companySettings, 
      createdBy : currentUser._id
    }

    API.patch(PAYROLL_ENDPOINTS.update_settings, updated)
      .then(() => {
        enqueueSnackbar(`'Settings saved successfully!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
          onTopLevelInputChange={handleTopLevelInputChange}
        />;
      case 'payment':
        return <PaymentSettings 
          settings={companySettings} 
          onInputChange={handleInputChange}
          onBankDetailsChange={handleBankDetailsChange}
        />;
      case 'tax':
        return <TaxSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
      case 'compensation':
        return <CompensationSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
      case 'deductions':
        return <DeductionsSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
      case 'access':
        return <EmployeeAccessSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
      case 'advanced':
        return <AdvancedSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
      default:
        return <GeneralSettings 
          settings={companySettings} 
          onInputChange={handleInputChange} 
        />;
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      <SettingsSidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
      
      <div className="flex-1 p-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          {renderActiveTab()}
          
          <div className="pt-6 mt-6 border-t flex justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className={`px-6 py-2 text-xs bg-green-500 text-white font-medium rounded-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
             <span className='text-xs'>
                {isSaving ? 'Saving...' : 'Save Settings'}
            </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;