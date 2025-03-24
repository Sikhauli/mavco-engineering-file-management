import React from 'react'
import { CiEdit } from "react-icons/ci";

function Job() {
  return (
    <>
      <div className="px-4 md:py-8 border border-gray-300 shadow-lg my-4 rounded">
        <div className='flex justify-between item-center mb-8'>
        <p className='text-black text-xl font-bold sm:text-2xl'>Position Information</p>
          <div className=''>
            <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
          </div>
        </div>

        <div className="mb-4 grid gap-4 sm:grid-cols-2 sm:gap-8 lg:gap-16">
          <div className="space-y-4">
            <dl className="">
              <dt className="font-semibold text-gray-900 dark:text-black">Job Title</dt>
              <dd className="text-gray-400 dark:text-gray-400 text-xs">Software Engineer</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900 dark:text-black">Department</dt>
              <dd className="text-gray-400 dark:text-gray-400 text-xs">Engineering</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900 dark:text-black">Work Location</dt>
              <dd className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <svg className="hidden h-5 w-5 shrink-0 text-gray-400 dark:text-gray-500 lg:inline" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5" />
                </svg>
                123 Tech Avenue, Silicon Valley, California
              </dd>
            </dl>
          </div>
          <div className="space-y-4">
            <dl>
              <dt className="font-semibold text-gray-900 dark:text-black">Work Email</dt>
              <dd className="text-gray-500 text-xs dark:text-gray-400">helene.engels@xyzcorp.com</dd>
            </dl>
            <dl> 
              <dt className="font-semibold text-gray-900 dark:text-black">Company</dt>
              <dd className="text-gray-500 text-xs dark:text-gray-400">XYZ Corporation</dd>
            </dl>
            <dl>
              <dt className="font-semibold text-gray-900 dark:text-black">Phone Number</dt>
              <dd className="text-gray-500 text-xs dark:text-gray-400">+1 (234) 567-8901</dd>
            </dl>
          </div>
        </div>
      </div>

      <div className="px-4 md:py-8 leading-none border border-gray-300 shadow-lg my-4 rounded">
        <div className='flex justify-between'>
          <p className='text-black text-xl font-bold sm:text-2xl'>Employment Information</p>
          <div className=''>
            <CiEdit size={40} className='text-black border border-gray-500 p-3 rounded-full'/>
          </div>
        </div>

        <div className='grid grid-cols-2 my-4'>
          <dl className="">
            <dt className="font-semibold text-gray-900 dark:text-black mb-2">Employee ID</dt>
            <dd className="text-gray-400 dark:text-gray-400 text-xs">EMP-56789</dd>
          </dl>
          <dl className="">
            <dt className="font-semibold text-gray-900 dark:text-black mb-2">Employment Type</dt>
            <dd className="text-gray-400 dark:text-gray-400 text-xs">Full-Time</dd>
          </dl>
        </div>
      </div>
    </>
  )
}

export default Job;
