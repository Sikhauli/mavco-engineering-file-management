import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

const DocumentManager = () => {
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [newDocument, setNewDocument] = useState({ name: '', type: '' });
  const [selectedFile, setSelectedFile] = useState(null);

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Determine user status based on currentUser.type
  const getUserStatus = () => {
    if (!currentUser || !currentUser.type) return 'employee';
    
    const userType = currentUser.type.toUpperCase();
    
    if (userType === 'LEARNER') {
      return 'student';
    } else if (['EMPLOYEE', 'FINANCE', 'HR'].includes(userType)) {
      return 'employee';
    }
    
    return 'employee'; // default fallback
  };

  const userStatus = getUserStatus();

  // Fetch documents on component mount and when currentUser changes
  useEffect(() => {
    fetchFiles();
  }, [currentUser]);

  const fetchFiles = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.owner}?id=${currentUser._id}`)
        .then((response) => {
          setDocuments(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const submitDocument = (e, isStudent = false) => {
    e.preventDefault();
    
    if (!selectedFile) {
      enqueueSnackbar("Please select a file to upload", { variant: "error" });
      return;
    }
    
    dispatch(showLoading());
    const formData = new FormData();
    
    formData.append("files", selectedFile);
    formData.append("imageName", newDocument.name);
    formData.append("originalFileName", selectedFile.name);
    formData.append("size", `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`);
    formData.append("type", newDocument.type);
    
    if (currentUser) {
      formData.append("editor", currentUser._id);
      formData.append("owner", currentUser._id);
    }

    API.post(UPLOAD_ENDPOINTS.owner, formData)
      .then(() => {
        enqueueSnackbar("Document uploaded successfully!", { variant: "success" });
        fetchFiles(); // Refresh the documents list
        
        // Reset form state
        setNewDocument({ name: '', type: '' });
        setSelectedFile(null);
        
        if (isStudent) {
          setShowStudentModal(false);
        } else {
          setShowEmployeeModal(false);
        }
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  const deleteFile = (id) => {
    confirmAlert({
      title: "DELETE FILE",
      message: "Are you sure you want to delete this file?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("File deleted successfully!", {
                  variant: "success",
                });
                fetchFiles();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          },
        },
        {
          label: "Cancel",
          onClick: () => {},
        },
      ],
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewDocument({ ...newDocument, [name]: value });
  };

  const filteredDocuments = documents.filter(doc => {
    if (filter === 'all') return true;
    return doc.type === filter;
  });

  const documentTypes = {
    employee: ['Employment', 'Financial', 'Identification', 'Other'],
    student: ['Academic', 'Financial', 'Identification', 'Other']
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return '📂';
    const extension = fileName.split('.').pop().toLowerCase();
    if (extension === 'pdf') return '📄';
    if (extension === 'docx' || extension === 'doc') return '📝';
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) return '🖼️';
    return '📂';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'OPEN': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Employment': return 'bg-green-100 text-green-800';
      case 'Academic': return 'bg-green-100 text-green-800';
      case 'Financial': return 'bg-blue-100 text-blue-800';
      case 'Identification': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Only show upload buttons if the user type matches
  const showEmployeeUpload = ['employee', 'finance', 'hr'].includes(currentUser?.type?.toLowerCase());
  const showStudentUpload = currentUser?.type?.toUpperCase() === 'LEARNER';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-indigo-50 p-4 md:p-8">
      {/* Header Section */}
      <div className="max-w-6xl mx-auto bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div>
            <h2 className="text-2xl md:text-4xl font-bold mb-2 flex items-center">
              <span className="mr-3">📁</span> Document Management Section
            </h2>
            <p className="text-green-100">Upload and manage your documents on the system for the future safe keep</p>
          </div>
          <div className="mt-4 md:mt-0">
            <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm rounded-full p-1">
              <span className={`px-4 py-2 rounded-full bg-white text-green-600 shadow`}>
                {userStatus === 'student' ? '👩‍🎓 Student' : '👨‍💼 Employee'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Upload Section */}
        <div className="bg-white rounded-2xl p-6 shadow-md mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Upload Documents</h2>
              <p className="text-gray-600">Your documents is kept safe for a future needs</p>
            </div>
            <div className="flex space-x-4 mt-4 md:mt-0">
              {showEmployeeUpload && (
                <button
                  className="flex items-center px-5 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-md transition-all hover:shadow-lg"
                  onClick={() => setShowEmployeeModal(true)}
                >
                  <span className="mr-2">📤</span> Employee Upload
                </button>
              )}
              {showStudentUpload && (
                <button
                  className="flex items-center px-5 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-md transition-all hover:shadow-lg"
                  onClick={() => setShowStudentModal(true)}
                >
                  <span className="mr-2">📤</span> Student Upload
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-2xl p-6 shadow-md mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Filter Documents</h2>
          <div className="flex flex-wrap gap-2">
            <button
              className={`px-4 py-2 rounded-full transition-all ${filter === 'all' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              onClick={() => setFilter('all')}
            >
              All Documents
            </button>
            {documentTypes[userStatus].map(type => (
              <button
                key={type}
                className={`px-4 py-2 rounded-full transition-all ${filter === type ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                onClick={() => setFilter(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Documents List */}
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Your Documents</h2>
            <div className="flex items-center">
              <span className="text-sm text-gray-500 mr-3">{filteredDocuments.length} documents</span>
              <button 
                onClick={fetchFiles}
                className="p-2 text-gray-500 hover:text-green-500 hover:bg-green-50 rounded-lg"
                title="Refresh documents"
              >
                <span className="text-lg">🔄</span>
              </button>
            </div>
          </div>

          {filteredDocuments.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📂</div>
              <h3 className="text-xl font-medium text-gray-700 mb-2">No documents found</h3>
              <p className="text-gray-500">Upload your first document using the buttons above</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDocuments.map(doc => (
                <div key={doc._id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-3xl">{getFileIcon(doc.originalFileName)}</div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-gray-800 mb-2 truncate">{doc.name || doc.originalFileName}</h3>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <span className="mr-3">{doc.size}</span>
                    <span>•</span>
                    <span className="ml-3">{formatDate(doc.createdAt)}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getTypeColor(doc.type)}`}>
                      {doc.type}
                    </span>
                    <div className="flex space-x-2">
                      <a 
                        href={doc.downloadUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 text-gray-500 hover:text-green-500 hover:bg-green-50 rounded-lg"
                        title="Download document"
                      >
                        <span className="text-lg">⬇️</span>
                      </a>
                      <a 
                        href={doc.viewUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg"
                        title="View document"
                      >
                        <span className="text-lg">👁️</span>
                      </a>
                      <button 
                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg"
                        onClick={()=> deleteFile(doc._id)}
                      >
                        <span className="text-lg">🗑️</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Employee Modal */}
      {showEmployeeModal && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm transition-opacity flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="bg-green-500 p-5 text-white">
              <h2 className="text-xl font-semibold">Upload Employee Document</h2>
              <p className="text-green-100">Please provide document details</p>
            </div>
            
            <form onSubmit={(e) => submitDocument(e, false)} className="p-5">
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Document Name</label>
                <input
                  type="text"
                  className="w-full p-3 text-gray-500 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  name="name"
                  value={newDocument.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Employment Contract"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Document Type</label>
                <select
                  className="w-full p-3 text-gray-500 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  name="type"
                  value={newDocument.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select document type</option>
                  {documentTypes.employee.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Select File</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <div className="text-3xl mb-2">📁</div>
                  <p className="text-gray-500">Drag & drop or <span className="text-green-500">browse</span> files</p>
                  <p className="text-sm text-gray-400 mt-1">Max file size: 10MB</p>
                  <input 
                    type="file" 
                    className="hidden" 
                    id="employee-file-input"
                    onChange={handleFileChange}
                    required 
                  />
                  <label htmlFor="employee-file-input" className="cursor-pointer text-green-500 font-medium">
                    Browse files
                  </label>
                  {selectedFile && (
                    <p className="text-sm text-gray-600 mt-2">Selected: {selectedFile.name}</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  onClick={() => {
                    setShowEmployeeModal(false);
                    setSelectedFile(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Upload Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Modal */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm transition-opacity flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
            <div className="bg-green-500 p-5 text-white">
              <h2 className="text-xl font-semibold">Upload Student Document</h2>
              <p className="text-green-100">Please provide document details</p>
            </div>
            
            <form onSubmit={(e) => submitDocument(e, true)} className="p-5">
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Document Name</label>
                <input
                  type="text"
                  className="w-full p-3 text-gray-500 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  name="name"
                  value={newDocument.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Transcripts"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Document Type</label>
                <select
                  className="w-full p-3 text-gray-500 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  name="type"
                  value={newDocument.type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select document type</option>
                  {documentTypes.student.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">Select File</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <div className="text-3xl mb-2">📁</div>
                  <p className="text-gray-500">Drag & drop or <span className="text-green-500">browse</span> files</p>
                  <p className="text-sm text-gray-400 mt-1">Max file size: 10MB</p>
                  <input 
                    type="file" 
                    className="hidden" 
                    id="student-file-input"
                    onChange={handleFileChange}
                    required 
                  />
                  <label htmlFor="student-file-input" className="cursor-pointer text-green-500 font-medium">
                    Browse files
                  </label>
                  {selectedFile && (
                    <p className="text-sm text-gray-600 mt-2">Selected: {selectedFile.name}</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  onClick={() => {
                    setShowStudentModal(false);
                    setSelectedFile(null);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Upload Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentManager;