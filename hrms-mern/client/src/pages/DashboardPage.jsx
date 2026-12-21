import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Building2,
  CalendarClock,
  CreditCard,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import api from '../api/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setData(res.data);
    } catch {
      // handled below
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleCheckIn = async () => {
    setActionMsg('');
    setActionErr('');
    try {
      await api.post('/attendance/checkin');
      setActionMsg('Checked in successfully for today.');
      fetchStats();
    } catch (err) {
      setActionErr(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    setActionMsg('');
    setActionErr('');
    try {
      const res = await api.post('/attendance/checkout');
      setActionMsg(`Checked out. Working hours: ${res.data.attendance.workingHours} hrs`);
      fetchStats();
    } catch (err) {
      setActionErr(err.response?.data?.message || 'Check-out failed');
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  }

  const stats = data?.stats || {};
  const departmentStats = data?.departmentStats || [];
  const attendanceTrend = data?.attendanceTrend || [];

  const cards = [
    { label: 'Total Employees', value: stats.totalEmployees ?? 0, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Departments', value: stats.totalDepartments ?? 0, icon: Building2, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Present Today', value: stats.presentToday ?? 0, icon: UserCheck, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Absent Today', value: stats.absentToday ?? 0, icon: UserX, color: 'bg-rose-50 text-rose-600' },
    { label: 'Pending Leaves', value: stats.pendingLeaves ?? 0, icon: CalendarClock, color: 'bg-amber-50 text-amber-600' },
    {
      label: `Payroll (${stats.currentMonth}/${stats.currentYear})`,
      value: `₹${(stats.monthlyPayrollTotal ?? 0).toLocaleString()}`,
      icon: CreditCard,
      color: 'bg-violet-50 text-violet-600',
    },
  ];

  const attendanceChartData = {
    labels: attendanceTrend.map((d) => d.date),
    datasets: [
      {
        label: 'Present',
        data: attendanceTrend.map((d) => d.present),
        backgroundColor: '#2563eb',
        borderRadius: 6,
      },
      {
        label: 'Absent',
        data: attendanceTrend.map((d) => d.absent),
        backgroundColor: '#cbd5e1',
        borderRadius: 6,
      },
    ],
  };

  const deptChartData = {
    labels: departmentStats.map((d) => d.name),
    datasets: [
      {
        data: departmentStats.map((d) => d.count),
        backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'],
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard & Analytics</h1>
          <p className="text-sm text-slate-500">Overview of workforce, attendance, leaves, and payroll</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCheckIn}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Check In
          </button>
          <button
            type="button"
            onClick={handleCheckOut}
            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Check Out
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {actionMsg}
        </div>
      )}
      {actionErr && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {actionErr}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{card.label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-slate-800">Attendance Trend (Recent Days)</h2>
          {attendanceTrend.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">No attendance data recorded yet</p>
          ) : (
            <Bar
              data={attendanceChartData}
              options={{
                responsive: true,
                plugins: { legend: { position: 'bottom' } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
              }}
            />
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-800">Department Headcount</h2>
          {departmentStats.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">No department data available</p>
          ) : (
            <Doughnut
              data={deptChartData}
              options={{
                responsive: true,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
