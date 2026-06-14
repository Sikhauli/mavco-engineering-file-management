import axios from "axios";

// export const API_URL = "http://localhost:5000/api"
export const API_URL = import.meta.env.VITE_API_URL
// export const API_URL: string = (import.meta.env.VITE_API_URL as string) || "http://localhost:5000/api";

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

// NEW: Recruitment specific endpoints
export const RECRUITMENT_ENDPOINTS = {
  // Application endpoints
  submit: "/recruitment/submit",
  getAll: "/recruitment/applications",
  getById: (id: string) => `/recruitment/applications/${id}`,
  getByIdNumber: (idNumber: string) => `/recruitment/applications/id-number/${idNumber}`,
  updateStatus: (id: string) => `/recruitment/applications/${id}/status`,
  delete: (id: string) => `/recruitment/applications/${id}`,
  getStatistics: "/recruitment/applications/statistics",
  
  // Document endpoints
  getDocuments: (applicationId: string) => `/recruitment/applications/${applicationId}/documents`,
  downloadDocument: (s3Key: string) => `/recruitment/documents/download/${s3Key}`,
};

// NEW: Recruitment API functions that use the endpoints
export const RECRUITMENT_API = {
  // Submit a new application
  submitApplication: (formData: FormData) =>
    API.post(RECRUITMENT_ENDPOINTS.submit, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),

  // Get all applications with pagination
  getAllApplications: (params?: { page?: number; limit?: number; status?: string; search?: string; owner?: string }) =>
    API.get(RECRUITMENT_ENDPOINTS.getAll, { params }),

  // Get application by ID
  getApplicationById: (id: string) =>
    API.get(RECRUITMENT_ENDPOINTS.getById(id)),

  // Get application by ID number
  getApplicationByIdNumber: (idNumber: string) =>
    API.get(RECRUITMENT_ENDPOINTS.getByIdNumber(idNumber)),

  // Update application status
  updateApplicationStatus: (id: string, status: string, editor?: string) =>
    API.patch(RECRUITMENT_ENDPOINTS.updateStatus(id), {
      status,
      editor
    }),

  // Delete application
  deleteApplication: (id: string) =>
    API.delete(RECRUITMENT_ENDPOINTS.delete(id)),

  // Get statistics
  getStatistics: (owner?: string) =>
    API.get(RECRUITMENT_ENDPOINTS.getStatistics, {
      params: { owner }
    }),

  // Get document URLs for an application
  getDocumentUrls: (applicationId: string) =>
    API.get(RECRUITMENT_ENDPOINTS.getDocuments(applicationId)),

  // Get download URL for a specific document
  getDownloadUrl: (s3Key: string, isGoogleDoc?: boolean) =>
    API.get(RECRUITMENT_ENDPOINTS.downloadDocument(s3Key), {
      params: { isGoogleDoc }
    })
};

export const getAxiosError = (error: any) => {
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
      return responseData.errors.map((err: any) => err.msg || err.message).join(', ');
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