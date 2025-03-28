import React, { useState, useEffect } from 'react' 
import { useNavigate } from "react-router-dom";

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

import AddFolderDialog from "./modal/AddFolderDialog"
import AddDocument from './modal/addDocument'

import { IoFolderOpenOutline, IoEyeOutline } from "react-icons/io5";
import { FiFolderPlus } from "react-icons/fi";
import TableComponent from '../../components/table';

function index() {

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState([]);
  const [tableData, setTableData] = useState([])

  const navigate = useNavigate();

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

  const fetchFolders = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(FOLDER_ENDPOINTS.get)
        .then((response) => {
          const filteredFolders = response.data.folders.filter(folder => {
            return !folder.folder || folder.folder === ''; 
          });  
          setFolderDatas(filteredFolders);
        })
        .finally(() => dispatch(hideLoading()));
    }
  }

  const fetchFiles = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(UPLOAD_ENDPOINTS.get)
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
    fetchFolders();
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

  const handleUpdateFileStatus = (fileId, currentUser, newFolderId) => {  
    dispatch(showLoading());
    API.patch(`${UPLOAD_ENDPOINTS.update}${fileId}`, { 
        folder: newFolderId,
        editor: currentUser
      })
      .then(() => {
        fetchFiles();
        enqueueSnackbar(`File moved to a new folder!`, { variant: "success" });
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
    <div className='bg-transparent min-h-screen p-8'>

          {/* <!-- Cards --> */}
          
          {/* put some data cards here */}

          <div className='flex justify-end items-center'>
           <div className='flex gap-4 my-8'>
              <button 
              className="flex items-center gap-2 p-2 rounded-lg border border-green-500 text-xs bg-transparent hover:bg-green-500 hover:scale-105 transition-all duration-300 ease-in-out"
                onClick={toggleDialog}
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
          
          <div className='scrollable-wrapper flex gap-4 w-full'>
            <div className="scrollable-content flex gap-4 overflow-x-auto scroll-smooth w-full">
              {folderDatas?.map((data, i) => (
                <div className="min-w-[25%] cursor-pointer" onClick={() => navigate(`/docs/folder/${data._id}`, { state: { data } })} key={i}>
                  <div className={`p-3 transition-all transform hover:scale-95 hover:shadow-2xl rounded-xl w-full h-40`} style={{ backgroundColor: data.color }}>
                    <div className="flex justify-between items-center my-2">
                      <div className="flex justify-center items-center p-2 bg-white rounded-4xl">
                        <IoFolderOpenOutline className="text-green-500" />
                      </div>
                      <div className="flex justify-center items-center p-1 bg-gray-300 rounded-lg">
                        <p className="text-[10px] text-black">{data?.documentsCount} Document</p>
                      </div>
                    </div>
                    <div className="flex justify-start items-start my-4 text-xs capitalize">{data.title}</div>
                    <div className="flex justify-start items-start my-2 text-xs">
                      <p className='text-[10px]'>{data.description} </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* <!-- New Table --> */}
          <TableComponent 
            columns={columns} 
            data={tableFormattedData} 
            pagination={true} 
            handleUpdateFileStatus={handleUpdateFileStatus} 
            deleteFile={deleteFile} 
            tableData={tableData}
            currentUser={currentUser}
          />

          <AddFolderDialog 
            open={dialogOpen} 
            handleOpen={toggleDialog} 
            fetchFolders={fetchFolders} 
          />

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