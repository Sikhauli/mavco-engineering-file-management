// import React, { useState } from "react";
// import { useSelector } from "react-redux";
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { API } from "../../helpers/constants";

// // Fetch company settings
// const fetchCompanySettings = async (companyId) => {
//   const response = await API.get(`/companies/${companyId}`);
//   return response.company;
// };

// // Save company settings
// const saveCompanySettings = async ({ companyId, settings }) => {
//   const response = await API.put(`/companies/${companyId}`, settings);
//   return response;
// };

// // Fetch company's risk history
// const fetchRiskHistory = async (companyId) => {
//   const response = await API.get(`/companies/${companyId}/risk-history`);
//   return response.riskHistory || [];
// };

// // Fetch company statistics
// const fetchCompanyStats = async (companyId) => {
//   const response = await API.get(`/companies/${companyId}/stats`);
//   return response.stats;
// };

// // Update risk settings for a company
// const updateRiskSettings = async ({ companyId, fraudDetection }) => {
//   const response = await API.put(`/companies/${companyId}/risk-settings`, { fraudDetection });
//   return response;
// };

// // Utility function to clean company data for updates
// const cleanCompanyDataForUpdate = (companyData) => {
//   const {
//     _id,
//     createdAt,
//     updatedAt,
//     __v,
//     riskScore,
//     riskLevel,
//     lastRiskAssessment,
//     riskHistory,
//     isActive,
//     createdBy,
//     transactionStats,
//     ...cleanData
//   } = companyData;
  
//   return cleanData;
// };

// // Enhanced Input Component
// const InputField = ({
//   label,
//   id,
//   value,
//   onChange,
//   disabled = false,
//   type = "text",
//   step,
//   min,
//   max,
//   className = "",
//   error = false,
//   helperText = ""
// }) => (
//   <div className="flex flex-col space-y-1">
//     <label htmlFor={id} className="text-xs font-medium text-gray-600 uppercase tracking-wide">
//       {label}
//     </label>
//     <input
//       id={id}
//       type={type}
//       value={value || ""}
//       onChange={onChange}
//       disabled={disabled}
//       step={step}
//       min={min}
//       max={max}
//       className={`
//         px-3 py-1.5 rounded border bg-white text-gray-600 text-xs
//         transition-all duration-150
//         ${disabled
//           ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
//           : error
//           ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
//           : "border-gray-300 hover:border-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
//         }
//         ${className}
//       `}
//     />
//     {helperText && (
//       <p className={`text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>
//         {helperText}
//       </p>
//     )}
//   </div>
// );

// // Select Field Component
// const SelectField = ({ label, id, value, onChange, disabled = false, options, error = false }) => (
//   <div className="flex flex-col space-y-1">
//     <label htmlFor={id} className="text-xs font-medium text-gray-600 uppercase tracking-wide">
//       {label}
//     </label>
//     <select
//       id={id}
//       value={value || ""}
//       onChange={onChange}
//       disabled={disabled}
//       className={`
//         px-3 py-1.5 rounded border bg-white text-gray-600 text-xs
//         ${disabled
//           ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
//           : error
//           ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
//           : "border-gray-300 hover:border-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
//         }
//       `}
//     >
//       {options.map(option => (
//         <option key={option.value} value={option.value}>
//           {option.label}
//         </option>
//       ))}
//     </select>
//   </div>
// );

// // Risk Level Badge Component
// const RiskBadge = ({ level }) => {
//   const colors = {
//     low: "bg-green-100 text-green-800 border-green-200",
//     medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
//     high: "bg-orange-100 text-orange-800 border-orange-200",
//     critical: "bg-red-100 text-red-800 border-red-200"
//   };
  
//   return (
//     <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colors[level] || colors.low}`}>
//       {level?.toUpperCase()}
//     </span>
//   );
// };

// // Toast Notification Component
// const Toast = ({ message, type = 'success', onClose }) => (
//   <div className={`fixed top-4 right-4 p-4 rounded-lg border shadow-lg z-50 max-w-sm ${
//     type === 'success' 
//       ? 'bg-green-50 border-green-200 text-green-800' 
//       : 'bg-red-50 border-red-200 text-red-800'
//   }`}>
//     <div className="flex justify-between items-center">
//       <span className="text-sm font-medium">{message}</span>
//       <button 
//         onClick={onClose}
//         className="ml-4 text-gray-500 hover:text-gray-700"
//       >
//         ×
//       </button>
//     </div>
//   </div>
// );

// const CompanySettingsUI = () => {
//   const [isEditing, setIsEditing] = useState(false);
//   const [toast, setToast] = useState(null);
//   const [errors, setErrors] = useState({});
//   const [settings, setSettings] = useState(null);
  
//   const currentUser = useSelector((state) => state.user.value);
//   const queryClient = useQueryClient();

//   // React Query hooks
//   // Fetch company settings
//   const { data: companyData, isLoading, error } = useQuery({
//     queryKey: ['companySettings', currentUser?.company],
//     queryFn: () => fetchCompanySettings(currentUser?.company),
//     onSuccess: (data) => {
//       setSettings(data);
//     },
//     enabled: !!currentUser?.company,
//   });

