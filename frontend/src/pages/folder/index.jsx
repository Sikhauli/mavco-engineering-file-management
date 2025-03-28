import React, { useState, useEffect } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  API,
  FOLDER_ENDPOINTS,
  COMPANY_NAME,
  UPLOAD_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { useParams } from 'react-router-dom';
import { useLocation } from 'react-router-dom';

import AddDocumentToFolder from "./addFolderDocument";
import TableComponent from "../../components/table"
import AddFolderDialog from "./AddSubFolder"

import { IoNewspaperOutline } from "react-icons/io5";
import { MdArrowBackIosNew } from "react-icons/md";
import { IoFolderOpenOutline, IoEyeOutline } from "react-icons/io5";
import { FiFolderPlus } from "react-icons/fi";
import { IoChevronBackSharp } from "react-icons/io5";

function FolderPage({  }) {

  const [openModal, setOpenModal] = useState(false);
  const [folderTableData, setFolderTableData] = useState([]);
  const [page, setPage] = useState(1);
  const [subFolderModal, setSubModalOpen] = useState(false);
  const [folderDatas, setFolderDatas] = useState([]);
  

  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const dispatch = useDispatch();

  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data } = location.state || {};


  const toggleModal = () => {
    setOpenModal(!openModal);
  };

  const toggleSubFolderModal = () => {
    setSubModalOpen(!subFolderModal);
  };

  const fetchSubFolders = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${FOLDER_ENDPOINTS.sub}?folderId=${id}`) 
        .then((response) => {
          setFolderDatas(response.data);
        })
        .finally(() => dispatch(hideLoading()));
    }
  }

  const fetchFolderFiles = (data) => {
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
                fetchFolderFiles(data);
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
    const newStatus = file.status === "OPEN" ? "CLOSED" : "OPEN";
    dispatch(showLoading());
    API.patch(`${UPLOAD_ENDPOINTS.update}${file}`, { status: newStatus })
      .then(() => {
        fetchFolderFiles(data);
        enqueueSnackbar(`File status is now ${newStatus}!`, {
          variant: "success",
        });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  useEffect(() => {
    fetchFolderFiles(data);
    fetchSubFolders()
  }, [data]);

  const columns = ['ID', 'File Name', 'status', 'Editor', 'Action'];

  const tableFormattedData = folderTableData.map(item => [
    item._id,
    item.originalFileName,  
    item.status || "N/A",
    item.editor ? `${item?.editor?.firstName} ${item?.editor?.lastName}` : "Unknown",  
  ]);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Page Header */}
     
      <div className="flex justify-between py-6 px-4 bg-green-100 text-black">
        <div
          className="flex gap-2 border border-green-500 rounded-xl h-10 p-2 hover:bg-green-500 cursor-pointer"
          onClick={() => navigate(-1)}
        >
            <IoChevronBackSharp  size={24}/>
            Back
        </div>
        <div className="text-end">
          <h1 className="text-xl font-bold capitalize">{data?.title} Folder</h1>
          <p className="mt-2">Keep {data?.title} documents secured and visible only to you and your authorized team</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* File Search and Add Button */}
        <div className="flex justify-between items-center mb-6">
          <input
            type="text"
            placeholder="Search your files"
            className="p-2 border border-green-500 rounded-lg w-1/2 text-gray-700 text-xs"
          />
          <div className="flex justify-center gap-2">
            <button 
              className="flex items-center gap-2 p-2 rounded-lg bg-green-500 text-xs border border-transparent hover:bg-green-100 hover:border-green-500 hover:scale-105 transition-all duration-300 ease-in-out"
              onClick={toggleSubFolderModal}
            >
                  <FiFolderPlus className='text-black ' size={15}/>
                  <p className='text-[10px] text-black'>Sub Folder </p>
            </button>
            <button
              className="flex gap-2 p-2 rounded-lg border border-green-500"
              onClick={toggleModal}
            >
              <IoNewspaperOutline className="text-green-500" size={15} />
              <p className="text-xs text-black">Add documents</p>
            </button>
          </div>
          
        </div>

        <div className='scrollable-wrapper flex gap-4 w-full'>
          <div className="scrollable-content flex gap-4 overflow-x-auto scroll-smooth w-full">
            {folderDatas?.map((data, i) => (
              <div className="min-w-[25%]  max-w-[30%]  cursor-pointer" onClick={() => navigate(`/docs/folder/${data._id}`, { state: { data } })} key={i}>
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

        {/* Table */}
        <TableComponent 
          columns={columns} 
          data={tableFormattedData} 
          pagination={true} 
          handleUpdateFileStatus={handleUpdateFileStatus} 
          deleteFile={deleteFile} 
          tableData={folderTableData}  
        />

      </div>

      {/* Add Folder Document Modal */}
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
        fetchFolders={fetchSubFolders}
        folder={id}
        navigate={navigate}
      />
    </div>
  );
}

export default FolderPage;
