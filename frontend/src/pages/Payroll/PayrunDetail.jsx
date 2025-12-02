
import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useSnackbar } from "notistack";
import {
  PAYRUN_ENDPOINTS,
  API,
  EMPLOYEE_ENDPOINTS,
  isAdmin,
  isFinance,
  isHR,
  isEmployee,
  isLearner
} from '../../helpers/constants';

function AddLineItemButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-2 py-1 text-[11px] border rounded text-green-700 hover:bg-green-50"
    >
      {label}
    </button>
  );
}

export default function PayrunDetail() {

  const [employeePanels, setEmployeePanels] = React.useState({});

  const { id } = useParams();
  const queryClient = useQueryClient();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();

  // Hooks: queries & mutations
  // Fetch payrun by ID
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['payrun', id],
    queryFn: () => PAYRUN_ENDPOINTS.getPayrun(id),
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to fetch payrun',
        { variant: 'error' }
      );
    }
  });

  // Payrun actions
  const calculate = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.calculatePayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun calculated successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to calculate payrun',
        { variant: 'error' }
      );
    }
  });

  const submit = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.submitForApproval(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun submitted for approval!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to submit payrun',
        { variant: 'error' }
      );
    }
  });

  const approve = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.approvePayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun approved successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to approve payrun',
        { variant: 'error' }
      );
    }
  });

  const process = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.processPayrun(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun processed successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to process payrun',
        { variant: 'error' }
      );
    }
  });

  const disburse = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.disburseWallets(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Wallets disbursed successfully!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to disburse wallets',
        { variant: 'error' }
      );
    }
  });

  const markPaid = useMutation({
    mutationFn: () => PAYRUN_ENDPOINTS.markPaid(id),
    onSuccess: () => {
      refetch();
      enqueueSnackbar('Payrun marked as paid!', { variant: 'success' });
    },
    onError: (err) => {
      enqueueSnackbar(
        err.response?.data?.message || 'Failed to mark payrun as paid',
        { variant: 'error' }
      );
    }
  });

  // Earnings mutations
  const earningAdd = useMutation({
    mutationFn: ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/earnings`, payload),
    onSuccess: () => refetch()
  });

  const earningUpdate = useMutation({
    mutationFn: ({ empId, earningId, payload }) =>
      API.put(`/payruns/${id}/employees/${empId}/earnings/${earningId}`, payload),
    onSuccess: () => refetch()
  });

  const earningDelete = useMutation({
    mutationFn: ({ empId, earningId }) =>
      API.delete(`/payruns/${id}/employees/${empId}/earnings/${earningId}`),
    onSuccess: () => refetch()
  });

  // Deductions mutations
  const deductionAdd = useMutation({
    mutationFn: ({ empId, payload }) => API.post(`/payruns/${id}/employees/${empId}/deductions`, payload),
    onSuccess: () => refetch()
  });

  const deductionUpdate = useMutation({
    mutationFn: ({ empId, deductionId, payload }) =>
      API.put(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`, payload),
    onSuccess: () => refetch()
  });

  const deductionDelete = useMutation({
    mutationFn: ({ empId, deductionId }) =>
      API.delete(`/payruns/${id}/employees/${empId}/deductions/${deductionId}`),
    onSuccess: () => refetch()
  });


  const download = async (type) => {
    try {
        const api = type === 'eft' ? PAYRUN_ENDPOINTS.exportEFT : PAYRUN_ENDPOINTS.exportCSV;
        const response = await fetch(api(id));
        
        if (!response.ok) throw new Error('Download failed');
        
        const blob = await response.blob();
        const contentDisposition = response.headers.get('Content-Disposition');
        
        // Extract filename from header, fallback to hardcoded
        let filename = type === 'eft' ? 'eft.txt' : 'batch.csv';
        if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/);
            if (filenameMatch) filename = filenameMatch[1];
        }
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('Download failed:', error);
        alert('Download failed. Please try again.');
    }
  };

  // 2) State for employee details
  const [employeeDetailsById, setEmployeeDetailsById] = React.useState({});

  // 3) Permissions
  const canEdit = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  const canViewFinancials = canEdit;
  const canViewAllEmployees = canEdit;
  const isEmployeeView = isEmployee(currentUser) || isLearner(currentUser);

  // 4) Derived data
  const payrun = data?.payrun || data;
  const status = (payrun?.status || '').toLowerCase();

  const employeeIds = React.useMemo(() => {
    if (!payrun?.employees) return [];
    return payrun.employees
      .map((emp) => emp?.employee?._id || emp?.employeeId || emp?.userId || emp?._id)
      .filter(Boolean);
  }, [payrun]);

  React.useEffect(() => {
    if (employeeIds.length === 0) return;
    let cancelled = false;

    (async () => {
      try {
        const results = await Promise.all(
          employeeIds.map((eid) => EMPLOYEE_ENDPOINTS.getEmployee(eid))
        );
        if (cancelled) return;
        const map = {};
        employeeIds.forEach((eid, idx) => {
          const res = results[idx];
          const user = res?.user || res;
          if (user && user._id) {
            map[eid] = user;
          }
        });
        setEmployeeDetailsById((prev) => ({ ...prev, ...map }));
      } catch (e) {
        console.error('Failed to fetch employee details:', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [employeeIds]);

  const getEmployeeId = React.useCallback(
    (emp) => emp?.employee?._id || emp?.employeeId || emp?.userId || emp?._id,
    []
  );

  const getEmployeeDetails = React.useCallback(
    (emp) =>
      emp?.employee || employeeDetailsById[getEmployeeId(emp)] || {},
    [employeeDetailsById, getEmployeeId]
  );

  const getFirstName = React.useCallback(
    (details) =>
      details?.personalDetails?.firstName ??
      details?.firstName ??
      details?.learnerName ??
      '',
    []
  );

  const getLastName = React.useCallback(
    (details) =>
      details?.personalDetails?.lastName ??
      details?.lastName ??
      details?.surname ??
      '',
    []
  );

  const formatDate = (date) => {
    const d = new Date(date);
    if (isNaN(d)) return date; // fallback if invalid date
    return d.toISOString().split('T')[0]; // yyyy-mm-dd
  };

  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  const getPayPeriodDisplay = React.useCallback(
    (pr) => {
      if (!pr?.payPeriod) return null;
      if (typeof pr.payPeriod === 'string') return pr.payPeriod;
  
      if (typeof pr.payPeriod === 'object') {
        const { startDate, endDate } = pr.payPeriod;
        const parts = [];
  
        // Show date range
        if (startDate && endDate) {
          parts.push(`${formatDate(startDate)} - ${formatDate(endDate)}`);
        }
  
        // Show pay day depending on type
        if (pr.payDay) {
          if (!isNaN(pr.payDay)) {
            // Number → monthly → ordinal
            parts.push(`Pay day: ${getOrdinal(Number(pr.payDay))}`);
          } else {
            // String → weekly or biweekly
            parts.push(`Pay day: ${pr.payDay}`);
          }
        }
  
        return parts.join(' • ');
      }
  
      return null;
    },
    []
  );
  
  
  const payPeriodDisplay = getPayPeriodDisplay(payrun);

  // 5) Early returns for loading / error
  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;

  // 6) Filter visible employees
  const getVisibleEmployees = () => {
    if (canViewAllEmployees) {
      return payrun.employees || [];
    }
    if (isEmployeeView) {
      return (payrun.employees || []).filter((emp) => {
        const eid = getEmployeeId(emp);
        return eid === currentUser?._id;
      });
    }
    return [];
  };

  const togglePanel = (empId, panel) => {
    setEmployeePanels((prev) => ({
      ...prev,
      [empId]: { ...prev[empId], [panel]: !prev[empId]?.[panel] },
    }));
  };
  
  const visibleEmployees = getVisibleEmployees();

  // 7) Status badge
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
      <span className={`px-2 py-1 rounded-full text-[10px] font-medium ${colorClass}`}>
        {payrun.status}
      </span>
    );
  };

  // 8) Action buttons logic with refined workflow
  const getActionButtons = () => {
    const buttons = [];

    if (!canEdit) return buttons;

    const commonBtn = (key, label, onClick, classes = '') => (
      <button
        key={key}
        onClick={onClick}
        className={`px-3 py-1.5 rounded text-white ${classes}`}
      >
        {label}
      </button>
    );

    if (status === 'draft') {
      buttons.push(
        commonBtn('calculate', 'Calculate', () => calculate.mutate(), 'bg-blue-600 hover:bg-blue-700'),
        commonBtn('submit', 'Submit for Approval', () => submit.mutate(), 'bg-green-600 hover:bg-green-700')
      );
    }

    if (status === 'pending_approval') {
      buttons.push(
        commonBtn('approve', 'Approve', () => approve.mutate(), 'bg-green-600 hover:bg-green-700'),
        commonBtn('recalculate', 'Recalculate', () => calculate.mutate(), 'bg-blue-600 hover:bg-blue-700')
      );
    }

    if (status === 'approved') {
      buttons.push(
        commonBtn('process', 'Process Payments', () => process.mutate(), 'bg-purple-600 hover:bg-purple-700'),
        commonBtn('recalculate', 'Recalculate', () => calculate.mutate(), 'bg-blue-600 hover:bg-blue-700')
      );
    }

    if (status === 'processed') {
      buttons.push(
        commonBtn('disburse', 'Disburse to Wallets', () => disburse.mutate(), 'bg-orange-600 hover:bg-orange-700'),
        commonBtn('mark-paid', 'Mark as Paid', () => markPaid.mutate(), 'bg-green-600 hover:bg-green-700')
      );
    }

    if (status === 'disbursed') {
      buttons.push(
        commonBtn('mark-paid', 'Mark as Paid', () => markPaid.mutate(), 'bg-green-600 hover:bg-green-700')
      );
    }

    if (status !== 'draft') {
      buttons.push(
        commonBtn('export-eft', 'Export EFT', () => download('eft'), 'bg-indigo-600 hover:bg-indigo-700'),
        commonBtn('export-csv', 'Export CSV', () => download('csv'), 'bg-indigo-600 hover:bg-indigo-700')
      );
    } else {
      // in draft only showing disabled export buttons
      buttons.push(
        <button key="export-eft" className="px-3 py-1.5 bg-indigo-600 text-white rounded opacity-50 cursor-not-allowed" disabled>
          Export EFT
        </button>,
        <button key="export-csv" className="px-3 py-1.5 bg-indigo-600 text-white rounded opacity-50 cursor-not-allowed" disabled>
          Export CSV
        </button>
      );
    }

    return buttons;
  };

  return (
    <div className="space-y-6 p-6 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-green-800 capitalize">{payrun.name}</h1>
            {getStatusBadge()}
          </div>
          <p className="text-[11px] text-gray-600 mt-1">
            {payrun.frequency && <span className="capitalize">{payrun.frequency}</span>}
            {payPeriodDisplay && <span className="ml-2">Period: {payPeriodDisplay}</span>}
          </p>
          {isEmployeeView && (
            <p className="text-[10px] text-blue-600 mt-1">
              👤 Viewing your personal payroll data
            </p>
          )}
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">{getActionButtons()}</div>
        )}
      </div>

      {/* Employee / Your Payroll Details Section */}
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
          {visibleEmployees.map((emp) => {
            const details = getEmployeeDetails(emp);
            const employment = details?.employmentDetails || {};
            const salary = emp.totals?.gross ?? 0;
            const method = employment?.paymentMethod || 'bank';
            const salaryType = data.payrun?.frequency || '';
            const net = emp.totals?.net || 0;
            const employeeId = getEmployeeId(emp);

            return (
              <div key={emp._id} className="px-4 py-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-medium text-gray-900">
                      {getFirstName(details)} {getLastName(details)}
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        status === 'approved'
                          ? 'bg-green-100 text-green-700'
                          : status === 'draft'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className={`text-[10px] ${net >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    Net: R{net.toLocaleString()}
                  </div>
                </div>

                <div className="text-[11px]">
                  <span className="text-gray-500">Gross </span>
                  <span className="text-green-600 font-medium">
                    R{emp.totals?.gross?.toLocaleString()}
                  </span>
                  <span className="text-gray-400 mx-1">•</span>
                  <span className="text-gray-500">Deductions </span>
                  <span className="text-red-500 font-medium">
                    R{emp.totals?.deductions?.toLocaleString()}
                  </span>
                  <span className="text-gray-400 mx-1">•</span>
                  <span className="text-gray-500">Net </span>
                  <span className={`font-medium ${net >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                    R{net.toLocaleString()}
                  </span>

                  {typeof emp.totals?.employerContributions === 'number' && (
                    <>
                      <span className="text-gray-400 mx-1">•</span>
                      <span className="text-gray-500">Employer </span>
                      <span className="text-blue-600 font-medium">
                        R{emp.totals?.employerContributions?.toLocaleString()}
                      </span>
                    </>
                  )}
                  {typeof emp.totals?.employerRelief === 'number' &&
                    emp.totals?.employerRelief > 0 && (
                      <>
                        <span className="text-gray-400 mx-1">•</span>
                        <span className="text-gray-500">ETI </span>
                        <span className="text-green-500 font-medium">
                          R{emp.totals?.employerRelief?.toLocaleString()}
                        </span>
                      </>
                    )}
                </div>

                <div className="text-[11px] text-gray-400">
                  Salary: R
                  {typeof salary === 'number'
                    ? salary.toLocaleString() || salary
                    : 0}{' '}
                  • Method: {method} • Salary Type: {salaryType}
                </div>

                {/* Mini total summary */}
                <div className="mt-2 text-[10px] text-gray-500 flex items-center justify-between">
                  <div>
                    Total Earnings:{' '}
                    <span className="text-green-600 font-semibold ml-1">
                      R
                      {emp.earnings
                        ?.reduce((t, e) => t + (e.amount || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>
                  <div>
                    Total Deductions:{' '}
                    <span className="text-red-500 font-semibold ml-1">
                      R
                      {emp.deductions
                        ?.reduce((t, d) => t + (d.amount || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Earnings Panel */}
                {(status === 'draft' || status === 'submitted') && canEdit && (
                  <div className="bg-gray-50 rounded p-3">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => togglePanel(employeeId, 'earnings')}
                    >
                      <div className="text-[11px] font-medium text-gray-700">
                        Earnings
                      </div>
                      <span className="text-[10px] text-gray-500">
                        {employeePanels[employeeId]?.earnings ? 'Hide' : 'Show'}
                      </span>
                    </div>

                    {employeePanels[employeeId]?.earnings && (
                      <>
                        <div className="flex justify-end mt-2">
                          <AddLineItemButton
                            label="Add earning"
                            onClick={() =>
                              earningAdd.mutate({
                                empId: employeeId,
                                payload: {
                                  type: 'basic',
                                  amount: 0,
                                  description: 'Basic salary'
                                }
                              })
                            }
                          />
                        </div>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(emp.earnings || []).map((ear) => (
                            <div
                              key={ear._id}
                              className="flex items-center justify-between text-gray-500 border rounded px-2 py-1.5 gap-2"
                            >
                              <select
                                defaultValue={ear.type}
                                className="border rounded px-2 py-1 text-[11px]"
                                onBlur={(e) =>
                                  earningUpdate.mutate({
                                    empId: employeeId,
                                    earningId: ear._id,
                                    payload: { type: e.target.value }
                                  })
                                }
                              >
                                {[
                                  'basic',
                                  'overtime',
                                  'bonus',
                                  'allowance',
                                  'commission',
                                  'stipend',
                                  'other'
                                ].map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="number"
                                defaultValue={ear.amount}
                                className="border rounded px-2 py-1 w-24 text-[11px] text-gray-500"
                                onBlur={(e) =>
                                  earningUpdate.mutate({
                                    empId: employeeId,
                                    earningId: ear._id,
                                    payload: { amount: Number(e.target.value || 0) }
                                  })
                                }
                              />
                              <button
                                className="px-2 py-1 text-[11px] border rounded text-red-700"
                                onClick={() =>
                                  earningDelete.mutate({
                                    empId: employeeId,
                                    earningId: ear._id
                                  })
                                }
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Deductions Panel */}
                {(status === 'draft' || status === 'submitted') && canEdit && (
                  <div className="bg-gray-50 rounded p-3 ">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => togglePanel(employeeId, 'deductions')}
                    >
                      <div className="text-[11px] font-medium text-gray-700">
                        Deductions
                      </div>
                      <span className="text-[10px] text-gray-500">
                        {employeePanels[employeeId]?.deductions ? 'Hide' : 'Show'}
                      </span>
                    </div>

                    {employeePanels[employeeId]?.deductions && (
                      <>
                        <div className="flex justify-end mt-2">
                          <AddLineItemButton
                            label="Add deduction"
                            onClick={() =>
                              deductionAdd.mutate({
                                empId: employeeId,
                                payload: {
                                  type: 'tax',
                                  amount: 0,
                                  description: 'Income tax'
                                }
                              })
                            }
                          />
                        </div>
                        <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(emp.deductions || []).map((d) => (
                            <div
                              key={d._id}
                              className="flex items-center justify-between border rounded px-2 py-1.5 gap-2"
                            >
                              <select
                                defaultValue={d.type}
                                className="border rounded px-2 py-1 text-[11px]"
                                onBlur={(e) =>
                                  deductionUpdate.mutate({
                                    empId: employeeId,
                                    deductionId: d._id,
                                    payload: { type: e.target.value }
                                  })
                                }
                              >
                                {[
                                  'tax',
                                  'uif',
                                  'sdl',
                                  'pension',
                                  'medical',
                                  'loan',
                                  'leave',
                                  'other'
                                ].map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="number"
                                defaultValue={d.amount}
                                className="border rounded px-2 py-1 w-24 text-[11px]"
                                onBlur={(e) =>
                                  deductionUpdate.mutate({
                                    empId: employeeId,
                                    deductionId: d._id,
                                    payload: { amount: Number(e.target.value || 0) }
                                  })
                                }
                              />
                              <button
                                className="px-2 py-1 text-[11px] border rounded text-red-700"
                                onClick={() =>
                                  deductionDelete.mutate({
                                    empId: employeeId,
                                    deductionId: d._id
                                  })
                                }
                              >
                                Delete
                              </button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Read-only view for approved+ */}
                {(status === 'approved' ||
                  status === 'processed' ||
                  status === 'disbursed' ||
                  status === 'paid') && (
                  <>
                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-[11px] font-medium text-gray-700 mb-2">
                        Earnings
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(emp.earnings || []).map((ear) => (
                          <div
                            key={ear._id}
                            className="flex items-center justify-between border rounded px-2 py-1.5 text-[11px] text-gray-500"
                          >
                            <span className="capitalize">{ear.type}</span>
                            <span className="text-green-600">
                              R{ear.amount?.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <div className="text-[11px] font-medium text-gray-700 mb-2">
                        Deductions
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(emp.deductions || []).map((d) => (
                          <div
                            key={d._id}
                            className="flex items-center justify-between border rounded px-2 py-1.5 text-[11px] text-gray-500"
                          >
                            <span className="capitalize">{d.type}</span>
                            <span className="text-red-500">
                              R{d.amount?.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Group Totals */}
      {canViewFinancials && (
        <div className="bg-white rounded border border-green-100 overflow-hidden">
          <div className="px-4 py-3 border-b text-[11px] font-medium text-green-800">
            Group Totals
          </div>
          <div className="p-3 grid grid-cols-2 md:grid-cols-6 gap-2 text-[11px]">
            <div className="border rounded p-2">
              <div className="text-gray-500">Total Gross</div>
              <div className="font-semibold text-green-600">
                R{payrun.totals?.totalGross?.toLocaleString() || 0}
              </div>
            </div>
            <div className="border rounded p-2">
              <div className="text-gray-500">Total Deductions</div>
              <div className="font-semibold text-red-500">
                R{payrun.totals?.totalDeductions?.toLocaleString() || 0}
              </div>
            </div>
            <div className="border rounded p-2">
              <div className="text-gray-500">Total Net</div>
              <div
                className={`font-semibold ${
                  (payrun.totals?.totalNet || 0) >= 0
                    ? 'text-green-700'
                    : 'text-red-600'
                }`}
              >
                R{payrun.totals?.totalNet?.toLocaleString() || 0}
              </div>
            </div>
            <div className="border rounded p-2">
              <div className="text-gray-500">Employer Total</div>
              <div className="font-semibold text-blue-600">
                R{payrun.totals?.totalEmployer?.toLocaleString() || 0}
              </div>
            </div>
            <div className="border rounded p-2">
              <div className="text-gray-500">Employees</div>
              <div className="font-semibold text-gray-700">
                {payrun.totals?.employeeCount ||
                  payrun.employees?.length ||
                  0}
              </div>
            </div>
            <div className="border rounded p-2">
              <div className="text-gray-500">Employer Relief (ETI)</div>
              <div
                className={`font-semibold ${
                  (payrun.totals?.totalEmployerRelief || 0) > 0
                    ? 'text-green-500'
                    : 'text-gray-500'
                }`}
              >
                R{payrun.totals?.totalEmployerRelief?.toLocaleString() || 0}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Summary (for employee/learner) */}
      {isEmployeeView && visibleEmployees.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-blue-900">Your Payroll Summary</h3>
              <p className="text-xs text-blue-700 mt-1">Period: {payPeriodDisplay}</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-blue-900">
                R{visibleEmployees[0]?.totals?.net?.toLocaleString() || 0}
              </div>
              <div className="text-xs text-blue-600">Net Pay</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}