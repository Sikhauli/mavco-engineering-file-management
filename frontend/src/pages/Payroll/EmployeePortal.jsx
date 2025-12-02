import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LEAVE_ENDPOINTS, API, getAxiosError, PAYSLIP_ENDPOINTS, USER_ENDPOINTS } from '../../helpers/constants';
import { CheckCircleIcon, XCircleIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import Calendar from '../../components/calender';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const EmployeePortal = () => {
  const [activeTab, setActiveTab] = useState('payslips');
  const [notification, setNotification] = useState(null);
  const queryClient = useQueryClient();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };
  
  // Employee profile query
  const { data: employeeData } = useQuery({
    queryKey: ['employeeProfile'],
    queryFn: async () => {
      try {
        const response = await API.get(USER_ENDPOINTS.get + 'profile');
        return response; // interceptor already returns data
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Employee payslips query
  const { data: payslips } = useQuery({
    queryKey: ['employeePayslips'],
    queryFn: () => PAYSLIP_ENDPOINTS.getMyPayslips({ page: 1, limit: 12 }),
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  const downloadPayslipPdf = async (payslipId) => {
    try {
      const res = await PAYSLIP_ENDPOINTS.getPayslip(payslipId);
      const payslip = res?.payslip || res;
      const doc = new jsPDF();
      doc.setFontSize(12);
      doc.text(`Payslip: ${new Date(payslip.period.startDate).toLocaleDateString()} - ${new Date(payslip.period.endDate).toLocaleDateString()}`, 14, 16);
      doc.setFontSize(10);
      doc.text(`${payslip.employee.firstName || payslip.employee?.personalDetails?.firstName} ${payslip.employee.lastName || payslip.employee?.personalDetails?.lastName}`, 14, 24);
      doc.text(`Employee No: ${payslip.employee.employeeNumber || ''}`, 14, 30);

      autoTable(doc, {
        head: [['Earnings', 'Amount']],
        body: (payslip.earnings || []).map(e => [e.type, `R${Number(e.amount || 0).toFixed(2)}`]),
        startY: 38,
        styles: { fontSize: 9 },
      });

      const afterEarningsY = doc.lastAutoTable.finalY + 6;
      autoTable(doc, {
        head: [['Deductions', 'Amount']],
        body: (payslip.deductions || []).map(d => [d.type, `R${Number(d.amount || 0).toFixed(2)}`]),
        startY: afterEarningsY,
        styles: { fontSize: 9 },
      });

      const totalsY = doc.lastAutoTable.finalY + 8;
      doc.text(`Gross: R${Number(payslip.totals?.gross || 0).toFixed(2)}`, 14, totalsY);
      doc.text(`Deductions: R${Number(payslip.totals?.deductions || 0).toFixed(2)}`, 14, totalsY + 6);
      doc.text(`Net: R${Number(payslip.totals?.net || 0).toFixed(2)}`, 14, totalsY + 12);

      doc.save(`payslip_${payslip._id}.pdf`);
    } catch (e) {
      showNotification('Failed to download payslip', 'error');
    }
  };

 // Leave balance query
  const { data: leaveBalance } = useQuery({
    queryKey: ['leaveBalance'],
    queryFn: async () => {
      try {
        const response = await LEAVE_ENDPOINTS.getLeaveBalance('me');
        return response; // interceptor already returns data
      } catch (err) {
        return null; // keep original behavior
      }
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // My leaves query
  const { data: myLeaves } = useQuery({
    queryKey: ['myLeaves'],
    queryFn: async () => {
      try {
        const response = await LEAVE_ENDPOINTS.getMyLeaves();
        return response; // interceptor already returns data
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Apply for leave mutation
  const applyForLeaveMutation = useMutation({
    mutationFn: async (leaveData) => {
      try {
        const response = await LEAVE_ENDPOINTS.applyForLeave(leaveData);
        return response; // interceptor already returns data
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myLeaves']);
      queryClient.invalidateQueries(['leaveBalance']);
      showNotification('Leave application submitted!');
      setLeaveForm({
        leaveType: 'annual',
        startDate: '',
        endDate: '',
        reason: ''
      });
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });


  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'annual',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    
    if (!leaveForm.startDate || !leaveForm.endDate) {
      showNotification('Please select dates', 'error');
      return;
    }
    
    if (new Date(leaveForm.startDate) > new Date(leaveForm.endDate)) {
      showNotification('End date must be after start', 'error');
      return;
    }
    
    if (!leaveForm.reason.trim()) {
      showNotification('Please provide a reason', 'error');
      return;
    }
    
    applyForLeaveMutation.mutate(leaveForm);
  };

  return (
    <div className="max-w-7xl mx-auto py-4 px-4 sm:py-6 sm:px-6 lg:px-8">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm sm:max-w-md p-3 sm:p-4 rounded-lg shadow-lg ${
          notification.type === 'error' 
            ? 'bg-red-50 border-l-4 border-red-500' 
            : 'bg-green-50 border-l-4 border-green-500'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {notification.type === 'error' ? (
                <XCircleIcon className="h-5 w-5 text-red-400" />
              ) : (
                <CheckCircleIcon className="h-5 w-5 text-green-400" />
              )}
            </div>
            <div className="ml-3">
              <p className={`text-xs sm:text-sm font-medium ${
                notification.type === 'error' ? 'text-red-800' : 'text-green-800'
              }`}>
                {notification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4 sm:space-y-6">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold text-gray-900 flex items-center">
            <span className="text-2xl sm:text-4xl mr-2 sm:mr-3">👤</span>
            <span className="truncate">Employee Portal</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-gray-600">
            Welcome, {employeeData?.user?.profile?.firstName}!
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 gap-3 sm:gap-5 sm:grid-cols-3">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 overflow-hidden shadow-lg rounded-lg">
            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <dt className="text-xs sm:text-sm font-medium text-blue-100 truncate">
                Annual Leave
              </dt>
              <dd className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
                {leaveBalance?.annual?.balance || 0} days
              </dd>
              <div className="mt-2 text-xs text-blue-100">
                {leaveBalance?.annual?.taken || 0} of {leaveBalance?.annual?.entitlement || 0} used
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 overflow-hidden shadow-lg rounded-lg">
            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <dt className="text-xs sm:text-sm font-medium text-green-100 truncate">
                Sick Leave
              </dt>
              <dd className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
                {leaveBalance?.sick?.balance || 0} days
              </dd>
              <div className="mt-2 text-xs text-green-100">
                {leaveBalance?.sick?.taken || 0} of {leaveBalance?.sick?.entitlement || 0} used
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 overflow-hidden shadow-lg rounded-lg">
            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <dt className="text-xs sm:text-sm font-medium text-purple-100 truncate">
                Payslips
              </dt>
              <dd className="mt-1 text-2xl sm:text-3xl font-semibold text-white">
                {payslips?.payslips?.length || 0}
              </dd>
              <div className="mt-2 text-xs text-purple-100">
                Available
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200">
          <div className="border-b border-gray-200 overflow-x-auto">
            <nav className="-mb-px flex">
              {[
                { id: 'payslips', name: 'Payslips', icon: '💰' },
                { id: 'attendance', name: 'Attendance', icon: '🕒' },
                { id: 'leave', name: 'Leave', icon: '🏖️' },
                { id: 'profile', name: 'Profile', icon: '👤' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-xs sm:text-sm flex items-center space-x-2 transition-colors flex-1 sm:flex-none justify-center ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 sm:p-6">
            {/* Payslips Tab */}
            {activeTab === 'payslips' && (
              <div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">Your Payslips</h3>
                {payslips?.payslips && payslips.payslips.length > 0 ? (
                  <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                      {payslips.payslips.map((payslip) => (
                        <li key={payslip._id}>
                          <div className="px-4 py-3 sm:py-4 flex items-center justify-between sm:px-6">
                            <div className="flex items-center min-w-0 flex-1">
                              <div className="flex-shrink-0">
                                <div className="h-8 w-8 sm:h-10 sm:w-10 bg-green-100 rounded-full flex items-center justify-center">
                                  <span className="text-green-600 font-bold text-sm sm:text-lg">R</span>
                                </div>
                              </div>
                              <div className="ml-3 sm:ml-4 min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">
                                  {new Date(payslip.period.startDate).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-500">
                                  R{payslip.totals.net?.toLocaleString()}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                              <button className="inline-flex items-center px-2 sm:px-3 py-1 border border-transparent text-xs font-medium rounded text-green-700 bg-green-100 hover:bg-green-200" onClick={() => PAYSLIP_ENDPOINTS.emailPayslip(payslip._id).then(()=>showNotification('Payslip emailed'))}>
                                Email
                              </button>
                              <a className="hidden sm:inline-flex items-center px-3 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50" href="#" onClick={(e)=>{e.preventDefault(); downloadPayslipPdf(payslip._id);}}>
                                <DocumentArrowDownIcon className="h-3 w-3 mr-1" />
                                Download
                              </a>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="text-center py-8 sm:py-12 bg-gray-50 rounded-lg">
                    <span className="text-4xl sm:text-6xl mb-4 block">📄</span>
                    <h3 className="text-xs sm:text-sm font-medium text-gray-900">No payslips</h3>
                    <p className="mt-1 text-xs sm:text-sm text-gray-500">
                      Your payslips will appear here
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
              <div className="space-y-4">
                <Calendar />
              </div>
            )}

            {/* Leave Management Tab */}
            {activeTab === 'leave' && (
              <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
                {/* Leave Balance */}
                <div className="lg:col-span-1">
                  <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">
                      Leave Balance
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs sm:text-sm mb-2">
                          <span className="text-gray-600">Annual</span>
                          <span className="font-medium">
                            {leaveBalance?.annual?.taken || 0}/{leaveBalance?.annual?.entitlement || 0}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full transition-all"
                            style={{ 
                              width: `${((leaveBalance?.annual?.taken || 0) / (leaveBalance?.annual?.entitlement || 1)) * 100}%` 
                            }}
                          ></div>
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {leaveBalance?.annual?.balance || 0} days left
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-xs sm:text-sm mb-2">
                          <span className="text-gray-600">Sick</span>
                          <span className="font-medium">
                            {leaveBalance?.sick?.taken || 0}/{leaveBalance?.sick?.entitlement || 0}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ 
                              width: `${((leaveBalance?.sick?.taken || 0) / (leaveBalance?.sick?.entitlement || 1)) * 100}%` 
                            }}
                          ></div>
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {leaveBalance?.sick?.balance || 0} days left
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Leave Requests */}
                  <div className="mt-4 sm:mt-6 bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">
                      Recent Requests
                    </h3>
                    <div className="space-y-3">
                      {myLeaves?.leaves?.slice(0, 3).map((leave) => (
                        <div key={leave._id} className="text-xs sm:text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-gray-900 truncate">
                              {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                              leave.status === 'rejected' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {leave.status}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {leave.leaveType} - {leave.days} days
                          </div>
                        </div>
                      ))}
                      {(!myLeaves?.leaves || myLeaves.leaves.length === 0) && (
                        <p className="text-xs sm:text-sm text-gray-500">No requests yet</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Leave Application Form */}
                <div className="lg:col-span-2">
                  <div className="bg-white shadow-sm rounded-lg p-4 sm:p-6 border border-gray-200">
                    <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">
                      Apply for Leave
                    </h3>
                    <form onSubmit={handleLeaveSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700">
                          Leave Type *
                        </label>
                        <select
                          required
                          value={leaveForm.leaveType}
                          onChange={(e) => setLeaveForm({...leaveForm, leaveType: e.target.value})}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        >
                          <option value="annual">Annual Leave</option>
                          <option value="sick">Sick Leave</option>
                          <option value="family">Family Responsibility</option>
                          <option value="maternity">Maternity Leave</option>
                          <option value="paternity">Paternity Leave</option>
                          <option value="study">Study Leave</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700">
                            Start Date *
                          </label>
                          <input
                            type="date"
                            required
                            value={leaveForm.startDate}
                            onChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
                            min={new Date().toISOString().split('T')[0]}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-700">
                            End Date *
                          </label>
                          <input
                            type="date"
                            required
                            value={leaveForm.endDate}
                            onChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
                            min={leaveForm.startDate || new Date().toISOString().split('T')[0]}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-700">
                          Reason *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={leaveForm.reason}
                          onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                          placeholder="Provide a reason..."
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-xs sm:text-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setLeaveForm({
                            leaveType: 'annual',
                            startDate: '',
                            endDate: '',
                            reason: ''
                          })}
                          className="w-full sm:w-auto inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-xs sm:text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                        >
                          Clear
                        </button>
                        <button
                          type="submit"
                          disabled={applyForLeaveMutation.isLoading}
                          className="w-full sm:w-auto inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-xs sm:text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
                        >
                          {applyForLeaveMutation.isLoading ? 'Submitting...' : 'Apply'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-3 sm:mb-4">My Profile</h3>
                <div className="bg-white shadow-sm overflow-hidden sm:rounded-lg border border-gray-200">
                  <div className="px-4 py-4 sm:px-6 sm:py-5">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                      <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-xl sm:text-2xl font-bold text-white">
                          {employeeData?.user?.profile?.firstName?.[0]}{employeeData?.user?.profile?.lastName?.[0]}
                        </span>
                      </div>
                      <div className="text-center sm:text-left min-w-0 flex-1">
                        <h3 className="text-base sm:text-lg font-medium text-gray-900 truncate">
                          {employeeData?.user?.profile?.firstName} {employeeData?.user?.profile?.lastName}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 truncate">
                          {employeeData?.user?.employmentDetails?.position || 'Employee'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 px-4 py-4 sm:px-6 sm:py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:gap-y-6 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs sm:text-sm font-medium text-gray-500">Employee No</dt>
                        <dd className="mt-1 text-xs sm:text-sm text-gray-900 truncate">{employeeData?.user?.employeeNumber || 'N/A'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs sm:text-sm font-medium text-gray-500">Email</dt>
                        <dd className="mt-1 text-xs sm:text-sm text-gray-900 truncate">{employeeData?.user?.email}</dd>
                      </div>
                      <div>
                        <dt className="text-xs sm:text-sm font-medium text-gray-500">Department</dt>
                        <dd className="mt-1 text-xs sm:text-sm text-gray-900 truncate">{employeeData?.user?.employmentDetails?.department || 'N/A'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs sm:text-sm font-medium text-gray-500">Join Date</dt>
                        <dd className="mt-1 text-xs sm:text-sm text-gray-900">
                          {employeeData?.user?.employmentDetails?.startDate ? 
                            new Date(employeeData.user.employmentDetails.startDate).toLocaleDateString() : 
                            'N/A'
                          }
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeePortal;
