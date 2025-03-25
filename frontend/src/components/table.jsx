import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted,
  dataGridStyle
} from "../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { hideLoading, showLoading } from "../redux/slices/loadingSlice";

import FileViewer from '../components/FileView/FileViewer';
import { RiDeleteBin5Line } from "react-icons/ri";
import { LuScanEye } from "react-icons/lu";
import { IoCloudDownloadOutline, IoMove } from "react-icons/io5";

const TableComponent = ({ columns, data, pagination, deleteFile, handleUpdateFileStatus, tableData }) => {

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [matchingData, setMatchingData] = useState([])
  const itemsPerPage = 10;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

  const currentUser = useSelector((state) => state.user.value);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const deleteUser = (userId) => {
    deleteFile(userId)
  };

  const handleUpdateUserStatus = (userId) => {
    handleUpdateFileStatus(userId)
  };

  const handleDownload = (file) => {
    if (currentUser) {
      const data = tableData.find(item => item._id === file[0])
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.download}?fileName=${data.imageName}`)
        .then((response) => {
          const { presignedUrl } = response.data;
  
          if (presignedUrl) {
            const anchor = document.createElement('a');
            anchor.href = presignedUrl;
            anchor.target = '_blank';
            anchor.download = data.originalFileName;
            document.body.appendChild(anchor);
            anchor.click();
            document.body.removeChild(anchor);
          } else {
            console.error('No pre-signed URL received');
          }
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: 'error' });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const handleViewFile = (file) => {
    setSelectedFile(file);
    setMatchingData(tableData.find(item => item._id === file[0]))
  };

  return (
    <div className="bg-white relative overflow-x-auto shadow-md sm:rounded-lg my-8">
      <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th scope="col" className="p-4">
              <div className="flex items-center">
                <input
                  id="checkbox-all-search"
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:focus:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <label htmlFor="checkbox-all-search" className="sr-only">
                  checkbox
                </label>
              </div>
            </th>
            {columns.map((column, index) => (
              <th key={index} scope="col" className="px-6 py-3">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {currentItems.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              <td className="w-4 p-4">
                <div className="flex items-center">
                  <input
                    id={`checkbox-table-search-${rowIndex}`}
                    type="checkbox"
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:focus:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <label
                    htmlFor={`checkbox-table-search-${rowIndex}`}
                    className="sr-only"
                  >
                    checkbox
                  </label>
                </div>
              </td>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-6 py-4">
                  {cell}
                </td>
              ))}
              <td className="px-6 py-4">
                <div className="flex items-center gap-3 justify-center">
                  <div
                    className="flex gap-1 p-1 rounded-lg border border-green-500 items-center cursor-pointer"
                    onClick={() => deleteUser(row[0])} 
                    
                  >
                    <RiDeleteBin5Line title="Delete account" className="text-red-500 cursor-pointer" size={15} />
                    <p className="text-[10px]">Delete</p>
                  </div>
                  {row[1].includes('.') && (
                      <>
                        <div
                          className="flex gap-1 p-1 rounded-lg border border-green-500 items-center cursor-pointer"
                          onClick={() => handleDownload(row)}
                        >
                          <IoCloudDownloadOutline title="Download File" className="text-green-500 cursor-pointer" />
                          <p className="text-[10px]">Download</p>
                        </div>
                        <div
                          className="flex gap-1 p-1 rounded-lg border border-green-500 items-center cursor-pointer"
                          onClick={() => console.error.log('')}
                        >
                          <IoMove  title="Update File" />
                        </div>
                      </>
                    )}
                    {!row[1].includes('.') && ( 
                      <div
                        className="flex gap-1 p-1 rounded-lg border border-green-500 items-center cursor-pointer"
                        onClick={() => navigate(`/docs/employee/${row[0]}`)}
                      >
                        <LuScanEye title="View File" className="text-green-500 cursor-pointer" />
                        <p className="text-[10px]">View</p>
                      </div>
                    )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && (
        <nav className="flex items-center flex-column flex-wrap md:flex-row justify-between pt-4" aria-label="Table navigation">
          <span className="text-sm font-normal text-gray-500 dark:text-gray-400 mb-4 md:mb-0 block w-full md:inline md:w-auto">
            Showing <span className="font-semibold text-gray-900 dark:text-white">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, data.length)}</span> of <span className="font-semibold text-gray-900 dark:text-white">{data.length}</span>
          </span>
          <ul className="inline-flex -space-x-px rtl:space-x-reverse text-sm h-8">
            <li>
              <a
                href="#"
                onClick={() => handlePageChange(currentPage - 1)}
                className={`flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 rounded-s-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${currentPage === 1 ? 'cursor-not-allowed opacity-50' : ''}`}
                aria-disabled={currentPage === 1}
              >
                Previous
              </a>
            </li>
            {[...Array(Math.ceil(data.length / itemsPerPage))].map((_, pageIndex) => (
              <li key={pageIndex}>
                <a
                  href="#"
                  onClick={() => handlePageChange(pageIndex + 1)}
                  className={`flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${currentPage === pageIndex + 1 ? 'bg-blue-600 text-white' : ''}`}
                >
                  {pageIndex + 1}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#"
                onClick={() => handlePageChange(currentPage + 1)}
                className={`flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${currentPage === Math.ceil(data.length / itemsPerPage) ? 'cursor-not-allowed opacity-50' : ''}`}
                aria-disabled={currentPage === Math.ceil(data.length / itemsPerPage)}
              >
                Next
              </a>
            </li>
          </ul>
        </nav>
      )}
        {/* Display the file viewer if a file is selected */} {/* not using no more */}
        {selectedFile && (
          <div className="mt-4">
            <h3>Viewing: {matchingData.originalFileName}</h3>
            <FileViewer file={matchingData} />
          </div>
      )}
    </div>
  );
};

export default TableComponent;
