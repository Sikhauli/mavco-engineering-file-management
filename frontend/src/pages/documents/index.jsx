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
import { motion, AnimatePresence } from 'framer-motion';
import AddFolderDialog from "./modal/AddFolderDialog"
import AddDocument from './modal/addDocument'
import { IoFolderOpenOutline, IoEyeOutline, IoDocumentTextOutline } from "react-icons/io5";
import { FiFolderPlus, FiUploadCloud, FiTrash2, FiSearch, FiFolder, FiFile, FiMoreVertical } from "react-icons/fi";
import { FaSearch } from "react-icons/fa";
import { BsGrid, BsList } from "react-icons/bs";
import DocumentTable from '../../components/tables/DocumentTable';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Folder Card Component
const FolderCard = ({ data, onDelete, onClick, isAllowed }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isRestricted = data.title === "monthly accounting" && !isAllowed;
  
  return (
    <motion.div
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`min-w-50 relative group ${isRestricted ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      onClick={() => !isRestricted && onClick()}
    >
      <div 
        className={`
          relative p-3 mx-1 rounded-xl transition-all duration-300 overflow-hidden h-36
          ${isHovered && !isRestricted ? 'scale-[0.98] shadow-xl' : 'shadow-md'}
        `} 
        style={{ backgroundColor: data.color }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white"></div>
          <div className="absolute -left-4 -bottom-4 w-12 h-12 rounded-full bg-white"></div>
        </div>

        {/* Delete Button */}
        <AnimatePresence>
          {isHovered && !isRestricted && (
            <motion.button 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-md z-10 hover:bg-red-50 transition-colors"
              onClick={(e) => {
                e.stopPropagation(); 
                onDelete(data._id);
              }}
            >
              <FiTrash2 className="w-3.5 h-3.5 text-red-500" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg">
                <IoFolderOpenOutline className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-xxs font-medium text-white/90 bg-black/20 px-2 py-0.5 rounded-full">
                {data?.documentsCount || 0} {data?.documentsCount === 1 ? 'doc' : 'docs'}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white capitalize leading-tight">
              {data.title}
            </h3>
            <p className="text-xxs text-white/80 line-clamp-2">
              {data.description}
            </p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/10 transform rotate-45 translate-y-1/2 translate-x-1/2 rounded-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-20 h-20 bg-white/5 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Hover Effect Border */}
      <AnimatePresence>
        {isHovered && !isRestricted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 border-2 border-white/50 rounded-xl pointer-events-none"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color = 'blue' }) => {
  const colors = {
    blue: 'from-blue-50 to-blue-100 text-blue-600 border-blue-200',
    green: 'from-green-50 to-green-100 text-green-600 border-green-200',
    purple: 'from-purple-50 to-purple-100 text-purple-600 border-purple-200',
    amber: 'from-amber-50 to-amber-100 text-amber-600 border-amber-200',
  };

  return (
    <motion.div 
      whileHover={{ y: -1 }}
      className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-white/60 rounded-lg">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

function Index() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  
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
          const filteredFolders = response.folders.filter(folder => {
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
          setTableData(response);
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

  // Calculate stats
  const totalDocuments = tableData.length;
  const totalFolders = folderDatas.length;
  const recentDocuments = tableData.slice(0, 5).length;

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className='min-h-screen bg-gray-50/80 p-4 md:p-5 font-sans'
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Header Section */}
      <motion.div variants={itemVariants} className="mb-5">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 p-4 shadow-lg">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
          
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <IoFolderOpenOutline className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  Document Management
                  <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs">
                    {COMPANY_NAME}
                  </span>
                </h2>
                <p className="text-xxs text-green-100">Organize and manage your files efficiently</p>
              </div>
            </div>

            {/* Quick Stats Pills */}
            <div className="flex gap-2">
              <div className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                <p className="text-xxs text-white">
                  <span className="font-semibold">{totalFolders}</span> folders
                </p>
              </div>
              <div className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                <p className="text-xxs text-white">
                  <span className="font-semibold">{totalDocuments}</span> documents
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatCard icon={IoFolderOpenOutline} label="Total Folders" value={totalFolders} color="blue" />
        <StatCard icon={IoDocumentTextOutline} label="Total Documents" value={totalDocuments} color="green" />
        <StatCard icon={FiFile} label="Recent Uploads" value={recentDocuments} color="purple" />
        <StatCard icon={FiFolder} label="Categories" value={4} color="amber" />
      </motion.div>

      {/* Search and Actions */}
      <motion.div variants={itemVariants} className='flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-5'>
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400 w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            placeholder="Search folders..."
            className="pl-8 pr-3 py-2 text-xs text-gray-500 w-full bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
            >
              <span className="text-xxs">✕</span>
            </button>
          )}
        </div>
        
        <div className='flex gap-2 w-full md:w-auto'>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-green-500 text-green-600 hover:bg-green-50 transition-all shadow-sm text-xxs font-medium"
            onClick={toggleDialog}
          >
            <FiFolderPlus className="w-3.5 h-3.5"/>
            Create Folder
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 transition-all shadow-sm text-xxs font-medium"
            onClick={toggleAddDocumentDialog}
          >
            <FiUploadCloud className="w-3.5 h-3.5"/>
            Upload File
          </motion.button>

          {/* View Toggle */}
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-green-50 text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <BsGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-green-50 text-green-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <BsList className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>    
      </motion.div>

      {/* Folders Section */}
      <motion.div variants={itemVariants} className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <IoFolderOpenOutline className="w-4 h-4 text-green-600" />
            </div>
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Folders</h2>
          </div>
          <span className="text-xxs px-2 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
            {filteredFolders.length} {filteredFolders.length === 1 ? 'folder' : 'folders'}
          </span>
        </div>
        
        {filteredFolders.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-8 text-center border-2 border-dashed border-gray-200"
          >
            <div className="relative inline-block">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                <IoFolderOpenOutline className="w-6 h-6 text-gray-400" />
              </div>
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                <FiFolderPlus className="w-3 h-3 text-green-600" />
              </div>
            </div>
            <p className="text-xs font-medium text-gray-700 mt-3">No folders found</p>
            <p className="text-xxs text-gray-400 mt-1">
              {searchTerm ? `No results for "${searchTerm}"` : 'Create your first folder to get started'}
            </p>
            {!searchTerm && (
              <button
                onClick={toggleDialog}
                className="mt-3 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors inline-flex items-center gap-1.5 border border-green-200"
              >
                <FiFolderPlus className="w-3.5 h-3.5" />
                Create Folder
              </button>
            )}
          </motion.div>
        ) : (
          <div className='relative w-full'>
            {viewMode === 'grid' ? (
              // Grid View
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredFolders.map((data, i) => (
                  <FolderCard
                    key={i}
                    data={data}
                    onDelete={deleteFolder}
                    onClick={() => navigate(`/folder/${data._id}`, { state: { data } })}
                    isAllowed={isAllowed(currentUser)}
                  />
                ))}
              </div>
            ) : (
              // List View
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {filteredFolders.map((data, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 cursor-pointer transition-colors ${
                      data.title === "monthly accounting" && !isAllowed(currentUser) ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    onClick={() => {
                      if (data.title === "monthly accounting" && !isAllowed(currentUser)) return;
                      navigate(`/folder/${data._id}`, { state: { data } });
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: data.color + '20' }}>
                        <IoFolderOpenOutline className="w-5 h-5" style={{ color: data.color }} />
                      </div>
                      <div>
                        <h4 className="text-xs font-medium text-gray-800">{data.title}</h4>
                        <p className="text-xxs text-gray-500">{data.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xxs px-2 py-1 bg-gray-100 rounded-full text-gray-600">
                        {data?.documentsCount || 0} docs
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFolder(data._id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </motion.div>
      
      {/* Documents Section */}
      <motion.div variants={itemVariants}>
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <IoDocumentTextOutline className="w-4 h-4 text-green-600" />
            </div>
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Recent Documents</h2>
          </div>
          <span className="text-xxs px-2 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
            {tableData.length} {tableData.length === 1 ? 'document' : 'documents'}
          </span>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <DocumentTable
            documents={tableData}
            fetchFiles={fetchFiles}   
          />
        </div>
      </motion.div>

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
    </motion.div>
  )
}

export default Index;