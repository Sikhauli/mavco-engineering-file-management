import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API, getAxiosError } from '../../helpers/constants';

export default function AttendanceAdmin() {
  const qc = useQueryClient();

  const [reason, setReason] = React.useState('');
  const [activeId, setActiveId] = React.useState(null);
  
  // Pending check-ins query
  const { data, isLoading, error } = useQuery({
    queryKey: ['pendingCheckins'],
    queryFn: async () => {
      try {
        return await API.get('/checkin/pending');
      } catch (err) {
        throw new Error(getAxiosError(err));
      }
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Process check-in mutation
  const process = useMutation({
    mutationFn: ({ requestId, action }) => 
      API.patch(`/checkin/${requestId}/${action}`, { reason }),
    onSuccess: () => {
      qc.invalidateQueries(['pendingCheckins']);
      setActiveId(null);
      setReason('');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  if (isLoading) return <div className="p-4 text-xs">Loading...</div>;
  if (error) return <div className="p-4 text-xs text-red-600">{error.message}</div>;

  return (
    <div className="p-4 space-y-4 text-xs">
      <h1 className="text-base font-semibold text-green-800">Attendance Admin</h1>
      <div className="bg-white border rounded">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="p-2">Employee</th>
              <th className="p-2">Date</th>
              <th className="p-2">Status</th>
              <th className="p-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data || []).map((req) => (
              <tr key={req._id} className="border-t">
                <td className="p-2">{req.userId?.firstName} {req.userId?.lastName}</td>
                <td className="p-2">{new Date(req.date).toLocaleDateString()}</td>
                <td className="p-2">{req.status}</td>
                <td className="p-2 text-right space-x-2">
                  <button className="px-2 py-1 border rounded" onClick={() => setActiveId(req._id)}>Set Reason</button>
                  <button className="px-2 py-1 border rounded text-green-700" onClick={() => process.mutate({ requestId: req._id, action: 'approve' })}>Approve</button>
                  <button className="px-2 py-1 border rounded text-red-700" onClick={() => process.mutate({ requestId: req._id, action: 'reject' })}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activeId && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center">
          <div className="bg-white border rounded p-3 w-full max-w-sm">
            <h2 className="text-xs font-semibold mb-2">Provide reason (optional)</h2>
            <textarea className="w-full border rounded p-2 text-xs" rows={3} value={reason} onChange={(e)=> setReason(e.target.value)} />
            <div className="mt-2 flex justify-end gap-2">
              <button className="px-2 py-1 border rounded" onClick={() => { setActiveId(null); setReason(''); }}>Cancel</button>
              <button className="px-2 py-1 border rounded text-green-700" onClick={() => process.mutate({ requestId: activeId, action: 'approve' })}>Approve</button>
              <button className="px-2 py-1 border rounded text-red-700" onClick={() => process.mutate({ requestId: activeId, action: 'reject' })}>Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
