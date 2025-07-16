import React, { useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { useForm } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-datepicker/dist/react-datepicker.css';
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";

// Setup calendar localizer
const localizer = momentLocalizer(moment);

const LeaveManagement = () => {
  // State for leave requests
  const [events, setEvents] = useState([
    {
      id: 1,
      title: 'John - Vacation (Paid)',
      start: new Date(2025, 7, 10),
      end: new Date(2025, 7, 25),
      status: 'approved',
      type: 'vacation',
      paid: true,
      color: '#4CAF50'
    },
    {
      id: 2,
      title: 'Sarah - Sick Leave (Unpaid)',
      start: new Date(2025, 7, 18),
      end: new Date(2025, 7, 25),
      status: 'pending',
      type: 'sick',
      paid: false,
      color: '#FFC107'
    },
  ]);

  // Form handling
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit new leave request
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEvent = {
      id: events.length + 1,
      title: `${data.name} - ${data.leaveType} (${data.paidLeave ? 'Paid' : 'Unpaid'})`,
      start: startDate,
      end: endDate,
      status: 'pending',
      type: data.leaveType,
      paid: data.paidLeave,
      color: data.paidLeave ? '#4CAF50' : '#FFC107'
    };
    
    setEvents([...events, newEvent]);
    reset();
    setDateRange([null, null]);
    setIsSubmitting(false);
    
    // Show success notification
    alert('Leave request submitted successfully!');
  };

  // Calendar event styling
  const eventStyleGetter = (event) => {
    return { 
      style: { 
        backgroundColor: event.color,
        borderRadius: '4px',
        opacity: 0.8,
        color: 'white',
        border: '0px',
        display: 'block'
      } 
    };
  };

  // Handle event selection
  const onSelectEvent = (event) => {
    setSelectedEvent(event);
  };

  // Calculate leave days
  const calculateLeaveDays = () => {
    if (!startDate || !endDate) return 0;
    const diffTime = Math.abs(endDate - startDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar View */}

          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
  <div className="flex justify-between items-center mb-6">
    <h2 className="text-2xl font-bold text-gray-800">Team Leave Calendar</h2>
  </div>
  
  <div className="h-[600px]">
    <Calendar
      localizer={localizer}
      events={events}
      startAccessor="start"
      endAccessor="end"
      onSelectEvent={onSelectEvent}
      eventPropGetter={eventStyleGetter}
      selectable
      onSelectSlot={({ start, end }) => setDateRange([start, end])}
      components={{
        toolbar: (props) => (
          <div className="flex justify-between items-center mb-4 px-2">
            <h3 className="text-lg font-semibold text-gray-700">
              {moment(props.date).format('MMMM YYYY')}
            </h3>
          </div>
        ),
        month: {
          dateHeader: ({ date, label }) => (
            <div className="flex flex-col items-center justify-center w-full h-full">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-800 font-medium">
                {moment(date).format('D')}
              </div>
            </div>
          ),
        },
      }}
      style={{
        '--rbc-today-bg': '#e0e7ff20',
        '--rbc-selected-bg': '#6366f130',
        '--rbc-event-bg': 'transparent',
        '--rbc-event-border': 'none',
      }}
    />
  </div>
</div>



          {/* <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Team Leave Calendar</h2>
            </div>
           
            <div className="h-[600px]">
                <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                onSelectEvent={onSelectEvent}
                eventPropGetter={eventStyleGetter}
                selectable
                onSelectSlot={({ start, end }) => setDateRange([start, end])}
                components={{
                    toolbar: (props) => (
                    <div className="flex justify-between items-center mb-4">
                     <h3 className="text-lg font-semibold text-gray-800">
                       {moment(props.date).format('MMMM YYYY')}
                     </h3>
                    </div>
                    ),
                    timeSlotWrapper: ({ children }) => (
                    <div className="border-r border-gray-100 last:border-r-0">{children}</div>
                    ),
                }}
                style={{
                    // Custom calendar styling
                    '--rbc-today-bg': '#f0f7ff',
                    '--rbc-selected-bg': '#e3f2fd',
                    '--rbc-event-bg': 'transparent',
                    '--rbc-event-border': 'none',
                }}
                />
            </div>
          </div> */}

          {/* Leave Request Form */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">Request Leave</h2>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  className={`w-full p-3 border ${errors.name ? 'border-red-500' : 'border-gray-300'} text-xs text-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
                  placeholder="Enter your name"
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select
                  {...register('leaveType', { required: 'Leave type is required' })}
                  className={`w-full p-3 border ${errors.leaveType ? 'border-red-500' : 'border-gray-300'} text-xs text-gray-700 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500`}
                >
                  <option value="">Select leave type</option>
                  <option value="vacation">Vacation</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal Day</option>
                  <option value="bereavement">Bereavement</option>
                  <option value="maternity">Maternity/Paternity</option>
                </select>
                {errors.leaveType && <p className="mt-1 text-sm text-red-600">{errors.leaveType.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Date Range</label>
                <DatePicker
                  selectsRange
                  startDate={startDate}
                  endDate={endDate}
                  onChange={(update) => setDateRange(update)}
                  className={`w-full p-3 text-xs border ${!dateRange[0] ? 'border-gray-300' : 'border-green-500'} text-gray-700 rounded-lg focus:border-green-500`}
                  required
                  placeholderText="Select leave dates"
                  minDate={new Date()}
                />
                {dateRange[0] && (
                  <p className="mt-2 text-sm text-gray-600">
                    {calculateLeaveDays()} day{calculateLeaveDays() > 1 ? 's' : ''} selected
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Leave Type</label>
                <div className="flex border border-green-400 rounded-lg p-6 items-center space-x-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      {...register('paidLeave')}
                      value={true}
                      defaultChecked
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                    />
                    <span className="ml-2 text-xs text-gray-700">Paid Leave</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      {...register('paidLeave')}
                      value={false}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                    />
                    <span className="ml-2 text-xs text-gray-700">Unpaid Leave</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (Optional)</label>
                <textarea
                  {...register('reason')}
                  rows={3}
                  className="w-full text-xs text-gray-700 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Brief reason for leave"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !startDate || !endDate}
                className={`w-full py-3 px-4 rounded-lg font-medium text-white ${isSubmitting || !startDate || !endDate ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Leave Request'}
              </button>
            </form>

            {selectedEvent && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="font-medium text-gray-800 mb-2">Selected Leave</h3>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Employee:</span> {selectedEvent.title.split(' - ')[0]}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Type:</span> {selectedEvent.type}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Status:</span> {selectedEvent.status}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Dates:</span> {moment(selectedEvent.start).format('MMM D')} - {moment(selectedEvent.end).format('MMM D, YYYY')}
                </p>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  Close details
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveManagement;











