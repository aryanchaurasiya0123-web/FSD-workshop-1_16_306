import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const emp = user?.employee;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500">Your personal, job, and compensation details</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">
              {emp?.designation || user?.role} • {emp?.department?.name || 'General'}
            </p>
            <span className="mt-1 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs text-slate-400">Employee ID</p>
            <p className="font-mono font-semibold text-slate-800">{emp?.employeeId || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Email</p>
            <p className="font-medium text-slate-800">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Phone</p>
            <p className="font-medium text-slate-800">{emp?.phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Joining Date</p>
            <p className="font-medium text-slate-800">
              {emp?.joiningDate ? new Date(emp.joiningDate).toLocaleDateString() : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Status</p>
            <p className="font-medium text-emerald-700">{emp?.status || user?.status}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Base Compensation</p>
            <p className="font-semibold text-slate-900">
              ₹{emp?.salary?.basic?.toLocaleString() || '—'} / month
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
