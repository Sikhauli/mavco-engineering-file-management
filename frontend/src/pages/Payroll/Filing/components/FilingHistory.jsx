import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { motion } from 'framer-motion';
import {
  DocumentArrowDownIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  DocumentIcon,
  XCircleIcon,
  FolderIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { downloadEmp201Pdf, downloadIrp5Pdf } from '../../../../components/TaxPdfGenerator';
import { API, getAxiosError } from '../../../../helpers/constants';

/* ===============================
   Animation Variants
=================================*/
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } }
};

/* ===============================
   Status Badge
=================================*/
const StatusBadge = ({ status }) => {
  const config = {
    generated: { bg: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircleIcon, label: 'Generated' },
    pending: { bg: 'bg-yellow-50 text-yellow-700 border-yellow-200', icon: ClockIcon, label: 'Pending' },
    submitted: { bg: 'bg-blue-50 text-blue-700 border-blue-200', icon: CheckCircleIcon, label: 'Submitted' },
    error: { bg: 'bg-red-50 text-red-700 border-red-200', icon: XCircleIcon, label: 'Error' }
  };
  const key = status?.toLowerCase() || 'pending';
  const { bg, icon: Icon, label } = config[key] || config.pending;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xxs font-medium border ${bg}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
};

/* ===============================
   Type Badge
=================================*/
const TypeBadge = ({ type }) => {
  const colors = {
    IRP5: 'bg-purple-50 text-purple-700 border-purple-200',
    EMP201: 'bg-blue-50 text-blue-700 border-blue-200',
    EMP501: 'bg-green-50 text-green-700 border-green-200'
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-medium border ${colors[type] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
      {type}
    </span>
  );
};

/* ===============================
   Filing Row
=================================*/
const FilingRow = ({ filing, onDownload }) => {
  const getPeriodDisplay = () => {
    if (filing.period) return filing.period;
    if (filing.taxYear) return filing.month ? `${filing.month} ${filing.taxYear}` : filing.taxYear;
    return 'N/A';
  };

  const getDateDisplay = () => {
    const date = new Date(filing.submittedAt || filing.generatedAt || filing.createdAt);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <motion.tr variants={itemVariants} className="hover:bg-gray-50/80 transition-colors">
      <td className="px-3 py-2.5 align-middle">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${
            filing.type === 'IRP5' ? 'bg-purple-100' :
            filing.type === 'EMP201' ? 'bg-blue-100' : 'bg-gray-100'
          }`}>
            {filing.type === 'IRP5' ? <DocumentTextIcon className="w-3.5 h-3.5 text-purple-600" /> :
             filing.type === 'EMP201' ? <DocumentIcon className="w-3.5 h-3.5 text-blue-600" /> :
             <FolderIcon className="w-3.5 h-3.5 text-gray-600" />}
          </div>
          <TypeBadge type={filing.type} />
        </div>
      </td>

      <td className="px-3 py-2.5 align-middle">
        <div className="flex items-center gap-1.5">
          <CalendarIcon className="w-3 h-3 text-gray-400" />
          <span className="text-xs font-medium text-gray-900">{getPeriodDisplay()}</span>
        </div>
      </td>

      <td className="px-3 py-2.5 align-middle"><StatusBadge status={filing.status} /></td>

      <td className="px-3 py-2.5 align-middle"><span className="text-xs text-gray-600">{getDateDisplay()}</span></td>

      <td className="px-3 py-2.5 align-middle text-right">
        <button
          onClick={() => onDownload(filing)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 rounded-lg text-xxs font-medium border border-green-200 hover:from-green-100 hover:to-emerald-100 transition-all shadow-sm"
        >
          <DocumentArrowDownIcon className="w-3.5 h-3.5" /> Download PDF
        </button>
      </td>
    </motion.tr>
  );
};

/* ===============================
   FilingHistory Component
=================================*/
const FilingHistory = () => {
  const { enqueueSnackbar } = useSnackbar();

  const { data: historyData = [], isLoading } = useQuery({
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

  const handleDownloadPDF = async (data) => {
    try {
      if (data.type === "IRP5") {
        await downloadIrp5Pdf(data);
        enqueueSnackbar('IRP5 PDF downloaded successfully!', { variant: 'success' });
      } else {
        await downloadEmp201Pdf(data);
        enqueueSnackbar('EMP201 PDF downloaded successfully!', { variant: 'success' });
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-green-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm font-sans">
      {/* Google Inter Font & Sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-green-100 rounded-lg">
            <DocumentTextIcon className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <h3 className="text-xxs font-semibold text-gray-800 uppercase tracking-wider">Filing History</h3>
            <p className="text-xxs text-gray-500 mt-0.5">All submitted filings and certificates</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed divide-y divide-gray-200">
          <thead className="bg-gray-50/80">
            <tr>
              <th className="w-1/6 px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase">Type</th>
              <th className="w-1/6 px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase">Period</th>
              <th className="w-1/6 px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase">Status</th>
              <th className="w-1/6 px-3 py-2.5 text-left text-xxs font-semibold text-gray-600 uppercase">Date</th>
              <th className="w-2/6 px-3 py-2.5 text-right text-xxs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>

          <motion.tbody className="bg-white divide-y divide-gray-100" variants={containerVariants}>
            {historyData.length > 0 ? (
              historyData.map(filing => <FilingRow key={filing._id} filing={filing} onDownload={handleDownloadPDF} />)
            ) : (
              <tr>
                <td colSpan="5"><p className="text-xxs text-gray-500 py-10 text-center">No filing history found</p></td>
              </tr>
            )}
          </motion.tbody>
        </table>
      </div>

      {/* Footer */}
      {historyData.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50/50 text-xxs text-gray-500">
          Total filings: <span className="font-medium text-gray-700">{historyData.length}</span>
        </div>
      )}
    </motion.div>
  );
};

export default FilingHistory;
