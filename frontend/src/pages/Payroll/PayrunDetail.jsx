import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { PAYRUN_ENDPOINTS } from '../../helpers/constants';

export default function PayrunDetail() {
  const { id } = useParams();
  const qc = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery(['payrun', id], () => PAYRUN_ENDPOINTS.getPayrun(id));

  const calculate = useMutation(() => PAYRUN_ENDPOINTS.calculatePayrun(id), { onSuccess: () => refetch() });
  const submit = useMutation(() => PAYRUN_ENDPOINTS.submitForApproval(id), { onSuccess: () => refetch() });
  const approve = useMutation(() => PAYRUN_ENDPOINTS.approvePayrun(id), { onSuccess: () => refetch() });
  const process = useMutation(() => PAYRUN_ENDPOINTS.processPayrun(id), { onSuccess: () => refetch() });
  const disburse = useMutation(() => PAYRUN_ENDPOINTS.disburseWallets(id), { onSuccess: () => refetch() });
  const markPaid = useMutation(() => PAYRUN_ENDPOINTS.markPaid(id), { onSuccess: () => refetch() });

  // Line-item mutations
  const earningAdd = useMutation(({ empId, payload }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/earnings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  }).then(r => r.json()), { onSuccess: () => refetch() });

  const earningUpdate = useMutation(({ empId, earningId, payload }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/earnings/${earningId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  }).then(r => r.json()), { onSuccess: () => refetch() });

  const earningDelete = useMutation(({ empId, earningId }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/earnings/${earningId}`, {
    method: 'DELETE',
    credentials: 'include'
  }).then(r => r.json()), { onSuccess: () => refetch() });

  const deductionAdd = useMutation(({ empId, payload }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/deductions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  }).then(r => r.json()), { onSuccess: () => refetch() });

  const deductionUpdate = useMutation(({ empId, deductionId, payload }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/deductions/${deductionId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload)
  }).then(r => r.json()), { onSuccess: () => refetch() });

  const deductionDelete = useMutation(({ empId, deductionId }) => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/payruns/${id}/employees/${empId}/deductions/${deductionId}`, {
    method: 'DELETE',
    credentials: 'include'
  }).then(r => r.json()), { onSuccess: () => refetch() });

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
    <div className="space-y-6 p-6 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-green-800">{payrun.name}</h1>
          <p className="text-[11px] text-gray-600">Status: {payrun.status}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-gray-100 rounded">Calculate</button>
          <button onClick={() => submit.mutate()} className="px-3 py-1.5 bg-gray-100 rounded">Submit</button>
          <button onClick={() => approve.mutate()} className="px-3 py-1.5 bg-gray-100 rounded">Approve</button>
          <button onClick={() => process.mutate()} className="px-3 py-1.5 bg-gray-100 rounded">Process</button>
          <button onClick={() => disburse.mutate()} className="px-3 py-1.5 bg-gray-100 rounded">Disburse Wallets</button>
          <button onClick={() => markPaid.mutate()} className="px-3 py-1.5 bg-green-600 text-white rounded">Mark Paid</button>
          <button onClick={() => download('eft')} className="px-3 py-1.5 bg-blue-600 text-white rounded">Export EFT</button>
          <button onClick={() => download('csv')} className="px-3 py-1.5 bg-blue-600 text-white rounded">Export CSV</button>
        </div>
      </div>

      <div className="bg-white rounded border border-green-100 overflow-hidden">
        <div className="px-4 py-3 border-b text-[11px] font-medium text-green-800">Employees</div>
        <div className="divide-y">
          {payrun.employees?.map((emp) => (
            <div key={emp._id} className="px-4 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-gray-900">{emp.employee?.personalDetails?.firstName} {emp.employee?.personalDetails?.lastName}</div>
                  <div className="text-[11px] text-gray-500">Gross R{emp.totals?.gross?.toLocaleString()} • Net R{emp.totals?.net?.toLocaleString()}</div>
                </div>
              </div>

              {/* Earnings */}
              <div className="bg-gray-50 rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-medium text-gray-700">Earnings</div>
                  <AddLineItemButton label="Add earning" onClick={() => earningAdd.mutate({ empId: emp.employee._id, payload: { type: 'other', amount: 0 } })} />
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(emp.earnings || []).map(ear => (
                    <div key={ear._id} className="flex items-center justify-between border rounded px-2 py-1.5 gap-2">
                      <select defaultValue={ear.type} className="border rounded px-2 py-1 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: emp.employee._id, earningId: ear._id, payload: { type: e.target.value } })}>
                        {['basic','overtime','bonus','allowance','commission','other'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <input type="number" defaultValue={ear.amount} className="border rounded px-2 py-1 w-24 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: emp.employee._id, earningId: ear._id, payload: { amount: Number(e.target.value||0) } })} />
                      <input type="number" placeholder="rate" defaultValue={ear.rate} className="border rounded px-2 py-1 w-20 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: emp.employee._id, earningId: ear._id, payload: { rate: Number(e.target.value||0) } })} />
                      <input type="number" placeholder="hours" defaultValue={ear.hours} className="border rounded px-2 py-1 w-20 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: emp.employee._id, earningId: ear._id, payload: { hours: Number(e.target.value||0) } })} />
                      <button className="px-2 py-1 text-[11px] border rounded text-red-700" onClick={() => deductionDelete.mutate({ empId: emp.employee._id, earningId: ear._id })}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deductions */}
              <div className="bg-gray-50 rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-medium text-gray-700">Deductions</div>
                  <AddLineItemButton label="Add deduction" onClick={() => deductionAdd.mutate({ empId: emp.employee._id, payload: { type: 'other', amount: 0 } })} />
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(emp.deductions || []).map(d => (
                    <div key={d._id} className="flex items-center justify-between border rounded px-2 py-1.5 gap-2">
                      <select defaultValue={d.type} className="border rounded px-2 py-1 text-[11px]" onBlur={(e)=> deductionUpdate.mutate({ empId: emp.employee._id, deductionId: d._id, payload: { type: e.target.value } })}>
                        {['tax','uif','sdl','pension','medical','loan','other'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <input type="number" defaultValue={d.amount} className="border rounded px-2 py-1 w-24 text-[11px]" onBlur={(e)=> deductionUpdate.mutate({ empId: emp.employee._id, deductionId: d._id, payload: { amount: Number(e.target.value||0) } })} />
                      <button className="px-2 py-1 text-[11px] border rounded text-red-700" onClick={() => deductionDelete.mutate({ empId: emp.employee._id, deductionId: d._id })}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddLineItemButton({ label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="px-2 py-1 text-[11px] border rounded text-green-700 hover:bg-green-50">
      {label}
    </button>
  );
}
