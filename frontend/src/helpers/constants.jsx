import axios from "axios";

// Use the deployed API by default; VITE_API_URL can override this per environment.
// Keep the trailing slash because API endpoint constants use relative paths such as "auth/login".
const configuredApiUrl = import.meta.env.VITE_API_URL || "https://mavco-engineering-file-management.onrender.com/api/";
export const API_URL = `${configuredApiUrl.replace(/\\/+$/, "")}/`

export const COMPANY_NAME = "Mavco Engineering";

export const API = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Always return response.data from axios calls
API.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

export const AUTH_ENDPOINTS = {
  login: "auth/login",
  sendOtp: "auth/sendOtp",
  verifyOtp: "auth/verifyOtp",
  emailVerification: "auth/email-verification",
  logout: "auth/logout",
  forgotPassword: "auth/forgot-password",
  authenticate: "/auth/authenticate",
};

export const USER_ENDPOINTS = {
  get: "users/",
  update: "/users/",
  delete: "/users/",
  onbording: "/users/onbording",
  invite: "/users/invite",
  companyUsers: "/users/company-users",
};

export const FOLDER_ENDPOINTS = {
  get: "folder/",
  update: "/folder/",
  delete: "/folder/",
  add: "/folder/add",
  sub:"/folder/sub"
};

export const UPLOAD_ENDPOINTS = {
  get: "upload/",
  update: "/upload/",
  delete: "/upload/",
  add: "/upload/add",
  folder: "/upload/add-to-folder",
  folder_files: "/upload/folder_files",
  download: "/upload/get-presigned-url",
  owner: "/upload/owner",
  approve:"/upload/get-owner-unapproved-files",
  getRejectionNotification: "/upload/get-owner-rejected-files"
};

export const LEARNER_ENDPOINTS = {
  get: "learner/",
  update: "/learner/",
  delete: "/learner/",
  add: "/learner/add",
  bulk: "/learner/upload",
  initiate: "/learner/initiate",
  register: "/learner/register",
  verify: "/learner/verify",
  complete: "/learner/complete",
  export: "/learner/export"
};

export const CHECKIN_ENDPOINTS = {
  get: "/checkin/",
  update: "/checkin/",
  delete: "/checkin/",
  add: "/checkin/add",
  getPendingRequests: "/checkin/pending",
  getCheckins: "/checkin/",
  processRequest: (requestId, action) => `/checkin/${requestId}/${action}`,
};

export const EXAM_ENDPOINTS = {
  get: "exam/",
  update: "/exam/",
  delete: "/exam/",
  add: "/exam/",
  addQuestions: "/exam/:examId/questions/",
  updateQuestion: "/exam/questions",
  deleteQuestion: "/exam/questions",
  getStudentTests: "/exam/student-tests",
  submit: "/exam/submit",
};

export const FILING_ENDPOINTS = {
  getFilingPeriods: (params) => API.get('/filing/periods', { params }),
  generateEMP201: (data) => API.post('/filing/emp201', data),
  generateIRP5: (data) => API.post('/filing/irp5', data),
  downloadEMP201: (period) => API.get(`/filing/emp201/download`, { params: { period }, responseType: 'blob' }),
  downloadIRP5: (employeeId, taxYear) => API.get(`/filing/irp5/download`, { params: { employeeId, taxYear }, responseType: 'blob' }),
};

export const SETTINGS_ENDPOINTS = {
  getCompanySettings: () => API.get('/settings/company'),
  updateCompanySettings: (data) => API.put('/settings/company', data),
  getUserSettings: () => API.get('/settings/user'),
  updateUserSettings: (data) => API.put('/settings/user', data),
  changePassword: (data) => API.post('/settings/change-password', data),
};

export const TICKET_ENDPOINTS = {
  get: '/tickets',
  getById: (id) => `/tickets/${id}`,
  create: '/tickets',
  update: (id) => `/tickets/${id}`,
  delete: (id) => `/tickets/${id}`,
  statistics: '/tickets/statistics',
  escalate: (id) => `/tickets/${id}/escalate`,
  resolve: (id) => `/tickets/${id}/resolve`,
  close: (id) => `/tickets/${id}/close`,
  assign: (id) => `/tickets/${id}/assign`,
  comments: (id) => `/tickets/${id}/comments`,
  bulk: '/tickets/bulk',
  export: '/tickets/export',
};

