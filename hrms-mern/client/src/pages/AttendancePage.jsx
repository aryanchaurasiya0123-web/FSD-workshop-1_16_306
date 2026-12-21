import { useEffect, useState } from 'react';
import { Clock, FileBarChart2 } from 'lucide-react';
import api from '../api/axios';

export default function AttendancePage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [records, setRecords] = useState([]);
  const [report, setReport] = useState([]);
  const [tab, setTab] = useState('history');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadAttendance = async () => {
    try {
      const [histRes, repRes] = await Promise.all([
        api.get('/attendance', { params: { month, year } }),
        api.get('/attendance/report', { params: { month, year } }),
      ]);
      setRecords(histRes.data.attendance || []);
      setReport(repRes.data.report || []);
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to load attendance');
    }
  };

  useEffect(() => {
    loadAttendance();
  }, [month, year]);

  const handleCheckIn = async () => {
    setMsg('');
    setErr('');
    try {
      await api.post('/attendance/checkin');
      setMsg('Checked in successfully.');
      loadAttendance();
    } catch (error) {
      setErr(error.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    setMsg('');
    setErr('');
    try {
      const res = await api.post('/attendance/checkout');
      setMsg(`Checked out! Total working hours: ${res.data.attendance.workingHours} hrs`);
      loadAttendance();
    } catch (error) {
      setErr(error.response?.data?.message || 'Check-out failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Management</h1>
          <p className="text-sm text-slate-500">Daily check-in/out, working hours, and monthly reports</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCheckIn}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Clock className="h-4 w-4" />
            Check In
          </button>
          <button
            type="button"
            onClick={handleCheckOut}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            <Clock className="h-4 w-4" />
            Check Out
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'history' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Attendance History
          </button>
          <button
            type="button"
            onClick={() => setTab('report')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'report' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <FileBarChart2 className="h-4 w-4" />
            Monthly Report
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Month {m}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {tab === 'history' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No attendance records for this period
                  </td>
                </tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{rec.date}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{rec.employee?.name}</div>
                      <div className="text-xs text-slate-500">{rec.employee?.employeeId}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {new Date(rec.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {rec.checkOut
                        ? new Date(rec.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{rec.workingHours} hrs</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          rec.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-700'
                            : rec.status === 'Late'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Total Days</th>
                <th className="px-4 py-3">Present</th>
                <th className="px-4 py-3">Late</th>
                <th className="px-4 py-3">Half-Day</th>
                <th className="px-4 py-3">Total Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No monthly summary data available
                  </td>
                </tr>
              ) : (
                report.map((row) => (
                  <tr key={row.employeeId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs">{row.employeeId}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
                    <td className="px-4 py-3">{row.totalDays}</td>
                    <td className="px-4 py-3 text-emerald-700 font-semibold">{row.presentDays}</td>
                    <td className="px-4 py-3 text-amber-700">{row.lateDays}</td>
                    <td className="px-4 py-3 text-rose-700">{row.halfDays}</td>
                    <td className="px-4 py-3 font-semibold">{row.totalHours} hrs</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
