import React from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { API, EMPLOYEE_ENDPOINTS, LEARNER_ENDPOINTS, getAxiosError } from '../../helpers/constants';
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

export default function EmployeePayrollEditor() {

  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'employee'; // 'employee' or 'learner'
  const [notify, setNotify] = React.useState(null);

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const show = (msg, type = 'success') => {
    setNotify({ msg, type });
    setTimeout(() => setNotify(null), 4000);
  };

  const { data, isLoading, error } = useQuery({
    queryKey: [type, id],
    queryFn: () => {
      if (type === 'learner') {
        return API.get(`${LEARNER_ENDPOINTS.get}${id}`);
      } else {
        return EMPLOYEE_ENDPOINTS.getEmployee(id);
      }
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });
  
  const user = data;

  const [form, setForm] = React.useState({
    salary: '',
    salaryType: 'monthly',
    paymentMethod: 'bank',
    bankName: '',
    accountNumber: '',
    branchCode: '',
    accountType: '',
    uifExempt: false,
    sdlExempt: false,
    stipendAmount: '',
    startDate: '',
  });

  React.useEffect(() => {
    if (!user) return;
    
    if (type === 'learner') {
      // For learners, use different field mapping
      setForm({
        salary: user?.employmentDetails?.stipendAmount ?? 0,
        salaryType: user?.employmentDetails?.stipendType,
        paymentMethod: user?.employmentDetails?.paymentMethod || 'bank',
        bankName: user?.employmentDetails?.bankDetails?.bankName || '',
        accountNumber: user?.employmentDetails?.bankDetails?.accountNumber || '',
        branchCode: user?.employmentDetails?.bankDetails?.branchCode || '',
        accountType: user?.employmentDetails?.bankDetails?.accountType || '',
        uifExempt: user?.taxDetails?.uifExempt || false,
        sdlExempt: user?.taxDetails?.sdlExempt || false,
        stipendAmount: user?.employmentDetails?.stipendAmount || '',
        startDate: user?.employmentDetails?.startDate ? new Date(user.employmentDetails.startDate).toISOString().slice(0, 10) : '',
      });
    } else {
      // For employees, use existing mapping
      setForm({
        salary: user?.employmentDetails?.salary ?? 0,
        salaryType: user?.employmentDetails?.salaryType || 'monthly',
        paymentMethod: user?.employmentDetails?.paymentMethod || 'bank',
        bankName: user?.employmentDetails?.bankDetails?.bankName || '',
        accountNumber: user?.employmentDetails?.bankDetails?.accountNumber || '',
        branchCode: user?.employmentDetails?.bankDetails?.branchCode || '',
        accountType: user?.employmentDetails?.bankDetails?.accountType || '',
        uifExempt: user?.taxDetails?.uifExempt || false,
        sdlExempt: user?.taxDetails?.sdlExempt || false,
        stipendAmount: user?.stipendAmount || 0,
        startDate: user?.employmentDetails?.startDate ? new Date(user.employmentDetails.startDate).toISOString().slice(0, 10) : '',
      });
    }
  }, [user, type]);

  const save = useMutation({
    mutationFn: async () => {
      try {
        dispatch(showLoading());
        let payload;
        let endpoint;
        
        if (type === 'learner') {
          payload = {
            stipendAmount: Number(form.stipendAmount || 0),
            stipendType: 'monthly',
            paymentMethod: form.paymentMethod,
            bankName: form.bankName,
            accountNumber: form.accountNumber,
            branchCode: form.branchCode,
            accountType: form.accountType,
            uifExempt: Boolean(form.uifExempt),
            sdlExempt: Boolean(form.sdlExempt),
            payrollFrequency: 'monthly',
            startDate: form.startDate
          };
          endpoint = `/learner/${id}/payroll-data`;
        } else {
          payload = {
            basicSalary: Number(form.salary || 0),
            salaryType: form.salaryType,
            paymentMethod: form.paymentMethod,
            bankName: form.bankName,
            accountNumber: form.accountNumber,
            branchCode: form.branchCode,
            accountType: form.accountType,
            uifExempt: Boolean(form.uifExempt),
            sdlExempt: Boolean(form.sdlExempt),
            stipendAmount: Number(form.stipendAmount || 0),
            payrollFrequency: 'monthly',
            startDate: form.startDate
          };
          endpoint = `/users/${id}/payroll-data`;
        }
  
        const response = await API.patch(endpoint, payload);
        return response.data;
      } catch (err) {
        throw new Error(getAxiosError(err));
      } finally {
        dispatch(hideLoading());
      }
    },
    onSuccess: () => {
      enqueueSnackbar('Payroll details saved successfully!', { variant: "success" });
      show('Payroll details saved successfully!');
    },
    onError: (err) => {
      show(err.message, 'error');
      enqueueSnackbar(err.message, { variant: "error" });
    }
  });

  if (isLoading) return (
    <div className="flex items-center justify-center p-8">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
      <span className="ml-2 text-xs text-gray-600">Loading payroll data...</span>
    </div>
  );
  
  if (error) return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
      <div className="text-xs text-red-700 font-medium">{error.message}</div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Notification */}
      {notify && (
        <div className={`rounded-lg border p-3 ${
          notify.type === 'error' 
            ? 'bg-red-50 border-red-200 text-red-700' 
            : 'bg-green-50 border-green-200 text-green-700'
        }`}>
          <div className="text-xs font-medium">{notify.msg}</div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-2xl w-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/30 shadow-lg">
                <span className="text-2xl">{user?.salary ? "💼" : "🎓"}</span>
              </div>
              <div>
                <div className='flex gap-2'>
                  <h3 className="text-2xl font-black uppercase tracking-tight">
                    {type === 'learner' ? (user?.learnerName || '') : (user?.firstName || '')} {type === 'learner' ? (user?.surname || '') : (user?.lastName || '')}
                  </h3>
                  <div className={`px-2 py-2 rounded-full text-xs font-black lowercase ${
                    user?.status === 'ACTIVE' 
                      ? 'bg-indigo-500 text-white shadow-lg' 
                      : 'bg-red-400 text-white shadow-lg'
                  }`}>
                    {user?.status || ''}
                  </div>
                </div> 
        
                <div className="flex items-center space-x-3 mt-2">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider shadow-lg ${
                    type === 'learner'
                      ? 'bg-orange-500 text-white' 
                      : (user?.salary ? 'bg-white text-green-600' : 'bg-orange-500 text-white')
                  }`}>
                    {type === 'learner' ? "📚 LEARNER" : (user?.salary ? "🚀 EMPLOYEE" : "📚 LEARNER")}
                  </span>
                  <span className="text-white/80 text-xs font-medium bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    Payroll Configuration
                  </span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              ← Back to List
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* Remuneration Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
            <h3 className="text-xs font-bold text-gray-700">Remuneration Details</h3>
          </div>
          
          <div className="space-y-3">
            {type === 'learner' ? (
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Stipend Amount</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  value={form.stipendAmount}
                  onChange={(e) => setForm((f) => ({ ...f, stipendAmount: e.target.value }))}
                  placeholder="Enter stipend amount"
                />
                <div className="text-[11px] text-gray-500 mt-1">
                  Monthly stipend for learners
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Basic Salary</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                    value={form.salary}
                    onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))}
                    placeholder="Enter amount"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Salary Type</label>
                  <select
                    className="w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                    value={form.salaryType}
                    onChange={(e) => setForm((f) => ({ ...f, salaryType: e.target.value }))}
                  >
                    <option value="monthly">Monthly</option>
                    <option value="hourly">Bi-weekly</option>
                    <option value="daily">Weekly</option>
                  </select>
                </div>
              </>
            )}
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {type === 'learner' ? 'Training Start Date' : 'Employment Start Date'}
              </label>
              <input
                type="date"
                className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Payment Method Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <h3 className="text-xs font-bold text-gray-700">Payment Method</h3>
          </div>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Payment Type</label>
              <select
                className="w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
              >
                <option value="bank">Bank Transfer</option>
                <option value="wallet">Digital Wallet</option>
                <option value="cash">Cash</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Bank Name</label>
                <input
                  placeholder="e.g., FNB"
                  className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  value={form.bankName}
                  onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Account Number</label>
                <input
                  placeholder="123456789"
                  className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  value={form.accountNumber}
                  onChange={(e) => setForm((f) => ({ ...f, accountNumber: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Branch Code</label>
                <input
                  placeholder="250655"
                  className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  value={form.branchCode}
                  onChange={(e) => setForm((f) => ({ ...f, branchCode: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Account Type</label>
                <input
                  placeholder="Savings/Current"
                  className="w-full px-3 py-2 text-gray-600 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-200 transition-all text-xs"
                  value={form.accountType}
                  onChange={(e) => setForm((f) => ({ ...f, accountType: e.target.value }))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tax Details Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 text-xs">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
            <h3 className="text-xs font-bold text-gray-700">Tax & Compliance</h3>
          </div>
          
          <div className="space-y-3">
            <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                checked={form.uifExempt}
                onChange={(e) => setForm((f) => ({ ...f, uifExempt: e.target.checked }))}
              />
              <div>
                <div className="text-xs font-medium text-gray-900">UIF Exempt</div>
                <div className="text-[11px] text-gray-500">Employee is exempt from UIF contributions</div>
              </div>
            </label>
            
            <label className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                checked={form.sdlExempt}
                onChange={(e) => setForm((f) => ({ ...f, sdlExempt: e.target.checked }))}
              />
              <div>
                <div className="text-xs font-medium text-gray-900">SDL Exempt</div>
                <div className="text-[11px] text-gray-500">Employee is exempt from SDL contributions</div>
              </div>
            </label>
          </div>
        </div>

        {/* Learner Stipend Card - Only show for employees */}
        {type === 'employee' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4 text-xs">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
              <h3 className="text-xs font-bold text-gray-700">Additional Stipend</h3>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Monthly Stipend Amount</label>
              <input
                type="number"
                className="w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-lg focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all text-xs"
                value={form.stipendAmount}
                onChange={(e) => setForm((f) => ({ ...f, stipendAmount: e.target.value }))}
                placeholder="Enter stipend amount"
              />
              <div className="text-[11px] text-gray-500 mt-1">
                Additional stipend for employees (optional)
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 border-t border-gray-200 text-xs">
        <button
          className="px-6 py-3 bg-green-600 text-white rounded-lg text-xs font-bold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50"
          onClick={() => save.mutate()}
          disabled={save.isLoading}
        >
          {save.isLoading ? 'Saving...' : '💾 Save Payroll Details'}
        </button>
        <button 
          className="px-6 py-3 border border-gray-300 rounded-lg text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          onClick={() => navigate(-1)}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}