// Companies API
export const COMPANY_ENDPOINTS = {
  getCompanies: (params) => API.get('/companies', { params }),
  getCompany: (id) => API.get(`/companies/${id}`),
  getCompanyStats: (id) => API.get(`/companies/${id}/stats`),
  createCompany: (data) => API.post('/companies', data),
  updateCompany: (id, data) => API.put(`/companies/${id}`, data),
};

// Payruns API
export const PAYRUN_ENDPOINTS = {
  getPayruns: (params) => API.get('/payruns', { params }),
  getPayrun: (id) => API.get(`/payruns/${id}`),
  deletePayrun: (id) => API.delete(`/payruns/${id}`),
  createPayrun: (data) => API.post('/payruns', data),
  calculatePayrun: (id) => API.post(`/payruns/${id}/calculate`),
  submitForApproval: (id) => API.post(`/payruns/${id}/submit`),
  approvePayrun: (id) => API.post(`/payruns/${id}/approve`),
  processPayrun: (id) => API.post(`/payruns/${id}/process`),
  exportEFT: (id) => API.get(`/payruns/${id}/export/eft`, { responseType: 'blob' }),
  exportCSV: (id) => API.get(`/payruns/${id}/export/csv`, { responseType: 'blob' }),
  disburseWallets: (id) => API.post(`/payruns/${id}/disburse/wallets`),
  markPaid: (id) => API.post(`/payruns/${id}/mark-paid`),
  checkAvailability: (startDate, endDate, employeeIds) => API.get('/payruns/availability/check', { params: { startDate, endDate, employeeIds: employeeIds.join(',') } }),
};

export const PAYSLIP_ENDPOINTS = {
  getMyPayslips: (params) => API.get('/payslip/payslips', { params }),
  emailPayslip: (id) => API.post(`/payslip/payslips/${id}/email`),
  getPayslip: (id) => API.get(`/payslip/payslips/${id}`),
};

// Reports API
export const REPORTS_ENDPOINTS = {
  getPayrollSummary: (params) => API.get('/reports/payroll-summary', { params }),
  getEmployeeEarnings: (params) => API.get('/reports/employee-earnings', { params }),
  getTaxLiability: (params) => API.get('/reports/tax-liability', { params }),
  // Backward-compatible alias
  getTaxSummary: (params) => API.get('/reports/tax-summary', { params }),
};

// Leave API
export const LEAVE_ENDPOINTS = {
  // Employee endpoints
  applyForLeave: (data) => API.post('/leaves/add', data),
  getMyLeaves: (params) => API.get('/leaves/my-leaves', { params }),
  getLeaveById: (id) => API.get(`/leaves/${id}`),
  cancelLeave: (id) => API.delete(`/leaves/${id}`),
  
  // Admin endpoints
  getAllLeaves: (params) => API.get('/leaves/admin/all', { params }),
  getPendingLeaves: (params) => API.get('/leaves/admin/pending', { params }),
  approveLeave: (id) => API.patch(`/leaves/admin/${id}/approve`),
  rejectLeave: (id, data) => API.patch(`/leaves/admin/${id}/reject`, data),
  
  // Leave balance
  getLeaveBalance: (employeeId) => API.get(`/leaves/balance/${employeeId}`),
  updateLeaveBalance: (employeeId, data) => API.put(`/leaves/balance/${employeeId}`, data),
};

// Attendance API
export const ATTENDANCE_ENDPOINTS = {
  // Employee endpoints
  clockIn: (data) => API.post('/attendance/clock-in', data),
  clockOut: (data) => API.post('/attendance/clock-out', data),
  startBreak: (data) => API.post('/attendance/break/start', data),
  endBreak: (data) => API.post('/attendance/break/end', data),
  getMyAttendance: (params) => API.get('/attendance/my-attendance', { params }),
  getMyTimesheet: (params) => API.get('/attendance/my-timesheet', { params }),
  getMyOvertime: (params) => API.get('/attendance/my-overtime', { params }),
  requestOvertime: (data) => API.post('/attendance/overtime/request', data),
  manualEntry: (data) => API.post('/attendance/manual-entry', data),
  getCurrentStatus: () => API.get('/attendance/current-status'),
  
  // Admin endpoints
  getAllAttendance: (params) => API.get('/attendance/admin/all', { params }),
  approveManualEntry: (id) => API.patch(`/attendance/admin/manual/${id}/approve`),
  rejectManualEntry: (id, data) => API.delete(`/attendance/admin/manual/${id}/reject`, { data }),
  getOvertimeRequests: (params) => API.get('/attendance/admin/overtime', { params }),
  approveOvertime: (id) => API.patch(`/attendance/admin/overtime/${id}/approve`),
  rejectOvertime: (id, data) => API.patch(`/attendance/admin/overtime/${id}/reject`, data),
};

