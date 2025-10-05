// src/pages/Filing/Filing.js
import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { FILING_ENDPOINTS } from '../../helpers/constants';
import { CalendarIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';

const Filing = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  const { data: filingData, isLoading, refetch } = useQuery(
    ['filingPeriods', selectedYear],
    () => FILING_ENDPOINTS.getFilingPeriods({ year: selectedYear })
  );

  const generateEMP201Mutation = useMutation(FILING_ENDPOINTS.generateEMP201, {
    onSuccess: () => {
      refetch();
    }
  });

  const generateIRP5Mutation = useMutation(FILING_ENDPOINTS.generateIRP5);

  const handleGenerateEMP201 = (period) => {
    generateEMP201Mutation.mutate({ period });
  };

  const handleGenerateIRP5 = (employeeId, taxYear) => {
    generateIRP5Mutation.mutate({ employeeId, taxYear });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            SARS eFiling
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your SARS submissions and tax certificates
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            {[2022, 2023, 2024, 2025].map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Monthly Filing Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Monthly EMP201 Submissions
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Pay-As-You-Earn (PAYE), UIF, and SDL submissions
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filingData?.periods?.map((period, index) => (
                <tr key={period.month}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <CalendarIcon className="h-5 w-5 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {period.month} {selectedYear}
                        </div>
                        <div className="text-sm text-gray-500">
                          Monthly return
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(period.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      period.status === 'filed' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {period.status === 'filed' ? 'Filed' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {period.status === 'pending' ? (
                      <button
                        onClick={() => handleGenerateEMP201(`${selectedYear}-${String(index + 1).padStart(2, '0')}`)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Generate EMP201
                      </button>
                    ) : (
                      <div className="flex space-x-2">
                        <button className="text-primary-600 hover:text-primary-900">
                          Download
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          View
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* IRP5 Section */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            IRP5/IT3(a) Tax Certificates
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Generate employee tax certificates for the tax year
          </p>
        </div>
        <div className="p-6">
          <div className="flex space-x-4">
            <select className="block w-1/3 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
              <option>Select Tax Year</option>
              <option value="2024">2024 Tax Year (March 2023 - February 2024)</option>
              <option value="2025">2025 Tax Year (March 2024 - February 2025)</option>
            </select>
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
              <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
              Bulk Generate IRP5s
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filing;