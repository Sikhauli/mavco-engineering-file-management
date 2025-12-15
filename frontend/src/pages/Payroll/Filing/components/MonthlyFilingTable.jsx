import React from 'react';
import { 
  CalendarIcon, 
  CheckCircleIcon, 
  ClockIcon,
  DocumentArrowDownIcon,
  EyeIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { downloadEmp201Pdf } from '../../../../components/TaxPdfGenerator';
import { API, getAxiosError } from '../../../../helpers/constants';

const MonthlyFilingTable = ({ 
  periods, 
  selectedYear, 
  generating, 
  onGenerateEMP201,
  onViewFiling
}) => {

  const { enqueueSnackbar } = useSnackbar();

  const getMonthNumber = (monthName) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months.indexOf(monthName) + 1;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'filed':
      case 'generated':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    return status === 'filed' || status === 'generated' ? CheckCircleIcon : ClockIcon;
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'filed':
      case 'generated':
        return 'Generated';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  // Function to fetch filing data and download PDF
  const handleDownloadPDF = async (filingId, periodCode, period) => {
    try {
      // First, get the filing data using the ID
      const response = await API.get(`/filing/filings/${filingId}`);

      // Generate and download the PDF using the actual filing data
      downloadEmp201Pdf(response);
      
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
      console.error('Error downloading PDF:', error);
    }
  };

  // Function to handle viewing filing details
  const handleViewFiling = (filingId) => {
    if (onViewFiling && filingId) {
      onViewFiling(filingId);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center">
          <div className="p-1.5 bg-green-50 rounded-md">
            <span className="text-sm">📊</span>
          </div>
          <div className="ml-2">
            <h3 className="text-sm font-semibold text-gray-900">Monthly EMP201 Filings</h3>
            <p className="text-xs text-gray-600">PAYE, UIF, and SDL submissions</p>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Period
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Due Date
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {periods?.map((period) => {
              const StatusIcon = getStatusIcon(period.status);
              const monthNum = getMonthNumber(period.month);
              const periodCode = `${selectedYear}-${String(monthNum).padStart(2, '0')}`;
              const isDue = new Date(period.dueDate) < new Date() && period.status === 'pending';
              const isGenerated = period.status === 'generated' || period.status === 'filed';
              const hasFilingId = !!period.filingId;
              
              return (
                <tr key={period.month} className={isDue ? 'bg-red-50' : 'hover:bg-gray-50'}>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center">
                      <CalendarIcon className="h-3.5 w-3.5 text-gray-400 mr-2 shrink-0" />
                      <div className="text-xs font-medium text-gray-900">
                        {period.month} {selectedYear}
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="text-xs text-gray-900">
                      {new Date(period.dueDate).toLocaleDateString('en-ZA')}
                    </div>
                    {isDue && (
                      <div className="text-xs text-red-600 font-medium mt-0.5">
                        Overdue
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(period.status)}`}>
                      <StatusIcon className="h-3 w-3 mr-0.5" />
                      {getStatusText(period.status)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center space-x-2">
                      {!isGenerated ? (
                        // Pending status - Show Generate button
                      <p
                        onClick={!generating ? () => onGenerateEMP201(periodCode) : undefined}
                        className={`inline-flex items-center px-2.5 py-1 border border-transparent 
                                    text-xs font-medium rounded text-white transition-colors duration-200
                                    ${generating 
                                      ? 'opacity-50 cursor-not-allowed bg-green-600' 
                                      : 'cursor-pointer bg-green-600 hover:bg-green-700'
                                    }`}
                      >
                        {generating ? 'Generating...' : 'Generate'}
                      </p>
                      
                      ) : (
                        // Generated status - Show Download and View buttons
                        <>
                          {hasFilingId ? (
                            <>
                              <p
                                onClick={() => handleDownloadPDF(period.filingId, periodCode, period)}
                                className="inline-flex items-center px-2.5 py-1 cursor-pointer border border-green-300 text-xs font-medium rounded text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-1 focus:ring-green-300 transition-colors duration-200"
                                title="Download PDF with filing data"
                              >
                                <ArrowDownTrayIcon className="h-3.5 w-3.5 mr-1" />
                                Download PDF
                              </p>
                            </>
                          ) : (
                            // Fallback if no filingId but status is generated
                            <a
                              href={`/api/filing/emp201/download?period=${periodCode}`}
                              className="inline-flex items-center px-2.5 py-1 border border-green-300 text-xs font-medium rounded text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-1 focus:ring-green-300 transition-colors duration-200"
                            >
                              <DocumentArrowDownIcon className="h-3.5 w-3.5 mr-1" />
                              Download
                            </a>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MonthlyFilingTable;