import React, { useState } from 'react';
import { useDispatch } from "react-redux";
import { useSnackbar } from "notistack";
import { FaFileUpload, FaTimes, FaCloudUploadAlt, FaFile, FaCheckCircle } from "react-icons/fa";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { API, UPLOAD_ENDPOINTS, getAxiosError } from "../../helpers/constants";

function AddFolderDocument({ open, handleOpen, currentUser, folderDatas, fetchFolderFiles }) {
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [documents, setDocuments] = useState({ files: [] });
  const [dragActive, setDragActive] = useState(false);
  const MAX_FILES = 10;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      
      // Check if adding these files would exceed the limit
      if (documents.files.length + newFiles.length > MAX_FILES) {
        enqueueSnackbar(`You can only upload up to ${MAX_FILES} files at once`, {
          variant: "warning",
        });
        return;
      }
      
      setDocuments(prev => ({
        files: [...prev.files, ...newFiles]
      }));
    }
  };

  const getImage = (e) => {
    e?.preventDefault();
    const newFiles = Array.from(e.target?.files);
    
    // Check if adding these files would exceed the limit
    if (documents.files.length + newFiles.length > MAX_FILES) {
      enqueueSnackbar(`You can only upload up to ${MAX_FILES} files at once`, {
        variant: "warning",
      });
      return;
    }
    
    setDocuments(prev => ({
      files: [...prev.files, ...newFiles]
    }));
  };
  
  const removeFile = (index) => {
    const newFiles = [...documents.files];
    newFiles.splice(index, 1);
    setDocuments({ files: newFiles });
  };

  const submitDocument = (e) => {
    e.preventDefault();
    
    if (!documents.files || documents.files.length === 0) {
      enqueueSnackbar("Please select at least one file to upload", {
        variant: "warning",
      });
      return;
    }
    
    dispatch(showLoading());
    const formData = new FormData();
    
    documents.files.forEach((file) => {
      formData.append("files", file);
    });
    
    if (currentUser) {
      formData.append("editor", currentUser?._id);
      formData.append("folder", folderDatas?._id);
    }
    
    API.post(UPLOAD_ENDPOINTS.folder, formData)
      .then((response) => {
        fetchFolderFiles(folderDatas);
        enqueueSnackbar("Successfully uploaded documents!", {
          variant: "success",
        });       
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), {
          variant: "error",
        });
      })
      .finally(() => {
        setDocuments({ files: [] });
        dispatch(hideLoading());
        handleOpen();
      });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-60 backdrop-blur-sm transition-opacity">
      <div 
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-green-300 to-green-500">
          <div>
            <h3 className="text-xl font-semibold text-gray-800 capitalize">
              Add Documents to Folder
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {folderDatas?.name || 'Selected Folder'}
            </p>
          </div>
          <button
            onClick={handleOpen}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-green-400"
          >
            <FaTimes size={18} />
          </button>
        </div>
        
        {/* Modal Body */}
        <div className="p-6">
          <p className="text-sm text-gray-600 mb-6 text-center">
            Upload files to make them available to everyone in your company (Max {MAX_FILES} files)
          </p>
          
          <div className="flex flex-col md:flex-row gap-6">
            {/* Left side - File Drop Zone */}
            <div className="flex-1">
              <form onSubmit={submitDocument} className="space-y-6">
                <div 
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-all h-full flex flex-col justify-center ${
                    dragActive 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="p-3 rounded-full bg-green-100 text-green-600">
                      <FaCloudUploadAlt size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Drag & drop files here
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        or click to browse your files
                      </p>
                      <p className="text-xs text-green-500 mt-2">
                        {MAX_FILES - documents.files.length} of {MAX_FILES} files remaining
                      </p>
                    </div>
                    <label className="cursor-pointer">
                      <span className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                        Select Files
                      </span>
                      <input
                        onChange={getImage}
                        className="hidden"
                        name="files"
                        type="file"
                        accept="*/*"
                        multiple
                      />
                    </label>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={handleOpen}
                    className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={documents.files.length === 0}
                  >
                    <FaFileUpload size={14} />
                    <span>Upload {documents.files.length} File{documents.files.length !== 1 ? 's' : ''}</span>
                  </button>
                </div>
              </form>
            </div>
            
            {/* Right side - File Preview */}
            <div className="flex-1">
              <div className="bg-gray-50 rounded-lg p-4 h-full">
                <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center justify-between">
                  <span>Selected Files ({documents.files.length}/{MAX_FILES})</span>
                  {documents.files.length > 0 && (
                    <button 
                      onClick={() => setDocuments({ files: [] })}
                      className="text-xs text-red-500 hover:text-red-700"
                    >
                      Clear all
                    </button>
                  )}
                </h4>
                
                {documents.files.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400">
                    <FaFile size={40} className="mb-2 opacity-50" />
                    <p className="text-sm">No files selected yet</p>
                    <p className="text-xs mt-1">Files you select will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {documents.files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-white p-3 rounded-md border border-gray-200">
                        <div className="flex items-center space-x-3 truncate">
                          <div className="p-2 bg-green-100 rounded text-green-600">
                            <FaFile size={14} />
                          </div>
                          <div className="truncate">
                            <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1"
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {documents.files.length > 0 && (
                  <div className="mt-4 p-3 bg-green-50 rounded-md border border-green-100">
                    <div className="flex items-center text-green-700">
                      <FaCheckCircle size={14} className="mr-2" />
                      <span className="text-sm">Ready to upload {documents.files.length} file{documents.files.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddFolderDocument;