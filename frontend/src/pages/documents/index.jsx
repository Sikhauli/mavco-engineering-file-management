// import React, { useState, useEffect } from 'react' 
// import { useNavigate } from "react-router-dom";

// import {
//   API,
//   FOLDER_ENDPOINTS,
//   COMPANY_NAME,
//   UPLOAD_ENDPOINTS,
//   getAxiosError,
//   isSuperUser,
//   isAdmin,
//   isPermitted,
//   dataGridStyle,
//   USER_TYPES,
//   isAllowed
// } from "../../helpers/constants";

// import { useDispatch, useSelector } from "react-redux";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { useSnackbar } from "notistack";

// import { confirmAlert } from "react-confirm-alert";
// import "react-confirm-alert/src/react-confirm-alert.css";

// import AddFolderDialog from "./modal/AddFolderDialog"
// import AddDocument from './modal/addDocument'

// import { IoFolderOpenOutline, IoEyeOutline } from "react-icons/io5";
// import { FiFolderPlus } from "react-icons/fi";
// import DocumentTable from '../../components/tables/DocumentTable';


// function index() {

//   const [isModalOpen, setIsModalOpen] = useState(false)
//   const [dialogOpen, setDialogOpen] = useState(false);
//   const [addDocumentOpen, setAddDocumentOpen] = useState(false);
//   const [folderDatas, setFolderDatas] = useState([]);
//   const [tableData, setTableData] = useState([])
  
//   const navigate = useNavigate();

//   const currentUser = useSelector((state) => state.user.value);
//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();

//   const toggleAddDocumentDialog = () => {
//     setAddDocumentOpen(!addDocumentOpen);
//   }
  
//   const toggleDialog = () => {
//     setDialogOpen(!dialogOpen);
//   };

//   const fetchFolders = () => {
//     if (currentUser) {
//       dispatch(showLoading());
//       API.get(FOLDER_ENDPOINTS.get)
//         .then((response) => {
//           const filteredFolders = response.data.folders.filter(folder => {
//             return !folder.folder || folder.folder === ''; 
//           });  
//           setFolderDatas(filteredFolders);
//         })
//         .finally(() => dispatch(hideLoading()));
//     }
//   }

//   const fetchFiles = () => {
//     if (currentUser) {
//       dispatch(showLoading());
//       API.get(UPLOAD_ENDPOINTS.get)
//         .then((response) => {
//           setTableData(response.data);
//         })
//         .catch((error) => {
//           enqueueSnackbar(getAxiosError(error), { variant: "error" });
//         })
//         .finally(() => {
//           dispatch(hideLoading());
//         });
//     }
//   };

//   useEffect(() => {
//     fetchFiles();
//     fetchFolders();
//   }, [currentUser]);

//   const deleteFolder = (id) => {
//     confirmAlert({
//       title: "DELETE FOLDER",
//       message: "Are you sure you want to do this?",
//       buttons: [
//         {
//           label: "Confirm",
//           onClick: () => {
//             dispatch(showLoading());
//             API.delete(`${FOLDER_ENDPOINTS.delete}${id}`)
//               .then(() => {
//                 enqueueSnackbar("Successfully deleted!", {
//                   variant: "success",
//                 });
//                 fetchFolders();
//               })
//               .catch((error) => {
//                 enqueueSnackbar(getAxiosError(error), { variant: "error" });
//               })
//               .finally(() => {
//                 dispatch(hideLoading());
//               });
//           },
//         },
//         {
//           label: "Cancel",
//           onClick: () => {},
//         },
//       ],
//       closeOnEscape: true,
//       closeOnClickOutside: true,
//       overlayClassName: "react-confirm-alert-overlay",
//       customUI: ({ onClose, title, message, buttons }) => {
//         return (
//           <div className="custom-ui">
//             <h1>{title}</h1>
//             <p>{message}</p>
//             <div className="button-group">
//               {buttons.map((button, i) => (
//                 <button
//                   key={i}
//                   className={i === 0 ? "confirm-button" : "cancel-button"}
//                   onClick={() => {
//                     button.onClick();
//                     onClose();
//                   }}
//                 >
//                   {button.label}
//                 </button>
//               ))}
//             </div>
//           </div>
//         );
//       },
//     });
//   };