//   // Fetch risk history
//   const { data: riskHistory = [] } = useQuery({
//     queryKey: ['riskHistory', currentUser?.company],
//     queryFn: () => fetchRiskHistory(currentUser?.company),
//     enabled: !!currentUser?.company,
//   });

//   // Fetch company statistics
//   const { data: companyStats } = useQuery({
//     queryKey: ['companyStats', currentUser?.company],
//     queryFn: () => fetchCompanyStats(currentUser?.company),
//     enabled: !!currentUser?.company,
//   });

//   // Mutation to save company settings
//   const saveSettingsMutation = useMutation({
//     mutationFn: saveCompanySettings,
//     onSuccess: () => {
//       queryClient.invalidateQueries(['companySettings', currentUser?.company]);
//       queryClient.invalidateQueries(['companyStats', currentUser?.company]);
//       setIsEditing(false);
//       showToast('Company settings updated successfully');
//     },
//     onError: (error) => {
//       showToast(error.message, 'error');
//     },
//   });

//   // Mutation to update risk settings
//   const updateRiskSettingsMutation = useMutation({
//     mutationFn: updateRiskSettings,
//     onSuccess: () => {
//       queryClient.invalidateQueries(['companySettings', currentUser?.company]);
//       showToast('Risk settings updated successfully');
//     },
//     onError: (error) => {
//       showToast(error.message, 'error');
//     },
//   });

//   const showToast = (message, type = 'success') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 5000);
//   };

//   const handleChange = (e, section, field) => {
//     const value = e.target.type === "checkbox" ? e.target.checked : 
//                  e.target.type === "number" ? parseFloat(e.target.value) : 
//                  e.target.value;

//     // Clear errors when user makes changes
//     if (errors[field]) {
//       setErrors(prev => ({ ...prev, [field]: null }));
//     }

//     setSettings((prev) => {
//       if (section) {
//         return {
//           ...prev,
//           [section]: { ...prev[section], [field]: value },
//         };
//       }
//       return { ...prev, [field]: value };
//     });
//   };

//   const handleNestedChange = (e, s1, s2, field) => {
//     const value = e.target.type === "checkbox" ? e.target.checked : 
//                  e.target.type === "number" ? parseFloat(e.target.value) : 
//                  e.target.value;

//     setSettings((prev) => ({
//       ...prev,
//       [s1]: {
//         ...prev[s1],
//         [s2]: { ...prev[s1][s2], [field]: value },
//       },
//     }));
//   };

//   const validateSettings = () => {
//     const newErrors = {};

//     if (!settings?.name?.trim()) {
//       newErrors.name = "Company name is required";
//     }

//     if (!settings?.legalName?.trim()) {
//       newErrors.legalName = "Legal name is required";
//     }

//     if (!settings?.taxNumber?.trim()) {
//       newErrors.taxNumber = "Tax number is required";
//     }

//     if (settings?.payrollSettings?.payDay < 1 || settings?.payrollSettings?.payDay > 31) {
//       newErrors.payDay = "Pay day must be between 1 and 31";
//     }

//     if (settings?.payrollSettings?.overtimeRate < 1.0 || settings?.payrollSettings?.overtimeRate > 3.0) {
//       newErrors.overtimeRate = "Overtime rate must be between 1.0 and 3.0";
//     }

//     // Bank details validation
//     if (!settings?.bankDetails?.bankName?.trim()) {
//       newErrors.bankName = "Bank name is required";
//     }

//     if (!settings?.bankDetails?.accountNumber?.trim()) {
//       newErrors.accountNumber = "Account number is required";
//     }

//     if (!settings?.bankDetails?.branchCode?.trim()) {
//       newErrors.branchCode = "Branch code is required";
//     }

//     if (!settings?.bankDetails?.accountType?.trim()) {
//       newErrors.accountType = "Account type is required";
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (!validateSettings()) {
//       showToast("Please fix validation errors", 'error');
//       return;
//     }

//     const cleanSettings = cleanCompanyDataForUpdate(settings);
//     saveSettingsMutation.mutate({
//       companyId: currentUser?.company,
//       settings: cleanSettings
//     });
//   };

//   const handleRiskSettingsUpdate = async (newFraudDetection) => {
//     updateRiskSettingsMutation.mutate({
//       companyId: currentUser?.company,
//       fraudDetection: newFraudDetection
//     });
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-600 border-t-transparent"></div>
//         <span className="ml-2 text-xs text-gray-600">Loading company settings...</span>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="text-center py-8">
//         <p className="text-xs text-red-600">{error.message || "Failed to load settings."}</p>
//         <button 
//           onClick={() => queryClient.refetchQueries(['companySettings', currentUser?.company])}
//           className="mt-2 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border transition-colors"
//         >
//           Retry
//         </button>
//       </div>
//     );
//   }

//   if (!settings) {
//     return null;
//   }

//   return (
//     <div className="max-w-6xl mx-auto p-4 space-y-6">
//       {/* Toast Notifications */}
//       {toast && (
//         <Toast 
//           message={toast.message} 
//           type={toast.type} 
//           onClose={() => setToast(null)} 
//         />
//       )}

//       {/* Header with Enhanced Risk Overview */}
//       <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//         <div className="flex justify-between items-start mb-4">
//           <div>
//             <h1 className="text-lg font-semibold text-gray-900">{settings.name}</h1>
//             <p className="text-xs text-gray-600 mt-1">
//               {settings.legalName} • {settings.taxNumber} • {settings.country}
//             </p>
//             {companyStats && (
//               <p className="text-xs text-gray-500 mt-1">
//                 {companyStats.employeeCount} employees • {companyStats.payrunCount} payruns
//               </p>
//             )}
//           </div>
          
//           <div className="flex items-center space-x-3">
//             <div className="text-right">
//               <div className="text-xs text-gray-600 uppercase tracking-wide">Risk Level</div>
//               <RiskBadge level={settings.riskLevel} />
//             </div>
            
//             {!isEditing ? (
//               <button
//                 onClick={() => setIsEditing(true)}
//                 className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded border border-green-700 hover:bg-green-700 active:scale-95 transition-all"
//               >
//                 Edit Settings
//               </button>
//             ) : (
//               <div className="flex space-x-2">
//                 <button
//                   onClick={() => {
//                     setIsEditing(false);
//                     setErrors({});
//                     setSettings(companyData); // Reset to original data
//                   }}
//                   className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-medium rounded border border-gray-300 hover:bg-gray-200 transition-colors"
//                   disabled={saveSettingsMutation.isLoading}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleSubmit}
//                   disabled={saveSettingsMutation.isLoading}
//                   className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded border border-green-700 hover:bg-green-700 disabled:opacity-50 flex items-center transition-colors"
//                 >
//                   {saveSettingsMutation.isLoading ? (
//                     <>
//                       <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent mr-1"></div>
//                       Saving...
//                     </>
//                   ) : (
//                     "Save Changes"
//                   )}
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Enhanced Quick Stats */}
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
//           <div className="text-center p-3 bg-gray-50 rounded border">
//             <div className="text-gray-600">Current Score</div>
//             <div className="font-semibold text-gray-900 text-sm">
//               {((settings.riskScore || 0) * 100).toFixed(1)}%
//             </div>
//           </div>
//           <div className="text-center p-3 bg-gray-50 rounded border">
//             <div className="text-gray-600">Threshold</div>
//             <div className="font-semibold text-gray-900 text-sm">
//               {((settings.payrollSettings?.fraudDetection?.riskThreshold || 0.8) * 100).toFixed(0)}%
//             </div>
//           </div>
//           <div className="text-center p-3 bg-gray-50 rounded border">
//             <div className="text-gray-600">Daily Limit</div>
//             <div className="font-semibold text-gray-900 text-sm">
//               R {(settings.payrollSettings?.fraudDetection?.maxDailyAmount || 0).toLocaleString()}
//             </div>
//           </div>
//           <div className="text-center p-3 bg-gray-50 rounded border">
//             <div className="text-gray-600">Detection</div>
//             <div className="font-semibold text-gray-900 text-xs">
//               {settings.payrollSettings?.fraudDetection?.enabled ? "🟢 Active" : "🔴 Inactive"}
//             </div>
//           </div>
//         </div>

//         {/* Financial Stats */}
//         {companyStats?.financial && (
//           <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t text-xs">
//             <div className="text-center">
//               <div className="text-gray-600">Total Processed</div>
//               <div className="font-semibold text-gray-900">
//                 R {companyStats.financial.totalProcessed?.toLocaleString() || '0'}
//               </div>
//             </div>
//             <div className="text-center">
//               <div className="text-gray-600">Avg Payrun</div>
//               <div className="font-semibold text-gray-900">
//                 R {Math.round(companyStats.financial.averagePayrun || 0)?.toLocaleString()}
//               </div>
//             </div>
//             <div className="text-center">
//               <div className="text-gray-600">Completed</div>
//               <div className="font-semibold text-gray-900">
//                 {companyStats.financial.completedPayruns || 0} payruns
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       <div className="grid lg:grid-cols-3 gap-6">
//         {/* Main Settings Column */}
//         <div className="lg:col-span-2 space-y-4">
//           {/* Company Information */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Company Information</h2>
//             <div className="grid md:grid-cols-2 gap-3">
//               <InputField 
//                 label="Company Name" 
//                 id="name" 
//                 value={settings.name} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, null, "name")}
//                 error={errors.name}
//                 helperText={errors.name}
//               />
//               <InputField 
//                 label="Legal Name" 
//                 id="legalName" 
//                 value={settings.legalName} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, null, "legalName")}
//                 error={errors.legalName}
//                 helperText={errors.legalName}
//               />
//               <InputField 
//                 label="Tax Number" 
//                 id="taxNumber" 
//                 value={settings.taxNumber} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, null, "taxNumber")}
//                 error={errors.taxNumber}
//                 helperText={errors.taxNumber}
//               />
//               <InputField 
//                 label="UIF Number" 
//                 id="uifNumber" 
//                 value={settings.uifNumber} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, null, "uifNumber")}
//               />
//               <InputField 
//                 label="SDL Number" 
//                 id="sdlNumber" 
//                 value={settings.sdlNumber} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, null, "sdlNumber")}
//               />
//               <InputField 
//                 label="Country" 
//                 id="country" 
//                 value={settings.country} 
//                 disabled={true}
//               />
//             </div>
//           </div>

