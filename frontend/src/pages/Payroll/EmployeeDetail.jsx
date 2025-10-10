import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { EMPLOYEE_ENDPOINTS, API, getAxiosError } from '../../helpers/constants';
import AddPayrollData from './AddPayrollData';

export default function EmployeeDetail() {
  const { id } = useParams();
  const { data, isLoading, error, refetch } = useQuery(['employee', id], () => EMPLOYEE_ENDPOINTS.getEmployee(id));
  const [showPayroll, setShowPayroll] = React.useState(false);
  const [notify, setNotify] = React.useState(null);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;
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
      return await API.patch(`/users/${id}`, mapped);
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
<<<<<<< HEAD
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold text-black">{employee?.firstName} {employee?.lastName}</h1>
      <div className="bg-white text-gray-700 rounded shadow p-4">
        <div>Email: {employee?.email}</div>
        <div>Employee # {employee?.employeeNumber}</div>
        <div>Status: {employee?.status}</div>
=======
    <div className="p-6 space-y-4 text-xs">
      {notify && (
        <div className={`rounded p-2 ${notify.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{notify.message}</div>
      )}
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-green-800">
          {employee?.profile?.firstName || employee?.firstName} {employee?.profile?.lastName || employee?.lastName}
        </h1>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 border rounded" onClick={() => setShowPayroll(true)}>Edit Payroll</button>
          <Link className="px-3 py-1.5 bg-green-600 text-white rounded" to={`/payroll/employees/${id}/payroll`}>Open Payroll Editor</Link>
        </div>
>>>>>>> 8f52a77 (EmployeeDetail: add inline payroll edit via modal and save to user.)
      </div>
      <div className="bg-white rounded border p-4 space-y-1">
        <div>Email: {employee?.email}</div>
        <div>Employee #: {employee?.employeeNumber}</div>
        <div>Status: {employee?.status}</div>
        <div>Salary: R{employee?.employmentDetails?.salary?.toLocaleString?.() || employee?.stipendAmount?.toLocaleString?.() || 0}</div>
        <div>Payment: {employee?.employmentDetails?.paymentMethod || 'bank'}</div>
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
