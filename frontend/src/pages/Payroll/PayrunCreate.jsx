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
    frequency: 'monthly', // monthly | weekly | biweekly
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
  const [groups, setGroups] = useState([
    { id: crypto.randomUUID(), name: '', frequency: 'monthly', payPeriod: { startDate: '', endDate: '', payDate: '' }, selected: [] }
  ]);

  // Helper function to calculate payday based on frequency and start date
  const calculatePayday = (startDate, frequency) => {
    if (!startDate) return '';
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return '';
    
    let payDate = new Date(start);
    
    switch (frequency) {
      case 'monthly':
        // For monthly, payday can be any day from 1 to last day of the month
        // Default to last day of the month
        const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);
        payDate = new Date(lastDay);
        break;
        
      case 'weekly':
        // For weekly, payday is the same day of the week as start date
        // Must be Monday to Friday
        const dayOfWeek = start.getDay();
        if (dayOfWeek === 0) { // Sunday
          payDate.setDate(start.getDate() + 1); // Move to Monday
        } else if (dayOfWeek === 6) { // Saturday
          payDate.setDate(start.getDate() - 1); // Move to Friday
        }
        break;
        
      case 'biweekly':
        // For bi-weekly, payday is every 2nd Friday
        // Find the next Friday after start date
        const daysUntilFriday = (5 - start.getDay() + 7) % 7;
        payDate = new Date(start);
        payDate.setDate(start.getDate() + daysUntilFriday);
        // If it's the same week, add 14 days to get the 2nd Friday
        if (daysUntilFriday === 0) {
          payDate.setDate(payDate.getDate() + 14);
        } else {
          payDate.setDate(payDate.getDate() + 7);
        }
        break;
        
      default:
        return '';
    }
    
    return payDate.toISOString().slice(0, 10);
  };
  const [notification, setNotification] = useState(null);
  const [unavailableIds, setUnavailableIds] = useState(new Set());

  const showNotification = (message, type = 'error') => {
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
      .map(g => ({ name: g.name, frequency: g.frequency, payPeriod: g.payPeriod, employeeIds: g.selected.map(e => e._id) }));
    if (payloads.length === 0) {
      // fallback to single form
      payloads.push({ name: form.name, frequency: form.frequency, payPeriod: form.payPeriod, employeeIds: selectedEmployees.map(e => e._id) });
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

  // Auto-calc end/pay dates when start date or frequency changes
  React.useEffect(() => {
    const { startDate } = form.payPeriod || {};
    if (!startDate) return;
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return;

    const next = new Date(start);
    let payDate = new Date(start);
    
    switch (form.frequency) {
      case 'weekly':
        next.setDate(start.getDate() + 6); // 7-day range
        // For weekly, payday is the same day of the week as start date
        // Must be Monday to Friday
        const dayOfWeek = start.getDay();
        if (dayOfWeek === 0) { // Sunday
          payDate.setDate(start.getDate() + 1); // Move to Monday
        } else if (dayOfWeek === 6) { // Saturday
          payDate.setDate(start.getDate() - 1); // Move to Friday
        }
        break;
        
      case 'biweekly':
        next.setDate(start.getDate() + 13); // 14-day range
        // For bi-weekly, payday is every 2nd Friday
        const daysUntilFriday = (5 - start.getDay() + 7) % 7;
        payDate = new Date(start);
        payDate.setDate(start.getDate() + daysUntilFriday);
        // If it's the same week, add 14 days to get the 2nd Friday
        if (daysUntilFriday === 0) {
          payDate.setDate(payDate.getDate() + 14);
        } else {
          payDate.setDate(payDate.getDate() + 7);
        }
        break;
        
      case 'monthly':
      default:
        // monthly default: endDate = same month last day if empty
        next.setMonth(start.getMonth() + 1);
        next.setDate(0); // last day of previous month
        // For monthly, payday is typically the last day of the month
        payDate = new Date(next);
        break;
    }

    const toISO = (d) => d.toISOString().slice(0, 10);
    setForm((prev) => ({
      ...prev,
      payPeriod: {
        ...prev.payPeriod,
        endDate: prev.payPeriod.endDate || toISO(next),
        payDate: prev.payPeriod.payDate || toISO(payDate),
      },
    }));
  }, [form.payPeriod?.startDate, form.frequency]);

  // Auto-calc payday for groups when frequency or start date changes
  React.useEffect(() => {
    setGroups(prev => prev.map(group => {
      if (!group.payPeriod.startDate || !group.frequency) return group;
      
      const calculatedPayday = calculatePayday(group.payPeriod.startDate, group.frequency);
      if (calculatedPayday && !group.payPeriod.payDate) {
        return {
          ...group,
          payPeriod: {
            ...group.payPeriod,
            payDate: calculatedPayday
          }
        };
      }
      return group;
    }));
  }, [groups.map(g => `${g.frequency}-${g.payPeriod.startDate}`).join(',')]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 text-xs">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-gray-900">Create New Payrun</h1>
              <p className="text-gray-600 mt-1">Set up payroll processing for your employees</p>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
            >
              ← Back
            </button>
          </div>
        </div>

        {notification && (
          <div className={`mb-4 p-3 rounded-lg border ${
            notification.type === 'error' 
              ? 'border-red-200 bg-red-50 text-red-800' 
              : 'border-green-200 bg-green-50 text-green-800'
          }`}>
            <div className="font-medium">{notification.message}</div>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Payrun Details Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-sm font-bold text-gray-900 mb-4">Payrun Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Payrun Name</label>
                <input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-gray-900 text-xs"
                  placeholder="Enter payrun name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">Frequency</label>
                <select
                  value={form.frequency}
                  onChange={(e) => {
                    const freq = e.target.value;
                    const calculatedPayday = calculatePayday(form.payPeriod.startDate, freq);
                    setForm((prev) => ({ 
                      ...prev, 
                      frequency: freq,
                      payPeriod: {
                        ...prev.payPeriod,
                        payDate: calculatedPayday || prev.payPeriod.payDate
                      }
                    }));
                  }}
                  className="w-full px-3 py-2 text-gray-600 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Bi-Weekly</option>
                </select>
                <p className="text-[10px] text-gray-500 mt-1">Used for date helpers and reporting; you can still override dates below.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Start Date</label>
                  <input 
                    type="date" 
                    value={form.payPeriod.startDate} 
                    onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, startDate: e.target.value } })} 
                    className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">End Date</label>
                  <input 
                    type="date" 
                    value={form.payPeriod.endDate} 
                    onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, endDate: e.target.value } })} 
                    className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Pay Date</label>
                  <input 
                    type="date" 
                    value={form.payPeriod.payDate} 
                    onChange={(e) => setForm({ ...form, payPeriod: { ...form.payPeriod, payDate: e.target.value } })} 
                    className="w-full px-3 py-1.5 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Filters Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-sm font-bold text-gray-900 mb-4">Quick Employee Selection</h2>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Select All', color: 'bg-blue-500 hover:bg-blue-600' },
                { id: 'none', label: 'Clear All', color: 'bg-red-500 hover:bg-red-600' },
                { id: 'monthly31', label: 'Monthly Employees', color: 'bg-purple-500 hover:bg-purple-600' },
                { id: 'weeklyWed', label: 'Weekly Employees', color: 'bg-orange-500 hover:bg-orange-600' },
              ].map(btn => (
                <button 
                  key={btn.id} 
                  type="button" 
                  className={`px-3 py-1.5 text-white rounded-lg font-medium transition-all ${btn.color} text-xs`}
                  onClick={() => {
                    if (btn.id === 'all') setSelectedEmployees(allEmployees);
                    else if (btn.id === 'none') setSelectedEmployees([]);
                    else if (btn.id === 'monthly31') setSelectedEmployees(allEmployees.filter(e => (e.employmentDetails?.salaryType || e?.stipendType) === 'monthly'));
                    else if (btn.id === 'weeklyWed') setSelectedEmployees(allEmployees.filter(e => e.employmentDetails?.salaryType === 'weekly'));
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Employee Selection Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-900">Select Employees</h2>
              <div className="text-xs font-semibold text-gray-600">
                {selectedEmployees.length} of {allEmployees.length} selected
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {allEmployees.map(emp => {
                const checked = selectedEmployees.some(se => se._id === emp._id);
                const isUnavailable = unavailableIds.has(emp._id);
                return (
                  <div 
                    key={emp._id} 
                    className={`p-3 border rounded-lg transition-all cursor-pointer ${
                      checked 
                        ? 'border-green-500 bg-green-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    } ${isUnavailable ? 'opacity-60' : ''}`}
                    onClick={() => {
                      setSelectedEmployees(prev => 
                        checked 
                          ? prev.filter(p => p._id !== emp._id)
                          : [...prev, emp]
                      );
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 border rounded flex items-center justify-center ${
                          checked ? 'bg-green-500 border-green-500' : 'border-gray-300'
                        }`}>
                          {checked && (
                            <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 text-xs">
                            {emp?.stipendType ? (
                                <>
                                    {emp.learnerName} {emp.surname}
                                </>
                            ) : (
                                <>
                                    {emp.firstName} {emp.lastName}
                                </>
                            )}
                          </div>
                          <div className="text-gray-600 text-[10px] capitalize">
                            { emp.type === 'LEARNER'  ? 
                                  'monthly' : 
                                  emp.employmentDetails?.salaryType
                            }
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        {isUnavailable && (
                          <span className="text-[10px] font-medium text-red-600 bg-red-100 px-1.5 py-0.5 rounded">Unavailable</span>
                        )}
                        <button 
                          type="button" 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveEmployeeForPayroll(emp);
                          }} 
                          className="text-green-600 hover:text-green-700 font-medium text-[10px] transition-colors"
                        >
                          Add Data
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Multi-payrun Groups Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-900">Payrun Groups</h2>
              <button 
                type="button" 
                className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-medium hover:from-purple-600 hover:to-purple-700 transition-all text-xs"
                onClick={() => setGroups(prev => [...prev, { id: crypto.randomUUID(), name: '', frequency: 'monthly', payPeriod: { startDate: '', endDate: '', payDate: '' }, selected: [] }])}
              >
                + Add Group
              </button>
            </div>
            
            <div className="space-y-4">
              {groups.map((g, idx) => (
                <div key={g.id} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <input 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-gray-900 font-medium text-xs"
                      placeholder={`Group ${idx + 1} name`}
                      value={g.name}
                      onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, name: e.target.value } : x))}
                    />
                    <button 
                      type="button" 
                      className="ml-2 px-3 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-all text-xs"
                      onClick={() => setGroups(prev => prev.filter(x => x.id !== g.id))}
                    >
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Frequency</label>
                    <select
                      className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                      value={g.frequency}
                      onChange={(e) => {
                        const newFrequency = e.target.value;
                        const calculatedPayday = calculatePayday(g.payPeriod.startDate, newFrequency);
                        setGroups(prev => prev.map(x => x.id === g.id ? { 
                          ...x, 
                          frequency: newFrequency,
                          payPeriod: {
                            ...x.payPeriod,
                            payDate: calculatedPayday || x.payPeriod.payDate
                          }
                        } : x));
                      }}
                    >
                      <option value="monthly">Monthly</option>
                      <option value="weekly">Weekly</option>
                      <option value="biweekly">Every Two Weeks</option>
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                      <input 
                        type="date" 
                        className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                        value={g.payPeriod.startDate}
                        onChange={(e) => {
                          const newStartDate = e.target.value;
                          const calculatedPayday = calculatePayday(newStartDate, g.frequency);
                          setGroups(prev => prev.map(x => x.id === g.id ? { 
                            ...x, 
                            payPeriod: { 
                              ...x.payPeriod, 
                              startDate: newStartDate,
                              payDate: calculatedPayday || x.payPeriod.payDate
                            } 
                          } : x));
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                      <input 
                        type="date" 
                        className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                        value={g.payPeriod.endDate}
                        onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, payPeriod: { ...x.payPeriod, endDate: e.target.value } } : x))}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Pay Date</label>
                      <input 
                        type="date" 
                        className="w-full px-3 py-2 text-gray-900 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                        value={g.payPeriod.payDate}
                        onChange={(e) => setGroups(prev => prev.map(x => x.id === g.id ? { ...x, payPeriod: { ...x.payPeriod, payDate: e.target.value } } : x))}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-2">Select Employees for this Group</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {allEmployees.map(emp => {
                        const checked = g.selected.some(se => se._id === emp._id);
                        return (
                          <div 
                            key={emp._id} 
                            className={`p-2 border rounded-lg cursor-pointer transition-all ${
                              checked ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setGroups(prev => prev.map(x => x.id === g.id ? { 
                              ...x, 
                              selected: checked 
                                ? x.selected.filter(s => s._id !== emp._id) 
                                : [...x.selected, emp] 
                            } : x))}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 border rounded flex items-center justify-center ${
                                checked ? 'bg-green-500 border-green-500' : 'border-gray-300'
                              }`}>
                                {checked && (
                                  <svg className="w-1.5 h-1.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                              <span className="font-medium text-gray-900 text-xs">
                                {emp?.stipendType ? (
                                    <>
                                        {emp.learnerName} {emp.surname}
                                    </>
                                ) : (
                                    <>
                                        {emp.firstName} {emp.lastName}
                                    </>
                                )}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Section */}
          <div className="flex gap-3 pt-4">
            <button 
              type="submit" 
              disabled={create.isLoading}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-bold hover:from-green-600 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-green-200 transition-all disabled:opacity-50 text-xs"
            >
              {create.isLoading ? 'Creating Payrun...' : '🚀 Create Payrun'}
            </button>
            <button 
              type="button" 
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition-all text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      {/* Modal for adding per-employee payroll data */}
      <AddPayrollData
        employee={activeEmployeeForPayroll}
        isOpen={!!activeEmployeeForPayroll}
        onClose={() => setActiveEmployeeForPayroll(null)}
        onSave={(payload) => {
          setActiveEmployeeForPayroll(null);
        }}
      />
    </div>
  );
}