//           {/* Contact & Address */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Contact & Address</h2>
//             <div className="grid md:grid-cols-2 gap-3">
//               <InputField 
//                 label="Email" 
//                 id="email" 
//                 type="email" 
//                 value={settings.contact?.email} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "contact", "email")}
//               />
//               <InputField 
//                 label="Phone" 
//                 id="phone" 
//                 type="tel" 
//                 value={settings.contact?.phone} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "contact", "phone")}
//               />
//               <InputField 
//                 label="Street" 
//                 id="street" 
//                 value={settings.address?.street} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "address", "street")}
//               />
//               <InputField 
//                 label="City" 
//                 id="city" 
//                 value={settings.address?.city} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "address", "city")}
//               />
//               <InputField 
//                 label="Province" 
//                 id="province" 
//                 value={settings.address?.province} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "address", "province")}
//               />
//               <InputField 
//                 label="Postal Code" 
//                 id="postalCode" 
//                 value={settings.address?.postalCode} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "address", "postalCode")}
//               />
//             </div>
//           </div>

//           {/* Bank Details */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Bank Details</h2>
//             <div className="grid md:grid-cols-2 gap-3">
//               <InputField 
//                 label="Bank Name" 
//                 id="bankName" 
//                 value={settings.bankDetails?.bankName} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "bankDetails", "bankName")}
//                 error={errors.bankName}
//                 helperText={errors.bankName}
//               />
//               <InputField 
//                 label="Account Number" 
//                 id="accountNumber" 
//                 value={settings.bankDetails?.accountNumber} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "bankDetails", "accountNumber")}
//                 error={errors.accountNumber}
//                 helperText={errors.accountNumber}
//               />
//               <InputField 
//                 label="Branch Code" 
//                 id="branchCode" 
//                 value={settings.bankDetails?.branchCode} 
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "bankDetails", "branchCode")}
//                 error={errors.branchCode}
//                 helperText={errors.branchCode}
//               />
//               <SelectField
//                 label="Account Type"
//                 id="accountType"
//                 value={settings.bankDetails?.accountType}
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "bankDetails", "accountType")}
//                 error={errors.accountType}
//                 options={[
//                   { value: '', label: 'Select Account Type' },
//                   { value: 'savings', label: 'Savings' },
//                   { value: 'cheque', label: 'Cheque' },
//                   { value: 'transmission', label: 'Transmission' },
//                   { value: 'business', label: 'Business' }
//                 ]}
//               />
//             </div>
//           </div>

//           {/* Payroll Settings */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Payroll Settings</h2>
//             <div className="grid md:grid-cols-3 gap-3">
//               <SelectField
//                 label="Pay Frequency"
//                 id="payFrequency"
//                 value={settings.payrollSettings?.payFrequency}
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "payrollSettings", "payFrequency")}
//                 options={[
//                   { value: 'weekly', label: 'Weekly' },
//                   { value: 'bi-weekly', label: 'Bi-weekly' },
//                   { value: 'monthly', label: 'Monthly' }
//                 ]}
//               />

//               <InputField
//                 label="Pay Day"
//                 id="payDay"
//                 type="number"
//                 min="1"
//                 max="31"
//                 value={settings.payrollSettings?.payDay}
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "payrollSettings", "payDay")}
//                 error={errors.payDay}
//                 helperText={errors.payDay}
//               />

//               <InputField
//                 label="Overtime Rate"
//                 id="overtimeRate"
//                 type="number"
//                 step="0.1"
//                 min="1.0"
//                 max="3.0"
//                 value={settings.payrollSettings?.overtimeRate}
//                 disabled={!isEditing}
//                 onChange={(e) => handleChange(e, "payrollSettings", "overtimeRate")}
//                 error={errors.overtimeRate}
//                 helperText={errors.overtimeRate}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Sidebar Column */}
//         <div className="space-y-4">
//           {/* Fraud Detection Settings */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Fraud Detection</h2>
            
//             <div className="space-y-3">
//               <label className="flex items-center justify-between">
//                 <span className="text-xs font-medium text-gray-700">Enable Detection</span>
//                 <input
//                   type="checkbox"
//                   checked={settings.payrollSettings?.fraudDetection?.enabled || false}
//                   disabled={!isEditing}
//                   onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "enabled")}
//                   className="h-3.5 w-3.5 rounded border-gray-300 text-green-600 focus:ring-green-500"
//                 />
//               </label>

//               {settings.payrollSettings?.fraudDetection?.enabled && (
//                 <div className="space-y-3 pt-2 border-t">
//                   <InputField
//                     label="Max Daily Amount (ZAR)"
//                     id="maxDailyAmount"
//                     type="number"
//                     value={settings.payrollSettings.fraudDetection.maxDailyAmount}
//                     disabled={!isEditing}
//                     onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "maxDailyAmount")}
//                   />

