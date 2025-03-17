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

import { IoNewspaperOutline } from "react-icons/io5";
import { MdArrowBackIosNew } from "react-icons/md";

function FolderPage({  }) {

  const [openModal, setOpenModal] = useState(false);
  const [folderTableData, setFolderTableData] = useState([]);
  const [page, setPage] = useState(1);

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
  }, [data]);

  const columns = ['ID', 'File Name', 'status', 'Editor', 'Action'];

  const tableFormattedData = folderTableData.map(item => [
    item._id,
    item.originalFileName,  
    item.status || "N/A",
    item.editor ? `${item?.editor?.firstName} ${item?.editor?.lastName}` : "Unknown",  
  ]);

  return (
    <div className="min-h-screen w-screen bg-gray-100">
      {/* Page Header */}
     
      <div className="flex justify-between py-6 px-4 bg-green-500 text-white">
        <button className="flex items-center text-center gap-2 border border-white h-10 hover:bg-green-600" onClick={() => navigate(-1)}>
            <MdArrowBackIosNew />
            <p>Back</p>
        </button>
        <div className="text-end">
          <h1 className="text-3xl font-bold capitalize">{data?.title} Folder</h1>
          <p className="mt-2">Keep documents secured and visible only to you and your authorized team</p>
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
          <button
            className="flex gap-2 p-2 rounded-lg border border-green-500"
            onClick={toggleModal}
          >
            <IoNewspaperOutline className="text-green-500" size={15} />
            <p className="text-xs text-black">Add documents</p>
          </button>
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
    </div>
  );
}

export default FolderPage;
