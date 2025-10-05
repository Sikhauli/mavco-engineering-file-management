import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import {
  API,
  LEAVE_ENDPOINTS,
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
  FaCalendarCheck
} from 'react-icons/fa';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-datepicker/dist/react-datepicker.css';

import { getSouthAfricanHolidays } from '../../utils/holidays';
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

import { transformLeavesToEvents } from "../../utils/utils"

// Setup calendar localizer
const localizer = momentLocalizer(moment);

// Mock data
const mockLeaveTypes = [
  { id: 1, name: 'Vacation', color: '#4CAF50'},
  { id: 2, name: 'Sick Leave', color: '#2196F3'},
  { id: 3, name: 'Personal Day', color: '#9C27B0'},
  { id: 4, name: 'Maternity/Paternity', color: '#CCCFFD'},
  { id: 5, name: 'Other', color: '#607D8B'},

];

const EmployeeLeaveView = ({ currentUser, switchView }) => {

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch()

  const [events, setEvents] = useState([]);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [data, setData] = useState()

  // const [leaveData, setLeaveData] = useState([])
  const [leaveData, setLeaveData] = useState({
    leaveType: '',
    startDate: null,
    endDate: null,
    paidLeave: true,
    reason: ''
  });

  const [leaveDaysInfo, setLeaveDaysInfo] = useState({
    totalDays: 0,
    businessDays: 0,
    holidays: 0,
    weekends: 0
  });

  const onSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  const calculateLeaveDays = (startDate, endDate) => {
    if (!startDate || !endDate) return { totalDays: 0, businessDays: 0, holidays: 0 };
    
    // Clone dates to avoid modifying originals
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Reset hours to avoid time issues
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    
    // Get holidays for the relevant years
    const startYear = start.getFullYear();
    const endYear = end.getFullYear();
    const holidays = [];
    
    // Get holidays for all years in range
    for (let year = startYear; year <= endYear; year++) {
      holidays.push(...getSouthAfricanHolidays(year));
    }
    
    // Convert to date strings for comparison
    const holidayDates = holidays.map(h => h.date.toDateString());
    
    let totalDays = 0;
    let businessDays = 0;
    let holidayCount = 0;
    const current = new Date(start);
    
    while (current <= end) {
      totalDays++;
      const day = current.getDay(); // 0 = Sunday, 6 = Saturday
      const isWeekend = day === 0 || day === 6;
      const isHoliday = holidayDates.includes(current.toDateString());
      
      if (isHoliday) holidayCount++;
      if (!isWeekend && !isHoliday) businessDays++;
      
      current.setDate(current.getDate() + 1);
    }
    
    return {
      totalDays,
      businessDays,
      holidays: holidayCount,
      weekends: totalDays - businessDays - holidayCount
    };
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLeaveData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    setLeaveData(prev => ({
      ...prev,
      startDate: start,
      endDate: end
    }));
    
    if (start && end) {
      const calculation = calculateLeaveDays(start, end);
      setLeaveDaysInfo(calculation);
    } else {
      setLeaveDaysInfo({
        totalDays: 0,
        businessDays: 0,
        holidays: 0,
        weekends: 0
      });
    }
  };

  const onSubmit = () => {
    dispatch(showLoading());
    setIsSubmitting(true);
    const updated = {
      ...leaveData,
      days: leaveDaysInfo?.businessDays,
      employee : currentUser._id
    }
    API.post(LEAVE_ENDPOINTS.add, updated)
      .then(() => {
        enqueueSnackbar(`Leave requested successfully!`, { variant: "success" });
        fetchLeaves();
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
        reset();
        setDateRange([null, null]);
        setIsSubmitting(false);
      });
  };

  // Fetch leaves data
  const fetchLeaves = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(LEAVE_ENDPOINTS.getMyLeaves)
        .then((response) => {
          setData(response.data);
          const calendarEvents = transformLeavesToEvents(response.data);
          setEvents(calendarEvents);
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
    fetchLeaves();
  }, []);
    
  const eventStyleGetter = (event) => {

    let backgroundColor = '#3174ad';

    if (event.resource.status === 'approved') backgroundColor = 'green';
    else if (event.resource.status === 'rejected') backgroundColor = 'red';
    else if (event.resource.status === 'pending') backgroundColor = 'orange';

    return {
      style: {
        backgroundColor: event.color,
        borderRadius: '4px',
        opacity: 0.85,
        color: '#fff',
        padding: '2px 5px',
        fontSize: '11px',
        border: 'none',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        cursor: 'pointer',
      },
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg md:text-xl font-bold text-gray-800">Leave Management</h3>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full">
              {currentUser?.leaveDaysLeft} days remaining
            </span>
            {isAdmin(currentUser) && (
              <button 
                onClick={switchView}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
              >
                Admin View
              </button>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar View */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-800">My Leave Calendar</h2>
              <div className="flex space-x-2 my-2">
                {mockLeaveTypes.map(type => (
                  <div key={type.id} className="flex items-center">
                    <span 
                      className="w-3 h-3 rounded-full mr-1" 
                      style={{ backgroundColor: type.color }}
                    ></span>
                    <span className="text-xs text-gray-600">{type.name}</span>
                  </div>
                ))}
              </div>
            </div>
  
            <div className="h-[300px]">
              <Calendar
                popup
                views={['month']}
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                onSelectEvent={onSelectEvent}
                eventPropGetter={eventStyleGetter}
                selectable
                onSelectSlot={({ start, end }) => setDateRange([start, end])}
                components={{
                  toolbar: (toolbarProps) => (
                    <div className="flex justify-between items-center mb-3">
                      <button
                        onClick={() => toolbarProps.onNavigate('PREV')}
                        className="p-2 hover:bg-gray-100 rounded-full transition"
                      >
                        <FaChevronLeft className="text-gray-600" />
                      </button>
                      <h3 className="font-medium text-gray-700">
                        {moment(toolbarProps.date).format('MMMM YYYY')}
                      </h3>
                      <button
                        onClick={() => toolbarProps.onNavigate('NEXT')}
                        className="p-2 hover:bg-gray-100 rounded-full transition"
                      >
                        <FaChevronRight className="text-gray-600" />
                      </button>
                    </div>
                  ),
                  month: {
                    dateHeader: ({ date }) => (
                      <div className="flex flex-col items-center justify-center w-full h-full">
                        <div className={`w-6 h-6 flex items-center justify-center text-sm font-medium rounded-full
                          ${moment(date).isSame(moment(), 'day') ? 'bg-green-100 text-green-700' : 'text-gray-700'}`}>
                          {moment(date).format('D')}
                        </div>
                      </div>
                    ),
                  },
                }}
                style={{
                  '--rbc-today-bg': '#e0e7ff10',
                  '--rbc-selected-bg': '#6366f110',
                }}
              />
            </div>
          </div>
          
          {/* Leave Request Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Request Leave</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select
                  name="leaveType"
                  value={leaveData.leaveType}
                  onChange={onChange}
                  className={`w-full p-3 border ${errors.leaveType ? 'border-red-500' : 'border-gray-200'} text-sm text-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-gray-50`}
                  required
                >
                  <option value="">Select leave type</option>
                  {mockLeaveTypes.map(type => (
                    <option key={type.id} value={type.name}>{type.name}</option>
                  ))}
                </select>
                {errors.leaveType && <p className="mt-1 text-xs text-red-600">Leave type is required</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
                <DatePicker
                  selectsRange
                  startDate={leaveData.startDate}
                  endDate={leaveData.endDate}
                  onChange={handleDateChange}
                  className={`w-full p-3 text-sm border ${!leaveData.startDate ? 'border-gray-200' : 'border-green-500'} text-gray-700 rounded-lg focus:border-green-500 bg-gray-50`}
                  required
                  placeholderText="Select leave dates"
                  minDate={new Date()}
                />
                {leaveData.startDate && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p>{leaveDaysInfo.businessDays} business day{leaveDaysInfo.businessDays !== 1 ? 's' : ''} selected</p>
                    <p className="text-xs text-gray-500">
                      (Including {leaveDaysInfo.weekends} weekend day{leaveDaysInfo.weekends !== 1 ? 's' : ''} and{' '}
                      {leaveDaysInfo.holidays} public holiday{leaveDaysInfo.holidays !== 1 ? 's' : ''})
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center p-3 border border-green-200 rounded-lg bg-green-50 cursor-pointer">
                    <input
                      type="radio"
                      name="paidLeave"
                      checked={leaveData.paidLeave === true}
                      onChange={() => setLeaveData(prev => ({ ...prev, paidLeave: true }))}
                      className="h-4 w-4 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Paid Leave</span>
                  </label>
                  <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="paidLeave"
                      checked={leaveData.paidLeave === false}
                      onChange={() => setLeaveData(prev => ({ ...prev, paidLeave: false }))}
                      className="h-4 w-4 text-green-600 focus:ring-green-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Unpaid Leave</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (Optional)</label>
                <textarea
                  name="reason"
                  value={leaveData.reason}
                  onChange={onChange}
                  rows={3}
                  className="w-full text-sm text-gray-700 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-gray-50"
                  placeholder="Brief reason for leave"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !leaveData.startDate || !leaveData.endDate}
                className={`w-full py-3 px-4 rounded-lg font-medium text-white ${
                  isSubmitting || !leaveData.startDate || !leaveData.endDate 
                    ? 'bg-green-400 cursor-not-allowed' 
                    : 'bg-green-600 hover:bg-green-700'
                } focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Leave Request'}
              </button>
            </form>
            {selectedEvent && (
              <div className="bg-white rounded-xl shadow-sm my-4 border border-gray-200 overflow-hidden">
                {/* Header with colored accent */}
                <div 
                  className={`h-2 ${
                    selectedEvent.resource.status === 'approved' ? 'bg-green-500' :
                    selectedEvent.resource.status === 'rejected' ? 'bg-red-500' :
                    'bg-amber-400'
                  }`}
                ></div>
                
                <div className="p-5">
                  {/* Title and Type */}
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-800">
                      {selectedEvent.resource.leaveType}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedEvent.resource.status === 'approved' ? 'bg-green-100 text-green-800' :
                      selectedEvent.resource.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {selectedEvent.resource.status.charAt(0).toUpperCase() + selectedEvent.resource.status.slice(1)}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {/* Dates */}
                    <div className="col-span-2">
                      <p className="text-gray-500 font-medium mb-1">Dates</p>
                      <p className="text-gray-800">
                        {new Date(selectedEvent.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - 
                        {new Date(selectedEvent.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>

                    {/* Duration */}
                    <div>
                      <p className="text-gray-500 font-medium mb-1">Duration</p>
                      <p className="text-gray-800">
                        {selectedEvent.resource.days} day{selectedEvent.resource.days !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Requested On */}
                    <div>
                      <p className="text-gray-500 font-medium mb-1">Requested</p>
                      <p className="text-gray-800">
                        {new Date(selectedEvent.resource.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>

                    {/* Reason - only show if exists */}
                    {selectedEvent.resource.reason && (
                      <div className="col-span-2">
                        <p className="text-gray-500 font-medium mb-1">Reason</p>
                        <p className="text-gray-800 italic">
                          {selectedEvent.resource.reason || "No reason provided"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
                    Leave ID: {selectedEvent.id.slice(0, 8)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLeaveView;