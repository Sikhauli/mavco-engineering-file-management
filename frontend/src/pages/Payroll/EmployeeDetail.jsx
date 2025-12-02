import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { EMPLOYEE_ENDPOINTS, API, getAxiosError, isAdmin, isFinance, isHR, isEmployee, isLearner } from '../../helpers/constants';
import AddPayrollData from './AddPayrollData';

export default function EmployeeDetail() {

  const { id } = useParams();
  const currentUser = useSelector((state) => state.user.value);
  const [showPayroll, setShowPayroll] = React.useState(false);
  const [notify, setNotify] = React.useState(null);

  // Role-based access control
  const canEditPayroll = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewPayroll = canEditPayroll || (isEmployee(currentUser) && currentUser._id === id) || (isLearner(currentUser) && currentUser._id === id);
  const isOwnProfile = currentUser?._id === id;

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;
  if (!canViewPayroll) return <div className="p-6 text-red-600">Access denied. You don't have permission to view this employee's details.</div>;
    
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => EMPLOYEE_ENDPOINTS.getEmployee(id),
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });
  
  const employee = data?.user || data; // fallback

  const savePayroll = useMutation(
    async (payload) => {
      const mapped = {
        // Employment
        employmentDetails: {
          salary: Number(payload.basicSalary || 0),
          salaryType: payload.salaryType,
          paymentMethod: payload.paymentMethod,
          bankDetails: {
            bankName: payload.bankName,
            accountNumber: payload.accountNumber,
            branchCode: payload.branchCode,
            accountType: payload.accountType,
          },
        },
        // Tax
        taxDetails: {
          taxNumber: payload.taxNumber,
          taxStatus: payload.taxStatus,
          uifExempt: Boolean(payload.uifExempt),
          sdlExempt: Boolean(payload.sdlExempt),
        },
      };
      // Learner stipend
      if ((employee?.type || '').toUpperCase() === 'LEARNER') {
        mapped.stipendAmount = Number(payload.basicSalary || 0);
      }
      try {
        // Try to update user first
        return await API.patch(`/users/${id}`, mapped);
      } catch (userError) {
        try {
          // If user not found, try learner
          return await API.patch(`/learner/${id}`, mapped);
        } catch (learnerError) {
          // If neither found, throw the original user error
          throw userError;
        }
      }
    },
    {
      onSuccess: async () => {
        setNotify({ type: 'success', message: 'Payroll details saved' });
        setShowPayroll(false);
        await refetch();
        setTimeout(() => setNotify(null), 3000);
      },
      onError: (err) => {
        const msg = getAxiosError(err);
        setNotify({ type: 'error', message: typeof msg === 'string' ? msg : (msg?.message || 'Failed to save') });
        setTimeout(() => setNotify(null), 4000);
      }
    }
  );

  return (
    <div className="p-6 space-y-4 text-xs">
      {notify && (
        <div className={`rounded p-2 ${notify.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{notify.message}</div>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-green-800">
          {employee?.profile?.firstName || employee?.firstName} {employee?.profile?.lastName || employee?.lastName}
        </h1>
        {canEditPayroll && (
          <div className="flex gap-2">
            <button className="px-3 py-1.5 border rounded" onClick={() => setShowPayroll(true)}>Edit Payroll</button>
            <Link className="px-3 py-1.5 bg-green-600 text-white rounded" to={`/payroll/employees/${id}/payroll?type=${employee?.type === 'LEARNER' ? 'learner' : 'employee'}`}>Open Payroll Editor</Link>
          </div>
        )}
      </div>
      <div className="bg-white rounded border p-4 space-y-1">
        <div>Email: {employee?.email}</div>
        <div>Employee #: {employee?.employeeNumber}</div>
        <div>Status: {employee?.status}</div>
        {canViewPayroll && (
          <>
            <div>Salary: R{employee?.employmentDetails?.salary?.toLocaleString?.() || employee?.stipendAmount?.toLocaleString?.() || 0}</div>
            <div>Payment: {employee?.employmentDetails?.paymentMethod || 'bank'}</div>
          </>
        )}
        {isOwnProfile && (
          <div className="text-xs text-blue-600 mt-2">
            👤 Viewing your own profile
          </div>
        )}
      </div>

      <AddPayrollData
        employee={employee}
        isOpen={showPayroll}
        onClose={() => setShowPayroll(false)}
        onSave={(form) => savePayroll.mutate(form)}
      />
    </div>
  );
}
