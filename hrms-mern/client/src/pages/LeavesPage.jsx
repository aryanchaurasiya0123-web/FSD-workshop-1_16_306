import { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function LeavesPage() {
  const { user, refreshUser } = useAuth();
  const canReview = ['Admin', 'Manager'].includes(user?.role);
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    leaveType: 'Casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [err, setErr] = useState('');

  const loadLeaves = async () => {
    try {
      const res = await api.get('/leaves', { params: { status: statusFilter } });
      setLeaves(res.data.leaves || []);
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to load leaves');
    }
  };

  useEffect(() => {
    loadLeaves();
  }, [statusFilter]);

  const handleApply = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/leaves', form);
      setModalOpen(false);
      setForm({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
      loadLeaves();
      refreshUser();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleReview = async (id, status) => {
    const reviewComment = window.prompt(`Optional comment for ${status.toLowerCase()} leave:`) || '';
    try {
      await api.put(`/leaves/${id}/status`, { status, reviewComment });
      loadLeaves();
      refreshUser();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to update leave status');
    }
  };

  const balance = user?.employee?.leaveBalance || { Casual: 12, Sick: 10, Earned: 15 };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Management</h1>
          <p className="text-sm text-slate-500">Apply for leave, track balances, and review team requests</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Apply for Leave
        </button>
      </div>

      {/* Leave Balance Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {['Casual', 'Sick', 'Earned'].map((type) => (
          <div key={type} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">{type} Leave Balance</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{balance[type] ?? 0} days</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-sm font-medium text-slate-700">Filter by status:</span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Requests</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              {canReview && <th className="px-4 py-3 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leaves.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No leave requests found
                </td>
              </tr>
            ) : (
              leaves.map((lv) => (
                <tr key={lv._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{lv.employee?.name}</div>
                    <div className="text-xs text-slate-500">{lv.employee?.employeeId}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">{lv.leaveType}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {new Date(lv.startDate).toLocaleDateString()} — {new Date(lv.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">{lv.days}</td>
                  <td className="px-4 py-3 max-w-xs truncate text-slate-600">{lv.reason}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        lv.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : lv.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {lv.status}
                    </span>
                  </td>
                  {canReview && (
                    <td className="px-4 py-3 text-right">
                      {lv.status === 'Pending' ? (
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleReview(lv._id, 'Approved')}
                            className="rounded bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReview(lv._id, 'Rejected')}
                            className="rounded bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Reviewed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Apply for Leave</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Leave Type</label>
                <select
                  value={form.leaveType}
                  onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Earned">Earned Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Start Date</label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">End Date</label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Reason</label>
                <textarea
                  rows={3}
                  required
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Provide reason for leave..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
