import React, { useState, useEffect } from 'react' 
import { useNavigate, useParams } from "react-router-dom";

import {
  API,
  FOLDER_ENDPOINTS,
  COMPANY_NAME,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted,
  dataGridStyle
} from "../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// import AddFolderDialog from "./modal/AddFolderDialog"
import AddDocument from './modals/addLearnerDoc'

import { IoFolderOpenOutline, IoEyeOutline } from "react-icons/io5";
import { FiFolderPlus } from "react-icons/fi";
import TableComponent from '../../components/table';

function index() {

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState({folders: [], numFolders: 0});
  const [tableData, setTableData] = useState([])

  const navigate = useNavigate();
  const { id } = useParams();

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const toggleInviteUserModel = () => {
    setIsModalOpen(!isModalOpen);
  };

  const toggleAddDocumentDialog = () => {
    setAddDocumentOpen(!addDocumentOpen);
  }
  
  const toggleDialog = () => {
    setDialogOpen(!dialogOpen);
  };

  // const fetchFolders = () => {
  //   if (currentUser) {
  //     dispatch(showLoading());
  //     API.get(FOLDER_ENDPOINTS.get)
  //       .then((response) => {
  //         setFolderDatas(response.data)
  //       })
  //       .finally(() => dispatch(hideLoading()));
  //   }
  // }

  const fetchFiles = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.owner}?id=${id}`)
      .then((response) => {
          setTableData(response.data);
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
    // fetchFolders();
  }, [currentUser]);

  const deleteFile = (id) => {
    confirmAlert({
      title: "DELETE FILE",
      message: "Are you sure you want to do this?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Successfully deleted!", {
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

  const handleUpdateFileStatus = (file) => {
    const newStatus = file.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    dispatch(showLoading());
    API.patch(`${UPLOAD_ENDPOINTS.update}${file}`, { status: newStatus })
      .then(() => {
        fetchFiles();
        enqueueSnackbar(`File status is now ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  const columns = ['ID', 'File Name', 'status', 'Editor',  'Action'];
  const tableFormattedData = tableData.map(item => [
    item._id,
    item.originalFileName,  
    item.status || "N/A",
    item.editor ? `${item?.editor?.firstName} ${item?.editor?.lastName}` : "Unknown",  
  ]);

  return (
    <div className='bg-transparent min-h-screen'>

          {/* <!-- Cards --> */}
          
          {/* put some data cards here */}

          <div className='flex justify-end items-center'>
           <div className='flex gap-4 my-8'>
              <button 
                className="flex items-center gap-2 p-2 rounded-lg border border-green-500 text-xs bg-transparent hover:bg-green-500 hover:scale-105 transition-all duration-300 ease-in-out"
                onClick={toggleDialog}
                disabled
              >
                <FiFolderPlus className='text-black ' size={15}/>
                <p className='text-[10px] text-black'>Create Folder </p>
              </button>
              <button className='bg-green-500 p-2 rounded-lg' 
                onClick={toggleAddDocumentDialog}
              >
                <p className='text-[10px]'> Upload </p>
              </button>   
            </div>    
          </div>
          
          {/* <!-- New Table --> */}
          <TableComponent 
            columns={columns} 
            data={tableFormattedData} 
            pagination={true} 
            handleUpdateFileStatus={handleUpdateFileStatus} 
            deleteFile={deleteFile} 
            // tableData={tableData}
          />

          {/*
          <AddFolderDialog 
            open={dialogOpen} 
            handleOpen={toggleDialog} 
            fetchFolders={fetchFolders} 
          /> 
          */}

          <AddDocument 
            open={addDocumentOpen} 
            handleOpen={toggleAddDocumentDialog} 
            currentUser={currentUser}
            fetchFiles={fetchFiles}
          /> 
    </div>
  )
}

export default index