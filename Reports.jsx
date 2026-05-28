import { useEffect, useState } from "react";
import { CalendarDays, Search, Users, WalletCards } from "lucide-react";
import { getMonthlyPayroll } from "../api/salary";
import PageTitle from "../components/PageTitle";
import StatCard from "../components/StatCard";

export default function Reports() {
  const [month, setMonth] = useState("");
  const [rows, setRows] = useState([]);

  async function loadReport(selectedMonth = month) {
    const response = await getMonthlyPayroll(selectedMonth);
    setRows(response.data);
  }

  useEffect(() => {
    loadReport("");
  }, []);

  const totalNet = rows.reduce((sum, row) => sum + Number(row.netSalary), 0);

  return (
    <>
      <PageTitle title="Reports" subtitle="Generate monthly employee payroll composed of first name, last name, position, department, and net salary." />
      <div className="mb-5 flex flex-col gap-3 rounded-lg border border-cyan-100 bg-gradient-to-r from-white via-cyan-50 to-emerald-50 p-4 shadow-sm shadow-cyan-100/70 sm:flex-row sm:items-end">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Month</span>
          <input className="field" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
        <button onClick={() => loadReport()} className="btn-primary">
          <Search size={18} />
          Generate report
        </button>
        <button onClick={() => { setMonth(""); loadReport(""); }} className="btn-secondary">
          Show all
        </button>
      </div>
      <section className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Employees paid" value={rows.length} tone="text-ocean" icon={Users} theme="blue" />
        <StatCard label="Total net salary" value={`${totalNet.toLocaleString()} RWF`} tone="text-lagoon" icon={WalletCards} theme="green" />
        <StatCard label="Report month" value={month || "All"} tone="text-ink" icon={CalendarDays} theme="mixed" />
      </section>
      <div className="surface overflow-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">First name</th>
              <th className="px-4 py-3">Last name</th>
              <th className="px-4 py-3">Position</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Month</th>
              <th className="px-4 py-3">Net salary</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${row.firstName}-${row.lastName}-${row.month}-${index}`} className="table-row">
                <td className="px-4 py-3">{row.firstName}</td>
                <td className="px-4 py-3">{row.lastName}</td>
                <td className="px-4 py-3">{row.position}</td>
                <td className="px-4 py-3">{row.department}</td>
                <td className="px-4 py-3">{row.month}</td>
                <td className="px-4 py-3 font-semibold text-park">{Number(row.netSalary).toLocaleString()} RWF</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500" colSpan="6">No payroll records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
