import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from "react-redux";
import { useSnackbar } from "notistack";

import { API, getAxiosError } from '../../../helpers/constants';
import FilingDashboard from './components/FilingDashboard';
import FilingHistory from './components/FilingHistory';
import IRP5Management from './components/IRP5Management';
import StatsOverview from './components/StatsOverview';
import Header from './components/Header';

const Filing = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState('dashboard');
  const { enqueueSnackbar } = useSnackbar();

  const { data: filingData, isLoading, refetch } = useQuery({
    queryKey: ['filingPeriods', selectedYear],
    queryFn: async () => {
      try {
        const response = await API.get('/filing/periods', {
          params: { year: selectedYear }
        });
        return response;
      } catch (err) {
        enqueueSnackbar(getAxiosError(err), { variant: 'error' });
        throw err;
      }
    }
  });  

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'irp5', name: 'IRP5 Certificates', icon: '📄' },
    { id: 'history', name: 'Filing History', icon: '📋' },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-2"></div>
        <p className="text-xs text-gray-600">Loading filing data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-3">
      <Header 
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        onRefresh={refetch}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabs={tabs}
      />

      <StatsOverview periods={filingData?.periods} />

      {activeTab === 'dashboard' && (
        <FilingDashboard 
          periods={filingData?.periods} 
          selectedYear={selectedYear}
          onRefetch={refetch}
        />
      )}

      {activeTab === 'irp5' && (
        <IRP5Management selectedYear={selectedYear} />
      )}

      {activeTab === 'history' && (
        <FilingHistory />
      )}
    </div>
  );
};

export default Filing;