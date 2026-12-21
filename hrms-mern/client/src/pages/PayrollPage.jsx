import { useEffect, useState } from 'react';
import { FileText, Plus, Printer, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PayrollPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [slip, setSlip] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: '',
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    basicSalary: 45000,
    allowances: 8000,
    deductions: 3000,
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadPayrolls = async () => {
    try {
      const res = await api.get('/payroll', { params: { month, year } });
      setPayrolls(res.data.payrolls || []);
      if (isAdmin) {
        const empRes = await api.get('/employees');
        setEmployees(empRes.data.employees || []);
      }
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to load payroll');
    }
  };

  useEffect(() => {
    loadPayrolls();
  }, [month, year]);

  const handleGenerateAll = async () => {
    setMsg('');
    setErr('');
    try {
      const res = await api.post('/payroll/generate', { month, year });
      setMsg(res.data.message);
      loadPayrolls();
    } catch (error) {
      setErr(error.response?.data?.message || 'Payroll generation failed');
    }
  };

  const handleCreateOne = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/payroll', form);
      setModalOpen(false);
      loadPayrolls();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to save payroll');
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll Management</h1>
          <p className="text-sm text-slate-500">Salary computation, monthly payroll runs, and printable salary slips</p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              Add Salary Entry
            </button>
            <button
              type="button"
              onClick={handleGenerateAll}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Run Monthly Payroll
            </button>
          </div>
        )}
      </div>

      {msg && (
        <div className="no-print rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {msg}
        </div>
      )}
      {err && (
        <div className="no-print rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <div className="no-print flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-sm font-medium text-slate-700">Pay Period:</span>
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

      <div className="no-print overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Basic</th>
              <th className="px-4 py-3">Allowances</th>
              <th className="px-4 py-3">Deductions</th>
              <th className="px-4 py-3">Net Pay</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Salary Slip</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payrolls.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  No payroll records for {month}/{year}
                </td>
              </tr>
            ) : (
              payrolls.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{p.employee?.name}</div>
                    <div className="text-xs text-slate-500">{p.employee?.employeeId}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {String(p.month).padStart(2, '0')}/{p.year}
                  </td>
                  <td className="px-4 py-3">₹{p.basicSalary.toLocaleString()}</td>
                  <td className="px-4 py-3 text-emerald-700">+₹{p.allowances.toLocaleString()}</td>
                  <td className="px-4 py-3 text-rose-700">-₹{p.deductions.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold text-slate-900">₹{p.netPay.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {p.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSlip(p)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Slip
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Printable Salary Slip Modal */}
      {slip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl">
            <div className="no-print mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-slate-400">Salary Slip Preview</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <button type="button" onClick={() => setSlip(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900">HRMS Organization — Pay Slip</h2>
              <p className="text-sm text-slate-500">
                Pay Period: {String(slip.month).padStart(2, '0')}/{slip.year}
              </p>
            </div>

            <div className="my-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-400">Employee Name</p>
                <p className="font-semibold text-slate-900">{slip.employee?.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Employee ID</p>
                <p className="font-mono font-semibold text-slate-900">{slip.employee?.employeeId}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Designation</p>
                <p className="text-slate-700">{slip.employee?.designation}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Department</p>
                <p className="text-slate-700">{slip.employee?.department?.name || '—'}</p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Basic Salary</span>
                <span className="font-medium">₹{slip.basicSalary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Allowances</span>
                <span>+₹{slip.allowances.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Deductions</span>
                <span>-₹{slip.deductions.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Net Pay</span>
                <span>₹{slip.netPay.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Payroll Entry Modal */}
      {modalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Add / Update Salary Record</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOne} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Employee</label>
                <select
                  required
                  value={form.employeeId}
                  onChange={(e) => {
                    const emp = employees.find((x) => x._id === e.target.value);
                    setForm({
                      ...form,
                      employeeId: e.target.value,
                      basicSalary: emp?.salary?.basic ?? 45000,
                      allowances: emp?.salary?.allowances ?? 8000,
                      deductions: emp?.salary?.deductions ?? 3000,
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.employeeId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Month</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={form.month}
                    onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Basic</label>
                  <input
                    type="number"
                    min="0"
                    value={form.basicSalary}
                    onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Allowances</label>
                  <input
                    type="number"
                    min="0"
                    value={form.allowances}
                    onChange={(e) => setForm({ ...form, allowances: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Deductions</label>
                  <input
                    type="number"
                    min="0"
                    value={form.deductions}
                    onChange={(e) => setForm({ ...form, deductions: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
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
                  Save Payroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
