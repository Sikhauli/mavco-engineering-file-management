import React, { useState } from 'react';
import FileUpload from "../../../components/FileUpload";
import { useParams } from "react-router-dom";
import { useSnackbar } from "notistack";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError
} from "../../../helpers/constants";
import { FiUploadCloud, FiX, FiFileText, FiCheckCircle } from "react-icons/fi";

function AddDocument({ open, handleOpen, currentUser, fetchFiles }) {
  const [resetUpload, setResetUpload] = useState(false);
  const [documents, setDocuments] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const { id } = useParams();

  const handleFileSelect = (selectedFiles) => {
    // Filter only PDF files
    const pdfFiles = selectedFiles.filter(file => file.type === 'application/pdf');
    if (pdfFiles.length !== selectedFiles.length) {
      return enqueueSnackbar("Only PDF files are allowed", { variant: "warning" });
    }
    setDocuments(pdfFiles);
  };

  const submitDocument = (e) => {
    e.preventDefault();
    
    if (documents.length === 0) {
      enqueueSnackbar("Please select at least one PDF file", { variant: "warning" });
      return;
    }

    dispatch(showLoading());
    const formData = new FormData();
    
    documents.forEach((file) => {
      formData.append("files", file);
    });

    if (currentUser) {
      formData.append("editor", currentUser?._id);
      formData.append("owner", id);
    }

    API.post(UPLOAD_ENDPOINTS.owner, formData)
      .then(() => {
        enqueueSnackbar("Documents uploaded successfully!", { variant: "success" });
        fetchFiles();
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        setDocuments([]);
        setResetUpload(prev => !prev);
        dispatch(hideLoading());
        handleOpen();
      });
  };

  return (
    <div
      className={`${open ? 'flex' : 'hidden'} overflow-y-auto overflow-x-hidden fixed top-0 right-0 bg-opacity-50 backdrop-blur-sm left-0 z-50 justify-center items-center w-full h-full md:inset-0 max-h-full`}
      aria-labelledby="modal-title"
      aria-modal="true"
      id="crud-modal"
      tabIndex="-1"
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-opacity-50 backdrop-blur-sm transition-opacity"
        onClick={handleOpen}
      ></div>

      {/* Modal container */}
      <div className="flex min-h-full items-center justify-center p-4 sm:p-0">
        {/* Modal content */}
        <div className="relative transform overflow-hidden rounded-xl bg-white shadow-xl transition-all w-full max-w-md">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                Upload Public Document
              </h3>
              <button
                onClick={handleOpen}
                className="text-white hover:text-gray-200 focus:outline-none"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Info text */}
          <div className="bg-green-50 px-6 py-3">
            <p className="text-xs text-green-800 text-center">
              <FiCheckCircle className="inline mr-1" />
              Documents will be publicly available to everyone in your company
            </p>
          </div>

          {/* Body */}
          <form className="px-6 py-4 space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                PDF Documents
              </label>
              <FileUpload 
                onFileSelect={handleFileSelect} 
                reset={resetUpload}
                accept=".pdf"
                maxFiles={5}
              />
              <p className="text-xs text-gray-500 mt-1">
                Only PDF files are accepted (Max 5 files)
              </p>
            </div>

            {/* Selected files preview */}
            {documents.length > 0 && (
              <div className="border rounded-lg p-3 bg-gray-50">
                <h4 className="text-xs font-medium text-gray-700 mb-2">
                  Selected Files:
                </h4>
                <ul className="space-y-2">
                  {documents.map((file, index) => (
                    <li key={index} className="flex items-center text-xs text-gray-600">
                      <FiFileText className="mr-2 text-green-500" />
                      <span className="truncate flex-1">{file.name}</span>
                      <span className="text-gray-400 ml-2">
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={handleOpen}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={submitDocument}
                disabled={documents.length === 0}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors ${
                  documents.length === 0 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                <FiUploadCloud className="inline mr-2" />
                Upload Documents
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddDocument;