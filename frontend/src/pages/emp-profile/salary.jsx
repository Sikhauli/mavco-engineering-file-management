import React from 'react';
import { CiEdit } from "react-icons/ci";

function Salary() {
  return (
    <>
      <div className="px-4 md:py-8 border border-gray-300 shadow-lg my-4 rounded">
        <div className='flex justify-between items-center mb-8'>
          <p className='text-black text-xl font-bold sm:text-2xl'>Salary Information (Monthly)</p>
          <div>
            <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
          </div>
        </div>

        <div className="mb-4 grid gap-4 sm:grid-cols-2 sm:gap-8 lg:gap-16">
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-900">Base Salary</dt>
              <dd className="text-gray-500 text-xs">$6,667 per month</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900">Bonus</dt>
              <dd className="text-gray-500 text-xs">$417 per month</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900">Deductions</dt>
              <dd className="text-gray-500 text-xs">$208 per month (Taxes & Benefits)</dd>
            </dl>
          </div>
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-900">Payment Frequency</dt>
              <dd className="text-gray-500 text-xs">Monthly</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900">Net Salary</dt>
              <dd className="text-gray-500 text-xs">$6,876 per month</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900">Last Payment Date</dt>
              <dd className="text-gray-500 text-xs">March 15, 2025</dd>
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}

export default Salary;
