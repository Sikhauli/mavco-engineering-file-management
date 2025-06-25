import { useState, useEffect } from 'react';
import { PayrollService } from '../services/payrollService';

export const usePayroll = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const data = await PayrollService.getDashboardData();
      setDashboardData(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentPayments = async () => {
    setLoading(true);
    try {
      const data = await PayrollService.getRecentPayments();
      setRecentPayments(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchRecentPayments();
  }, []);

  return {
    dashboardData,
    recentPayments,
    loading,
    error,
    refreshDashboard: fetchDashboardData,
    refreshPayments: fetchRecentPayments
  };
};