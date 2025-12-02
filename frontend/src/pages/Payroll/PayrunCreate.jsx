







import React, { useMemo, useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { useSelector } from 'react-redux';
import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError, isAdmin, isFinance, isHR } from '../../helpers/constants';
import { useNavigate } from 'react-router-dom';
import AddPayrollData from './AddPayrollData';

export default function PayrunCreate() {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  
  // Role-based access control
  const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  
  // Redirect if user doesn't have permission
  React.useEffect(() => {
    if (!canCreatePayruns) {
      navigate('/payroll');
    }
  }, [canCreatePayruns, navigate]);

  const [form, setForm] = useState({
    name: '',
    payPeriod: { startDate: '', endDate: '' },
    employeeIds: [],
    frequency: 'monthly', // monthly | weekly | biweekly
    monthlyPayDay: '31', // Day of month (1-31)
    weeklyPayDay: 'monday', // monday, tuesday, wednesday, thursday, friday
    biweeklyPayDay: 'friday', // Always friday for bi-weekly
  });
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
  const [groups, setGroups] = useState([
    { 
      id: crypto.randomUUID(), 
      name: '', 
      frequency: 'monthly', 
      payPeriod: { startDate: '', endDate: '' }, 
      selected: [],
      monthlyPayDay: '31',
      weeklyPayDay: 'monday',
      biweeklyPayDay: 'friday'
    }
  ]);

  // Helper function to calculate payday for UI preview only
  const calculatePaydayPreview = (startDate, frequency, monthlyPayDay = '', weeklyPayDay = 'monday') => {
    if (!startDate) return '';
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return '';
    
    let payDate = new Date(start);
    
    switch (frequency) {
      case 'monthly':
        if (monthlyPayDay) {
          const day = parseInt(monthlyPayDay);
          const year = start.getFullYear();
          const month = start.getMonth();
          const lastDay = new Date(year, month + 1, 0).getDate();
          const actualDay = Math.min(day, lastDay);
          payDate = new Date(year, month, actualDay);
        } else {
          const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);
          payDate = new Date(lastDay);
        }
        break;
        
      case 'weekly':
        const weekdays = {
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5
        };
        const targetDay = weekdays[weeklyPayDay] || 1;
        const currentDay = start.getDay();
        let daysToAdd = (targetDay - currentDay + 7) % 7;
        if (daysToAdd === 0) daysToAdd = 7;
        payDate.setDate(start.getDate() + daysToAdd);
        break;
        
      case 'biweekly':
        const daysUntilFriday = (5 - start.getDay() + 7) % 7;
        payDate = new Date(start);
        payDate.setDate(start.getDate() + daysUntilFriday);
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
    // Prepare payload with payday configuration (not calculated dates)
    const preparePayrunData = (data, isGroup = false) => {
      let employeeIds;
      if (isGroup) {
        employeeIds = data.selected.map(e => e._id);
      } else {
        employeeIds = selectedEmployees.map(e => e._id);
      }
  
      const baseData = {
        name: data.name,
        frequency: data.frequency,
        payPeriod: data.payPeriod,
        employeeIds: employeeIds
      };
  
      // Add frequency-specific payday configuration (send as-is, not calculated)
      switch (data.frequency) {
        case 'monthly':
          return {
            ...baseData,
            payDay: data.monthlyPayDay || '25' // Send DD format
          };
        case 'weekly':
          return {
            ...baseData,
            payDay: data.weeklyPayDay || 'monday' // Send weekday name
          };
        case 'biweekly':
          return {
            ...baseData,
            payDay: 'friday' // Always send 'friday' for bi-weekly
          };
        default:
          return baseData;
      }
    };
  
    // Multi-payrun grouping: create one payrun per group
    const payloads = groups
      .filter(g => g.name && g.payPeriod.startDate && g.payPeriod.endDate && g.selected.length)
      .map(g => preparePayrunData(g, true)); // true indicates it's a group
    
    if (payloads.length === 0) {
      // fallback to single form - pass false to indicate it's not a group
      payloads.push(preparePayrunData(form, false));
    }    
    const results = [];
    for (const p of payloads) {
      // eslint-disable-next-line no-await-in-loop
      const created = await PAYRUN_ENDPOINTS.createPayrun(p);
      results.push(created);
    }
    return results;
  },
   {
    onSuccess: (res) => {
      const first = Array.isArray(res) ? res[0] : res;
      const payrun = first?.payrun || first;
      navigate(`/payroll/payruns/${payrun._id}`);
    },
    onError: (err) => {
      const data = err?.response?.data || err?.message || {};
      const conflict = data?.conflictingEmployees;
      if (Array.isArray(conflict) && conflict.length) {
        const names = conflict.map(e => `${e.firstName || e.learnerName || ''} ${e.lastName || e.surname || ''}`.trim()).join(', ');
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

  // Auto-calc end dates when start date or frequency changes (for UI only)
  React.useEffect(() => {
    const { startDate } = form.payPeriod || {};
    if (!startDate) return;
    const start = new Date(startDate);
    if (isNaN(start.getTime())) return;

    const next = new Date(start);
    
    switch (form.frequency) {
      case 'weekly':
        next.setDate(start.getDate() + 6); // 7-day range
        break;
        
      case 'biweekly':
        next.setDate(start.getDate() + 13); // 14-day range
        break;
        
      case 'monthly':
      default:
        next.setMonth(start.getMonth() + 1);
        next.setDate(0); // last day of previous month
        break;
    }

    const toISO = (d) => d.toISOString().slice(0, 10);
    setForm((prev) => ({
      ...prev,
      payPeriod: {
        ...prev.payPeriod,
        endDate: prev.payPeriod.endDate || toISO(next),
      },
    }));
  }, [form.payPeriod?.startDate, form.frequency]);

  // Calculate payday preview for groups when frequency or start date changes
  React.useEffect(() => {
    setGroups(prev => prev.map(group => {
      if (!group.payPeriod.startDate || !group.frequency) return group;
      
      // This is just for UI preview, not stored in state
      return group;
    }));
  }, [groups.map(g => `${g.frequency}-${g.payPeriod.startDate}-${g.monthlyPayDay}-${g.weeklyPayDay}`).join(',')]);

  // Render frequency-specific payday controls
  const renderPaydayControls = (data, onChange, isGroup = false) => {
    const paydayPreview = calculatePaydayPreview(
      data.payPeriod.startDate, 
      data.frequency, 
      data.monthlyPayDay, 
      data.weeklyPayDay
    );

    switch (data.frequency) {
      case 'monthly':
        return (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Pay Day (Day of Month)</label>
            <select
              value={data.monthlyPayDay || '31'}
              onChange={(e) => {
                const monthlyPayDay = e.target.value;
                onChange({ monthlyPayDay });
              }}
              className="w-full px-3 py-2 text-gray-600 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
            >
              <option value="">Select day...</option>
              {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                <option key={day} value={day.toString()}>
                  {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-500 mt-1">
              Employees will be paid on the {data.monthlyPayDay || '31'}
              {data.monthlyPayDay === '1' ? 'st' : data.monthlyPayDay === '2' ? 'nd' : data.monthlyPayDay === '3' ? 'rd' : 'th'} of each month
              {paydayPreview && ` • Next payday: ${paydayPreview}`}
            </p>
          </div>
        );

      case 'weekly':
        return (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Pay Day (Weekday)</label>
            <select
              value={data.weeklyPayDay || 'monday'}
              onChange={(e) => {
                const weeklyPayDay = e.target.value;
                onChange({ weeklyPayDay });
              }}
              className="w-full px-3 py-2 text-gray-600 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
            >
              <option value="monday">Monday</option>
              <option value="tuesday">Tuesday</option>
              <option value="wednesday">Wednesday</option>
              <option value="thursday">Thursday</option>
              <option value="friday">Friday</option>
            </select>
            <p className="text-[10px] text-gray-500 mt-1">
              Employees will be paid every {data.weeklyPayDay || 'Monday'}
              {paydayPreview && ` • Next payday: ${paydayPreview}`}
            </p>
          </div>
        );

      case 'biweekly':
        return (
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Pay Day</label>
            <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800">
              <strong>Every 2nd Friday</strong> - Payday is automatically set to Friday every two weeks
            </div>
            <p className="text-[10px] text-gray-500 mt-1">
              Employees will be paid every 2nd Friday
              {paydayPreview && ` • Next payday: ${paydayPreview}`}
            </p>
          </div>
        );

      default:
        return null;
    }
  };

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
                    setForm((prev) => ({ 
                      ...prev, 
                      frequency: freq
                    }));
                  }}
                  className="w-full px-3 py-2 text-gray-600 border border-gray-200 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Bi-Weekly</option>
                </select>
                <p className="text-[10px] text-gray-500 mt-1">Select how often this payrun occurs</p>
              </div>

              {/* Frequency-specific payday controls */}
              {renderPaydayControls(form, (updates) => setForm(prev => ({ ...prev, ...updates })), false)}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            {emp.firstName} {emp.lastName}
                          </div>
                          <div className="text-gray-600 text-[10px] capitalize">
                            { emp.type === 'LEARNER'  ? 
                                  emp.employmentDetails.stipendType : 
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




































































// import React, { useMemo, useState } from 'react';
// import { useMutation, useQuery } from 'react-query';
// import { useSelector } from 'react-redux';
// import { 
//   Box, 
//   Card, 
//   Typography, 
//   TextField, 
//   Button, 
//   Chip, 
//   Alert, 
//   CircularProgress,
//   IconButton,
//   MenuItem,
//   Select,
//   FormControl,
//   InputLabel,
//   Grid,
//   Avatar,
//   Checkbox,
//   Paper,
//   Divider,
//   InputAdornment,
//   Tooltip,
//   Badge,
//   FormGroup,
//   FormControlLabel,
//   Switch,
//   Container
// } from '@mui/material';
// import {
//   ArrowBack,
//   Add,
//   Search,
//   CalendarToday,
//   People,
//   Schedule,
//   Payment,
//   FilterList,
//   CheckCircle,
//   Cancel,
//   ViewModule,
//   ViewList,
//   ViewComfy,
//   Person
// } from '@mui/icons-material';
// import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import { motion, AnimatePresence } from 'framer-motion';
// import { PAYRUN_ENDPOINTS, EMPLOYEE_ENDPOINTS, getAxiosError, isAdmin, isFinance, isHR } from '../../helpers/constants';
// import { useNavigate } from 'react-router-dom';
// import AddPayrollData from './AddPayrollData';

// // Animation variants
// const fadeInUp = {
//   initial: { opacity: 0, y: 20 },
//   animate: { opacity: 1, y: 0 },
//   exit: { opacity: 0, y: -20 }
// };

// const staggerChildren = {
//   animate: {
//     transition: {
//       staggerChildren: 0.1
//     }
//   }
// };

// const scaleIn = {
//   initial: { scale: 0.95, opacity: 0 },
//   animate: { scale: 1, opacity: 1 },
//   exit: { scale: 0.95, opacity: 0 }
// };

// export default function PayrunCreate() {
//   const navigate = useNavigate();
//   const currentUser = useSelector((state) => state.user.value);
  
//   const canCreatePayruns = isAdmin(currentUser) || isFinance(currentUser) || isHR(currentUser);
  
//   React.useEffect(() => {
//     if (!canCreatePayruns) {
//       navigate('/payroll');
//     }
//   }, [canCreatePayruns, navigate]);

//   const [form, setForm] = useState({
//     name: '',
//     payPeriod: { startDate: null, endDate: null },
//     frequency: 'monthly',
//     monthlyPayDay: '31',
//     weeklyPayDay: 'monday',
//   });

//   const [selectedEmployees, setSelectedEmployees] = useState([]);
//   const [activeEmployeeForPayroll, setActiveEmployeeForPayroll] = useState(null);
//   const [notification, setNotification] = useState(null);
//   const [unavailableIds, setUnavailableIds] = useState(new Set());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterType, setFilterType] = useState('all');
//   const [viewMode, setViewMode] = useState('list');
//   const [showSelectedOnly, setShowSelectedOnly] = useState(false);

//   const calculatePaydayPreview = (startDate, frequency, monthlyPayDay = '', weeklyPayDay = 'monday') => {
//     if (!startDate) return '';
//     const start = new Date(startDate);
//     if (isNaN(start.getTime())) return '';
    
//     let payDate = new Date(start);
    
//     switch (frequency) {
//       case 'monthly':
//         if (monthlyPayDay) {
//           const day = parseInt(monthlyPayDay);
//           const year = start.getFullYear();
//           const month = start.getMonth();
//           const lastDay = new Date(year, month + 1, 0).getDate();
//           const actualDay = Math.min(day, lastDay);
//           payDate = new Date(year, month, actualDay);
//         } else {
//           const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);
//           payDate = new Date(lastDay);
//         }
//         break;
        
//       case 'weekly':
//         const weekdays = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5 };
//         const targetDay = weekdays[weeklyPayDay] || 1;
//         const currentDay = start.getDay();
//         let daysToAdd = (targetDay - currentDay + 7) % 7;
//         if (daysToAdd === 0) daysToAdd = 7;
//         payDate.setDate(start.getDate() + daysToAdd);
//         break;
        
//       case 'biweekly':
//         const daysUntilFriday = (5 - start.getDay() + 7) % 7;
//         payDate = new Date(start);
//         payDate.setDate(start.getDate() + daysUntilFriday);
//         if (daysUntilFriday === 0) {
//           payDate.setDate(payDate.getDate() + 14);
//         } else {
//           payDate.setDate(payDate.getDate() + 7);
//         }
//         break;
        
//       default:
//         return '';
//     }
    
//     return payDate.toISOString().slice(0, 10);
//   };

//   const showNotification = (message, type = 'error') => {
//     const messageText = typeof message === 'string' ? message : 
//                        message?.message || 'An unexpected error occurred';
//     setNotification({ message: messageText, type });
//     setTimeout(() => setNotification(null), 4000);
//   };

//   const { data: employees, isLoading: employeesLoading } = useQuery(
//     ['recentEmployees'],
//     async () => {
//       try {
//         const response = await EMPLOYEE_ENDPOINTS.getEmployees({});
//         return response;
//       } catch (err) {
//         const errorMessage = getAxiosError(err);
//         throw new Error(typeof errorMessage === 'string' ? errorMessage : errorMessage?.message || 'Failed to load employees');
//       }
//     },
//     {
//       onError: (err) => {
//         showNotification(err.message, 'error');
//       }
//     }
//   );

//   const allEmployees = useMemo(() => Array.isArray(employees) ? employees : (employees?.users || []), [employees]);

//   // Filter employees
//   const filteredEmployees = useMemo(() => {
//     let filtered = allEmployees;
    
//     if (searchTerm) {
//       filtered = filtered.filter(emp => {
//         const name = emp?.type === 'LEARNER' 
//           ? `${emp.learnerName} ${emp.surname}`.toLowerCase()
//           : `${emp.firstName} ${emp.lastName}`.toLowerCase();
//         return name.includes(searchTerm.toLowerCase()) || 
//                emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
//       });
//     }
    
//     if (filterType !== 'all') {
//       filtered = filtered.filter(emp => 
//         filterType === 'learners' ? emp?.type === 'LEARNER' : emp?.type !== 'LEARNER'
//       );
//     }
    
//     if (showSelectedOnly) {
//       filtered = filtered.filter(emp => selectedEmployees.some(se => se._id === emp._id));
//     }
    
//     return filtered;
//   }, [allEmployees, searchTerm, filterType, showSelectedOnly, selectedEmployees]);

//   const [visibleCount, setVisibleCount] = useState(100);
//   const displayedEmployees = filteredEmployees.slice(0, visibleCount);

//   React.useEffect(() => {
//     const { startDate, endDate } = form.payPeriod || {};
//     if (!startDate || !endDate || selectedEmployees.length === 0) {
//       setUnavailableIds(new Set());
//       return;
//     }
//     const ids = selectedEmployees.map(e => e._id);
//     PAYRUN_ENDPOINTS.checkAvailability(startDate, endDate, ids)
//       .then(res => {
//         const set = new Set(res?.unavailable || []);
//         setUnavailableIds(set);
//       })
//       .catch(() => setUnavailableIds(new Set()));
//   }, [form.payPeriod?.startDate, form.payPeriod?.endDate, selectedEmployees]);

//   const create = useMutation(async () => {
//     const employeeIds = selectedEmployees.map(e => e._id);
    
//     const baseData = {
//       name: form.name,
//       frequency: form.frequency,
//       payPeriod: {
//         startDate: form.payPeriod.startDate?.toISOString().split('T')[0],
//         endDate: form.payPeriod.endDate?.toISOString().split('T')[0]
//       },
//       employeeIds: employeeIds
//     };

//     switch (form.frequency) {
//       case 'monthly': 
//         return { ...baseData, payDay: form.monthlyPayDay || '25' };
//       case 'weekly': 
//         return { ...baseData, payDay: form.weeklyPayDay || 'monday' };
//       case 'biweekly': 
//         return { ...baseData, payDay: 'friday' };
//       default: 
//         return baseData;
//     }
//   }, {
//     onSuccess: (res) => {
//       const first = Array.isArray(res) ? res[0] : res;
//       const payrun = first?.payrun || first;
//       navigate(`/payroll/payruns/${payrun._id}`);
//     },
//     onError: (err) => {
//       const data = err?.response?.data || err?.message || {};
//       const conflict = data?.conflictingEmployees;
//       if (Array.isArray(conflict) && conflict.length) {
//         const names = conflict.map(e => `${e.firstName || e.learnerName || ''} ${e.lastName || e.surname || ''}`.trim()).join(', ');
//         showNotification(`Unavailable in period: ${names}`, 'error');
//       } else {
//         showNotification(typeof data === 'string' ? data : 'Failed to create payrun', 'error');
//       }
//     }
//   });

//   const onSubmit = (e) => {
//     e.preventDefault();
//     create.mutate();
//   };

//   React.useEffect(() => {
//     const startDate = form.payPeriod.startDate;
//     if (!startDate) return;

//     const next = new Date(startDate);
    
//     switch (form.frequency) {
//       case 'weekly':
//         next.setDate(startDate.getDate() + 6);
//         break;
//       case 'biweekly':
//         next.setDate(startDate.getDate() + 13);
//         break;
//       case 'monthly':
//       default:
//         next.setMonth(startDate.getMonth() + 1);
//         next.setDate(0);
//         break;
//     }

//     setForm(prev => ({
//       ...prev,
//       payPeriod: {
//         ...prev.payPeriod,
//         endDate: prev.payPeriod.endDate || next,
//       },
//     }));
//   }, [form.payPeriod?.startDate, form.frequency]);

//   const renderPaydayControls = () => {
//     const paydayPreview = calculatePaydayPreview(
//       form.payPeriod.startDate, 
//       form.frequency, 
//       form.monthlyPayDay, 
//       form.weeklyPayDay
//     );

//     return (
//       <Box sx={{ mt: 1 }}>
//         {form.frequency === 'monthly' && (
//           <FormControl fullWidth size="small">
//             <InputLabel sx={{ fontSize: '0.75rem' }}>Pay Day</InputLabel>
//             <Select
//               value={form.monthlyPayDay || '31'}
//               onChange={(e) => setForm(prev => ({ ...prev, monthlyPayDay: e.target.value }))}
//               label="Pay Day"
//               sx={{ fontSize: '0.75rem' }}
//             >
//               {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
//                 <MenuItem key={day} value={day.toString()} sx={{ fontSize: '0.75rem' }}>
//                   {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'}
//                 </MenuItem>
//               ))}
//             </Select>
//             <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', mt: 0.5 }}>
//               Pay on {form.monthlyPayDay || '31'}{form.monthlyPayDay === '1' ? 'st' : form.monthlyPayDay === '2' ? 'nd' : form.monthlyPayDay === '3' ? 'rd' : 'th'} each month
//               {paydayPreview && ` • Next: ${paydayPreview}`}
//             </Typography>
//           </FormControl>
//         )}

//         {form.frequency === 'weekly' && (
//           <FormControl fullWidth size="small">
//             <InputLabel sx={{ fontSize: '0.75rem' }}>Pay Day</InputLabel>
//             <Select
//               value={form.weeklyPayDay || 'monday'}
//               onChange={(e) => setForm(prev => ({ ...prev, weeklyPayDay: e.target.value }))}
//               label="Pay Day"
//               sx={{ fontSize: '0.75rem' }}
//             >
//               <MenuItem value="monday" sx={{ fontSize: '0.75rem' }}>Monday</MenuItem>
//               <MenuItem value="tuesday" sx={{ fontSize: '0.75rem' }}>Tuesday</MenuItem>
//               <MenuItem value="wednesday" sx={{ fontSize: '0.75rem' }}>Wednesday</MenuItem>
//               <MenuItem value="thursday" sx={{ fontSize: '0.75rem' }}>Thursday</MenuItem>
//               <MenuItem value="friday" sx={{ fontSize: '0.75rem' }}>Friday</MenuItem>
//             </Select>
//             <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', mt: 0.5 }}>
//               Pay every {form.weeklyPayDay || 'Monday'}
//               {paydayPreview && ` • Next: ${paydayPreview}`}
//             </Typography>
//           </FormControl>
//         )}

//         {form.frequency === 'biweekly' && (
//           <Box>
//             <Paper elevation={0} sx={{ p: 1, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.100' }}>
//               <Typography variant="caption" fontWeight="bold" color="info.dark">
//                 Every 2nd Friday
//               </Typography>
//             </Paper>
//             <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem', mt: 0.5 }}>
//               Automatic Friday payments every two weeks
//               {paydayPreview && ` • Next: ${paydayPreview}`}
//             </Typography>
//           </Box>
//         )}
//       </Box>
//     );
//   };

//   const quickActions = [
//     { id: 'all', label: 'Select All', action: () => setSelectedEmployees(allEmployees), color: 'primary' },
//     { id: 'none', label: 'Clear All', action: () => setSelectedEmployees([]), color: 'secondary' },
//     { id: 'monthly', label: 'Monthly Employees', action: () => setSelectedEmployees(allEmployees.filter(e => 
//       (e.employmentDetails?.salaryType || e?.stipendType) === 'monthly')), color: 'success' },
//     { id: 'weekly', label: 'Weekly Employees', action: () => setSelectedEmployees(allEmployees.filter(e => 
//       e.employmentDetails?.salaryType === 'weekly')), color: 'warning' },
//   ];

//   // Employee Item Components for different view modes
//   const EmployeeListItem = ({ emp, index }) => {
//     const checked = selectedEmployees.some(se => se._id === emp._id);
//     const isUnavailable = unavailableIds.has(emp._id);
//     const employeeName = emp?.type === 'LEARNER' 
//       ? `${emp.learnerName} ${emp.surname}`
//       : `${emp.firstName} ${emp.lastName}`;
//     const employeeType = emp?.type === 'LEARNER' ? 'Learner' : 'Employee';
//     const paymentType = emp?.type === 'LEARNER' 
//       ? emp.employmentDetails?.stipendType 
//       : emp.employmentDetails?.salaryType;

//     return (
//       <motion.div
//         variants={fadeInUp}
//         initial="initial"
//         animate="animate"
//         exit="exit"
//         transition={{ delay: index * 0.02 }}
//       >
//         <Paper
//           elevation={checked ? 2 : 0}
//           sx={{
//             p: 1,
//             mb: 0.5,
//             cursor: 'pointer',
//             border: 1,
//             borderColor: checked ? 'primary.main' : 'divider',
//             bgcolor: checked ? 'primary.50' : 'background.paper',
//             opacity: isUnavailable ? 0.6 : 1,
//             transition: 'all 0.2s ease',
//             '&:hover': {
//               bgcolor: checked ? 'primary.100' : 'grey.50',
//               transform: 'translateX(2px)'
//             }
//           }}
//           onClick={() => !isUnavailable && setSelectedEmployees(prev => 
//             checked 
//               ? prev.filter(p => p._id !== emp._id)
//               : [...prev, emp]
//           )}
//         >
//           <Box display="flex" alignItems="center" gap={1}>
//             <Checkbox
//               size="small"
//               checked={checked}
//               disabled={isUnavailable}
//               color="primary"
//               sx={{ p: 0.5 }}
//             />
//             <Avatar 
//               sx={{ 
//                 width: 24, 
//                 height: 24, 
//                 fontSize: '0.75rem',
//                 bgcolor: employeeType === 'Learner' ? 'success.main' : 'primary.main' 
//               }}
//             >
//               {employeeName.charAt(0)}
//             </Avatar>
//             <Box flex={1} minWidth={0}>
//               <Typography variant="caption" fontWeight="bold" noWrap>
//                 {employeeName}
//               </Typography>
//               <Box display="flex" gap={0.5} alignItems="center" flexWrap="wrap">
//                 <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
//                   {emp.employeeId}
//                 </Typography>
//                 <Chip
//                   label={employeeType}
//                   size="small"
//                   color={employeeType === 'Learner' ? 'success' : 'primary'}
//                   sx={{ height: 16, fontSize: '0.6rem', minWidth: 50 }}
//                 />
//                 <Chip
//                   label={paymentType}
//                   size="small"
//                   variant="outlined"
//                   sx={{ height: 16, fontSize: '0.55rem', minWidth: 45 }}
//                 />
//               </Box>
//             </Box>
//             <Box display="flex" alignItems="center" gap={0.5}>
//               {isUnavailable && (
//                 <Tooltip title="Unavailable in selected period">
//                   <Cancel color="warning" sx={{ width: 14, height: 14 }} />
//                 </Tooltip>
//               )}
//               <Tooltip title="Add payroll data">
//                 <IconButton
//                   size="small"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setActiveEmployeeForPayroll(emp);
//                   }}
//                   color="primary"
//                   sx={{ width: 24, height: 24 }}
//                 >
//                   <Add sx={{ width: 14, height: 14 }} />
//                 </IconButton>
//               </Tooltip>
//             </Box>
//           </Box>
//         </Paper>
//       </motion.div>
//     );
//   };

//   const EmployeeGridItem = ({ emp, index }) => {
//     const checked = selectedEmployees.some(se => se._id === emp._id);
//     const isUnavailable = unavailableIds.has(emp._id);
//     const employeeName = emp?.type === 'LEARNER' 
//       ? `${emp.learnerName} ${emp.surname}`
//       : `${emp.firstName} ${emp.lastName}`;
//     const employeeType = emp?.type === 'LEARNER' ? 'Learner' : 'Employee';
//     const paymentType = emp?.type === 'LEARNER' 
//       ? emp.employmentDetails?.stipendType 
//       : emp.employmentDetails?.salaryType;

//     return (
//       <motion.div
//         variants={fadeInUp}
//         initial="initial"
//         animate="animate"
//         exit="exit"
//         transition={{ delay: index * 0.02 }}
//       >
//         <Paper
//           elevation={checked ? 3 : 1}
//           sx={{
//             p: 1.5,
//             cursor: 'pointer',
//             border: 2,
//             borderColor: checked ? 'primary.main' : 'transparent',
//             bgcolor: checked ? 'primary.50' : 'background.paper',
//             opacity: isUnavailable ? 0.6 : 1,
//             transition: 'all 0.2s ease',
//             height: '100%',
//             display: 'flex',
//             flexDirection: 'column',
//             '&:hover': {
//               bgcolor: checked ? 'primary.100' : 'grey.50',
//               transform: 'translateY(-2px)',
//               boxShadow: 4
//             }
//           }}
//           onClick={() => !isUnavailable && setSelectedEmployees(prev => 
//             checked 
//               ? prev.filter(p => p._id !== emp._id)
//               : [...prev, emp]
//           )}
//         >
//           <Box display="flex" alignItems="flex-start" gap={1} mb={1}>
//             <Checkbox
//               size="small"
//               checked={checked}
//               disabled={isUnavailable}
//               color="primary"
//               sx={{ p: 0, mt: -0.5 }}
//             />
//             <Avatar 
//               sx={{ 
//                 width: 32, 
//                 height: 32, 
//                 fontSize: '0.8rem',
//                 bgcolor: employeeType === 'Learner' ? 'success.main' : 'primary.main' 
//               }}
//             >
//               {employeeName.charAt(0)}
//             </Avatar>
//             <Box flex={1} minWidth={0}>
//               <Typography variant="caption" fontWeight="bold" noWrap sx={{ fontSize: '0.7rem' }}>
//                 {employeeName}
//               </Typography>
//               <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
//                 {emp.employeeId}
//               </Typography>
//             </Box>
//           </Box>
          
//           <Box display="flex" flexDirection="column" gap={0.5} flex={1}>
//             <Box display="flex" gap={0.5} flexWrap="wrap">
//               <Chip
//                 label={employeeType}
//                 size="small"
//                 color={employeeType === 'Learner' ? 'success' : 'primary'}
//                 sx={{ height: 16, fontSize: '0.55rem' }}
//               />
//               <Chip
//                 label={paymentType}
//                 size="small"
//                 variant="outlined"
//                 sx={{ height: 16, fontSize: '0.55rem' }}
//               />
//             </Box>
//           </Box>
          
//           <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
//             {isUnavailable && (
//               <Tooltip title="Unavailable in selected period">
//                 <Cancel color="warning" sx={{ width: 14, height: 14 }} />
//               </Tooltip>
//             )}
//             <Tooltip title="Add payroll data">
//               <IconButton
//                 size="small"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   setActiveEmployeeForPayroll(emp);
//                 }}
//                 color="primary"
//                 sx={{ width: 24, height: 24, ml: 'auto' }}
//               >
//                 <Add sx={{ width: 14, height: 14 }} />
//               </IconButton>
//             </Tooltip>
//           </Box>
//         </Paper>
//       </motion.div>
//     );
//   };

//   const EmployeeFlexItem = ({ emp, index }) => {
//     const checked = selectedEmployees.some(se => se._id === emp._id);
//     const isUnavailable = unavailableIds.has(emp._id);
//     const employeeName = emp?.type === 'LEARNER' 
//       ? `${emp.learnerName} ${emp.surname}`
//       : `${emp.firstName} ${emp.lastName}`;
//     const employeeType = emp?.type === 'LEARNER' ? 'Learner' : 'Employee';

//     return (
//       <motion.div
//         variants={fadeInUp}
//         initial="initial"
//         animate="animate"
//         exit="exit"
//         transition={{ delay: index * 0.02 }}
//       >
//         <Paper
//           elevation={checked ? 2 : 0}
//           sx={{
//             p: 0.5,
//             cursor: 'pointer',
//             border: 1,
//             borderColor: checked ? 'primary.main' : 'divider',
//             bgcolor: checked ? 'primary.50' : 'background.paper',
//             opacity: isUnavailable ? 0.6 : 1,
//             transition: 'all 0.2s ease',
//             display: 'flex',
//             alignItems: 'center',
//             gap: 0.5,
//             minWidth: 'fit-content',
//             '&:hover': {
//               bgcolor: checked ? 'primary.100' : 'grey.50',
//             }
//           }}
//           onClick={() => !isUnavailable && setSelectedEmployees(prev => 
//             checked 
//               ? prev.filter(p => p._id !== emp._id)
//               : [...prev, emp]
//           )}
//         >
//           <Checkbox
//             size="small"
//             checked={checked}
//             disabled={isUnavailable}
//             color="primary"
//             sx={{ p: 0.25 }}
//           />
//           <Avatar 
//             sx={{ 
//               width: 20, 
//               height: 20, 
//               fontSize: '0.6rem',
//               bgcolor: employeeType === 'Learner' ? 'success.main' : 'primary.main' 
//             }}
//           >
//             {employeeName.charAt(0)}
//           </Avatar>
//           <Typography variant="caption" fontWeight="bold" noWrap sx={{ fontSize: '0.65rem', minWidth: 80 }}>
//             {employeeName}
//           </Typography>
//           <Chip
//             label={employeeType}
//             size="small"
//             color={employeeType === 'Learner' ? 'success' : 'primary'}
//             sx={{ height: 16, fontSize: '0.5rem' }}
//           />
//           {isUnavailable && (
//             <Tooltip title="Unavailable">
//               <Cancel color="warning" sx={{ width: 12, height: 12 }} />
//             </Tooltip>
//           )}
//           <Tooltip title="Add payroll data">
//             <IconButton
//               size="small"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 setActiveEmployeeForPayroll(emp);
//               }}
//               color="primary"
//               sx={{ width: 20, height: 20 }}
//             >
//               <Add sx={{ width: 12, height: 12 }} />
//             </IconButton>
//           </Tooltip>
//         </Paper>
//       </motion.div>
//     );
//   };

//   const renderEmployeeView = () => {
//     if (viewMode === 'grid') {
//       return (
//         <Grid container spacing={1}>
//           {displayedEmployees.map((emp, index) => (
//             <Grid item xs={6} sm={4} md={3} lg={2.4} key={emp._id}>
//               <EmployeeGridItem emp={emp} index={index} />
//             </Grid>
//           ))}
//         </Grid>
//       );
//     } else if (viewMode === 'flex') {
//       return (
//         <Box display="flex" flexWrap="wrap" gap={0.5}>
//           {displayedEmployees.map((emp, index) => (
//             <EmployeeFlexItem key={emp._id} emp={emp} index={index} />
//           ))}
//         </Box>
//       );
//     } else {
//       return (
//         <Box>
//           {displayedEmployees.map((emp, index) => (
//             <EmployeeListItem key={emp._id} emp={emp} index={index} />
//           ))}
//         </Box>
//       );
//     }
//   };

//   if (!canCreatePayruns) {
//     return (
//       <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
//         <CircularProgress size={20} />
//       </Box>
//     );
//   }

//   return (
//     <LocalizationProvider dateAdapter={AdapterDateFns}>
//       <Box sx={{ p: 2, bgcolor: 'grey.50', minHeight: '100vh', fontSize: '0.875rem' }}>
//         <Container maxWidth="xl" disableGutters>
//           <motion.div initial="initial" animate="animate" variants={staggerChildren}>
//             {/* Header Card - Full Width */}
//             <Card 
//               component={motion.div} 
//               variants={fadeInUp} 
//               sx={{ 
//                 p: 3, 
//                 mb: 2,
//                 width: '100%',
//                 borderRadius: 2
//               }}
//             >
//               <Box display="flex" justifyContent="space-between" alignItems="center">
//                 <Box>
//                   <Typography variant="h5" fontWeight="bold" sx={{ fontSize: '1.3rem' }} gutterBottom>
//                     Create New Payrun
//                   </Typography>
//                   <Typography variant="body1" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
//                     Set up payroll processing for your team
//                   </Typography>
//                 </Box>
//                 <Button
//                   component={motion.button}
//                   variants={scaleIn}
//                   startIcon={<ArrowBack sx={{ width: 18, height: 18 }} />}
//                   onClick={() => navigate(-1)}
//                   variant="outlined"
//                   size="medium"
//                 >
//                   Back to Payroll
//                 </Button>
//               </Box>
//             </Card>

//             {/* Notification */}
//             <AnimatePresence>
//               {notification && (
//                 <motion.div variants={fadeInUp} initial="initial" animate="animate" exit="exit">
//                   <Alert 
//                     severity={notification.type} 
//                     sx={{ 
//                       mb: 2, 
//                       fontSize: '0.8rem', 
//                       py: 1,
//                       width: '100%'
//                     }}
//                     onClose={() => setNotification(null)}
//                   >
//                     {notification.message}
//                   </Alert>
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <form onSubmit={onSubmit}>
//               {/* Payrun Details Card - Full Width */}
//               <Card 
//                 component={motion.div} 
//                 variants={fadeInUp} 
//                 sx={{ 
//                   p: 3, 
//                   mb: 2,
//                   width: '100%',
//                   borderRadius: 2
//                 }}
//               >
//                 <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ fontSize: '1rem', mb: 3 }}>
//                   <Payment sx={{ mr: 1, verticalAlign: 'middle', fontSize: '1.2rem' }} />
//                   Payrun Configuration
//                 </Typography>
                
//                 <Grid container spacing={3}>
//                   <Grid item xs={12} md={3}>
//                     <TextField
//                       fullWidth
//                       size="small"
//                       label="Payrun Name"
//                       value={form.name}
//                       onChange={(e) => setForm({ ...form, name: e.target.value })}
//                       placeholder="e.g., March 2025 Payroll"
//                       sx={{ fontSize: '0.8rem' }}
//                       InputProps={{ sx: { fontSize: '0.8rem' } }}
//                       InputLabelProps={{ sx: { fontSize: '0.8rem' } }}
//                     />
//                   </Grid>
//                   <Grid item xs={12} md={2}>
//                     <FormControl fullWidth size="small">
//                       <InputLabel sx={{ fontSize: '0.8rem' }}>Frequency</InputLabel>
//                       <Select
//                         value={form.frequency}
//                         onChange={(e) => setForm(prev => ({ ...prev, frequency: e.target.value }))}
//                         label="Frequency"
//                         sx={{ fontSize: '0.8rem' }}
//                       >
//                         <MenuItem value="monthly" sx={{ fontSize: '0.8rem' }}>Monthly</MenuItem>
//                         <MenuItem value="weekly" sx={{ fontSize: '0.8rem' }}>Weekly</MenuItem>
//                         <MenuItem value="biweekly" sx={{ fontSize: '0.8rem' }}>Bi-Weekly</MenuItem>
//                       </Select>
//                     </FormControl>
//                   </Grid>
//                   <Grid item xs={12} md={3}>
//                     {renderPaydayControls()}
//                   </Grid>
//                   <Grid item xs={12} md={4}>
//                     <Grid container spacing={2}>
//                       <Grid item xs={6}>
//                         <DatePicker
//                           label="Start Date"
//                           value={form.payPeriod.startDate}
//                           onChange={(newValue) => setForm(prev => ({ 
//                             ...prev, 
//                             payPeriod: { ...prev.payPeriod, startDate: newValue } 
//                           }))}
//                           slotProps={{
//                             textField: {
//                               size: 'small',
//                               fullWidth: true,
//                               sx: { fontSize: '0.8rem' },
//                               InputLabelProps: { sx: { fontSize: '0.8rem' } },
//                               InputProps: { sx: { fontSize: '0.8rem' } }
//                             }
//                           }}
//                         />
//                       </Grid>
//                       <Grid item xs={6}>
//                         <DatePicker
//                           label="End Date"
//                           value={form.payPeriod.endDate}
//                           onChange={(newValue) => setForm(prev => ({ 
//                             ...prev, 
//                             payPeriod: { ...prev.payPeriod, endDate: newValue } 
//                           }))}
//                           slotProps={{
//                             textField: {
//                               size: 'small',
//                               fullWidth: true,
//                               sx: { fontSize: '0.8rem' },
//                               InputLabelProps: { sx: { fontSize: '0.8rem' } },
//                               InputProps: { sx: { fontSize: '0.8rem' } }
//                             }
//                           }}
//                         />
//                       </Grid>
//                     </Grid>
//                   </Grid>
//                 </Grid>
//               </Card>

//               {/* Quick Actions Card - Full Width */}
//               <Card 
//                 component={motion.div} 
//                 variants={fadeInUp} 
//                 sx={{ 
//                   p: 3, 
//                   mb: 2,
//                   width: '100%',
//                   borderRadius: 2
//                 }}
//               >
//                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
//                   <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1rem' }}>
//                     <Schedule sx={{ mr: 1, verticalAlign: 'middle', fontSize: '1.2rem' }} />
//                     Quick Employee Selection
//                   </Typography>
//                   <Badge 
//                     badgeContent={selectedEmployees.length} 
//                     color="primary"
//                     sx={{ 
//                       '& .MuiBadge-badge': { 
//                         fontSize: '0.7rem', 
//                         height: 20, 
//                         minWidth: 20,
//                         fontWeight: 'bold'
//                       } 
//                     }}
//                   >
//                     <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
//                       {selectedEmployees.length} of {allEmployees.length} selected
//                     </Typography>
//                   </Badge>
//                 </Box>
                
//                 <Box display="flex" gap={1} flexWrap="wrap">
//                   {quickActions.map(action => (
//                     <Button
//                       key={action.id}
//                       component={motion.button}
//                       variants={scaleIn}
//                       onClick={action.action}
//                       variant="outlined"
//                       size="medium"
//                       color={action.color}
//                       sx={{ 
//                         fontSize: '0.8rem',
//                         px: 2,
//                         py: 1
//                       }}
//                     >
//                       {action.label}
//                     </Button>
//                   ))}
//                 </Box>
//               </Card>

//               {/* Employee Selection Card - Full Width */}
//               <Card 
//                 component={motion.div} 
//                 variants={fadeInUp} 
//                 sx={{ 
//                   p: 3, 
//                   mb: 2,
//                   width: '100%',
//                   borderRadius: 2
//                 }}
//               >
//                 <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
//                   <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1rem' }}>
//                     <People sx={{ mr: 1, verticalAlign: 'middle', fontSize: '1.2rem' }} />
//                     Employee Selection
//                   </Typography>
                  
//                   <Box display="flex" gap={1} alignItems="center">
//                     <FormControlLabel
//                       control={
//                         <Switch
//                           checked={showSelectedOnly}
//                           onChange={(e) => setShowSelectedOnly(e.target.checked)}
//                         />
//                       }
//                       label={
//                         <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
//                           Selected Only
//                         </Typography>
//                       }
//                     />
//                     <IconButton 
//                       size="small" 
//                       onClick={() => setViewMode('list')} 
//                       color={viewMode === 'list' ? 'primary' : 'default'}
//                     >
//                       <ViewList />
//                     </IconButton>
//                     <IconButton 
//                       size="small" 
//                       onClick={() => setViewMode('grid')} 
//                       color={viewMode === 'grid' ? 'primary' : 'default'}
//                     >
//                       <ViewModule />
//                     </IconButton>
//                     <IconButton 
//                       size="small" 
//                       onClick={() => setViewMode('flex')} 
//                       color={viewMode === 'flex' ? 'primary' : 'default'}
//                     >
//                       <ViewComfy />
//                     </IconButton>
//                   </Box>
//                 </Box>

//                 {/* Search and Filter */}
//                 <Box display="flex" gap={2} mb={3}>
//                   <TextField
//                     fullWidth
//                     size="small"
//                     placeholder="Search employees by name or ID..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     InputProps={{
//                       startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} />,
//                       sx: { fontSize: '0.8rem' }
//                     }}
//                   />
//                   <FormControl size="small" sx={{ minWidth: 120 }}>
//                     <InputLabel sx={{ fontSize: '0.8rem' }}>Filter Type</InputLabel>
//                     <Select
//                       value={filterType}
//                       onChange={(e) => setFilterType(e.target.value)}
//                       label="Filter Type"
//                       sx={{ fontSize: '0.8rem' }}
//                     >
//                       <MenuItem value="all" sx={{ fontSize: '0.8rem' }}>All Employees</MenuItem>
//                       <MenuItem value="employees" sx={{ fontSize: '0.8rem' }}>Staff Only</MenuItem>
//                       <MenuItem value="learners" sx={{ fontSize: '0.8rem' }}>Learners Only</MenuItem>
//                     </Select>
//                   </FormControl>
//                 </Box>

//                 {/* Employee List */}
//                 {employeesLoading ? (
//                   <Box display="flex" justifyContent="center" py={4}>
//                     <CircularProgress size={30} />
//                   </Box>
//                 ) : (
//                   <Box sx={{ 
//                     maxHeight: 500, 
//                     overflow: 'auto',
//                     ...(viewMode === 'flex' && { 
//                       maxHeight: 200,
//                       display: 'flex',
//                       flexWrap: 'wrap',
//                       gap: 0.5,
//                       alignItems: 'flex-start'
//                     })
//                   }}>
//                     <AnimatePresence>
//                       {renderEmployeeView()}
//                     </AnimatePresence>
                    
//                     {visibleCount < filteredEmployees.length && (
//                       <Box display="flex" justifyContent="center" mt={2}>
//                         <Button
//                           size="medium"
//                           onClick={() => setVisibleCount(prev => prev + 100)}
//                           variant="outlined"
//                           sx={{ fontSize: '0.8rem' }}
//                         >
//                           Load More ({filteredEmployees.length - visibleCount} remaining)
//                         </Button>
//                       </Box>
//                     )}
                    
//                     {filteredEmployees.length === 0 && (
//                       <Box textAlign="center" py={4}>
//                         <Person sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1 }} />
//                         <Typography variant="body1" color="text.secondary">
//                           No employees found
//                         </Typography>
//                       </Box>
//                     )}
//                   </Box>
//                 )}
//               </Card>

//               {/* Submit Section Card - Full Width */}
//               <Card 
//                 component={motion.div} 
//                 variants={fadeInUp} 
//                 sx={{ 
//                   p: 3,
//                   width: '100%',
//                   borderRadius: 2
//                 }}
//               >
//                 <Box display="flex" gap={2} justifyContent="flex-end">
//                   <Button
//                     component={motion.button}
//                     variants={scaleIn}
//                     onClick={() => navigate(-1)}
//                     variant="outlined"
//                     size="large"
//                     disabled={create.isLoading}
//                     sx={{ fontSize: '0.9rem', px: 4 }}
//                   >
//                     Cancel
//                   </Button>
//                   <Button
//                     component={motion.button}
//                     variants={scaleIn}
//                     type="submit"
//                     variant="contained"
//                     size="large"
//                     disabled={selectedEmployees.length === 0 || !form.name || create.isLoading}
//                     startIcon={create.isLoading ? <CircularProgress size={20} /> : null}
//                     sx={{ fontSize: '0.9rem', px: 5 }}
//                   >
//                     {create.isLoading ? 'Creating Payrun...' : 'Create Payrun'}
//                   </Button>
//                 </Box>
//               </Card>
//             </form>

//             {/* Add Payroll Data Modal */}
//             <AddPayrollData
//               employee={activeEmployeeForPayroll}
//               isOpen={!!activeEmployeeForPayroll}
//               onClose={() => setActiveEmployeeForPayroll(null)}
//               onSave={(payload) => {
//                 setActiveEmployeeForPayroll(null);
//               }}
//             />
//           </motion.div>
//         </Container>
//       </Box>
//     </LocalizationProvider>
//   );
// }