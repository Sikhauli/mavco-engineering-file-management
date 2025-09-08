import React, { useState, useEffect } from 'react';
import { 
  format, 
  getDaysInMonth, 
  getDay, 
  startOfMonth, 
  endOfMonth, 
  isWeekend, 
  isToday,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isSameYear,
  addMonths,
  subMonths
} from 'date-fns';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { FiChevronLeft, FiChevronRight, FiCheck, FiX, FiClock } from "react-icons/fi";

// Helpers
import {
  API,
  CHECKIN_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";

function Calendar() {
  const [selectedDay, setSelectedDay] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [daysArray, setDaysArray] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusUpdates, setStatusUpdates] = useState([]);
  
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  useEffect(() => {
    const init = async () => {
      generateCalendarDays(currentDate); 
      await fetchStatusUpdates(currentDate);
    };

    init();
  }, [currentDate]);

  const shouldMarkRed = (day, statusUpdates, currentMonth) => {
    if (!day) return false;
    
    const dateStr = format(day, 'yyyy-MM-dd');
    
    // Skip weekends
    if (isWeekend(day)) return false;
    
    // Skip if already has a status
    const hasStatus = statusUpdates.some(entry => entry.date === dateStr);
    if (hasStatus) return false;
    
    // Check if it's a past day in the current month
    const today = new Date();
    if (isSameMonth(day, today)) {
      return day.getDate() < today.getDate();
    }
    
    return false;
  };

  const fetchStatusUpdates = async (date) => {
    if (!currentUser?._id) return;
    
    try {
      const startDate = format(startOfMonth(date), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(date), 'yyyy-MM-dd');

      const response = await API.get(CHECKIN_ENDPOINTS.get, {
        params: {
          start: startDate,
          end: endDate,
          userId: currentUser._id
        }
      });

      setStatusUpdates(response.data);
      
      // Set selected day if current day is marked
      const today = new Date();
      if (isSameMonth(date, today)) {
        const todayEntry = response.data.find(
          entry => isSameDay(new Date(entry.date), today)
        );
        if (todayEntry) setSelectedDay(today.getDate());
      }
    } catch (error) {
      console.error('Fetch status error:', error);
      enqueueSnackbar(getAxiosError(error) || 'Failed to fetch attendance data', { 
        variant: 'error' 
      });
    }
  };

  const generateCalendarDays = (date) => {
    const month = date.getMonth();
    const year = date.getFullYear();
    const daysInMonth = getDaysInMonth(new Date(year, month));
    
    const firstDayOfMonth = new Date(year, month, 1);
    const startingDayOfWeek = getDay(firstDayOfMonth);
    const startingIndex = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;
    
    const days = [];
    
    // Add empty slots for days before the 1st of the month
    for (let i = 0; i < startingIndex; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    setDaysArray(days);
  };

  const markPresent = async (day) => {
    if (!day || !currentUser?._id) {
      enqueueSnackbar('Please select a day and ensure you are logged in', { 
        variant: 'error' 
      });
      return;
    }

    // Only allow marking for today
    if (!isToday(day)) {
      enqueueSnackbar('You can only mark attendance for today', { 
        variant: 'error' 
      });
      return;
    }

    const dayNumber = day.getDate();
    const dateStr = format(day, 'yyyy-MM-dd');

    try {
      setLoading(true);
      
      if (selectedDay === dayNumber) {
        // Unmark present
        await API.delete(`${CHECKIN_ENDPOINTS.delete}?date=${dateStr}&userId=${currentUser._id}`);
        setSelectedDay(null);
        enqueueSnackbar('Attendance unmarked successfully', { variant: 'success' });
      } else {
        // Mark present
        await API.post(CHECKIN_ENDPOINTS.add, {
          userId: currentUser._id,
          date: dateStr,
          day: dayNumber,
          status: 'pending'
        });
        setSelectedDay(dayNumber);
        enqueueSnackbar('Attendance marked successfully', { variant: 'success' });
      }
      
      // Refresh data
      await fetchStatusUpdates(currentDate);
      
    } catch (error) {
      const errorMessage = error?.response?.data?.error || 'Failed to update attendance';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction) => {
    setCurrentDate(direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
  };

  const isDayDisabled = (day) => {
    if (!day) return true;
    return !isToday(day);
  };

  const getDayStatus = (day) => {
    if (!day) return null;
    const dateStr = format(day, 'yyyy-MM-dd');
    return statusUpdates.find(entry => entry.date === dateStr)?.status;
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={() => navigateMonth('prev')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <FiChevronLeft className="text-gray-600" />
          </button>
          <button 
            onClick={() => navigateMonth('next')}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <FiChevronRight className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
          <div key={day} className="text-center font-medium text-gray-500 py-2 text-sm">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {daysArray.map((day, index) => {
          if (!day) return <div key={index} className="h-16" />;
          
          const dateStr = format(day, 'yyyy-MM-dd');
          const isCurrentDay = isToday(day);
          const isPastDay = isBefore(day, new Date()) && !isCurrentDay;
          const isFutureDay = isAfter(day, new Date());
          const isCurrentMonth = isSameMonth(day, currentDate) && isSameYear(day, currentDate);
          
          const dayStatus = getDayStatus(day);
          const isMissing = shouldMarkRed(day, statusUpdates, currentDate.getMonth());
          
          let bgColor = 'bg-white';
          let textColor = 'text-gray-700';
          let borderColor = 'border-gray-200';
          
          if (isCurrentDay) {
            bgColor = 'bg-blue-50';
            borderColor = 'border-green-500';
          }
          
          if (dayStatus === 'approved') {
            bgColor = 'bg-green-500';
            borderColor = 'border-green-500';
          } else if (dayStatus === 'rejected') {
            bgColor = 'bg-red-500';
            borderColor = 'border-red-200';
          } else if (dayStatus === 'pending') {
            bgColor = 'bg-yellow-500';
            borderColor = 'border-yellow-500';
          } else if (isMissing) {
            bgColor = 'bg-red-100';
            borderColor = 'border-red-300';
          }
          
          return (
            <div
              key={index}
              className={`h-16 p-1 border rounded-lg flex flex-col ${bgColor} ${borderColor} ${
                isCurrentDay ? 'cursor-pointer hover:bg-blue-100' : 
                isFutureDay ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              onClick={() => isCurrentDay && markPresent(day)}
            >
              <div className={`text-right text-xs font-medium ${
                isCurrentDay ? 'text-blue-600' : 
                isMissing ? 'text-red-600' : textColor
              }`}>
                {day.getDate()}
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                {dayStatus ? (
                  <div className="flex flex-col items-center">
                    <span className="text-xs flex items-center">
                      {dayStatus === 'approved' ? <FiCheck className="mr-1" size={10} /> :
                       dayStatus === 'pending' ? <FiClock className="mr-1" size={10} /> :
                       <FiX className="mr-1" size={10} />}
                      {dayStatus}
                    </span>
                  </div>
                ) : isMissing && (
                  <span className="text-xs text-red-600">Missing</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500 border border-green-200" />
            <span className="text-xs text-gray-600">Approved</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500 border border-yellow-200" />
            <span className="text-xs text-gray-600">Pending</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500 border border-red-200" />
            <span className="text-xs text-gray-600">Rejected</span>
          </div>
        </div>
        
        {isToday(currentDate) && (
          <button
            onClick={() => markPresent(new Date())}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-2"
          >
            {selectedDay === new Date().getDate() ? (
              <>
                <FiX className='text-red-500'/> <span className='text-red-500 text-xs'>Unmark</span>
              </>
            ) : (
              <>
                <FiCheck /> <span className='text-xs'>Mark Present</span> 
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default Calendar;