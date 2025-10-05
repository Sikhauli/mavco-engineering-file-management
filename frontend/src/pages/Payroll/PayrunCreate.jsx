import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { PAYRUN_ENDPOINTS } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';

export default function PayrunCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    payPeriod: { startDate: '', endDate: '', payDate: '' },
    employeeIds: [],
  });

  const create = useMutation(() => PAYRUN_ENDPOINTS.createPayrun(form), {
    onSuccess: (res) => {
      const payrun = res?.payrun || res;
      navigate(`/payroll/payruns/${payrun._id}`);
    }
  });

  const onSubmit = (e) => {
    e.preventDefault();
    create.mutate();
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Create Payrun</h1>
      <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full border rounded px-3 py-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium">Start</label>
            <input type="date" value={form.payPeriod.startDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, startDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">End</label>
            <input type="date" value={form.payPeriod.endDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, endDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Pay Date</label>
            <input type="date" value={form.payPeriod.payDate} onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, payDate: e.target.value } })} className="mt-1 w-full border rounded px-3 py-2" />
          </div>
        </div>
        {/* TODO: Add employee selector connected to users list */}
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded">Create</button>
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 border rounded">Cancel</button>
        </div>
      </form>
    </div>
  );
}