export const EMPLOYEE_ENDPOINTS = {
  getEmployees: () => API.get('/employees/'),

  getEmployee: async (id) => {
    try {
      // Try to get from users first
      const userResponse = await API.get(`${USER_ENDPOINTS.get}${id}`);
      return userResponse;
    } catch (userError) {
      try {
        // If user not found, try learners
        const learnerResponse = await API.get(`${LEARNER_ENDPOINTS.get}${id}`);
        return learnerResponse;
      } catch (learnerError) {
        // If neither found, throw the original user error
        throw userError;
      }
    }
  },
  createEmployee: (data) => API.post('/users/invite', data),
  updateEmployee: async (id, data) => {
    try {
      // Try to update user first
      return await API.patch(`/users/${id}`, data);
    } catch (userError) {
      try {
        // If user not found, try learner
        return await API.patch(`/learner/${id}`, data);
      } catch (learnerError) {
        // If neither found, throw the original user error
        throw userError;
      }
    }
  },
  deleteEmployee: async (id) => {
    try {
      // Try to delete user first
      return await API.delete(`/users/${id}`);
    } catch (userError) {
      try {
        // If user not found, try learner
        return await API.delete(`/learner/${id}`);
      } catch (learnerError) {
        // If neither found, throw the original user error
        throw userError;
      }
    }
  },
  
  // Employee self-service
  getEmployeeProfile: () => USER_ENDPOINTS.get + 'profile', // GET /api/users/profile
  updateEmployeeProfile: (data) => USER_ENDPOINTS.update + 'profile', // PUT /api/users/profile
  
  // Use learner endpoints for employee development/training
  getEmployeeTraining: (id) => LEARNER_ENDPOINTS.get + id, // GET /api/learner/:id
  updateEmployeeTraining: (id, data) => LEARNER_ENDPOINTS.update + id, // PUT /api/learner/:id
  getEmployeeProgress: (id) => LEARNER_ENDPOINTS.get + `${id}/progress`, // GET /api/learner/:id/progress
  
  // Payroll specific for employees
  getEmployeePayslips: async (id, params) => {
    try {
      // Try to get from users first
      return await API.get(`/users/${id}/payslips`, { params });
    } catch (userError) {
      try {
        // If user not found, try learners
        return await API.get(`/learner/${id}/payslips`, { params });
      } catch (learnerError) {
        // If neither found, throw the original user error
        throw userError;
      }
    }
  },
  getMyPayslips: () => API.get('/payroll/payslips/my-payslips'),
};

// Update PAYROLL_ENDPOINTS to work with existing user system
export const PAYROLL_ENDPOINTS = {
  get: "payroll/",
  getPayments: '/payroll/payments/',
  table: '/payroll/payroll-table/',
  settings: '/payroll/settings/',
  update_settings: '/payroll/update_settings',
  getPayslip: (id) => `/payroll/payslips/${id}`,
  getMyPayslips: () => '/payroll/payslips/my-payslips',
  
  // Additional payroll endpoints that work with user system
  getEmployeePayroll: (id) => `/payroll/employees/${id}`,
  processEmployeePayroll: (id, data) => `/payroll/employees/${id}/process`,
};


{/* ********************************* */}

export const USER_PERMISSIONS = [
  "FULL-ACCESS",
  "READ-WRITE",
  "READ-ONLY",
];

export const USER_TYPES = [
  "LEARNER",
  "EMPLOYEE",
  "ADMIN",
  "SUPER-ADMIN",
  "FINANCE"
];

export const USER_STATUS = [
  "ACTIVE",
  "PENDING",
  "BLOCKED",
];

