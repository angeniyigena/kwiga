import { useEffect, useState } from "react";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { createDepartment, deleteDepartment, getDepartments, updateDepartment } from "../api/department";
import FormField from "../components/FormField";
import Message from "../components/Message";
import PageTitle from "../components/PageTitle";

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({ departmentCode: "", departmentName: "", grossSalary: "", defaultDeduction: "" });
  const [editingCode, setEditingCode] = useState(null);
  const [notice, setNotice] = useState({ text: "", type: "info" });

  async function loadDepartments() {
    const response = await getDepartments();
    setDepartments(response.data);
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (editingCode) {
        await updateDepartment(editingCode, form);
        setNotice({ text: "Department updated successfully.", type: "info" });
      } else {
        await createDepartment(form);
        setNotice({ text: "Department saved successfully.", type: "info" });
      }
      resetForm();
      loadDepartments();
    } catch (error) {
      setNotice({ text: error.response?.data?.message || "Could not save department.", type: "error" });
    }
  }

  function editDepartment(department) {
    setEditingCode(department.departmentCode);
    setForm({
      departmentCode: department.departmentCode,
      departmentName: department.departmentName,
      grossSalary: department.grossSalary,
      defaultDeduction: department.defaultDeduction
    });
    setNotice({ text: "", type: "info" });
  }

  async function removeDepartment(departmentCode) {
    const confirmed = window.confirm("Delete this department?");
    if (!confirmed) return;

    try {
      await deleteDepartment(departmentCode);
      setNotice({ text: "Department deleted permanently.", type: "info" });
      if (editingCode === departmentCode) resetForm();
      loadDepartments();
    } catch (error) {
      setNotice({ text: error.response?.data?.message || "Could not delete department.", type: "error" });
    }
  }

  function resetForm() {
    setEditingCode(null);
    setForm({ departmentCode: "", departmentName: "", grossSalary: "", defaultDeduction: "" });
  }

  return (
    <>
      <PageTitle title="Department" subtitle="Register, update, retrieve, and delete SmartPark departments." />
      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <form onSubmit={handleSubmit} className="surface p-5">
          <div className="grid gap-4">
            <FormField label="Department code">
              <input className="field" value={form.departmentCode} onChange={(e) => update("departmentCode", e.target.value.toUpperCase())} required disabled={Boolean(editingCode)} />
            </FormField>
            <FormField label="Department name">
              <input className="field" value={form.departmentName} onChange={(e) => update("departmentName", e.target.value)} required />
            </FormField>
            <FormField label="Gross salary">
              <input className="field" type="number" min="0" value={form.grossSalary} onChange={(e) => update("grossSalary", e.target.value)} required />
            </FormField>
            <FormField label="Total deduction">
              <input className="field" type="number" min="0" value={form.defaultDeduction} onChange={(e) => update("defaultDeduction", e.target.value)} required />
            </FormField>
            <Message message={notice.text} type={notice.type} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <button className="btn-primary flex-1 py-3">
                <Save size={18} />
                {editingCode ? "Update department" : "Save department"}
              </button>
              {editingCode && (
                <button type="button" onClick={resetForm} className="btn-secondary py-3">
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
        <div className="surface overflow-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Gross salary</th>
                <th className="px-4 py-3">Deduction</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((department) => (
                <tr key={department.departmentCode} className="table-row">
                  <td className="px-4 py-3 font-semibold">{department.departmentCode}</td>
                  <td className="px-4 py-3">{department.departmentName}</td>
                  <td className="px-4 py-3">{Number(department.grossSalary).toLocaleString()} RWF</td>
                  <td className="px-4 py-3">{Number(department.defaultDeduction).toLocaleString()} RWF</td>
                  <td className="flex gap-2 px-4 py-3">
                    <button onClick={() => editDepartment(department)} className="rounded-md bg-amber-100 p-2 text-amber-700 transition hover:bg-sun hover:text-ink" title="Edit department"><Pencil size={16} /></button>
                    <button onClick={() => removeDepartment(department.departmentCode)} className="rounded-md bg-rose-50 p-2 text-coral transition hover:bg-coral hover:text-white" title="Delete department"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!departments.length && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-500" colSpan="5">No departments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
