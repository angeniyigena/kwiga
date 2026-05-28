import { useEffect, useMemo, useState } from "react";
import { Pencil, Save, Trash2 } from "lucide-react";
import { getEmployees } from "../api/employee";
import { createSalary, deleteSalary, getSalaries, updateSalary } from "../api/salary";
import FormField from "../components/FormField";
import Message from "../components/Message";
import PageTitle from "../components/PageTitle";

export default function Salary() {
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState({ text: "", type: "info" });
  const [form, setForm] = useState({ employeeNumber: "", grossSalary: "", totalDeduction: "", month: "" });

  const selectedEmployee = useMemo(
    () => employees.find((employee) => employee.employeeNumber === form.employeeNumber),
    [employees, form.employeeNumber]
  );
  const netSalary = Number(form.grossSalary || 0) - Number(form.totalDeduction || 0);

  async function loadData() {
    const [employeeResponse, salaryResponse] = await Promise.all([getEmployees(), getSalaries()]);
    setEmployees(employeeResponse.data);
    setSalaries(salaryResponse.data);
    if (!form.employeeNumber && employeeResponse.data[0]) {
      const first = employeeResponse.data[0];
      setForm((current) => ({
        ...current,
        employeeNumber: first.employeeNumber,
        grossSalary: first.grossSalary,
        totalDeduction: first.defaultDeduction
      }));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectEmployee(employeeNumber) {
    const employee = employees.find((item) => item.employeeNumber === employeeNumber);
    setForm((current) => ({
      ...current,
      employeeNumber,
      grossSalary: employee?.grossSalary || "",
      totalDeduction: employee?.defaultDeduction || ""
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (editingId) {
        await updateSalary(editingId, form);
        setNotice({ text: "Salary updated successfully.", type: "info" });
      } else {
        await createSalary(form);
        setNotice({ text: "Salary saved successfully.", type: "info" });
      }
      setEditingId(null);
      setForm((current) => ({ ...current, month: "" }));
      loadData();
    } catch (error) {
      setNotice({ text: error.response?.data?.message || "Could not save salary.", type: "error" });
    }
  }

  function editSalary(salary) {
    setEditingId(salary.salaryId);
    setForm({
      employeeNumber: salary.employeeNumber,
      grossSalary: salary.grossSalary,
      totalDeduction: salary.totalDeduction,
      month: salary.month
    });
  }

  async function removeSalary(salaryId) {
    await deleteSalary(salaryId);
    setNotice({ text: "Salary deleted permanently.", type: "info" });
    loadData();
  }

  return (
    <>
      <PageTitle title="Salary" subtitle="Create salary records, update deductions, retrieve saved payroll, and delete incorrect salary entries." />
      <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
        <form onSubmit={handleSubmit} className="surface p-5">
          <div className="grid gap-4">
            <FormField label="Employee">
              <select className="field" value={form.employeeNumber} onChange={(e) => selectEmployee(e.target.value)} required disabled={Boolean(editingId)}>
                {employees.map((employee) => (
                  <option key={employee.employeeNumber} value={employee.employeeNumber}>{employee.firstName} {employee.lastName}</option>
                ))}
              </select>
            </FormField>
            <div className="rounded-md border border-teal-100 bg-teal-50/70 p-3 text-sm text-slate-700">
              Department: <span className="font-semibold text-ink">{selectedEmployee?.departmentName || "Select employee"}</span>
            </div>
            <FormField label="Gross salary">
              <input className="field" type="number" min="0" value={form.grossSalary} onChange={(e) => update("grossSalary", e.target.value)} required />
            </FormField>
            <FormField label="Total deduction">
              <input className="field" type="number" min="0" value={form.totalDeduction} onChange={(e) => update("totalDeduction", e.target.value)} required />
            </FormField>
            <FormField label="Month of payment">
              <input className="field" type="month" value={form.month} onChange={(e) => update("month", e.target.value)} required />
            </FormField>
            <div className="rounded-md border border-park/30 bg-teal-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-park">Net salary</p>
              <p className="mt-1 text-2xl font-bold text-park">{netSalary.toLocaleString()} RWF</p>
            </div>
            <Message message={notice.text} type={notice.type} />
            <button className="btn-primary py-3">
              <Save size={18} />
              {editingId ? "Update salary" : "Save salary"}
            </button>
          </div>
        </form>
        <div className="surface overflow-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Gross</th>
                <th className="px-4 py-3">Deduction</th>
                <th className="px-4 py-3">Net</th>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((salary) => (
                <tr key={salary.salaryId} className="table-row">
                  <td className="px-4 py-3">{salary.firstName} {salary.lastName}</td>
                  <td className="px-4 py-3">{salary.departmentName}</td>
                  <td className="px-4 py-3">{Number(salary.grossSalary).toLocaleString()}</td>
                  <td className="px-4 py-3">{Number(salary.totalDeduction).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-park">{Number(salary.netSalary).toLocaleString()}</td>
                  <td className="px-4 py-3">{salary.month}</td>
                  <td className="flex gap-2 px-4 py-3">
                    <button onClick={() => editSalary(salary)} className="rounded-md bg-amber-100 p-2 text-amber-700 transition hover:bg-sun hover:text-ink" title="Edit salary"><Pencil size={16} /></button>
                    <button onClick={() => removeSalary(salary.salaryId)} className="rounded-md bg-rose-50 p-2 text-coral transition hover:bg-coral hover:text-white" title="Delete salary"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!salaries.length && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-500" colSpan="7">No salary records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