export const getAxiosError = (error) => {
  
  if (error.response) {
    // Server responded with error status
    const responseData = error.response.data;
    
    // Handle different response formats
    if (typeof responseData === 'string') {
      return responseData;
    } else if (responseData?.message) {
      return responseData.message;
    } else if (responseData?.error) {
      return responseData.error;
    } else if (responseData?.errors && Array.isArray(responseData.errors)) {
      return responseData.errors.map(err => err.msg || err.message).join(', ');
    } else {
      return `Server error: ${error.response.status}`;
    }
  } else if (error.request) {
    // Request made but no response
    return "Unable to connect to server. Please check your connection.";
  } else {
    // Request setup error
    return error.message || "An unexpected error occurred";
  }
};

// NEW: Recruitment specific endpoints
export const RECRUITMENT_ENDPOINTS = {
  // Application endpoints
  submit: "/recruitment/submit",
  getAll: "/recruitment/applications",
  getById: (id) => `/recruitment/applications/${id}`,
  getByIdNumber: (idNumber) => `/recruitment/applications/id-number/${idNumber}`,
  updateStatus: (id) => `/recruitment/applications/${id}/status`,
  delete: (id) => `/recruitment/applications/${id}`,
  getStatistics: "/recruitment/applications/statistics",
  sendInvitation: "/recruitment/send-invitation", 
  
  // Document endpoints
  getDocuments: (applicationId) => `/recruitment/applications/${applicationId}/documents`,
  downloadDocument: (s3Key) => `/recruitment/documents/download/${s3Key}`,
};

// NEW: Recruitment API functions that use the endpoints
export const RECRUITMENT_API = {
  // Submit a new application
  submitApplication: (formData) =>
    API.post(RECRUITMENT_ENDPOINTS.submit, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Send invitation email to accepted applicant
  sendInvitation: (data) => API.post(RECRUITMENT_ENDPOINTS.sendInvitation, data),

  // Get all applications with pagination
  getAllApplications: (params) => API.get(RECRUITMENT_ENDPOINTS.getAll, { params }),

  // Get application by ID
  getApplicationById: (id) => API.get(RECRUITMENT_ENDPOINTS.getById(id)),

  // Get application by ID number
  getApplicationByIdNumber: (idNumber) => API.get(RECRUITMENT_ENDPOINTS.getByIdNumber(idNumber)),

  // Update application status
  updateApplicationStatus: (id, status, editor) =>
    API.patch(RECRUITMENT_ENDPOINTS.updateStatus(id), {
      status,
      editor
    }),

  // Delete application
  deleteApplication: (id) => API.delete(RECRUITMENT_ENDPOINTS.delete(id)),

  // Get statistics
  getStatistics: (owner) =>
    API.get(RECRUITMENT_ENDPOINTS.getStatistics, {
      params: { owner }
    }),

  // Get document URLs for an application
  getDocumentUrls: (applicationId) => API.get(RECRUITMENT_ENDPOINTS.getDocuments(applicationId)),

  viewDocument: async (s3Key, isGoogleDoc = false) => {
    try {
      const response = await API.get(`/recruitment/documents/view/${encodeURIComponent(s3Key)}`, {
        params: { isGoogleDoc }
      });
      return response;
    } catch (error) {
      console.error('Error viewing document:', error);
      throw error;
    }
  },

  // Get download URL for a specific document
  getDownloadUrl: (s3Key, isGoogleDoc) =>
    API.get(RECRUITMENT_ENDPOINTS.downloadDocument(s3Key), {
      params: { isGoogleDoc }
    })
};

export const dataGridStyle = (theme) => {
  return {
    ".MuiDataGrid-columnSeparator": {
      display: "none",
    },
    "&.MuiDataGrid-root": {
      color: theme === "dark" ? "#a1a1aa" : "inherit",
      border: "none",
      "*::-webkit-scrollbar": {
        width: 5,
        height: 5,
      },
      "*::-webkit-scrollbar-track": {
        // "-webkit-box-shadow": "inset 0 0 6px rgba(0,0,0,0.00)",
      },
      "*::-webkit-scrollbar-thumb": {
        backgroundColor: theme === "dark" ? "#52525b" : "#cecece",
        borderRadius: 12,
      },
    },
    "& .MuiDataGrid-columnHeaders": {
      // color: ,
      // borderColor: ,
      backgroundColor: theme === "dark" ? "#101013" : "#d4d4d8",
      borderColor: "transparent",
      textTransform: "uppercase",
      paddingX: 1,
    },
    "& .MuiDataGrid-columnHeaderTitle": {
      fontWeight: 700,
    },
    "& .MuiDataGrid-cell": {
      borderBottomColor: theme === "dark" ? "#27272a" : "#f2f2f2",
    },
    "& .MuiDataGrid-row": {
      // borderRadius: 2,
      transition: "ease-in-out 0.3s",
      paddingX: 1,

      "&:nth-child(even)": {
        // backgroundColor: ,
      },
      "&:hover": {
        // background:,
        // color:
      },
    },
  };
};

export const isLearner = (currentUser) => {
  return ["LEARNER"].includes(currentUser?.type);
};

export const isAdmin = (currentUser) => {
  return ["ADMIN", "SUPER-ADMIN"].includes(currentUser?.type);
};

export const isFinance = (currentUser) => {
  return ["FINANCE"].includes(currentUser?.type);
};

export const isHR = (currentUser) => {
  return ["HR"].includes(currentUser?.type);
};

export const isEmployee = (currentUser) => {
  return ["EMPLOYEE"].includes(currentUser?.type);
};

export const isAllowed = (currentUser) => {
  return ["ADMIN", "SUPER-ADMIN", "FINANCE", "HR"].includes(currentUser?.type);
};

export const isExcluded = (currentUser) => {
  return ["EMPLOYEE", "FINANCE", "LEARNER"].includes(currentUser?.type?.toUpperCase());
};

export const isPermitted = (currentUser) => {
  const temp = currentUser?.permission === "READ-ONLY";
  return temp;
};

export const isSuperUser = (currentUser) => {
  const temp = currentUser?.permission === "FULL-ACCESS";
  return temp;
};

export const reactSelectStyle = (currentTheme) => {
  return {
    container: (styles, state) => ({
      ...styles,
      padding: 0,
    }),
    valueContainer: (styles, state) => ({
      ...styles,
      height: "2.25rem",
      padding: "0 1.25rem",
    }),
    control: (styles, state) => ({
      ...styles,
      borderRadius: "0.75rem",
      backgroundColor: "transparent",
      "&:hover": {
        border: `0.0625rem solid ${getThemeColor(currentTheme)}`,
      },
    }),
    multiValueRemove: (styles, state) => ({
      ...styles,
      borderRadius: "50%",
    }),
    multiValue: (styles, state) => ({
      ...styles,
      // backgroundColor: "#edf2f6",
      // fontSize: "14px",
      // padding: "0.25rem",
      borderRadius: "0.75rem",
    }),
    // singleValue: (styles, state) => ({
    //   ...styles,
    //   // backgroundColor: "#edf2f6",
    //   fontSize: "14px",
    //   padding: "8px",
    //   borderRadius: "1rem",
    // }),
    option: (styles, state) => ({
      ...styles,
      "&:first-child": {
        borderRadius: "0.75rem 0.75rem 0 0",
      },
      "&:last-child": {
        borderRadius: "0 0 0.75rem 0.75rem",
      },
    }),
    menuList: (provided, state) => ({
      ...provided,
      borderRadius: "0.75rem",
      border: "none",
      padding: 0,
    }),
    menu: (provided, state) => ({
      ...provided,
      borderRadius: "0.75rem",
      border: "none",
      padding: 0,
    }),
  };
};

// Helper function to extract and format file type
export const getFileType = (fileName) => {
  if (!fileName) return 'Unknown';
  const parts = fileName.split('.');
  if (parts.length === 1) return 'File'; // No extension
  const ext = parts.pop().toLowerCase();
  
  // Common file types with friendly names
  const typeMap = {
    // Documents
    pdf: 'PDF',
    doc: 'Word',
    docx: 'Word',
    txt: 'Text',
    rtf: 'Rich Text',
    
    // Spreadsheets
    xls: 'Excel',
    xlsx: 'Excel',
    csv: 'CSV',
    
    // Presentations
    ppt: 'PowerPoint',
    pptx: 'PowerPoint',
    
    // Images
    jpg: 'JPEG Image',
    jpeg: 'JPEG Image',
    png: 'PNG Image',
    gif: 'GIF Image',
    svg: 'SVG Image',
    
    // Archives
    zip: 'ZIP Archive',
    rar: 'RAR Archive',
    '7z': '7-Zip Archive',
    
    // Code
    js: 'JavaScript',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    
    // Audio/Video
    mp3: 'MP3 Audio',
    mp4: 'MP4 Video',
    mov: 'QuickTime',
    avi: 'AVI Video'
  };
  
  return typeMap[ext] || `${ext.toUpperCase()} File`;
};