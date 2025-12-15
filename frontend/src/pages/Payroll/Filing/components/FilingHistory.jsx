import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { DocumentArrowDownIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import { downloadEmp201Pdf, downloadIrp5Pdf } from '../../../../components/TaxPdfGenerator';

import { API, getAxiosError } from '../../../../helpers/constants';

const FilingHistory = () => {
  const { enqueueSnackbar } = useSnackbar();

  const { data: historyData, isLoading } = useQuery({
    queryKey: ['filingHistory'],
    queryFn: async () => {
      try {
        const response = await API.get('/filing/filings');
        return response.filings || [];
      } catch (err) {
        enqueueSnackbar(getAxiosError(err), { variant: 'error' });
        return [];
      }
    }
  });
  
  // Function to fetch filing data and download PDF
  const handleDownloadPDF = async (data) => {
    try {
      if(data.type === "IRP5"){
        // Generate and download the PDF using the actual IRP5 filing data
        downloadIrp5Pdf(data)
      }else {
        // Generate and download the PDF using the actual EMP201 filing data
        downloadEmp201Pdf(data);
      }     
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
      console.error('Error downloading PDF:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center">
          <div className="p-1.5 bg-green-50 rounded-md">
            <span className="text-sm">📋</span>
          </div>
          <div className="ml-2">
            <h3 className="text-sm font-semibold text-gray-900">Filing History</h3>
            <p className="text-xs text-gray-600">All submitted filings and certificates</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Type
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Period
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Date
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {historyData?.map((filing) => (
              <tr key={filing._id} className="hover:bg-gray-50">
                <td className="px-3 py-2.5">
                  <span className="text-xs font-medium text-gray-900">
                    {filing.type}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="text-xs text-gray-900">
                    {filing.period || filing.taxYear}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    filing.status === 'generated' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {filing.status === 'generated' ? (
                      <CheckCircleIcon className="h-3 w-3 mr-0.5" />
                    ) : (
                      <ClockIcon className="h-3 w-3 mr-0.5" />
                    )}
                    {filing.status}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <span className="text-xs text-gray-900">
                    {new Date(filing.submittedAt || filing.generatedAt).toLocaleDateString()}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <p
                    onClick={() => handleDownloadPDF(filing)}
                    className="inline-flex items-center px-2.5 py-1 cursor-pointer border border-green-300 text-xs font-medium rounded text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-1 focus:ring-green-300 transition-colors duration-200"
                    title="Download PDF with filing data"
                  >
                    <DocumentArrowDownIcon className="h-3.5 w-3.5 mr-1" />
                    Download PDF
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {(!historyData || historyData.length === 0) && (
          <div className="text-center py-8">
            <p className="text-xs text-gray-500">No filing history found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilingHistory;