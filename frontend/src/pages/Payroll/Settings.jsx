import React from 'react';
import { useQuery, useMutation } from 'react-query';
import { SETTINGS_ENDPOINTS } from '../../helpers/constants';

export default function PayrollSettings() {
  const { data, isLoading, error } = useQuery('companySettings', SETTINGS_ENDPOINTS.getCompanySettings);
  const update = useMutation(SETTINGS_ENDPOINTS.updateCompanySettings);

  const [form, setForm] = React.useState({ payrollSettings: { payFrequency: 'monthly', payDay: 25, overtimeRate: 1.5, uifRate: 1.0, sdlRate: 1.0, workingHoursPerDay: 8 } });

  React.useEffect(() => { if (data?.company) setForm(data.company); }, [data]);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error.message}</div>;

  const submit = (e) => { e.preventDefault(); update.mutate(form); };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Payroll Settings</h1>
      <form onSubmit={submit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium">Pay Frequency</label>
          <select value={form.payrollSettings?.payFrequency || ''} onChange={(e) => setForm({ ...form, payrollSettings: { ...form.payrollSettings, payFrequency: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2">
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Pay Day</label>
          <input type="number" min={1} max={31} value={form.payrollSettings?.payDay || 25} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, payDay: parseInt(e.target.value || '0', 10) } })} className="mt-1 w-full border rounded px-3 py-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium">Overtime Rate</label>
            <input type="number" step="0.1" value={form.payrollSettings?.overtimeRate || 1.5} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, overtimeRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">UIF Rate (%)</label>
            <input type="number" step="0.1" value={form.payrollSettings?.uifRate || 1.0} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, uifRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">SDL Rate (%)</label>
            <input type="number" step="0.1" value={form.payrollSettings?.sdlRate || 1.0} onChange={(e)=> setForm({ ...form, payrollSettings: { ...form.payrollSettings, sdlRate: parseFloat(e.target.value || '0') } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
        </div>
        <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded">Save</button>
      </form>
    </div>
  );
}
