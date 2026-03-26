import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from "framer-motion";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  IoNewspaperOutline,
  IoFolderOpenOutline,
  IoChevronBackSharp,
  IoAdd,
  IoFolder 
} from "react-icons/io5";
import { FiFolderPlus, FiTrash2, FiMoreVertical, FiHome } from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { MdKeyboardArrowRight } from "react-icons/md";

// Components
import DocumentTable from '../../components/tables/DocumentTable';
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

// Subfolder Card Component
const SubfolderCard = ({ data, onDelete, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  return (
    <motion.div
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="min-w-[220px] relative group cursor-pointer"
      onClick={onClick}
    >
      <div 
        className={`
          relative p-3 rounded-xl transition-all duration-300 overflow-hidden h-36
          ${isHovered ? 'scale-[0.98] shadow-xl' : 'shadow-md'}
        `} 
        style={{ backgroundColor: data.color }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white"></div>
          <div className="absolute -left-4 -bottom-4 w-12 h-12 rounded-full bg-white"></div>
        </div>

        {/* Menu Button */}
        <div className="absolute top-2 right-2 z-20">
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-md hover:bg-white transition-colors"
            >
              <BsThreeDotsVertical className="w-3.5 h-3.5 text-gray-600" />
            </motion.button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-30"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(data._id);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left text-xxs text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                  >
                    <FiTrash2 className="w-3 h-3" />
                    Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Header */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg">
                <IoFolderOpenOutline className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-xxs font-medium text-white/90 bg-black/20 px-2 py-0.5 rounded-full">
                {data?.documentsCount || 0} {data?.documentsCount === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white capitalize leading-tight line-clamp-1">
              {data.title}
            </h3>
            <p className="text-xxs text-white/80 line-clamp-2">
              {data.description || 'No description'}
            </p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/10 transform rotate-45 translate-y-1/2 translate-x-1/2 rounded-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-20 h-20 bg-white/5 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      {/* Hover Effect Border */}
      <AnimatePresence>
        {isHovered && (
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

// Breadcrumb Component
const Breadcrumb = ({ folder }) => (
  <div className="flex items-center gap-1 text-xxs text-gray-500 mb-2">
    <FiHome className="w-3 h-3" />
    <span>Home</span>
    <MdKeyboardArrowRight className="w-3 h-3" />
    <span className="text-gray-700 font-medium truncate max-w-[200px]">{folder?.title || 'Folder'}</span>
  </div>
);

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
          setFolderDatas(response);
        })
        .finally(() => dispatch(hideLoading()));
    }
  };

  const fetchFolderFiles = () => {
    if (currentUser && data) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.folder_files}?folder=${data?._id}`)
        .then((response) => {
          setFolderTableData(response);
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
      title: "Delete File",
      message: "Are you sure you want to delete this file?",
      buttons: [
        {
          label: "Delete",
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
        }
      ],
    });
  };

  const handleUpdateFileStatus = (file) => {
    const newStatus = file.status === "OPEN" ? "CLOSED" : "OPEN";
    dispatch(showLoading());
    API.patch(`${UPLOAD_ENDPOINTS.update}${file._id}`, { status: newStatus })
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
  }, [data, id]);

  const deleteFolder = (id) => {
    confirmAlert({
      title: "Delete Subfolder",
      message: "Are you sure you want to delete this subfolder?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${FOLDER_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Subfolder deleted successfully!", {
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
        },
      ],
    });
  };

  // Calculate stats
  const totalFiles = folderTableData.length;
  const totalSubfolders = folderDatas.length;

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gray-50/80 p-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Header Section */}
      <motion.div variants={itemVariants} className="mb-4">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 p-4 shadow-lg">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
          
          <div className="relative">
            {/* Breadcrumb */}
            <Breadcrumb folder={data} />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.05, x: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(-1)}
                  className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-colors"
                >
                  <IoChevronBackSharp className="w-4 h-4 text-white" />
                </motion.button>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                    <IoFolderOpenOutline className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-sm font-bold text-white capitalize flex items-center gap-2">
                      {data?.title || 'Folder'}
                      <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs">
                        {totalFiles} files
                      </span>
                    </h1>
                    <p className="text-xxs text-green-100 capitalize max-w-md">
                      {data?.description || 'Secure document storage for your team'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2 w-full md:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={toggleSubFolderModal}
                  className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-white/10 backdrop-blur-sm text-white rounded-lg hover:bg-white/20 transition-colors text-xxs font-medium border border-white/20"
                >
                  <FiFolderPlus className="w-3.5 h-3.5" />
                  New Subfolder
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={toggleModal}
                  className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors text-xxs font-medium shadow-sm"
                >
                  <IoAdd className="w-3.5 h-3.5" />
                  Add Documents
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatCard icon={IoFolderOpenOutline} label="Total Files" value={totalFiles} color="blue" />
        <StatCard icon={IoFolder} label="Subfolders" value={totalSubfolders} color="green" />
        <StatCard icon={IoNewspaperOutline} label="File Types" value="5" color="purple" />
        <StatCard icon={IoFolder} label="Storage Used" value="2.4 GB" color="amber" />
      </motion.div>

      {/* Subfolders Section */}
      {folderDatas.length > 0 && (
        <motion.div variants={itemVariants} className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <IoFolderOpenOutline className="w-4 h-4 text-green-600" />
              </div>
              <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Subfolders</h2>
            </div>
            <span className="text-xxs px-2 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
              {folderDatas.length} {folderDatas.length === 1 ? 'folder' : 'folders'}
            </span>
          </div>

          <div className="relative w-full overflow-x-auto pb-2">
            <div className="flex gap-4">
              {folderDatas.map((subfolder, index) => (
                <SubfolderCard
                  key={subfolder._id}
                  data={subfolder}
                  onDelete={deleteFolder}
                  onClick={() => navigate(`/folder/${subfolder._id}`, { state: { data: subfolder } })}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Files Section */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <IoNewspaperOutline className="w-4 h-4 text-green-600" />
            </div>
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">Files</h2>
          </div>
          <span className="text-xxs px-2 py-1 bg-gray-100 rounded-full text-gray-600 font-medium">
            {totalFiles} {totalFiles === 1 ? 'file' : 'files'}
          </span>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <DocumentTable
            documents={folderTableData}
            fetchFiles={fetchFolderFiles}
            onStatusChange={handleUpdateFileStatus}
            onDelete={deleteFile}
          />
        </div>
      </motion.div>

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
    </motion.div>
  );
}

export default FolderPage;