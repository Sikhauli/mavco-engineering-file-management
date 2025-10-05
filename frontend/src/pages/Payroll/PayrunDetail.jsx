import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from 'react-query';
import { PAYRUN_ENDPOINTS } from '../../helpers/constants';

export default function PayrunDetail() {
  const { id } = useParams();

  const { data, isLoading, error, refetch } = useQuery(['payrun', id], () => PAYRUN_ENDPOINTS.getPayrun(id));

  const calculate = useMutation(() => PAYRUN_ENDPOINTS.calculatePayrun(id), { onSuccess: () => refetch() });
  const submit = useMutation(() => PAYRUN_ENDPOINTS.submitForApproval(id), { onSuccess: () => refetch() });
  const approve = useMutation(() => PAYRUN_ENDPOINTS.approvePayrun(id), { onSuccess: () => refetch() });
  const process = useMutation(() => PAYRUN_ENDPOINTS.processPayrun(id), { onSuccess: () => refetch() });
  const disburse = useMutation(() => PAYRUN_ENDPOINTS.disburseWallets(id));
  const markPaid = useMutation(() => PAYRUN_ENDPOINTS.markPaid(id), { onSuccess: () => refetch() });

  const download = async (type) => {
    const api = type === 'eft' ? PAYRUN_ENDPOINTS.exportEFT : PAYRUN_ENDPOINTS.exportCSV;
    const blob = await api(id);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'eft' ? 'eft.txt' : 'batch.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;

  const payrun = data?.payrun || data; // interceptor returns data directly

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{payrun.name}</h1>
          <p className="text-sm text-gray-500">Status: {payrun.status}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => calculate.mutate()} className="px-3 py-2 bg-gray-100 rounded">Calculate</button>
          <button onClick={() => submit.mutate()} className="px-3 py-2 bg-gray-100 rounded">Submit</button>
          <button onClick={() => approve.mutate()} className="px-3 py-2 bg-gray-100 rounded">Approve</button>
          <button onClick={() => process.mutate()} className="px-3 py-2 bg-gray-100 rounded">Process</button>
          <button onClick={() => disburse.mutate()} className="px-3 py-2 bg-gray-100 rounded">Disburse Wallets</button>
          <button onClick={() => markPaid.mutate()} className="px-3 py-2 bg-green-600 text-white rounded">Mark Paid</button>
          <button onClick={() => download('eft')} className="px-3 py-2 bg-blue-600 text-white rounded">Export EFT</button>
          <button onClick={() => download('csv')} className="px-3 py-2 bg-blue-600 text-white rounded">Export CSV</button>
        </div>
      </div>

      <div className="bg-white rounded shadow overflow-hidden">
        <div className="px-4 py-3 border-b">Employees</div>
        <div className="divide-y">
          {payrun.employees?.map((emp) => (
            <div key={emp._id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <div className="font-medium">{emp.employee?.personalDetails?.firstName} {emp.employee?.personalDetails?.lastName}</div>
                <div className="text-sm text-gray-500">Gross R{emp.totals?.gross?.toLocaleString()} • Net R{emp.totals?.net?.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
