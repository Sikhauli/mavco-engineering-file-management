import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { PAYRUN_ENDPOINTS, API, EMPLOYEE_ENDPOINTS } from '../../helpers/constants';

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

  // Line-item mutations via configured API (baseURL includes /api)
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

  // Prefer a robust derivation of employeeId for payrun employees
  const getEmployeeId = (emp) => (
    emp?.employee?._id ||
    emp?.employeeId ||
    emp?.userId ||
    emp?._id
  );

  // Client-side hydration: fetch employee details if missing in payrun payload
  const [employeeDetailsById, setEmployeeDetailsById] = React.useState({});

  React.useEffect(() => {
    const employees = payrun?.employees || [];
    const idsToFetch = employees
      .map((e) => ({ id: getEmployeeId(e), details: e?.employee }))
      .filter(({ id, details }) => id && !details)
      .map(({ id }) => id);

    const uniqueIds = Array.from(new Set(idsToFetch));
    if (uniqueIds.length === 0) return;

    let cancelled = false;
    (async () => {
      try {
        const results = await Promise.all(uniqueIds.map((id) => EMPLOYEE_ENDPOINTS.getEmployee(id)));
        if (cancelled) return;
        const map = {};
        uniqueIds.forEach((id, idx) => {
          const res = results[idx];
          const user = res?.user || res;
          if (user && user._id) {
            map[id] = user;
          }
        });
        if (Object.keys(map).length) {
          setEmployeeDetailsById((prev) => ({ ...prev, ...map }));
        }
      } catch (e) {
        // best-effort; ignore
      }
    })();

    return () => { cancelled = true; };
  }, [payrun?._id, Array.isArray(payrun?.employees) ? payrun.employees.length : 0]);

  const getEmployeeDetails = (emp) => emp?.employee || employeeDetailsById[getEmployeeId(emp)] || {};
  const getFirstName = (details) => details?.personalDetails?.firstName ?? details?.firstName ?? details?.learnerName ?? '';
  const getLastName = (details) => details?.personalDetails?.lastName ?? details?.lastName ?? details?.surname ?? '';

  return (
    <div className="space-y-6 p-6 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-green-800">{payrun.name}</h1>
          <p className="text-[11px] text-gray-600">Status: {payrun.status} {payrun.frequency && (<span className="ml-1 text-gray-400">• <span className="capitalize">{payrun.frequency}</span></span>)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-gray-400 rounded">Calculate</button>
          <button onClick={() => submit.mutate()} className="px-3 py-1.5 bg-gray-300 rounded">Submit</button>
          <button onClick={() => approve.mutate()} className="px-3 py-1.5 bg-gray-400 rounded">Approve</button>
          <button onClick={() => process.mutate()} className="px-3 py-1.5 bg-gray-300 rounded">Process</button>
          <button onClick={() => disburse.mutate()} className="px-3 py-1.5 bg-gray-400 rounded">Disburse Wallets</button>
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
                  {(() => {
                    const details = getEmployeeDetails(emp);
                    return (
                      <div className="text-xs font-medium text-gray-900">{getFirstName(details)} {getLastName(details)}</div>
                    );
                  })()}
                  <div className="text-[11px] text-gray-500">
                    Gross R{emp.totals?.gross?.toLocaleString()} • Deductions R{emp.totals?.deductions?.toLocaleString()} • Net R{emp.totals?.net?.toLocaleString()}
                    {typeof emp.totals?.employerContributions === 'number' && (
                      <> • Employer R{emp.totals?.employerContributions?.toLocaleString()}</>
                    )}
                    {typeof emp.totals?.employerRelief === 'number' && emp.totals?.employerRelief > 0 && (
                      <> • ETI R{emp.totals?.employerRelief?.toLocaleString()}</>
                    )}
                  </div>
                  {(() => {
                    const details = getEmployeeDetails(emp);
                    const employment = details?.employmentDetails || {};
                    const salary = employment?.salary ?? 0;
                    const method = employment?.paymentMethod || 'bank';
                    const salaryType = employment?.salaryType || details?.stipendType || 'monthly';
                    return (
                      <div className="text-[11px] text-gray-400">
                        Salary: R{typeof salary === 'number' ? salary.toLocaleString?.() || salary : 0} • Method: {method} • Salary Type: {salaryType}
                      </div>
                    );
                  })()}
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
                      empId: getEmployeeId(emp), 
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
                    <div key={ear._id} className="flex items-center justify-between border rounded px-2 py-1.5 gap-2">
                      <select defaultValue={ear.type} className="border rounded px-2 py-1 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: getEmployeeId(emp), earningId: ear._id, payload: { type: e.target.value } })}>
                        {['basic','overtime','bonus','allowance','commission','stipend','other'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <input type="number" defaultValue={ear.amount} className="border rounded px-2 py-1 w-24 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: getEmployeeId(emp), earningId: ear._id, payload: { amount: Number(e.target.value||0) } })} />
                      <input type="number" placeholder="rate" defaultValue={ear.rate} className="border rounded px-2 py-1 w-20 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: getEmployeeId(emp), earningId: ear._id, payload: { rate: Number(e.target.value||0) } })} />
                      <input type="number" placeholder="hours" defaultValue={ear.hours} className="border rounded px-2 py-1 w-20 text-[11px]" onBlur={(e)=> earningUpdate.mutate({ empId: getEmployeeId(emp), earningId: ear._id, payload: { hours: Number(e.target.value||0) } })} />
                      <button className="px-2 py-1 text-[11px] border rounded text-red-700" onClick={() => earningDelete.mutate({ empId: getEmployeeId(emp), earningId: ear._id })}>Delete</button>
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
                      empId: getEmployeeId(emp), 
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
                    <div key={d._id} className="flex items-center justify-between border rounded px-2 py-1.5 gap-2">
                      <select defaultValue={d.type} className="border rounded px-2 py-1 text-[11px]" onBlur={(e)=> deductionUpdate.mutate({ empId: getEmployeeId(emp), deductionId: d._id, payload: { type: e.target.value } })}>
                        {['tax','uif','sdl','pension','medical','loan','leave','other'].map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <input type="number" defaultValue={d.amount} className="border rounded px-2 py-1 w-24 text-[11px]" onBlur={(e)=> deductionUpdate.mutate({ empId: getEmployeeId(emp), deductionId: d._id, payload: { amount: Number(e.target.value||0) } })} />
                      <button className="px-2 py-1 text-[11px] border rounded text-red-700" onClick={() => deductionDelete.mutate({ empId: getEmployeeId(emp), deductionId: d._id })}>Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Group Totals */}
      <div className="bg-white rounded border border-green-100 overflow-hidden">
        <div className="px-4 py-3 border-b text-[11px] font-medium text-green-800">Group Totals</div>
        <div className="p-3 grid grid-cols-2 md:grid-cols-6 gap-2 text-[11px]">
          <div className="border rounded p-2">
            <div className="text-gray-500">Total Gross</div>
            <div className="font-semibold">R{payrun.totals?.totalGross?.toLocaleString?.() || 0}</div>
          </div>
          <div className="border rounded p-2">
            <div className="text-gray-500">Total Deductions</div>
            <div className="font-semibold">R{payrun.totals?.totalDeductions?.toLocaleString?.() || 0}</div>
          </div>
          <div className="border rounded p-2">
            <div className="text-gray-500">Total Net</div>
            <div className="font-semibold">R{payrun.totals?.totalNet?.toLocaleString?.() || 0}</div>
          </div>
          <div className="border rounded p-2">
            <div className="text-gray-500">Employer Total</div>
            <div className="font-semibold">R{payrun.totals?.totalEmployer?.toLocaleString?.() || 0}</div>
          </div>
          <div className="border rounded p-2">
            <div className="text-gray-500">Employees</div>
            <div className="font-semibold">{payrun.totals?.employeeCount || payrun.employees?.length || 0}</div>
          </div>
          <div className="border rounded p-2">
            <div className="text-gray-500">Employer Relief (ETI)</div>
            <div className="font-semibold">R{payrun.totals?.totalEmployerRelief?.toLocaleString?.() || 0}</div>
          </div>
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