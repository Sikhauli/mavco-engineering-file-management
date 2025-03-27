import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const CustomDatePicker = ({ selectedDate, setSelectedDate }) => {
    return (
        <div className="w-full">
            <DatePicker
                selected={selectedDate ? new Date(selectedDate) : null}
                onChange={(date) => setSelectedDate(date?.toISOString().split('T')[0] || '')}
                dateFormat="yyyy-MM-dd"
                className=" w-[50px] bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                wrapperClassName="w-full" 
                placeholderText="Select date"
                showYearDropdown
                scrollableYearDropdown
            />
        </div>
    );
};

export default CustomDatePicker;
