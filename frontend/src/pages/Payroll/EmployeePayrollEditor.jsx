import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { API, EMPLOYEE_ENDPOINTS, getAxiosError } from '../../helpers/constants';

export default function EmployeePayrollEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notify, setNotify] = React.useState(null);

  const show = (msg, type = 'success') => {
    setNotify({ msg, type });
    setTimeout(() => setNotify(null), 4000);
  };

  const { data, isLoading, error } = useQuery(['employee', id], () => EMPLOYEE_ENDPOINTS.getEmployee(id));
  const user = data?.user || data;

  const [form, setForm] = React.useState({
    salary: '',
    salaryType: 'monthly',
    paymentMethod: 'bank',
    bankName: '',
    accountNumber: '',
    branchCode: '',
    accountType: '',
    uifExempt: false,
    sdlExempt: false,
    stipendAmount: '',
    startDate: '',
  });

  React.useEffect(() => {
    if (!user) return;
    setForm({
      salary: user?.employmentDetails?.salary ?? '',
      salaryType: user?.employmentDetails?.salaryType || 'monthly',
      paymentMethod: user?.employmentDetails?.paymentMethod || 'bank',
      bankName: user?.employmentDetails?.bankDetails?.bankName || '',
      accountNumber: user?.employmentDetails?.bankDetails?.accountNumber || '',
      branchCode: user?.employmentDetails?.bankDetails?.branchCode || '',
      accountType: user?.employmentDetails?.bankDetails?.accountType || '',
      uifExempt: user?.taxDetails?.uifExempt || false,
      sdlExempt: user?.taxDetails?.sdlExempt || false,
      stipendAmount: user?.stipendAmount || '',
      startDate: user?.employmentDetails?.startDate ? new Date(user.employmentDetails.startDate).toISOString().slice(0, 10) : '',
    });
  }, [user]);

  const save = useMutation(
    async () => {
      try {
        const payload = {
          employmentDetails: {
            salary: Number(form.salary || 0),
            salaryType: form.salaryType,
            paymentMethod: form.paymentMethod,
            bankDetails: {
              bankName: form.bankName,
              accountNumber: form.accountNumber,
              branchCode: form.branchCode,
              accountType: form.accountType,
            },
            startDate: form.startDate || undefined,
          },
          taxDetails: {
            uifExempt: Boolean(form.uifExempt),
            sdlExempt: Boolean(form.sdlExempt),
          },
          stipendAmount: Number(form.stipendAmount || 0),
        };
        await API.patch(`/users/${id}`, payload);
        show('Saved');
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    {
      onError: (err) => show(err.message, 'error'),
    }
  );

  if (isLoading) return <div className="p-4 text-xs">Loading...</div>;
  if (error) return <div className="p-4 text-xs text-red-600">{error.message}</div>;

  return (
    <div className="p-4 space-y-4 text-xs">
      {notify && (
        <div className={`rounded p-2 ${notify.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{notify.msg}</div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-green-800">Payroll Setup</h1>
          <p className="text-[11px] text-gray-600">
            {user?.firstName || user?.learnerName} {user?.lastName || user?.surname}
          </p>
        </div>
        <button className="px-3 py-1.5 border rounded" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white border rounded p-3 space-y-2">
          <div className="text-[11px] font-medium text-gray-700">Remuneration</div>
          <label className="block">Salary</label>
          <input
            type="number"
            className="border rounded px-2 py-1"
            value={form.salary}
            onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))}
          />
          <label className="block">Salary Type</label>
          <select
            className="border rounded px-2 py-1"
            value={form.salaryType}
            onChange={(e) => setForm((f) => ({ ...f, salaryType: e.target.value }))}
          >
            <option value="monthly">Monthly</option>
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
          </select>
          <label className="block">Start Date</label>
          <input
            type="date"
            className="border rounded px-2 py-1"
            value={form.startDate}
            onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
          />
        </div>

        <div className="bg-white border rounded p-3 space-y-2">
          <div className="text-[11px] font-medium text-gray-700">Payment Method</div>
          <select
            className="border rounded px-2 py-1"
            value={form.paymentMethod}
            onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
          >
            <option value="bank">Bank</option>
            <option value="wallet">Wallet</option>
            <option value="cash">Cash</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Bank Name"
              className="border rounded px-2 py-1"
              value={form.bankName}
              onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))}
            />
            <input
              placeholder="Account Number"
              className="border rounded px-2 py-1"
              value={form.accountNumber}
              onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))}
            />
            <input
              placeholder="Branch Code"
              className="border rounded px-2 py-1"
              value={form.branchCode}
              onChange={(e) => setForm((f) => ({ ...f, branchCode: e.target.value }))}
            />
            <input
              placeholder="Account Type"
              className="border rounded px-2 py-1"
              value={form.accountType}
              onChange={(e) => setForm((f) => ({ ...f, accountType: e.target.value }))}
            />
          </div>
        </div>

        <div className="bg-white border rounded p-3 space-y-2">
          <div className="text-[11px] font-medium text-gray-700">Tax Details</div>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.uifExempt}
              onChange={(e) => setForm((f) => ({ ...f, uifExempt: e.target.checked }))}
            />{' '}
            UIF Exempt
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.sdlExempt}
              onChange={(e) => setForm((f) => ({ ...f, sdlExempt: e.target.checked }))}
            />{' '}
            SDL Exempt
          </label>
        </div>

        <div className="bg-white border rounded p-3 space-y-2">
          <div className="text-[11px] font-medium text-gray-700">Learner</div>
          <label className="block">Stipend Amount</label>
          <input
            type="number"
            className="border rounded px-2 py-1"
            value={form.stipendAmount}
            onChange={(e) => setForm((f) => ({ ...f, stipendAmount: e.target.value }))}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className="px-3 py-1.5 bg-green-600 text-white rounded"
          onClick={() => save.mutate()}
          disabled={save.isLoading}
        >
          Save
        </button>
        <button className="px-3 py-1.5 border rounded" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </div>
    </div>
  );
}
