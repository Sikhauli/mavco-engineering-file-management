import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { API } from '../helpers/constants';
import { DocumentArrowDownIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from '@heroicons/react/24/outline';

const FilingHistory = () => {
  const { data: historyData, isLoading, error } = useQuery(
    'filingHistory',
    async () => {
      const response = await API.get('/filing/history');
      return response.data;
    }
  );

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600 mb-3"></div>
        <p className="text-xs text-gray-600">Loading filing history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex items-center">
          <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />
          <p className="text-red-800 text-sm">Error loading filing history</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'filed':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case 'submitted':
        return <ClockIcon className="h-4 w-4 text-blue-500" />;
      default:
        return <ClockIcon className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'filed':
        return 'bg-green-100 text-green-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-900">Filing History</h2>
        <p className="text-xs text-gray-600 mt-1">
          Complete audit trail of all SARS submissions and certificates
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Period/Year
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Generated
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {historyData?.filings?.map((filing) => (
              <tr key={filing._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center">
                    <div className={`p-1.5 rounded-md ${
                      filing.type === 'EMP201' ? 'bg-blue-100' : 'bg-green-100'
                    }`}>
                      <span className="text-xs font-medium">
                        {filing.type}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">
                  {filing.type === 'EMP201' ? filing.period : `${filing.taxYear} Tax Year`}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(filing.status)}`}>
                    {getStatusIcon(filing.status)}
                    <span className="ml-1 capitalize">{filing.status}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(filing.generatedAt).toLocaleDateString('en-ZA', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex space-x-2">
                    <a
                      href={filing.type === 'EMP201' 
                        ? `/api/filing/emp201/download?period=${filing.period}`
                        : `/api/filing/irp5/download?employeeId=${filing.employee?._id}&taxYear=${filing.taxYear}`
                      }
                      className="inline-flex items-center text-blue-600 hover:text-blue-900"
                    >
                      <DocumentArrowDownIcon className="h-4 w-4 mr-1" />
                      Download
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {(!historyData?.filings || historyData.filings.length === 0) && (
          <div className="text-center py-8">
            <DocumentArrowDownIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No filing history found</p>
            <p className="text-gray-400 text-xs mt-1">
              Generate your first EMP201 or IRP5 to see history here
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilingHistory;