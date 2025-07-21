import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import {
    API,
    LEAVE_ENDPOINTS,
    USER_ENDPOINTS,
    getAxiosError,
    isAdmin,
    isAllowed
} from '../../helpers/constants';
import {
  FaChevronLeft,
  FaChevronRight,
  FaCheck,
  FaTimes,
  FaEdit,
  FaTrash,
  FaUserTie,
  FaUserClock,
  FaCalendarCheck,
  FaFilter,
  FaSearch,
  FaDownload
} from 'react-icons/fa';
import 'react-big-calendar/lib/css/react-big-calendar.css';

import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

import { transformLeavesToEvents } from "../../utils/utils"

const AdminLeaveView = ({ currentUser, switchView }) => {

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch()
  const { register, handleSubmit, reset } = useForm();

  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filter, setFilter] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [leaveData, setLeaveData] = useState([]);
  const [employeeData, setEmployeeData] = useState([]);
  const [rejectReason, setRejectReason] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'calendar'

  // Fetch pending leaves data
  const fetchPendingLeaves = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(LEAVE_ENDPOINTS.getPending)
        .then((response) => {
          setLeaveData(response.data);
          const calendarEvents = transformLeavesToEvents(response.data);
          setEvents(calendarEvents);
          console.log("events :", response.data)
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  // Fetch employees data
  const fetchEmployees = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(USER_ENDPOINTS.get)
        .then((response) => {
          setEmployeeData(response.data.users || response.data || []);
          console.log("users :", response.data)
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
    fetchPendingLeaves();
    // fetchEmployees();
  }, []);

  const getEmployeeDetails = (employeeId) => {
    if (!employeeData || !Array.isArray(employeeData)) return {};
    return employeeData.find(emp => emp._id === employeeId) || {};
  };

  const handleApprove = async (id) => {
    setIsProcessing(true);
    try {
      await API.patch(LEAVE_ENDPOINTS.approve.replace(':id', id));
      enqueueSnackbar('Leave approved successfully', { variant: 'success' });
      fetchPendingLeaves();
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      setIsProcessing(false);
      setSelectedEvent(null);
    }
  };

  const handleReject = async (id, reason) => {
    if (!reason) {
      enqueueSnackbar('Please provide a rejection reason', { variant: 'warning' });
      return;
    }

    setIsProcessing(true);
    try {
      await API.patch(LEAVE_ENDPOINTS.reject.replace(':id', id), { reason });
      enqueueSnackbar('Leave rejected successfully', { variant: 'success' });
      fetchPendingLeaves();
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      setIsProcessing(false);
      setSelectedEvent(null);
      setRejectReason('');
    }
  };

  const handleDelete = async (id) => {
    setIsProcessing(true);
    try {
      await API.delete(LEAVE_ENDPOINTS.delete.replace(':id', id));
      enqueueSnackbar('Leave deleted successfully', { variant: 'success' });
      fetchPendingLeaves();
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      setIsProcessing(false);
      setSelectedEvent(null);
    }
  };

  const filteredEvents = events.filter(event => {
    const employee = getEmployeeDetails(event.resource?.employee?._id);
    const employeeName = employee?.name || '';
    const matchesFilter = filter === 'all' ? true : event.resource?.status === filter;
    const matchesSearch = employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         event.resource?.leaveType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee?.department?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const statusCounts = {
    pending: events.filter(e => e.resource?.status === 'pending').length,
    approved: events.filter(e => e.resource?.status === 'approved').length,
    rejected: events.filter(e => e.resource?.status === 'rejected').length,
    total: events.length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Leave Management</h1>
            <p className="text-gray-500">Admin dashboard for managing employee leave requests</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={switchView}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <FaUserTie size={14} />
              Employee View
            </button>
            <button 
              onClick={() => setViewMode(viewMode === 'table' ? 'calendar' : 'table')}
              className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
            >
              <FaCalendarCheck size={14} />
              {viewMode === 'table' ? 'Calendar View' : 'Table View'}
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <FaUserClock size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Requests</p>
                <p className="text-xl text-gray-300 font-semibold">{statusCounts.pending}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <FaCheck size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Approved</p>
                <p className="text-xl text-gray-300 font-semibold">{statusCounts.approved}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                <FaTimes size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rejected</p>
                <p className="text-xl text-gray-300 font-semibold">{statusCounts.rejected}</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <FaUserTie size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Requests</p>
                <p className="text-xl text-gray-300 font-semibold">{statusCounts.total}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search employees, leave types..."
                className="pl-10 w-full border text-gray-500 border-gray-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaFilter className="text-gray-400" />
                </div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="appearance-none pl-10 pr-8 border text-gray-500 border-gray-200 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Requests</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <AnimatePresence>
                  {filteredEvents.map((event) => {
                    const employee = event.resource?.employee || {};
                    const employeeName = employee.firstName ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee';
                    const status = event.resource?.status || 'pending';
                    const leaveType = event.resource?.leaveType || 'Leave';
                    const department = employee.department || 'Unknown Department';
                    const position = employee.position || 'Employee';
                
                    return (
                      <motion.tr 
                        key={event.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 uppercase">
                              {employeeName.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 capitalize">{employeeName}</div>
                              <div className="text-sm text-gray-500">
                                {employee?.department || 'Employee'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span 
                              className="w-3 h-3 rounded-full mr-2" 
                              style={{ backgroundColor: event.color }}
                            />
                            <span className="text-sm font-medium text-gray-700">{leaveType}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {moment(event.start).format('MMM D')} - {moment(event.end).format('MMM D, YYYY')}
                          </div>
                          <div className="text-sm text-gray-500">
                            {moment(event.end).diff(moment(event.start), 'days') + 1} days
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            status === 'approved' ? 'bg-green-100 text-green-800' :
                            status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setSelectedEvent(event)}
                              className="text-blue-600 hover:text-blue-800 p-1 rounded-full hover:bg-blue-50"
                              title="View Details"
                            >
                              <FaEdit size={16} />
                            </motion.button>
                            
                            {status === 'pending' && (
                              <>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleApprove(event.resource?._id)}
                                  className="text-green-600 hover:text-green-800 p-1 rounded-full hover:bg-green-50"
                                  disabled={isProcessing}
                                  title="Approve"
                                >
                                  <FaCheck size={16} />
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleReject(event.resource?._id)}
                                  className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-50"
                                  disabled={isProcessing}
                                  title="Reject"
                                >
                                  <FaTimes size={16} />
                                </motion.button>
                              </>
                            )}
                            {/* <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDelete(event.resource?._id)}
                              className="text-gray-600 hover:text-gray-800 p-1 rounded-full hover:bg-gray-50"
                              disabled={isProcessing}
                              title="Delete"
                            >
                              <FaTrash size={16} />
                            </motion.button> */}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
            {filteredEvents.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No leave requests found matching your criteria
              </div>
            )}
          </div>
        </motion.div>


        {/* Leave Details Modal */}
        <AnimatePresence>
          {selectedEvent && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-opacity-10 flex p-4 z-50 right-0 bg-opacity-50 backdrop-blur-sm left-0 justify-center items-center w-full h-full md:inset-0 max-h-full"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-xl shadow-lg w-full max-w-md"
              >
                <div className="flex justify-between items-center border-b border-gray-200 p-4">
                  <h3 className="text-lg font-semibold text-gray-800">Leave Request Details</h3>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
                  >
                    <FaTimes />
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  {/* Employee details and other info remains the same */}

                  {selectedEvent.resource?.status === 'pending' && (
                    <div className="col-span-2">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Rejection Reason (required if rejecting)
                      </p>
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter reason for rejection..."
                        rows={3}
                      />
                    </div>
                  )}
                </div>
                <div className="border-t border-gray-200 p-4 flex justify-end space-x-3">
                  {selectedEvent.resource?.status === 'pending' && (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleApprove(selectedEvent.resource?._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                        disabled={isProcessing}
                      >
                        <FaCheck size={14} />
                        Approve
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleReject(selectedEvent.resource?._id, rejectReason)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                        disabled={isProcessing || !rejectReason}
                      >
                        <FaTimes size={14} />
                        Reject
                      </motion.button>
                    </>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setSelectedEvent(null);
                      setRejectReason('');
                    }}
                    className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminLeaveView;