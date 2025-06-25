import { useState, useEffect} from 'react';
import { FiSettings } from 'react-icons/fi';

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


const GeneralSettings = ({ settings, onInputChange, onTopLevelInputChange }) => {

  const [calendarDate, setCalendarDate] = useState(() => {
    const currentYear = new Date().getFullYear();
    const day = settings?.paymentSettings?.payDay || 1;
    return new Date(currentYear, 0, Math.min(day, 31)); // Month 0 = January
  });
  
  // Update calendarDate when payDay changes
  useEffect(() => {
    if (settings?.paymentSettings?.payDay) {
      setCalendarDate(new Date(2025, calendarDate.getMonth(), settings.paymentSettings.payDay));
    }
  }, [settings?.paymentSettings?.payDay]);

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 flex items-center">
        <FiSettings className="mr-2" /> General Settings
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
          <input
            type="text"
            value={settings?.name}
            onChange={(e) => onTopLevelInputChange('name', e.target.value)}
            className="w-full p-2 text-gray-500 text-xs border border-gray-300 rounded-md focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Payroll Schedule</label>
          <select
            value={settings?.paymentSettings?.payrollSchedule}
            onChange={(e) => onInputChange('paymentSettings', 'payrollSchedule', e.target.value)}
            className="w-full p-2 text-gray-500 text-xs border border-gray-300 rounded-md"
          >
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-Weekly</option>
            <option value="semi-monthly">Semi-Monthly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        

{/* 
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Payment Day
          </label>
          <DatePicker
            selected={calendarDate.getDate()}
            onChange={(date) => {
              setCalendarDate(date);
              const day = date?.getDate();
              if (day) {
                onInputChange('paymentSettings', 'payDay', day); // Store as Number
              }
            }}
            dateFormat="dd MMMM yyyy"
            placeholderText="Pick a day"
            className="w-full p-2 border text-gray-500 text-xs border-gray-300 rounded-md"
          />
        </div> */}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Payment Day
          </label>
          <DatePicker
            selected={calendarDate}
            onChange={(date) => {
              setCalendarDate(date);
              const day = date?.getDate();
              if (day) {
                onInputChange('paymentSettings', 'payDay', day); 
              }
            }}
            dateFormat="d" 
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
            yearDropdownItemNumber={10}
            scrollableYearDropdown
            minDate={new Date(2025, 0, 1)}
            maxDate={new Date(2025, 11, 31)}
            className="w-full p-2 border text-gray-500 text-xs border-gray-300 rounded-md"
            placeholderText="Select day (1-31)"
          />
        </div>

        {/* <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
          <select
            value={settings?.paymentSettings?.paymentDate}
            onChange={(e) => onInputChange('paymentSettings', 'payDay', e.target.value)}
            className="w-full p-2 border text-gray-500 text-xs border-gray-300 rounded-md"
          >
            {['1st', '5th', '10th', '15th', '20th', '25th', 'Last day'].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div> */}
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">First Payroll Month</label>
          <select
            value={settings?.paymentSettings?.firstPayrollMonth}
            onChange={(e) => onInputChange('paymentSettings', 'firstPayrollMonth', e.target.value)}
            className="w-full p-2 text-gray-500 text-xs border border-gray-300 rounded-md"
          >
            {['January', 'February', 'March', 'April', 'May', 'June', 
              'July', 'August', 'September', 'October', 'November', 'December'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pay Period</label>
          <select
            value={settings?.paymentSettings?.payPeriod}
            onChange={(e) => onInputChange('paymentSettings', 'payPeriod', e.target.value)}
            className="w-full p-2 text-gray-500 text-xs border border-gray-300 rounded-md"
          >
            <option value="calendar-month">Calendar Month</option>
            <option value="4-week">4-Week Cycle</option>
            <option value="custom">Custom</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;