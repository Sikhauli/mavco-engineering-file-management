import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";

import { API, getAxiosError } from '../../../../helpers/constants';
import MonthlyFilingTable from './MonthlyFilingTable';
import HelpSection from './HelpSection';
import ConfirmationModal from './ConfirmationModal';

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
      console.log('getAxiosError:', getAxiosError(error));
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
          confirmText="Generate Document"
          onConfirm={() => {
            generateEMP201Mutation.mutate(period);
            onRefetch()
            onClose();
          }}
          onCancel={onClose}
        />
      )
    });
  };

  return (
    <div className="space-y-4">
      <MonthlyFilingTable 
        periods={periods}
        selectedYear={selectedYear}
        generating={generating}
        onGenerateEMP201={handleGenerateEMP201}
      />
      
      <HelpSection />
    </div>
  );
};

export default FilingDashboard;