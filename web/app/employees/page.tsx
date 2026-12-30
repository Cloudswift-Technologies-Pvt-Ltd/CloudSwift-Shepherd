
"use client";

import { useState, type FormEvent, type CSSProperties } from "react";
import { mockEmployees, type Employee } from "@/lib/employees";

const emptyForm = {
  employee_id: "",
  name: "",
  email: "",
  team: "",
  manager: "",
};

const cellStyle: CSSProperties = {
  padding: "12px 10px",
  borderBottom: "1px solid #e5e7eb",
  textAlign: "left",
  verticalAlign: "middle",
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "7px",
  fontSize: "14px",
  boxSizing: "border-box",
};

const buttonStyle: CSSProperties = {
  padding: "9px 14px",
  border: "none",
  borderRadius: "7px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 600,
};

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [search, setSearch] = useState("");
  const [teamFilter, setTeamFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const teams = [
    "All",
    ...Array.from(new Set(employees.map((employee) => employee.team))),
  ];

  const filteredEmployees = employees.filter((employee) => {
    const term = search.toLowerCase();

    const matchesSearch =
      employee.name.toLowerCase().includes(term) ||
      employee.employee_id.toLowerCase().includes(term) ||
      employee.email.toLowerCase().includes(term);

    const matchesTeam =
      teamFilter === "All" || employee.team === teamFilter;

    const matchesStatus =
      statusFilter === "All" || employee.status === statusFilter;

    return matchesSearch && matchesTeam && matchesStatus;
  });

  function openAddForm() {
    setEditingId(null);
    setFormData({ ...emptyForm });
    setShowForm(true);
  }

  function openEditForm(employee: Employee) {
    setEditingId(employee.employee_id);

    setFormData({
      employee_id: employee.employee_id,
      name: employee.name,
      email: employee.email,
      team: employee.team,
      manager: employee.manager,
    });

    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...emptyForm });
  }

  function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const id = formData.employee_id.trim().toUpperCase();
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const team = formData.team.trim();
    const manager = formData.manager.trim();

    if (!/^CS-\d{3}$/.test(id)) {
      alert("Employee ID must follow the format CS-001.");
      return;
    }

    if (
      !editingId &&
      employees.some((employee) => employee.employee_id === id)
    ) {
      alert("This Employee ID already exists.");
      return;
    }

    if (!/^[A-Za-z][A-Za-z .'-]{0,99}$/.test(name)) {
      alert(
        "Enter a valid name. Spaces, dots, hyphens and apostrophes are allowed. Maximum 100 characters."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (
      employees.some(
        (employee) =>
          employee.email.toLowerCase() === email &&
          employee.employee_id !== editingId
      )
    ) {
      alert("This email address is already registered.");
      return;
    }

    if (!team) {
      alert("Please enter the employee's team.");
      return;
    }

    if (editingId) {
      setEmployees((current) =>
        current.map((employee) =>
          employee.employee_id === editingId
            ? {
                ...employee,
                name,
                email,
                team,
                manager,
              }
            : employee
        )
      );

      alert("Employee updated successfully!");
    } else {
      const newEmployee: Employee = {
        employee_id: id,
        name,
        email,
        team,
        manager,
        status: "Active",
      };

      setEmployees((current) => [...current, newEmployee]);

      alert("Employee added successfully!");
    }

    closeForm();
  }

  function toggleStatus(employee: Employee) {
    if (employee.status === "Active") {
      const confirmed = window.confirm(
        `Are you sure you want to deactivate ${employee.name}?`
      );

      if (!confirmed) return;
    }

    const newStatus =
      employee.status === "Active" ? "Inactive" : "Active";

    setEmployees((current) =>
      current.map((item) =>
        item.employee_id === employee.employee_id
          ? { ...item, status: newStatus }
          : item
      )
    );
  }

  return (
    <main style={{ padding: "28px", maxWidth: "1200px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "26px", marginBottom: "6px" }}>
            Employee Management
          </h1>
          <p style={{ color: "#6b7280", margin: 0 }}>
            Add, view, edit and manage employee details.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          style={{
            ...buttonStyle,
            backgroundColor: "#2563eb",
            color: "#ffffff",
          }}
        >
          + Add Employee
        </button>
      </div>

      {showForm && (
        <section
          style={{
            padding: "22px",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            marginBottom: "24px",
            backgroundColor: "#ffffff",
          }}
        >
          <h2 style={{ fontSize: "19px", marginTop: 0 }}>
            {editingId ? "Edit Employee" : "Add New Employee"}
          </h2>

          <form onSubmit={saveEmployee}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <label>
                <span>Employee ID *</span>
                <input
                  style={{ ...inputStyle, marginTop: "7px" }}
                  value={formData.employee_id}
                  disabled={Boolean(editingId)}
                  placeholder="CS-001"
                  required
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      employee_id: event.target.value.toUpperCase(),
                    })
                  }
                />
              </label>

              <label>
                <span>Employee Name *</span>
                <input
                  style={{ ...inputStyle, marginTop: "7px" }}
                  value={formData.name}
                  placeholder="Enter employee name"
                  maxLength={100}
                  required
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      name: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                <span>Email Address *</span>
                <input
                  style={{ ...inputStyle, marginTop: "7px" }}
                  type="email"
                  value={formData.email}
                  placeholder="employee@cloudswift.com"
                  required
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      email: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                <span>Team *</span>
                <input
                  style={{ ...inputStyle, marginTop: "7px" }}
                  value={formData.team}
                  placeholder="Enter team"
                  required
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      team: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                <span>Manager</span>
                <input
                  style={{ ...inputStyle, marginTop: "7px" }}
                  value={formData.manager}
                  placeholder="Enter manager name"
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      manager: event.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "20px",
              }}
            >
              <button
                type="submit"
                style={{
                  ...buttonStyle,
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                }}
              >
                {editingId ? "Save Changes" : "Add Employee"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                style={{
                  ...buttonStyle,
                  backgroundColor: "#e5e7eb",
                  color: "#374151",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <input
          style={{ ...inputStyle, maxWidth: "320px" }}
          placeholder="Search by name, ID or email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          style={{ ...inputStyle, width: "auto", minWidth: "150px" }}
          value={teamFilter}
          onChange={(event) => setTeamFilter(event.target.value)}
        >
          {teams.map((team) => (
            <option key={team} value={team}>
              {team === "All" ? "All Teams" : team}
            </option>
          ))}
        </select>

        <select
          style={{ ...inputStyle, width: "auto", minWidth: "150px" }}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </section>

      <section
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          overflowX: "auto",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f9fafb" }}>
              <th style={cellStyle}>Employee ID</th>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Email</th>
              <th style={cellStyle}>Team</th>
              <th style={cellStyle}>Manager</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    ...cellStyle,
                    textAlign: "center",
                    color: "#6b7280",
                    padding: "25px",
                  }}
                >
                  No employees found.
                </td>
              </tr>
            ) : (
              filteredEmployees.map((employee) => (
                <tr key={employee.employee_id}>
                  <td style={cellStyle}>{employee.employee_id}</td>
                  <td style={cellStyle}>{employee.name}</td>
                  <td style={cellStyle}>{employee.email}</td>
                  <td style={cellStyle}>{employee.team}</td>
                  <td style={cellStyle}>{employee.manager || "—"}</td>

                  <td style={cellStyle}>
                    <span
                      style={{
                        color:
                          employee.status === "Active"
                            ? "#15803d"
                            : "#b91c1c",
                        backgroundColor:
                          employee.status === "Active"
                            ? "#dcfce7"
                            : "#fee2e2",
                        padding: "5px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                      }}
                    >
                      {employee.status}
                    </span>
                  </td>

                  <td style={cellStyle}>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openEditForm(employee)}
                        style={{
                          ...buttonStyle,
                          backgroundColor: "#e0e7ff",
                          color: "#3730a3",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleStatus(employee)}
                        style={{
                          ...buttonStyle,
                          backgroundColor:
                            employee.status === "Active"
                              ? "#fee2e2"
                              : "#dcfce7",
                          color:
                            employee.status === "Active"
                              ? "#b91c1c"
                              : "#15803d",
                        }}
                      >
                        {employee.status === "Active"
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <p style={{ color: "#6b7280", fontSize: "13px", marginTop: "12px" }}>
        Showing {filteredEmployees.length} of {employees.length} employees
      </p>
    </main>
  );
}
