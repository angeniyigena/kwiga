import { useEffect, useState } from "react";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { getDepartments } from "../api/department";
import { createEmployee, deleteEmployee, getEmployees, updateEmployee } from "../api/employee";
import FormField from "../components/FormField";
import Message from "../components/Message";
import PageTitle from "../components/PageTitle";

export default function Employees() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editingNumber, setEditingNumber] = useState(null);
  const [notice, setNotice] = useState({ text: "", type: "info" });
  const [form, setForm] = useState({
    employeeNumber: "",
    firstName: "",
    lastName: "",
    position: "",
    address: "",
    telephone: "",
    gender: "Male",
    hiredDate: "",
    departmentCode: ""
  });

  async function loadData() {
    const [departmentResponse, employeeResponse] = await Promise.all([getDepartments(), getEmployees()]);
    setDepartments(departmentResponse.data);
    setEmployees(employeeResponse.data);
    if (!form.departmentCode && departmentResponse.data[0]) {
      setForm((current) => ({ ...current, departmentCode: departmentResponse.data[0].departmentCode }));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      if (editingNumber) {
        await updateEmployee(editingNumber, form);
        setNotice({ text: "Employee updated successfully.", type: "info" });
      } else {
        await createEmployee(form);
        setNotice({ text: "Employee saved successfully.", type: "info" });
      }
      resetForm();
      loadData();
    } catch (error) {
      setNotice({ text: error.response?.data?.message || "Could not save employee.", type: "error" });
    }
  }

  function editEmployee(employee) {
    setEditingNumber(employee.employeeNumber);
    setForm({
      employeeNumber: employee.employeeNumber,
      firstName: employee.firstName,
      lastName: employee.lastName,
      position: employee.position,
      address: employee.address,
      telephone: employee.telephone,
      gender: employee.gender,
      hiredDate: employee.hiredDate?.slice(0, 10) || "",
      departmentCode: employee.departmentCode
    });
    setNotice({ text: "", type: "info" });
  }

  async function removeEmployee(employeeNumber) {
    const confirmed = window.confirm("Delete this employee and their salary records?");
    if (!confirmed) return;

    try {
      await deleteEmployee(employeeNumber);
      setNotice({ text: "Employee deleted permanently.", type: "info" });
      if (editingNumber === employeeNumber) resetForm();
      loadData();
    } catch (error) {
      setNotice({ text: error.response?.data?.message || "Could not delete employee.", type: "error" });
    }
  }

  function resetForm() {
    setEditingNumber(null);
    setForm((current) => ({
      employeeNumber: "",
      firstName: "",
      lastName: "",
      position: "",
      address: "",
      telephone: "",
      gender: "Male",
      hiredDate: "",
      departmentCode: current.departmentCode || departments[0]?.departmentCode || ""
    }));
  }

  return (
    <>
      <PageTitle title="Employee" subtitle="Record, update, retrieve, and delete employee details." />
      <div className="grid gap-5 xl:grid-cols-[440px_1fr]">
        <form onSubmit={handleSubmit} className="surface p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Employee number">
              <input className="field" value={form.employeeNumber} onChange={(e) => update("employeeNumber", e.target.value)} required disabled={Boolean(editingNumber)} />
            </FormField>
            <FormField label="Department">
              <select className="field" value={form.departmentCode} onChange={(e) => update("departmentCode", e.target.value)} required>
                {departments.map((department) => (
                  <option key={department.departmentCode} value={department.departmentCode}>{department.departmentName}</option>
                ))}
              </select>
            </FormField>
            <FormField label="First name">
              <input className="field" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} required />
            </FormField>
            <FormField label="Last name">
              <input className="field" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} required />
            </FormField>
            <FormField label="Position">
              <input className="field" value={form.position} onChange={(e) => update("position", e.target.value)} required />
            </FormField>
            <FormField label="Telephone">
              <input className="field" value={form.telephone} onChange={(e) => update("telephone", e.target.value)} required />
            </FormField>
            <FormField label="Gender">
              <select className="field" value={form.gender} onChange={(e) => update("gender", e.target.value)} required>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </FormField>
            <FormField label="Hired date">
              <input className="field" type="date" value={form.hiredDate} onChange={(e) => update("hiredDate", e.target.value)} required />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Address">
                <input className="field" value={form.address} onChange={(e) => update("address", e.target.value)} required />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <Message message={notice.text} type={notice.type} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
              <button className="btn-primary flex-1 py-3">
                <Save size={18} />
                {editingNumber ? "Update employee" : "Save employee"}
              </button>
              {editingNumber && (
                <button type="button" onClick={resetForm} className="btn-secondary py-3">
                  <X size={18} />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
        <div className="surface overflow-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">No</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Telephone</th>
                <th className="px-4 py-3">Hired date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.employeeNumber} className="table-row">
                  <td className="px-4 py-3 font-semibold">{employee.employeeNumber}</td>
                  <td className="px-4 py-3">{employee.firstName} {employee.lastName}</td>
                  <td className="px-4 py-3">{employee.position}</td>
                  <td className="px-4 py-3">{employee.departmentName}</td>
                  <td className="px-4 py-3">{employee.telephone}</td>
                  <td className="px-4 py-3">{employee.hiredDate?.slice(0, 10)}</td>
                  <td className="flex gap-2 px-4 py-3">
                    <button onClick={() => editEmployee(employee)} className="rounded-md bg-amber-100 p-2 text-amber-700 transition hover:bg-sun hover:text-ink" title="Edit employee"><Pencil size={16} /></button>
                    <button onClick={() => removeEmployee(employee.employeeNumber)} className="rounded-md bg-rose-50 p-2 text-coral transition hover:bg-coral hover:text-white" title="Delete employee"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!employees.length && (
                <tr>
                  <td className="px-4 py-6 text-center text-slate-500" colSpan="7">No employees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
