import React, { useState, useEffect } from 'react';
import { format, getDaysInMonth, getDay, startOfMonth, endOfMonth } from 'date-fns';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";

// Helpers
import {
  API,
  USER_ENDPOINTS,
  CHECKIN_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
  isAdmin
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";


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
    const now = new Date();
    generateCalendarDays(now);
    fetchStatusUpdates();
  }, []);

  // const fetchStatusUpdates = async () => {
  //   try {
  //     const startDate = format(startOfWeek(currentDate), 'yyyy-MM-dd');
  //     const endDate = format(endOfWeek(currentDate), 'yyyy-MM-dd');
      
  //     API.get(`${CHECKIN_ENDPOINTS.get}?start=${startDate}&end=${endDate}`)
  //     .then((response) => {
  //       setStatusUpdates(response.data);
  //     })

  //   } catch (error) {
  //     enqueueSnackbar('Failed to fetch attendance data', { variant: 'error' });
  //   }
  // };

  const fetchStatusUpdates = async () => {
    try {
      const startDate = format(startOfMonth(currentDate), 'yyyy-MM-dd'); // 1st of month
      const endDate = format(endOfMonth(currentDate), 'yyyy-MM-dd');     // last of month
  
      const response = await API.get(`${CHECKIN_ENDPOINTS.get}?start=${startDate}&end=${endDate}`);
      setStatusUpdates(response.data);
  
    } catch (error) {
      enqueueSnackbar('Failed to fetch attendance data', { variant: 'error' });
    }
  };


console.log("statusUpdates :", statusUpdates)

  const generateCalendarDays = (date) => {
    const month = date.getMonth();
    const year = date.getFullYear();
    const daysInMonth = getDaysInMonth(new Date(year, month));
    
    const firstDayOfMonth = new Date(year, month, 1);
    const startingDayOfWeek = getDay(firstDayOfMonth);
    const startingIndex = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;
    
    const days = [];
    
    for (let i = 0; i < startingIndex; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    setDaysArray(days);
  };

  const markPresent = async (day) => {

    if (!day || !currentUser) {
      enqueueSnackbar('Please select a day and ensure you are logged in', { variant: 'error' });
      return;
    }

    const dayNumber = day.getDate();
    const dateStr = format(day, 'yyyy-MM-dd');

    try {
      setLoading(true);
      
      if (selectedDay === dayNumber) {
        // Unmark present
        API.delete(`${CHECKIN_ENDPOINTS.delete}?date=${dateStr}&userId=${currentUser._id}`)
        .then((response) => {
          setSelectedDay(null);
        })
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
      await fetchStatusUpdates();
      
    } catch (error) {
      enqueueSnackbar('Failed to update attendance', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
    generateCalendarDays(newDate);
    fetchStatusUpdates();
  };

  return (
    <div className="space-y-4 mt-8">
      <div className="flex justify-between items-center">
        <button 
          onClick={() => navigateMonth(-1)}
          className="px-3 py-1 bg-green-500 rounded text-xs"
        >
          Previous
        </button>
        <h2 className="text-xl text-black font-semibold">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <button 
          onClick={() => navigateMonth(1)}
          className="px-3 py-1 bg-green-500 rounded text-xs"
        >
          Next
        </button>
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
          const isSelected = selectedDay === dayNumber;
          const dayStatus = statusUpdates.find(
            entry => entry.day === dayNumber && entry.user === user
          )?.status;

          return (
            <div
              key={index}
              className={`min-h-12 p-2 border rounded cursor-pointer ${
                !day ? 'bg-transparent border-transparent' :
                isSelected ? 'bg-green-100 border-green-500 text-green-900' :
                'bg-white hover:bg-gray-50 border-gray-200 text-black'
              }`}
              onClick={() => markPresent(day)}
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