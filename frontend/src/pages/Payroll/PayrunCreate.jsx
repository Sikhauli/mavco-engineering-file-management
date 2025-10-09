import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';
import AddPayrollData from './AddPayrollData';

export default function PayrunCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    payPeriod: { startDate: '', endDate: '', payDate: '' },
    employeeIds: [],
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
  const [groups, setGroups] = useState([
    { id: crypto.randomUUID(), name: '', payPeriod: { startDate: '', endDate: '', payDate: '' }, selected: [] }
  ]);
  const [notification, setNotification] = useState(null);
  const [unavailableIds, setUnavailableIds] = useState(new Set());

  const showNotification = (message, type = 'error') => {
    // Ensure message is a string
    const messageText = typeof message === 'string' ? message : 
                       message?.message || 'An unexpected error occurred';
    setNotification({ message: messageText, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const { data: employees, isLoading: employeesLoading } = useQuery(
    ['recentEmployees'],
    async () => {
      try {
        const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
        return response;
      } catch (err) {
        const errorMessage = getAxiosError(err);
        throw new Error(typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Failed to load employees');
      }
    },
    {
      onError: (err) => {
        showNotification(err.message, 'error');
      }
    }
  );

  const allEmployees = useMemo(() => Array.isArray(employees) ? employees : (employees?.users || []), [employees]);

  // Availability check whenever dates or selection change
  React.useEffect(() => {
    const { startDate, endDate } = form.payPeriod || {};
    if (!startDate || !endDate || selectedEmployees.length === 0) {
      setUnavailableIds(new Set());
      return;
    }
    const ids = selectedEmployees.map(e => e._id);
    PAYRUN_ENDPOINTS.checkAvailability(startDate, endDate, ids)
      .then(res => {
        const set = new Set(res?.unavailable || []);
        setUnavailableIds(set);
      })
      .catch(() => setUnavailableIds(new Set()));
  }, [form.payPeriod?.startDate, form.payPeriod?.endDate, selectedEmployees]);

  const create = useMutation(async () => {
    // Multi-payrun grouping: create one payrun per group
    const payloads = groups
      .filter(g => g.name && g.payPeriod.startDate && g.payPeriod.endDate && g.payPeriod.payDate && g.selected.length)
      .map(g => ({ name: g.name, payPeriod: g.payPeriod, employeeIds: g.selected.map(e => e._id) }));
    if (payloads.length === 0) {
      // fallback to single form
      payloads.push({ name: form.name, payPeriod: form.payPeriod, employeeIds: selectedEmployees.map(e => e._id) });
    }
    const results = [];
    for (const p of payloads) {
      // eslint-disable-next-line no-await-in-loop
      const created = await PAYRUN_ENDPOINTS.createPayrun(p);
      results.push(created);
    }
    return results;
  }, {
    onSuccess: (res) => {
      const first = Array.isArray(res) ? res[0] : res;
      const payrun = first?.payrun || first;
      navigate(`/payroll/payruns/${payrun._id}`);
    },
    onError: (err) => {
      const data = err?.response?.data || err?.message || {};
      const conflict = data?.conflictingEmployees;
      if (Array.isArray(conflict) && conflict.length) {
        const names = conflict.map(e => `${e.firstName || ''} ${e.lastName || ''}`.trim()).join(', ');
        showNotification(`Unavailable in period: ${names}`, 'error');
      } else {
        showNotification(typeof data === 'string' ? data : 'Failed to create payrun', 'error');
      }
    }
  });

  const onSubmit = (e) => {
    e.preventDefault();
    create.mutate();
  };

  return (
    <div className="p-6 space-y-6 text-xs">
      {notification && (
        <div className={`rounded border px-3 py-2 ${notification.type === 'error' ? 'border-red-300 bg-red-50 text-red-700' : 'border-green-300 bg-green-50 text-green-700'}`}>
          {notification.message}
        </div>
      )}
      <h1 className="text-base font-semibold text-green-800">Create Payrun</h1>
      <form onSubmit={onSubmit} className="space-y-4 max-w-3xl">
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full border rounded px-3 py-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-green-800">Start</label>
            <input type="date" value={form.payPeriod.startDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, startDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-green-800">End</label>
            <input type="date" value={form.payPeriod.endDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, endDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text[11px] font-medium text-green-800">Pay Date</label>
            <input type="date" value={form.payPeriod.payDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, payDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-green-800">Filter Pay Frequencies</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'none', label: 'None' },
              { id: 'monthly31', label: 'Monthly, ending on the 31st', predicate: (e)=> e.employmentDetails?.salaryType === 'monthly' },
              { id: 'weeklyWed', label: 'Weekly, ending on Wednesday', predicate: (e)=> e.employmentDetails?.salaryType === 'weekly' },
            ].map(btn => (
              <button key={btn.id} type="button" className="px-2 py-1 border rounded text-xs" onClick={() => {
                if (btn.id === 'all') setSelectedEmployees(allEmployees);
                else if (btn.id === 'none') setSelectedEmployees([]);
                else setSelectedEmployees(allEmployees.filter(btn.predicate));
              }}>{btn.label}</button>
            ))}
          </div>
        </div>
        {/* Single payrun quick form */}
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-green-800">Select Employees</label>
            <div className="mt-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {allEmployees.map(emp => {
                const checked = selectedEmployees.some(se => se._id === emp._id);
                const isUnavailable = unavailableIds.has(emp._id);
                return (
                  <label key={emp._id} className={`flex items-center justify-between border rounded px-2 py-1.5 text-xs cursor-pointer ${checked ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                        checked={checked}
                        onChange={(e) => {
                          setSelectedEmployees(prev => e.target.checked ? [...prev, emp] : prev.filter(p => p._id !== emp._id));
                        }}
                      />
                      <span className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isUnavailable && <span className="text-[10px] text-red-600">Unavailable</span>}
                      <button type="button" onClick={() => setActiveEmployeeForPayroll(emp)} className="text-green-700 hover:underline">Add payroll data</button>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="px-3 py-1.5 bg-green-600 text-white rounded text-xs">Create</button>
            <button type="button" onClick={() => navigate(-1)} className="px-3 py-1.5 border rounded text-xs">Cancel</button>
          </div>
        </div>

        {/* Multi-payrun groups */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-green-800">Groups</h2>
            <button type="button" className="px-2 py-1 border rounded" onClick={() => setGroups(prev => [...prev, { id: crypto.randomUUID(), name: '', payPeriod: { startDate: '', endDate: '', payDate: '' }, selected: [] }])}>Add group</button>
          </div>
          <div className="space-y-3">
            {groups.map((g, idx) => (
              <div key={g.id} className="border rounded p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <input className="border rounded px-2 py-1" placeholder={`Group ${idx + 1} name`} value={g.name} onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, name: e.target.value } : x))} />
                  <button type="button" className="px-2 py-1 border rounded text-red-700" onClick={() => setGroups(prev => prev.filter(x => x.id !== g.id))}>Remove</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <input type="date" className="border rounded px-2 py-1" value={g.payPeriod.startDate} onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, payPeriod: { ...x.payPeriod, startDate: e.target.value } } : x))} />
                  <input type="date" className="border rounded px-2 py-1" value={g.payPeriod.endDate} onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, payPeriod: { ...x.payPeriod, endDate: e.target.value } } : x))} />
                  <input type="date" className="border rounded px-2 py-1" value={g.payPeriod.payDate} onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, payPeriod: { ...x.payPeriod, payDate: e.target.value } } : x))} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {allEmployees.map(emp => {
                    const checked = g.selected.some(se => se._id === emp._id);
                    return (
                      <label key={emp._id} className={`flex items-center gap-2 border rounded px-2 py-1 ${checked ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                        <input type="checkbox" className="rounded border-gray-300 text-green-600 focus:ring-green-500" checked={checked} onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, selected: e.target.checked ? [...x.selected, emp] : x.selected.filter(s => s._id !== emp._id) } : x))} />
                        <span className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Modal for adding per-employee payroll data */}
      <AddPayrollData
        employee={activeEmployeeForPayroll}
        isOpen={!!activeEmployeeForPayroll}
        onClose={() => setActiveEmployeeForPayroll(null)}
        onSave={(payload) => {
          // For now we just close; future: persist via endpoint or stash to include in creation flow
          setActiveEmployeeForPayroll(null);
        }}
      />
    </div>
  );
}
