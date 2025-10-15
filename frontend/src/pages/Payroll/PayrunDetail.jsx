import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useSelector } from 'react-redux';
import { PAYRUN_ENDPOINTS, API, EMPLOYEE_ENDPOINTS, isAdmin, isFinance, isHR, isEmployee, isLearner } from '../../helpers/constants';

export default function PayrunDetail() {

  const { id } = useParams();
  const qc = useQueryClient();
  const currentUser = useSelector((state) => state.user.value);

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

  // Prefer a robust derivation of employeeId for payrun employees
  const getEmployeeId = React.useCallback((emp) => (
    emp?.employee?._id ||
    emp?.employeeId ||
    emp?.userId ||
    emp?._id
  ), []);

  // Client-side hydration: fetch employee details if missing in payrun payload
  const [employeeDetailsById, setEmployeeDetailsById] = React.useState({});

  // Stable employeeIds calculation - moved before any conditional returns
  const employeeIds = React.useMemo(() => {
    if (!data) return [];
    const payrun = data?.payrun || data;
    const employees = payrun?.employees || [];
    return employees
      .map(getEmployeeId)
      .filter(id => id && !employeeDetailsById[id]);
  }, [data, employeeDetailsById, getEmployeeId]);


  // const response = await EMPLOYEE_ENDPOINTS.getEmployees({});


  // Stable useEffect - moved before any conditional returns
  React.useEffect(() => {
    if (employeeIds.length === 0) return;

    let cancelled = false;
    (async () => {
      try {
        const results = await Promise.all(employeeIds.map((id) => EMPLOYEE_ENDPOINTS.getEmployee(id)));
        console.log("results :", results)
        if (cancelled) return;
        const map = {};
        employeeIds.forEach((id, idx) => {
          const res = results[idx];
          const user = res?.user || res;
          if (user && user._id) {
            map[id] = user;
          }
        });
        setEmployeeDetailsById((prev) => ({ ...prev, ...map }));
      } catch (e) {
        console.error('Failed to fetch employee details:', e);
      }
    })();

    return () => { cancelled = true; };
  }, [employeeIds]);

  const getEmployeeDetails = React.useCallback((emp) => 
    emp?.employee || employeeDetailsById[getEmployeeId(emp)] || {}, 
    [employeeDetailsById, getEmployeeId]
  );
  
  const getFirstName = React.useCallback((details) => 
    details?.personalDetails?.firstName ?? details?.firstName ?? details?.learnerName ?? '', 
    []
  );
  
  const getLastName = React.useCallback((details) => 
    details?.personalDetails?.lastName ?? details?.lastName ?? details?.surname ?? '', 
    []
  );

  // Format date function
  const formatDate = React.useCallback((dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString('en-ZA');
    } catch {
      return dateString;
    }
  }, []);

  // Format pay period display
  const getPayPeriodDisplay = React.useCallback((payrun) => {
    if (!payrun.payPeriod) return null;
    
    // If payPeriod is a string, use it directly
    if (typeof payrun.payPeriod === 'string') {
      return payrun.payPeriod;
    }
    
    // If payPeriod is an object with date properties
    if (typeof payrun.payPeriod === 'object') {
      const { startDate, endDate, payDate } = payrun.payPeriod;
      const parts = [];
      
      if (startDate && endDate) {
        parts.push(`${formatDate(startDate)} - ${formatDate(endDate)}`);
      }
      
      if (payDate) {
        parts.push(`Pay: ${formatDate(payDate)}`);
      }
      
      return parts.join(' • ');
    }
    
    return null;
  }, [formatDate]);

  // Conditional returns must come AFTER all hooks
  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;

  const payrun = data?.payrun || data; // interceptor returns data directly
  const status = payrun.status?.toLowerCase();

  // Status-based button visibility with role-based access
  const getActionButtons = () => {
    const buttons = [];

    // Only show action buttons for users with edit permissions
    if (!canEdit) return buttons;

    // Draft state - initial creation
    if (status === 'draft') {
      buttons.push(
        <button key="calculate" onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700">
          Calculate
        </button>,
        <button key="submit" onClick={() => submit.mutate()} className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700">
          Submit for Approval
        </button>
      );
    }

    // Submitted state - waiting for approval
    if (status === 'submitted') {
      buttons.push(
        <button key="approve" onClick={() => approve.mutate()} className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700">
          Approve
        </button>,
        <button key="recalculate" onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700">
          Recalculate
        </button>
      );
    }

    // Approved state - ready for processing
    if (status === 'approved') {
      buttons.push(
        <button key="process" onClick={() => process.mutate()} className="px-3 py-1.5 bg-purple-600 text-white rounded hover:bg-purple-700">
          Process Payments
        </button>,
        <button key="recalculate" onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700">
          Recalculate
        </button>
      );
    }

    // Processed state - payments calculated, ready for disbursement
    if (status === 'processed') {
      buttons.push(
        <button key="disburse" onClick={() => disburse.mutate()} className="px-3 py-1.5 bg-orange-600 text-white rounded hover:bg-orange-700">
          Disburse to Wallets
        </button>,
        <button key="mark-paid" onClick={() => markPaid.mutate()} className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700">
          Mark as Paid
        </button>
      );
    }

    // Disbursed state - funds in wallets, ready to mark as paid
    if (status === 'disbursed') {
      buttons.push(
        <button key="mark-paid" onClick={() => markPaid.mutate()} className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700">
          Mark as Paid
        </button>
      );
    }

    // Paid state - final state, only exports available
    if (status === 'paid') {
      buttons.push(
        <button key="reopen" onClick={() => calculate.mutate()} className="px-3 py-1.5 bg-gray-600 text-white rounded hover:bg-gray-700">
          Reopen
        </button>
      );
    }

    // Export buttons - available in most states except maybe draft
    if (status !== 'draft') {
      buttons.push(
        <button key="export-eft" onClick={() => download('eft')} className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700">
          Export EFT
        </button>,
        <button key="export-csv" onClick={() => download('csv')} className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700">
          Export CSV
        </button>
      );
    }

    // Always allow recalculating in draft mode or if there are issues
    if (status === 'draft') {
      buttons.push(
        <button key="export-eft" onClick={() => download('eft')} className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 opacity-50" disabled>
          Export EFT
        </button>,
        <button key="export-csv" onClick={() => download('csv')} className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 opacity-50" disabled>
          Export CSV
        </button>
      );
    }

    return buttons;
  };

  // Status badge styling
  const getStatusBadge = () => {
    const statusColors = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      processed: 'bg-purple-100 text-purple-800',
      disbursed: 'bg-orange-100 text-orange-800',
      paid: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };

    const colorClass = statusColors[status] || 'bg-gray-100 text-gray-800';
    
    return (
      <span className={`px-2 py-1 rounded-full text-[10px] font-medium capitalize ${colorClass}`}>
        {payrun.status}
      </span>
    );
  };

  const payPeriodDisplay = getPayPeriodDisplay(payrun);

  // Role-based access control
  const canEdit = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewFinancials = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewAllEmployees = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const isEmployeeView = isEmployee(currentUser) || isLearner(currentUser);

  // Filter employees based on user role
  const getVisibleEmployees = () => {
    if (canViewAllEmployees) {
      return payrun.employees || [];
    }
    
    if (isEmployeeView) {
      // Show only the current user's payroll data
      return (payrun.employees || []).filter(emp => {
        const empId = getEmployeeId(emp);
        return empId === currentUser?._id;
      });
    }
    
    return [];
  };

  const visibleEmployees = getVisibleEmployees();

  return (
    <div className="space-y-6 p-6 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-green-800">{payrun.name}</h1>
            {getStatusBadge()}
          </div>
          <p className="text-[11px] text-gray-600 mt-1">
            {payrun.frequency && (
              <span className="capitalize">{payrun.frequency}</span>
            )}
            {payPeriodDisplay && (
              <span className="ml-2">Period: {payPeriodDisplay}</span>
            )}
          </p>
          {isEmployeeView && (
            <p className="text-[10px] text-blue-600 mt-1">
              👤 Viewing your personal payroll data
            </p>
          )}
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            {getActionButtons()}
          </div>
        )}
      </div>

      <div className="bg-white rounded border border-green-100 overflow-hidden">
        <div className="px-4 py-3 border-b text-[11px] font-medium text-green-800">
          {isEmployeeView ? 'Your Payroll Details' : 'Employees'}
          {!canViewAllEmployees && isEmployeeView && (
            <span className="ml-2 text-[10px] text-gray-500">
              ({visibleEmployees.length} of {payrun.employees?.length || 0} employees)
            </span>
          )}
        </div>
        <div className="divide-y">
          {visibleEmployees.map((emp) => (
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

              {/* Earnings - Only editable in draft and submitted states and if user has edit permissions */}
              {(status === 'draft' || status === 'submitted') && canEdit && (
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
              )}

              {/* Deductions - Only editable in draft and submitted states and if user has edit permissions */}
              {(status === 'draft' || status === 'submitted') && canEdit && (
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
              )}

              {/* Read-only view for approved and beyond - show for all users */}
              {(status === 'approved' || status === 'processed' || status === 'disbursed' || status === 'paid') && (
                <>
                  {/* Earnings Read-only */}
                  <div className="bg-gray-50 rounded p-3">
                    <div className="text-[11px] font-medium text-gray-700 mb-2">Earnings</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(emp.earnings || []).map(ear => (
                        <div key={ear._id} className="flex items-center justify-between border rounded px-2 py-1.5 text-[11px]">
                          <span className="capitalize">{ear.type}</span>
                          <span>R{ear.amount?.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Deductions Read-only */}
                  <div className="bg-gray-50 rounded p-3">
                    <div className="text-[11px] font-medium text-gray-700 mb-2">Deductions</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(emp.deductions || []).map(d => (
                        <div key={d._id} className="flex items-center justify-between border rounded px-2 py-1.5 text-[11px]">
                          <span className="capitalize">{d.type}</span>
                          <span>R{d.amount?.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Group Totals - Only show for users with financial access */}
      {canViewFinancials && (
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
      )}

      {/* Employee Summary - Show for employees/learners */}
      {isEmployeeView && visibleEmployees.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-blue-900">Your Payroll Summary</h3>
              <p className="text-xs text-blue-700 mt-1">
                Period: {payPeriodDisplay}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-blue-900">
                R{visibleEmployees[0]?.totals?.net?.toLocaleString?.() || 0}
              </div>
              <div className="text-xs text-blue-600">Net Pay</div>
            </div>
          </div>
        </div>
      )}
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