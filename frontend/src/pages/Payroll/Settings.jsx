import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { SETTINGS_ENDPOINTS } from '../../helpers/constants';

export default function PayrollSettings() {
  const { data, isLoading, error } = useQuery('companySettings', SETTINGS_ENDPOINTS.getCompanySettings);
  const update = useMutation(SETTINGS_ENDPOINTS.updateCompanySettings);

  const [form, setForm] = React.useState({ payrollSettings: { payFrequency: 'monthly', payDay: 25, overtimeRate: 1.5, uifRate: 1.0, sdlRate: 1.0, workingHoursPerDay: 8 } });

  React.useEffect(() => { if (data?.company) setForm(data.company); }, [data]);

  if (isLoading) return <div className="p-6 text-xs">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;

  const submit = (e) => { e.preventDefault(); update.mutate(form); };

  return (
    <div className="p-6 space-y-6 text-xs">
      <h1 className="text-base font-semibold text-green-800">Payroll Settings</h1>
      <form onSubmit={submit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-[11px] font-medium text-green-800">Pay Frequency</label>
          <select value={form.payrollSettings?.payFrequency || ''} onChange={(e) => setForm({ ...form, payrollSettings: { ...form.payrollSettings, payFrequency: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2">
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-green-800">Pay Day</label>
          <input type="number" min={1} max={31} value={form.payrollSettings?.payDay || 25} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, payDay: parseInt(e.target.value || '0', 10) } })} className="mt-1 w-full border rounded px-3 py-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-green-800">Overtime Rate</label>
            <input type="number" step="0.1" value={form.payrollSettings?.overtimeRate || 1.5} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, overtimeRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-green-800">UIF Rate (%)</label>
            <input type="number" step="0.1" value={form.payrollSettings?.uifRate || 1.0} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, uifRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-green-800">SDL Rate (%)</label>
            <input type="number" step="0.1" value={form.payrollSettings?.sdlRate || 1.0} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, sdlRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
        </div>
        <button type="submit" className="px-3 py-1.5 bg-green-600 text-white rounded">Save</button>
      </form>
    </div>
  );
}