//   return (
//     <div className='bg-transparent min-h-screen p-8'>
//       <div className='flex justify-end items-center'>
//         <div className='flex gap-4 my-8'>
//           <button 
//           className="flex items-center gap-2 p-2 rounded-lg border border-green-500 text-xs bg-transparent hover:bg-green-500 hover:scale-105 transition-all duration-300 ease-in-out"
//             onClick={toggleDialog}
//           >
//             <FiFolderPlus className='text-black ' size={15}/>
//             <p className='text-[10px] text-black'>Create Folder </p>
//           </button>
//           <button className='bg-green-500 p-2 rounded-lg' 
//             onClick={toggleAddDocumentDialog}
//           >
//             <p className='text-[10px]'> Upload </p>
//           </button>   
//         </div>    
//       </div>

      // <div className='scrollable-wrapper flex gap-4 w-full mb-8'>
      //   <div className="scrollable-content flex gap-4 overflow-x-auto scroll-smooth w-full">
      //     {folderDatas?.map((data, i) => (
      //       <div
      //         className={`min-w-[25%] relative group ${
      //           data.title === "monthly accounting" && !isAllowed(currentUser) ? "cursor-not-allowed" : "cursor-pointer"
      //         }`}
      //         onClick={() => {
      //           if (data.title === "monthly accounting" && !isAllowed(currentUser)) return;
      //           navigate(`/folder/${data._id}`, { state: { data } });
      //         }}
      //         key={i}
      //       >

      //         <div className={`p-3 transition-all transform hover:scale-95 hover:shadow-2xl relative overflow-hidden rounded-xl w-full h-40`} style={{ backgroundColor: data.color }}>
      //           <button 
      //               className="absolute top-2 right-2 p-1 bg-white bg-opacity-70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
      //               onClick={(e) => {
      //                 e.stopPropagation(); 
      //                 deleteFolder(data._id);
      //               }}
      //             >
      //               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      //                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      //               </svg>
      //           </button>

      //           <div className="flex justify-between items-center my-2">
      //             <div className="flex justify-center items-center p-2 bg-white rounded-4xl">
      //               <IoFolderOpenOutline className="text-green-500" />
      //             </div>
      //             <div className="flex justify-center items-center p-1 bg-gray-300 rounded-lg">
      //               <p className="text-[10px] text-green-500 font-medium">{data?.documentsCount} Document{data?.documentsCount !== 1 ? 's' : ''}</p>
      //             </div>
      //           </div>
      //           <div className="flex justify-start items-start my-4 text-xs capitalize">{data.title}</div>
      //           <div className="flex justify-start items-start my-2 text-xs">
      //             <p className='text-[10px] capitalize'>{data.description} </p>
      //           </div>
      //           <div className="absolute bottom-0 right-0 w-12 h-12 bg-green-500 bg-opacity-10 transform rotate-45 translate-y-1/2 translate-x-1/2"></div>
      //         </div>
      //       </div>
      //     ))}
      //   </div>
      // </div> 
          
//       <DocumentTable
//         documents={tableData}
//         fetchFiles={fetchFiles}   
//       />

//       <AddFolderDialog 
//         open={dialogOpen} 
//         handleOpen={toggleDialog} 
//         fetchFolders={fetchFolders} 
//       />

//       <AddDocument 
//         open={addDocumentOpen} 
//         handleOpen={toggleAddDocumentDialog} 
//         currentUser={currentUser}
//         fetchFiles={fetchFiles}
//       />
//     </div>
//   )
// }

// export default index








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
  dataGridStyle,
  USER_TYPES,
  isAllowed
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import AddFolderDialog from "./modal/AddFolderDialog"
import AddDocument from './modal/addDocument'
import { IoFolderOpenOutline, IoEyeOutline, IoDocumentTextOutline } from "react-icons/io5";
import { FiFolderPlus, FiUploadCloud, FiTrash2 } from "react-icons/fi";
import { FaSearch } from "react-icons/fa";
import DocumentTable from '../../components/tables/DocumentTable';

function Index() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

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

  const deleteFolder = (id) => {
    confirmAlert({
      title: "Delete Folder",
      message: "Are you sure you want to delete this folder? This action cannot be undone.",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${FOLDER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Folder deleted successfully!", {
                  variant: "success",
                });
                fetchFolders();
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
    });
  };

  const filteredFolders = folderDatas.filter(folder => 
    folder.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    folder.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className='bg-gray-50 min-h-screen p-6'>
      {/* Search and Actions */}
      <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8'>
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search folders..."
            className="pl-8 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className='flex gap-3'>
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-green-500 text-green-600 hover:bg-green-50 transition-all duration-200 shadow-sm"
            onClick={toggleDialog}
          >
            <FiFolderPlus size={16}/>
            <span className='text-sm font-medium'>Create Folder</span>
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-all duration-200 shadow-sm"
            onClick={toggleAddDocumentDialog}
          >
            <FiUploadCloud size={16}/>
            <span className='text-sm font-medium'>Upload File</span>
          </button>   
        </div>    
      </div>

      {/* Folders Section */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Folders</h2>
          <span className="text-sm text-gray-500">{filteredFolders.length} folder{filteredFolders.length !== 1 ? 's' : ''}</span>
        </div>
        
        {filteredFolders.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border-2 border-dashed border-gray-200">
            <IoFolderOpenOutline className="mx-auto text-gray-300" size={48} />
            <p className="text-gray-500 mt-2">No folders found</p>
            <p className="text-sm text-gray-400">Create your first folder to get started</p>
          </div>
        ) : (
          <div className='scrollable-wrapper flex gap-4 w-full mb-8'>
            <div className="scrollable-content flex gap-4 overflow-x-auto scroll-smooth w-full">
              {folderDatas?.map((data, i) => (
                <div
                  className={`min-w-[25%] relative group ${
                    data.title === "monthly accounting" && !isAllowed(currentUser) ? "cursor-not-allowed" : "cursor-pointer"
                  }`}
                  onClick={() => {
                    if (data.title === "monthly accounting" && !isAllowed(currentUser)) return;
                    navigate(`/folder/${data._id}`, { state: { data } });
                  }}
                  key={i}
                >
    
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
                        <p className="text-[10px] text-green-500 font-medium">{data?.documentsCount} Document{data?.documentsCount !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="flex justify-start items-start my-4 text-xs capitalize">{data.title}</div>
                    <div className="flex justify-start items-start my-2 text-xs">
                      <p className='text-[10px] capitalize'>{data.description} </p>
                    </div>
                    <div className="absolute bottom-0 right-0 w-12 h-12 bg-green-500 bg-opacity-10 transform rotate-45 translate-y-1/2 translate-x-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div> 
        )}
      </div>
      
      {/* Documents Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Recent Documents</h2>
          <span className="text-sm text-gray-500">{tableData.length} document{tableData.length !== 1 ? 's' : ''}</span>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <DocumentTable
            documents={tableData}
            fetchFiles={fetchFiles}   
          />
        </div>
      </div>

      {/* Modals */}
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

export default Index;