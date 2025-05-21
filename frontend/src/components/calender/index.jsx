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
  isSameDay
} from 'date-fns';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  CHECKIN_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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
    
    const dayNumber = day.getDate();
    const dateStr = format(day, 'yyyy-MM-dd');
    
    // Skip weekends
    if (isWeekend(day)) return false;
    
    // Skip if already has a status
    const hasStatus = statusUpdates.some(entry => entry.date === dateStr);
    if (hasStatus) return false;
    
    // Check if it's a past day in the current month
    const today = new Date();
    if (day.getMonth() === currentMonth && day.getDate() < today.getDate() && day.getMonth() === today.getMonth()) {
      return true;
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
      if (date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()) {
        const todayEntry = response.data.find(
          entry => entry.day === today.getDate()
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
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  // Check if a day should be disabled (future days or not today)
  const isDayDisabled = (day) => {
    if (!day) return true;
    return !isToday(day);
  };

  return (
    <div className="space-y-4 mt-8">
      <div className="flex justify-center items-center my-8">
        <h2 className="text-xl text-black font-semibold">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 text-center font-bold text-black">
        {weekDays.map(day => (
          <div key={day} className="py-2">{day}</div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {daysArray.map((day, index) => {
          const dayNumber = day ? day.getDate() : null;
          const dateStr = day ? format(day, 'yyyy-MM-dd') : null;
          const isSelected = selectedDay === dayNumber;
          const disabled = isDayDisabled(day);
          
          // Find status for this day
          const dayEntry = statusUpdates.find(entry => entry.date === dateStr);
          const dayStatus = dayEntry?.status;
          
          // Check if should be marked red (missing attendance on a weekday)
          const isMissing = shouldMarkRed(day, statusUpdates, currentDate.getMonth());
          
          // Determine cell color
          let cellColor = 'bg-white border-gray-200 text-black';
          if (disabled) {
            cellColor = 'bg-gray-100 border-gray-200 text-gray-400';
          } else if (isMissing) {
            cellColor = 'bg-red-500 border-red-300 text-red-900';
          } else if (dayStatus === 'approved') {
            cellColor = 'bg-green-100 border-green-300 text-green-900';
          } else if (dayStatus === 'pending') {
            cellColor = 'bg-yellow-100 border-yellow-300 text-yellow-900';
          } else if (dayStatus === 'rejected') {
            cellColor = 'bg-red-100 border-red-300 text-red-900';
          } else if (isSelected) {
            cellColor = 'bg-blue-100 border-blue-300 text-blue-900';
          }

          return (
            <div
              key={index}
              className={`min-h-12 p-2 border rounded ${cellColor} ${
                !day ? 'bg-transparent border-transparent' : 
                disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'
              }`}
              onClick={() => !disabled && day && markPresent(day)}
            >
              {day && (
                <>
                  <div className="font-semibold text-right">{dayNumber}</div>
                  <div className="text-xs mt-1">
                    {dayStatus && (
                      <span className={`px-1 py-0.5 rounded ${
                        dayStatus === 'approved' ? 'bg-green-200 text-green-800' :
                        dayStatus === 'pending' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-red-200 text-red-800'
                      }`}>
                        {dayStatus}
                      </span>
                    )}
                    {isMissing && !dayStatus && !disabled && (
                      <span className="px-1 py-0.5 rounded bg-red-200 text-red-800">
                        missing
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;