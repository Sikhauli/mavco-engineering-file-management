import axios from "axios";

// export const API_URL = import.meta.env.VITE_API_URL 
// export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/"; 
export const API_URL = "http://localhost:5000/api/";


export const COMPANY_NAME = "Mavco Engineering";

export const GOOGLE_MAPS_LIBRARIES = ["places"];

export const API = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const AUTH_ENDPOINTS = {
  login: "auth/login",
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
  owner: "/upload/owner"
};

export const LEARNER_ENDPOINTS = {
  get: "learner/",
  update: "/learner/",
  delete: "/learner/",
  add: "/learner/add",
  bulk: "/learner/upload",
  initiate: "/learner/initiate",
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

export const PAYROLL_ENDPOINTS = {
  get: "payroll/",
  getPayments: '/payroll/payments/',
  table: '/payroll/payroll-table/',
  settings: '/payroll/settings/',
  update_settings: '/payroll/update_settings',
  getPayslip: "/payroll/payslips/",

}

export const LEAVE_ENDPOINTS = {
  add: "/leave/add",                      
  getById: "/leave/:id",                  
  getMyLeaves: "/leave/my-leaves",        
  getPending: "/leave/pending",           
  approve: "/leave/:id/approve",         
  reject: "/leave/:id/reject",           
  delete: "/leave/:id",                 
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
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx

    return error.response.data;
  } else if (error.request) {
    // The request was made but no response was received
    // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
    // http.ClientRequest in node.js
    return error.request.data;
  } else {
    console.error(error);
    return "Internal error occured!";
    // return error.message;
  }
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