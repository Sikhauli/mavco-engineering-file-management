import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { PAYRUN_ENDPOINTS, API } from '../../helpers/constants';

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

  // Line-item mutations using API instance
  const earningAdd = useMutation(
    ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/earnings`, payload),
    { onSuccess: () => refetch() }
  );

  const earningUpdate = useMutation(
    ({ empId, earningId, payload }) => API.put(`/payruns/${id}/employees/${empId}/earnings/${earningId}`, payload),
    { onSuccess: () => refetch() }
  );

  const earningDelete = useMutation(
    ({ empId, earningId }) => API.delete(`/payruns/${id}/employees/${empId}/earnings/${earningId}`),
    { onSuccess: () => refetch() }
  );

  const deductionAdd = useMutation(
    ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/deductions`, payload),
    { onSuccess: () => refetch() }
  );

  const deductionUpdate = useMutation(
    ({ empId, deductionId, payload }) => API.put(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`, payload),
    { onSuccess: () => refetch() }
  );

  const deductionDelete = useMutation(
    ({ empId, deductionId }) => API.delete(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`),
    { onSuccess: () => refetch() }
  );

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
                  <div className="text-xs font-medium text-gray-900">
                    {emp.employee?.firstName || emp.employee?.learnerName} {emp.employee?.lastName || emp.employee?.surname}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Gross R{emp.totals?.gross?.toLocaleString()} • Net R{emp.totals?.net?.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Earnings */}
              <div className="bg-gray-50 rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-medium text-gray-700">Earnings</div>
                  <AddLineItemButton 
                    label="Add earning" 
                    onClick={() =>
                     earningAdd.mutate({ 
                      empId: emp._id, 
                      payload: { 
                        type: 'basic', 
                        amount: 0,
                        description: 'Basic salary'
                      } 
                    })} 
                  />
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(emp.earnings || []).map(ear => (
                    <div key={ear._id} className="flex items-center justify-between border rounded px-2 py-1.5">
                      <div className="text-[11px] text-gray-700">
                        {ear.type} • R{ear.amount?.toLocaleString()}
                        {ear.description && ` • ${ear.description}`}
                      </div>
                      <div className="flex gap-1">
                        <button 
                          className="px-2 py-1 text-[11px] border rounded" 
                          onClick={() => {
                            const newAmount = prompt('Enter new amount:', ear.amount);
                            if (newAmount && !isNaN(newAmount)) {
                              earningUpdate.mutate({ 
                                empId: emp._id, 
                                earningId: ear._id, 
                                payload: { amount: parseFloat(newAmount) } 
                              });
                            }
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          className="px-2 py-1 text-[11px] border rounded text-red-700" 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this earning?')) {
                              earningDelete.mutate({ 
                                empId: emp.employee._id, 
                                earningId: ear._id 
                              });
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deductions */}
              <div className="bg-gray-50 rounded p-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-medium text-gray-700">Deductions</div>
                  <AddLineItemButton 
                    label="Add deduction" 
                    onClick={() => deductionAdd.mutate({ 
                      empId: emp._id, 
                      payload: { 
                        type: 'tax', 
                        amount: 0,
                        description: 'Income tax'
                      } 
                    })} 
                  />
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(emp.deductions || []).map(d => (
                    <div key={d._id} className="flex items-center justify-between border rounded px-2 py-1.5">
                      <div className="text-[11px] text-gray-700">
                        {d.type} • R{d.amount?.toLocaleString()}
                        {d.description && ` • ${d.description}`}
                      </div>
                      <div className="flex gap-1">
                        <button 
                          className="px-2 py-1 text-[11px] border rounded" 
                          onClick={() => {
                            const newAmount = prompt('Enter new amount:', d.amount);
                            if (newAmount && !isNaN(newAmount)) {
                              deductionUpdate.mutate({ 
                                empId: emp.employee._id, 
                                deductionId: d._id, 
                                payload: { amount: parseFloat(newAmount) } 
                              });
                            }
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          className="px-2 py-1 text-[11px] border rounded text-red-700" 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this deduction?')) {
                              deductionDelete.mutate({ 
                                empId: emp.employee._id, 
                                deductionId: d._id 
                              });
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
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