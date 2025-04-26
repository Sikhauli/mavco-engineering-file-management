import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  IoNewspaperOutline,
  IoFolderOpenOutline,
  IoChevronBackSharp 
} from "react-icons/io5";
import { FiFolderPlus } from "react-icons/fi";

// Components
import TableComponent from "../../components/table";
import AddDocumentToFolder from "./addFolderDocument";
import AddFolderDialog from "./AddSubFolder";

// Helpers
import {
  API,
  FOLDER_ENDPOINTS,
  UPLOAD_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

function FolderPage() {
  const [openModal, setOpenModal] = useState(false);
  const [folderTableData, setFolderTableData] = useState([]);
  const [subFolderModal, setSubModalOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState([]);
  
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const dispatch = useDispatch();

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data } = location.state || {};

  const toggleModal = () => setOpenModal(!openModal);
  const toggleSubFolderModal = () => setSubModalOpen(!subFolderModal);

  const fetchSubFolders = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${FOLDER_ENDPOINTS.sub}?folderId=${id}`)
        .then((response) => {
          setFolderDatas(response.data);
        })
        .finally(() => dispatch(hideLoading()));
    }
  };

  const fetchFolderFiles = () => {
    if (currentUser && data) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.folder_files}?folder=${data?._id}`)
        .then((response) => {
          setFolderTableData(response.data);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const deleteFile = (id) => {
    confirmAlert({
      title: "Confirm Deletion",
      message: "Are you sure you want to delete this file?",
      buttons: [
        {
          label: "Delete",
          className: "bg-red-500 hover:bg-red-600",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("File deleted successfully!", { variant: "success" });
                fetchFolderFiles();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          }
        },
        {
          label: "Cancel",
          className: "bg-gray-500 hover:bg-gray-600"
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };

  const handleUpdateFileStatus = (file) => {
    const newStatus = file.status === "OPEN" ? "CLOSED" : "OPEN";
    dispatch(showLoading());
    API.patch(`${UPLOAD_ENDPOINTS.update}${file}`, { status: newStatus })
      .then(() => {
        fetchFolderFiles();
        enqueueSnackbar(`File status updated to ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  useEffect(() => {
    fetchFolderFiles();
    fetchSubFolders();
  }, [data]);

  const columns = ['ID', 'File Name', 'Status', 'Editor', 'Actions'];
  const tableFormattedData = folderTableData.map(item => [
    item._id,
    item.originalFileName,  
    item.status || "N/A",
    item.editor ? `${item.editor.firstName} ${item.editor.lastName}` : "Unknown",  
  ]);


  const deleteFolder = (id) => {
    confirmAlert({
      title: "DELETE SUB FOLDER",
      message: "Are you sure you want to do this?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${FOLDER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Successfully deleted!", {
                  variant: "success",
                });
                fetchSubFolders();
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
      closeOnEscape: true,
      closeOnClickOutside: true,
      overlayClassName: "react-confirm-alert-overlay",
      customUI: ({ onClose, title, message, buttons }) => {
        return (
          <div className="custom-ui">
            <h1>{title}</h1>
            <p>{message}</p>
            <div className="button-group">
              {buttons.map((button, i) => (
                <button
                  key={i}
                  className={i === 0 ? "confirm-button" : "cancel-button"}
                  onClick={() => {
                    button.onClick();
                    onClose();
                  }}
                >
                  {button.label}
                </button>
              ))}
            </div>
          </div>
        );
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span className="mr-1 transition-transform group-hover:-translate-x-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="font-medium">Back</span>
            </button>      
            <div className="flex flex-col justify-end items-end">
              <h1 className="text-2xl font-bold text-gray-800 capitalize">{data?.title || 'Folder'}</h1>
              <p className="text-gray-600 mt-1 w-2/3 capitalize justify-end">
                <span>{data?.description || 'Secure document storage for your team'}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search files..."
              className="block w-full pl-10 pr-3 py-2 text-xs text-green-500 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={toggleSubFolderModal}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            >
              <FiFolderPlus size={16} className="text-green-500"/>
              <span className="text-green-500 text-xs">New Subfolder</span>
            </button>
            
            <button
              onClick={toggleModal}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
            >
              <IoNewspaperOutline size={16} />
              <span className="text-xs">Add Documents</span>
            </button>
          </div>
        </div>

        <div className='scrollable-wrapper flex gap-4 w-full mb-8'>
          <div className="scrollable-content flex gap-4 overflow-x-auto scroll-smooth w-full">
            {folderDatas?.map((data, i) => (
              <div className="min-w-[25%] cursor-pointer relative group" onClick={() => navigate(`/folder/${data._id}`, { state: { data } })} key={i}>
                <div className={`p-3 transition-all transform hover:scale-95 hover:shadow-2xl relative overflow-hidden rounded-xl w-full h-40`} style={{ backgroundColor: data.color }}>
                  <button 
                      className="absolute top-2 right-2 p-1 bg-white bg-opacity-70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                      onClick={(e) => {
                        e.stopPropagation(); 
                        deleteFolder(data._id);
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                  </button>

                  <div className="flex justify-between items-center my-2">
                    <div className="flex justify-center items-center p-2 bg-white rounded-4xl">
                      <IoFolderOpenOutline className="text-green-500" />
                    </div>
                    <div className="flex justify-center items-center p-1 bg-gray-300 rounded-lg">
                      <p className="text-[10px] text-black font-medium">{data?.documentsCount} Document{data?.documentsCount !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="flex justify-start items-start my-4 text-xs capitalize">{data.title}</div>
                  <div className="flex justify-start items-start my-2 text-xs">
                    <p className='text-[10px]'>{data.description} </p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-12 h-12 bg-green-500 bg-opacity-10 transform rotate-45 translate-y-1/2 translate-x-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div> 

        {/* Files Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-800">Files</h2>
          </div>
          <TableComponent 
            columns={columns} 
            data={tableFormattedData} 
            pagination={true} 
            handleUpdateFileStatus={handleUpdateFileStatus} 
            deleteFile={deleteFile} 
            tableData={folderTableData}  
          />
        </div>
      </div>

      {/* Modals */}
      <AddDocumentToFolder
        open={openModal}
        handleOpen={toggleModal}
        folderDatas={data}
        currentUser={currentUser}
        fetchFolderFiles={fetchFolderFiles}
      />

      <AddFolderDialog 
        open={subFolderModal} 
        handleOpen={toggleSubFolderModal} 
        fetchSubFolders={fetchSubFolders}
        folder={id}
        navigate={navigate}
      />
    </div>
  );
}

export default FolderPage;