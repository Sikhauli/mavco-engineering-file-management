import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  getFileType
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// React Icons
import { 
  FiFolderPlus, 
} from 'react-icons/fi';


import AddDocument from './modals/addLearnerDoc';
import DocumentTable from '../../components/tables/DocumentTable';

function DocumentManager() {

  const [documents, setDocuments] = useState([]);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const navigate = useNavigate();
  const { id } = useParams();

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const toggleAddDocumentDialog = () => {
    setAddDocumentOpen(!addDocumentOpen);
  };

  const fetchFiles = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.owner}?id=${id}`)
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

  useEffect(() => {
    fetchFiles();
  }, [currentUser]);

  return (
    <div className="bg-white rounded-lg shadow-md p-2 mt-12">
      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">          
        <div className="relative flex items-center">

        </div>
        <button
          onClick={toggleAddDocumentDialog}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <FiFolderPlus className="mr-2" />
          <span className='text-xs'>Upload Document</span>
        </button>
      </div>
              
      <DocumentTable
        documents={documents}
        fetchFiles={fetchFiles}   
      />


      {/* Add Document Modal */}
      <AddDocument 
        open={addDocumentOpen} 
        handleOpen={toggleAddDocumentDialog} 
        currentUser={currentUser}
        fetchFiles={fetchFiles}
      />
    </div>
  );
}

export default DocumentManager;