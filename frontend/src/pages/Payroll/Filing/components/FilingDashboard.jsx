import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';

import { API, getAxiosError } from '../../../../helpers/constants';
import MonthlyFilingTable from './MonthlyFilingTable';
import HelpSection from './HelpSection';
import ConfirmationModal from './ConfirmationModal';

// Icons
import { 
  DocumentTextIcon, 
  ShieldCheckIcon,
  InformationCircleIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Stats Card Component
const StatCard = ({ icon: Icon, label, value, color = 'green' }) => {
  const colors = {
    green: 'from-green-50 to-emerald-50 text-green-600 border-green-200',
    blue: 'from-blue-50 to-indigo-50 text-blue-600 border-blue-200',
    purple: 'from-purple-50 to-pink-50 text-purple-600 border-purple-200',
    amber: 'from-amber-50 to-orange-50 text-amber-600 border-amber-200'
  };

  return (
    <motion.div 
      whileHover={{ y: -1 }}
      className={`bg-gradient-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-white/60 rounded-lg">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Info Banner Component
const InfoBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-3 mb-4"
    >
      <div className="flex items-start gap-2">
        <div className="shrink-0 p-1 bg-blue-100 rounded-lg">
          <InformationCircleIcon className="w-4 h-4 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xxs text-blue-800 font-medium">EMP201 Filing Information</p>
          <p className="text-xxs text-blue-600 mt-0.5">
            Generate EMP201 documents for each monthly period. Documents can be downloaded once generated.
          </p>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="shrink-0 p-1 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <span className="text-xxs">✕</span>
        </button>
      </div>
    </motion.div>
  );
};

// Loading Overlay Component
const LoadingOverlay = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-xl p-4 shadow-xl border border-gray-200"
      >
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-green-500 border-t-transparent"></div>
          <p className="text-xs font-medium text-gray-700">Generating EMP201...</p>
        </div>
      </motion.div>
    </div>
  );
};

// Empty State Component
const EmptyState = () => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200"
  >
    <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-2">
      <DocumentTextIcon className="w-5 h-5 text-gray-400" />
    </div>
    <p className="text-xs font-medium text-gray-600">No filing periods available</p>
    <p className="text-xxs text-gray-400 mt-1">Select a year to view filing periods</p>
  </motion.div>
);

const FilingDashboard = ({ periods, selectedYear, onRefetch }) => {
  const [generating, setGenerating] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const generateEMP201Mutation = useMutation({
    mutationFn: async (period) => {
      setGenerating(true);
      try {
        const response = await API.post('/filing/emp201/generate', { period });
        return response;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        setGenerating(false);
      }
    },
    onSuccess: (data) => {
      enqueueSnackbar('EMP201 generated successfully!', { variant: 'success' });
      queryClient.invalidateQueries('filingPeriods');
    },
    onError: (error) => {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    }
  });
  
  const { data: downloadData, isLoading } = useQuery({
    queryKey: ['filingDownload'],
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

  const handleGenerateEMP201 = (period) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <ConfirmationModal
          title="Generate EMP201"
          message={`Generate EMP201 document for ${period}?`}
          warning="This will create a new EMP201 filing document for the selected period."
          confirmText="Generate Document"
          type="info"
          confirmVariant="primary"
          onConfirm={() => {
            generateEMP201Mutation.mutate(period);
            onRefetch();
            onClose();
          }}
          onCancel={onClose}
        />
      )
    });
  };

  // Calculate stats
  const totalPeriods = periods?.length || 0;
  const generatedCount = downloadData?.filter(f => f.type === 'EMP201')?.length || 0;
  const pendingCount = totalPeriods - generatedCount;

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Loading Overlay */}
      <LoadingOverlay isVisible={generating} />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-green-100 rounded-lg">
            <DocumentTextIcon className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">
              EMP201 Filing Dashboard
            </h2>
            <p className="text-xxs text-gray-500 mt-0.5">
              Manage your monthly EMP201 filings for {selectedYear}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-2">
          <div className="px-2 py-1 bg-green-50 rounded-lg border border-green-200">
            <span className="text-xxs font-medium text-green-700">
              {generatedCount} Generated
            </span>
          </div>
          <div className="px-2 py-1 bg-amber-50 rounded-lg border border-amber-200">
            <span className="text-xxs font-medium text-amber-700">
              {pendingCount} Pending
            </span>
          </div>
        </div>
      </motion.div>

      {/* Info Banner */}
      <motion.div variants={itemVariants}>
        <InfoBanner />
      </motion.div>

      {/* Main Content */}
      {periods?.length > 0 ? (
        <motion.div variants={itemVariants}>
          <MonthlyFilingTable 
            periods={periods}
            selectedYear={selectedYear}
            generating={generating}
            onGenerateEMP201={handleGenerateEMP201}
          />
        </motion.div>
      ) : (
        <motion.div variants={itemVariants}>
          <EmptyState />
        </motion.div>
      )}

      {/* Help Section */}
      <motion.div variants={itemVariants}>
        <HelpSection />
      </motion.div>
    </motion.div>
  );
};

export default FilingDashboard;