//                   <InputField
//                     label="Risk Threshold"
//                     id="riskThreshold"
//                     type="number"
//                     step="0.1"
//                     min="0.1"
//                     max="1.0"
//                     value={settings.payrollSettings.fraudDetection.riskThreshold}
//                     disabled={!isEditing}
//                     onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "riskThreshold")}
//                   />

//                   <label className="flex items-center justify-between">
//                     <span className="text-xs font-medium text-gray-700">Allow Foreign IPs</span>
//                     <input
//                       type="checkbox"
//                       disabled={!isEditing}
//                       checked={settings.payrollSettings.fraudDetection.allowForeignIP}
//                       onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "allowForeignIP")}
//                       className="h-3.5 w-3.5 rounded text-green-600 focus:ring-green-500"
//                     />
//                   </label>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Recent Risk History */}
//           <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
//             <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Recent Risk Events</h2>
//             <div className="space-y-2 max-h-60 overflow-y-auto">
//               {riskHistory?.slice(0, 5).map((event, index) => (
//                 <div key={index} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
//                   <div className="flex-1 min-w-0">
//                     <div className="text-xs text-gray-900 truncate">{event.reason}</div>
//                     <div className="text-xs text-gray-500">
//                       {new Date(event.timestamp).toLocaleDateString()}
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="text-xs font-medium text-gray-900">{(event.score * 100).toFixed(1)}%</div>
//                     <RiskBadge level={
//                       event.score > 0.8 ? 'critical' : 
//                       event.score > 0.6 ? 'high' : 
//                       event.score > 0.3 ? 'medium' : 'low'
//                     } />
//                   </div>
//                 </div>
//               ))}
//               {riskHistory.length === 0 && (
//                 <div className="text-center py-4 text-xs text-gray-500">
//                   No risk events recorded
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CompanySettingsUI;


















import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Correct API import
import { API } from "../../helpers/constants";

// Fetch company settings
const fetchCompanySettings = async (companyId) => {
  if (!companyId) throw new Error("Company ID is required");
  const response = await API.get(`/companies/${companyId}`);
  return response.data?.company || response.company || response;
};

// Save company settings
const saveCompanySettings = async ({ companyId, settings }) => {
  const response = await API.put(`/companies/${companyId}`, settings);
  return response.data || response;
};

// Fetch company's risk history
const fetchRiskHistory = async (companyId) => {
  const response = await API.get(`/companies/${companyId}/risk-history`);
  return response.data?.riskHistory || response.riskHistory || [];
};

// Fetch company statistics
const fetchCompanyStats = async (companyId) => {
  const response = await API.get(`/companies/${companyId}/stats`);
  return response.data?.stats || response.stats || {};
};

// Update risk settings for a company
const updateRiskSettings = async ({ companyId, fraudDetection }) => {
  const response = await API.put(`/companies/${companyId}/risk-settings`, { fraudDetection });
  return response.data || response;
};

// Utility function to clean company data for updates
const cleanCompanyDataForUpdate = (companyData) => {
  if (!companyData) return {};
  
  const {
    _id,
    createdAt,
    updatedAt,
    __v,
    riskScore,
    riskLevel,
    lastRiskAssessment,
    riskHistory,
    isActive,
    createdBy,
    transactionStats,
    ...cleanData
  } = companyData;
  
  return cleanData;
};

// Enhanced Input Component
const InputField = ({
  label,
  id,
  value,
  onChange,
  disabled = false,
  type = "text",
  step,
  min,
  max,
  className = "",
  error = false,
  helperText = ""
}) => (
  <div className="flex flex-col space-y-1">
    <label htmlFor={id} className="text-xs font-medium text-gray-600 uppercase tracking-wide">
      {label}
    </label>
    <input
      id={id}
      type={type}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      step={step}
      min={min}
      max={max}
      className={`
        px-3 py-1.5 rounded border bg-white text-gray-600 text-xs
        transition-all duration-150
        ${disabled
          ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
          : error
          ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
          : "border-gray-300 hover:border-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
        }
        ${className}
      `}
    />
    {helperText && (
      <p className={`text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>
        {helperText}
      </p>
    )}
  </div>
);

// Select Field Component
const SelectField = ({ label, id, value, onChange, disabled = false, options, error = false }) => (
  <div className="flex flex-col space-y-1">
    <label htmlFor={id} className="text-xs font-medium text-gray-600 uppercase tracking-wide">
      {label}
    </label>
    <select
      id={id}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      className={`
        px-3 py-1.5 rounded border bg-white text-gray-600 text-xs
        ${disabled
          ? "bg-gray-50 cursor-not-allowed text-gray-500 border-gray-200"
          : error
          ? "border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500"
          : "border-gray-300 hover:border-gray-400 focus:border-green-500 focus:ring-1 focus:ring-green-500"
        }
      `}
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

// Risk Level Badge Component
const RiskBadge = ({ level }) => {
  const colors = {
    low: "bg-green-100 text-green-800 border-green-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    critical: "bg-red-100 text-red-800 border-red-200"
  };
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colors[level] || colors.low}`}>
      {level?.toUpperCase()}
    </span>
  );
};

// Toast Notification Component
const Toast = ({ message, type = 'success', onClose }) => (
  <div className={`fixed top-4 right-4 p-4 rounded-lg border shadow-lg z-50 max-w-sm ${
    type === 'success' 
      ? 'bg-green-50 border-green-200 text-green-800' 
      : 'bg-red-50 border-red-200 text-red-800'
  }`}>
    <div className="flex justify-between items-center">
      <span className="text-sm font-medium">{message}</span>
      <button 
        onClick={onClose}
        className="ml-4 text-gray-500 hover:text-gray-700"
      >
        ×
      </button>
    </div>
  </div>
);

const CompanySettingsUI = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState({});
  const [settings, setSettings] = useState(null);
  
  const currentUser = useSelector((state) => state.user.value);
  const queryClient = useQueryClient();

  // React Query hooks
  // Fetch company settings
  const { data: companyData, isLoading, error, refetch } = useQuery({
    queryKey: ['companySettings', currentUser?.company],
    queryFn: () => fetchCompanySettings(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Update local state when companyData changes
  useEffect(() => {
    if (companyData && !isEditing) {
      setSettings(companyData);
    }
  }, [companyData, isEditing]);

  // Fetch risk history
  const { data: riskHistory = [] } = useQuery({
    queryKey: ['riskHistory', currentUser?.company],
    queryFn: () => fetchRiskHistory(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Fetch company statistics
  const { data: companyStats } = useQuery({
    queryKey: ['companyStats', currentUser?.company],
    queryFn: () => fetchCompanyStats(currentUser?.company),
    enabled: !!currentUser?.company,
  });

  // Mutation to save company settings
  const saveSettingsMutation = useMutation({
    mutationFn: saveCompanySettings,
    onSuccess: () => {
      queryClient.invalidateQueries(['companySettings', currentUser?.company]);
      queryClient.invalidateQueries(['companyStats', currentUser?.company]);
      setIsEditing(false);
      setErrors({});
      showToast('Company settings updated successfully');
      // Refetch to get updated data
      refetch();
    },
    onError: (error) => {
      showToast(error.message || 'Failed to update settings', 'error');
    },
  });

  // Mutation to update risk settings
  const updateRiskSettingsMutation = useMutation({
    mutationFn: updateRiskSettings,
    onSuccess: () => {
      queryClient.invalidateQueries(['companySettings', currentUser?.company]);
      showToast('Risk settings updated successfully');
    },
    onError: (error) => {
      showToast(error.message || 'Failed to update risk settings', 'error');
    },
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleChange = (e, section, field) => {
    let value;
    if (e.target.type === "checkbox") {
      value = e.target.checked;
    } else if (e.target.type === "number") {
      value = e.target.value === "" ? "" : parseFloat(e.target.value);
    } else {
      value = e.target.value;
    }

    // Clear errors when user makes changes
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }

    setSettings((prev) => {
      if (!prev) return prev;
      
      if (section) {
        return {
          ...prev,
          [section]: { 
            ...prev[section], 
            [field]: value 
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleNestedChange = (e, s1, s2, field) => {
    let value;
    if (e.target.type === "checkbox") {
      value = e.target.checked;
    } else if (e.target.type === "number") {
      value = e.target.value === "" ? "" : parseFloat(e.target.value);
    } else {
      value = e.target.value;
    }

    setSettings((prev) => ({
      ...prev,
      [s1]: {
        ...prev[s1],
        [s2]: { ...prev[s1][s2], [field]: value },
      },
    }));
  };

  const validateSettings = () => {
    if (!settings) return false;
    
    const newErrors = {};

    if (!settings?.name?.trim()) {
      newErrors.name = "Company name is required";
    }

    if (!settings?.legalName?.trim()) {
      newErrors.legalName = "Legal name is required";
    }

    if (!settings?.taxNumber?.trim()) {
      newErrors.taxNumber = "Tax number is required";
    }

    if (settings?.payrollSettings?.payDay) {
      const payDay = parseInt(settings.payrollSettings.payDay);
      if (isNaN(payDay) || payDay < 1 || payDay > 31) {
        newErrors.payDay = "Pay day must be between 1 and 31";
      }
    }

    if (settings?.payrollSettings?.overtimeRate) {
      const overtimeRate = parseFloat(settings.payrollSettings.overtimeRate);
      if (isNaN(overtimeRate) || overtimeRate < 1.0 || overtimeRate > 3.0) {
        newErrors.overtimeRate = "Overtime rate must be between 1.0 and 3.0";
      }
    }

    // Bank details validation
    if (!settings?.bankDetails?.bankName?.trim()) {
      newErrors.bankName = "Bank name is required";
    }

    if (!settings?.bankDetails?.accountNumber?.trim()) {
      newErrors.accountNumber = "Account number is required";
    }

    if (!settings?.bankDetails?.branchCode?.trim()) {
      newErrors.branchCode = "Branch code is required";
    }

    if (!settings?.bankDetails?.accountType?.trim()) {
      newErrors.accountType = "Account type is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateSettings()) {
      showToast("Please fix validation errors", 'error');
      return;
    }

    const cleanSettings = cleanCompanyDataForUpdate(settings);
    saveSettingsMutation.mutate({
      companyId: currentUser?.company,
      settings: cleanSettings
    });
  };

  const handleRiskSettingsUpdate = async (newFraudDetection) => {
    updateRiskSettingsMutation.mutate({
      companyId: currentUser?.company,
      fraudDetection: newFraudDetection
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setErrors({});
    setSettings(companyData);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-600 border-t-transparent"></div>
        <span className="ml-2 text-xs text-gray-600">Loading company settings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-red-600">{error.message || "Failed to load settings."}</p>
        <button 
          onClick={() => refetch()}
          className="mt-2 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!settings || !companyData) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-gray-600">No company settings found.</p>
      </div>
    );
  }

  // Ensure nested objects exist
  const safeSettings = {
    ...settings,
    contact: settings.contact || {},
    address: settings.address || {},
    bankDetails: settings.bankDetails || {},
    payrollSettings: settings.payrollSettings || {
      fraudDetection: {},
      payFrequency: 'monthly',
      payDay: 25,
      overtimeRate: 1.5
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-6">
      {/* Toast Notifications */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      {/* Header with Enhanced Risk Overview */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{safeSettings.name}</h1>
            <p className="text-xs text-gray-600 mt-1">
              {safeSettings.legalName} • {safeSettings.taxNumber} • {safeSettings.country}
            </p>
            {companyStats && (
              <p className="text-xs text-gray-500 mt-1">
                {companyStats.employeeCount || 0} employees • {companyStats.payrunCount || 0} payruns
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-xs text-gray-600 uppercase tracking-wide">Risk Level</div>
              <RiskBadge level={safeSettings.riskLevel} />
            </div>
            
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded border border-green-700 hover:bg-green-700 active:scale-95 transition-all"
              >
                Edit Settings
              </button>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={handleCancel}
                  className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-medium rounded border border-gray-300 hover:bg-gray-200 transition-colors"
                  disabled={saveSettingsMutation.isLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saveSettingsMutation.isLoading}
                  className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded border border-green-700 hover:bg-green-700 disabled:opacity-50 flex items-center transition-colors"
                >
                  {saveSettingsMutation.isLoading ? (
                    <>
                      <div className="h-3 w-3 animate-spin rounded-full border border-white border-t-transparent mr-1"></div>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="text-center p-3 bg-gray-50 rounded border">
            <div className="text-gray-600">Current Score</div>
            <div className="font-semibold text-gray-900 text-sm">
              {((safeSettings.riskScore || 0) * 100).toFixed(1)}%
            </div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded border">
            <div className="text-gray-600">Threshold</div>
            <div className="font-semibold text-gray-900 text-sm">
              {((safeSettings.payrollSettings?.fraudDetection?.riskThreshold || 0.8) * 100).toFixed(0)}%
            </div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded border">
            <div className="text-gray-600">Daily Limit</div>
            <div className="font-semibold text-gray-900 text-sm">
              R {(safeSettings.payrollSettings?.fraudDetection?.maxDailyAmount || 0).toLocaleString()}
            </div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded border">
            <div className="text-gray-600">Detection</div>
            <div className="font-semibold text-gray-900 text-xs">
              {safeSettings.payrollSettings?.fraudDetection?.enabled ? "🟢 Active" : "🔴 Inactive"}
            </div>
          </div>
        </div>

        {/* Financial Stats */}
        {companyStats?.financial && (
          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t text-xs">
            <div className="text-center">
              <div className="text-gray-600">Total Processed</div>
              <div className="font-semibold text-gray-900">
                R {companyStats.financial.totalProcessed?.toLocaleString() || '0'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Avg Payrun</div>
              <div className="font-semibold text-gray-900">
                R {Math.round(companyStats.financial.averagePayrun || 0)?.toLocaleString()}
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Completed</div>
              <div className="font-semibold text-gray-900">
                {companyStats.financial.completedPayruns || 0} payruns
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Settings Column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Company Information */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Company Information</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <InputField 
                label="Company Name" 
                id="name" 
                value={safeSettings.name} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, null, "name")}
                error={errors.name}
                helperText={errors.name}
              />
              <InputField 
                label="Legal Name" 
                id="legalName" 
                value={safeSettings.legalName} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, null, "legalName")}
                error={errors.legalName}
                helperText={errors.legalName}
              />
              <InputField 
                label="Tax Number" 
                id="taxNumber" 
                value={safeSettings.taxNumber} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, null, "taxNumber")}
                error={errors.taxNumber}
                helperText={errors.taxNumber}
              />
              <InputField 
                label="UIF Number" 
                id="uifNumber" 
                value={safeSettings.uifNumber} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, null, "uifNumber")}
              />
              <InputField 
                label="SDL Number" 
                id="sdlNumber" 
                value={safeSettings.sdlNumber} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, null, "sdlNumber")}
              />
              <InputField 
                label="Country" 
                id="country" 
                value={safeSettings.country} 
                disabled={true}
              />
            </div>
          </div>

          {/* Contact & Address */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Contact & Address</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <InputField 
                label="Email" 
                id="email" 
                type="email" 
                value={safeSettings.contact?.email} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "contact", "email")}
              />
              <InputField 
                label="Phone" 
                id="phone" 
                type="tel" 
                value={safeSettings.contact?.phone} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "contact", "phone")}
              />
              <InputField 
                label="Street" 
                id="street" 
                value={safeSettings.address?.street} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "address", "street")}
              />
              <InputField 
                label="City" 
                id="city" 
                value={safeSettings.address?.city} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "address", "city")}
              />
              <InputField 
                label="Province" 
                id="province" 
                value={safeSettings.address?.province} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "address", "province")}
              />
              <InputField 
                label="Postal Code" 
                id="postalCode" 
                value={safeSettings.address?.postalCode} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "address", "postalCode")}
              />
            </div>
          </div>

          {/* Bank Details */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Bank Details</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <InputField 
                label="Bank Name" 
                id="bankName" 
                value={safeSettings.bankDetails?.bankName} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "bankDetails", "bankName")}
                error={errors.bankName}
                helperText={errors.bankName}
              />
              <InputField 
                label="Account Number" 
                id="accountNumber" 
                value={safeSettings.bankDetails?.accountNumber} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "bankDetails", "accountNumber")}
                error={errors.accountNumber}
                helperText={errors.accountNumber}
              />
              <InputField 
                label="Branch Code" 
                id="branchCode" 
                value={safeSettings.bankDetails?.branchCode} 
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "bankDetails", "branchCode")}
                error={errors.branchCode}
                helperText={errors.branchCode}
              />
              <SelectField
                label="Account Type"
                id="accountType"
                value={safeSettings.bankDetails?.accountType}
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "bankDetails", "accountType")}
                error={errors.accountType}
                options={[
                  { value: '', label: 'Select Account Type' },
                  { value: 'savings', label: 'Savings' },
                  { value: 'cheque', label: 'Cheque' },
                  { value: 'transmission', label: 'Transmission' },
                  { value: 'business', label: 'Business' }
                ]}
              />
            </div>
          </div>

          {/* Payroll Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Payroll Settings</h2>
            <div className="grid md:grid-cols-3 gap-3">
              <SelectField
                label="Pay Frequency"
                id="payFrequency"
                value={safeSettings.payrollSettings?.payFrequency}
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "payrollSettings", "payFrequency")}
                options={[
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'bi-weekly', label: 'Bi-weekly' },
                  { value: 'monthly', label: 'Monthly' }
                ]}
              />

              <InputField
                label="Pay Day"
                id="payDay"
                type="number"
                min="1"
                max="31"
                value={safeSettings.payrollSettings?.payDay}
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "payrollSettings", "payDay")}
                error={errors.payDay}
                helperText={errors.payDay}
              />

              <InputField
                label="Overtime Rate"
                id="overtimeRate"
                type="number"
                step="0.1"
                min="1.0"
                max="3.0"
                value={safeSettings.payrollSettings?.overtimeRate}
                disabled={!isEditing}
                onChange={(e) => handleChange(e, "payrollSettings", "overtimeRate")}
                error={errors.overtimeRate}
                helperText={errors.overtimeRate}
              />
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-4">
          {/* Fraud Detection Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Fraud Detection</h2>
            
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-700">Enable Detection</span>
                <input
                  type="checkbox"
                  checked={safeSettings.payrollSettings?.fraudDetection?.enabled || false}
                  disabled={!isEditing}
                  onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "enabled")}
                  className="h-3.5 w-3.5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
              </label>

              {safeSettings.payrollSettings?.fraudDetection?.enabled && (
                <div className="space-y-3 pt-2 border-t">
                  <InputField
                    label="Max Daily Amount (ZAR)"
                    id="maxDailyAmount"
                    type="number"
                    value={safeSettings.payrollSettings.fraudDetection.maxDailyAmount}
                    disabled={!isEditing}
                    onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "maxDailyAmount")}
                  />

                  <InputField
                    label="Risk Threshold"
                    id="riskThreshold"
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="1.0"
                    value={safeSettings.payrollSettings.fraudDetection.riskThreshold}
                    disabled={!isEditing}
                    onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "riskThreshold")}
                  />

                  <label className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700">Allow Foreign IPs</span>
                    <input
                      type="checkbox"
                      disabled={!isEditing}
                      checked={safeSettings.payrollSettings.fraudDetection.allowForeignIP}
                      onChange={(e) => handleNestedChange(e, "payrollSettings", "fraudDetection", "allowForeignIP")}
                      className="h-3.5 w-3.5 rounded text-green-600 focus:ring-green-500"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Recent Risk History */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 pb-2 border-b">Recent Risk Events</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {riskHistory?.slice(0, 5).map((event, index) => (
                <div key={index} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-900 truncate">{event.reason}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-gray-900">{(event.score * 100).toFixed(1)}%</div>
                    <RiskBadge level={
                      event.score > 0.8 ? 'critical' : 
                      event.score > 0.6 ? 'high' : 
                      event.score > 0.3 ? 'medium' : 'low'
                    } />
                  </div>
                </div>
              ))}
              {(!riskHistory || riskHistory.length === 0) && (
                <div className="text-center py-4 text-xs text-gray-500">
                  No risk events recorded
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySettingsUI;