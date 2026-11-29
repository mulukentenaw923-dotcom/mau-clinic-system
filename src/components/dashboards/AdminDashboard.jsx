import { useMemo, useState } from "react";
import { createDemoAccount, updateDemoAccount } from "../../services/mockClinicAuth";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

const builtInRoles = ["System Administrator", "Clinic Director", "Physician", "Nurse", "Receptionist", "Laboratory Technician", "Pharmacist"];
const sections = ["Overview", "Staff & users", "Roles & permissions", "Clinic units", "Audit log", "Settings"];

export default function AdminDashboard({ data, onUpdate, accounts, onAccountsChange, notify }) {
  const [section, setSection] = useState("Overview");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [editingRole, setEditingRole] = useState(null);
  const [unitName, setUnitName] = useState("");
  const [roleForm, setRoleForm] = useState({ name: "", permissions: "" });
  const [staffForm, setStaffForm] = useState({ name: "", email: "", role: "Physician", unit: "Administration", password: "" });
  const [settings, setSettings] = useState(data.settings);
  const roleOptions = [...new Set([...builtInRoles, ...data.roles.map((role) => role.name), ...accounts.map((account) => account.role)])];
  const assignedUsers = (role) => Math.max(
    role.users || 0,
    accounts.filter((account) => account.role === role.name).length +
      data.staff.filter((staffMember) => staffMember.role === role.name && !accounts.some((account) => account.email.toLowerCase() === staffMember.email.toLowerCase())).length
  );

  const staffRows = useMemo(() => {
    const rows = data.staff.map((row) => {
      const account = accounts.find((candidate) => candidate.email.toLowerCase() === row.email.toLowerCase());
      return account ? { ...row, id: account.id, name: account.name, role: account.role, active: account.active } : row;
    });
    accounts.forEach((account) => {
      if (!rows.some((row) => row.id === account.id || row.email.toLowerCase() === account.email.toLowerCase())) {
        rows.unshift({ id: account.id, name: account.name, email: account.email, role: account.role, unit: "Administration", active: account.active });
      }
    });
    return rows.filter((row) => `${row.name} ${row.email} ${row.role}`.toLowerCase().includes(search.toLowerCase()));
  }, [data.staff, accounts, search]);

  const openNewStaff = () => {
    setEditing(null);
    setStaffForm({ name: "", email: "", role: "Physician", unit: data.units[0] || "Administration", password: "" });
    setModal("staff");
  };

  const saveStaff = async (event) => {
    event.preventDefault();
    try {
      if (editing) {
        if (accounts.some((account) => account.id === editing.id)) {
          onAccountsChange(updateDemoAccount(editing.id, { name: staffForm.name, role: staffForm.role }));
        }
        onUpdate((current) => ({
          ...current,
          staff: current.staff.some((row) => row.id === editing.id || row.email.toLowerCase() === editing.email.toLowerCase())
            ? current.staff.map((row) => row.id === editing.id || row.email.toLowerCase() === editing.email.toLowerCase() ? { ...row, name: staffForm.name, role: staffForm.role, unit: staffForm.unit } : row)
            : current.staff,
        }), `Updated staff account ${staffForm.name}`);
        notify("Staff account updated.");
      } else {
        if (staffForm.password.length < 8) throw new Error("Temporary password must be at least 8 characters.");
        const account = await createDemoAccount({ ...staffForm });
        onAccountsChange([...accounts, account]);
        onUpdate((current) => ({
          ...current,
          staff: [{ id: account.id, name: account.name, email: account.email, role: account.role, unit: staffForm.unit, active: true }, ...current.staff],
        }), `Created staff account ${account.name}`);
        notify("Staff account created. The user can sign in with their email and password.");
      }
      setModal("");
    } catch (error) {
      notify(error.message || "Unable to save staff account.", "error");
    }
  };

  const saveRole = (event) => {
    event.preventDefault();
    const name = roleForm.name.trim();
    const permissions = roleForm.permissions.trim();
    if (!name || !permissions) return;
    if (!editingRole && data.roles.some((role) => role.name.toLowerCase() === name.toLowerCase())) {
      notify("A role with that name already exists.", "error");
      return;
    }
    onUpdate((current) => ({
      ...current,
      roles: editingRole
        ? current.roles.map((role) => role.name === editingRole.name ? { ...role, permissions } : role)
        : [...current.roles, { name, permissions, users: 0 }],
    }), `${editingRole ? "Updated permissions for" : "Added"} role ${name}`);
    notify(editingRole ? "Role permissions updated." : "Role added.");
    setModal("");
    setEditingRole(null);
  };

  const toggleStaff = (row) => {
    const nextActive = !row.active;
    if (accounts.some((account) => account.id === row.id)) {
      try {
        onAccountsChange(updateDemoAccount(row.id, { active: nextActive }));
      } catch (error) {
        notify(error.message, "error");
        return;
      }
    }
    onUpdate((current) => ({
      ...current,
      staff: current.staff.map((staffMember) => staffMember.id === row.id || staffMember.email.toLowerCase() === row.email.toLowerCase() ? { ...staffMember, active: nextActive } : staffMember),
    }), `${nextActive ? "Activated" : "Deactivated"} ${row.name}`);
    notify(`${row.name} ${nextActive ? "activated" : "deactivated"}.`);
  };

  const columns = [
    { key: "person", label: "Staff member", render: (row) => <div className="person-cell"><span className="avatar">{row.name.slice(0, 1)}</span><div><strong>{row.name}</strong><small>{row.email}</small></div></div> },
    { key: "role", label: "Role" },
    { key: "unit", label: "Clinic unit" },
    { key: "active", label: "Status", render: (row) => <Status>{row.active ? "Active" : "Inactive"}</Status> },
    { key: "actions", label: "Actions", render: (row) => <div className="table-actions"><button type="button" className="link-button" onClick={() => { setEditing(row); setStaffForm({ name: row.name, email: row.email, role: row.role, unit: row.unit, password: "" }); setModal("staff"); }}>Edit</button><button type="button" className="link-button" onClick={() => toggleStaff(row)}>{row.active ? "Deactivate" : "Activate"}</button></div> },
  ];

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="SYSTEM ADMINISTRATION" title="System admin dashboard" description="Manage clinic users, access, units, and local system settings." action={<Button onClick={openNewStaff}>＋ Add staff member</Button>} />
      <div className="subnav-tabs" role="tablist">
        {sections.map((item) => <button type="button" key={item} className={section === item ? "subnav-tab active" : "subnav-tab"} onClick={() => setSection(item)}>{item}</button>)}
      </div>

      {section === "Overview" && (
        <>
          <StatGrid stats={[
            { label: "Staff accounts", value: data.staff.length + accounts.filter((account) => !data.staff.some((row) => row.id === account.id)).length, icon: "♙", detail: "Across all clinic units" },
            { label: "Active today", value: data.staff.filter((staff) => staff.active).length + accounts.filter((account) => account.active && !data.staff.some((row) => row.id === account.id)).length, icon: "✓", tone: "green", detail: "Enabled demo accounts" },
            { label: "Clinic units", value: data.units.length, icon: "▦", tone: "blue", detail: "Configured work areas" },
            { label: "Audit events", value: data.auditLogs.length, icon: "◷", tone: "amber", detail: "Recent activity" },
          ]} />
          <div className="content-grid two-column">
            <Card title="Access roles" subtitle="Role permissions are shown for this local demo.">
              <div className="role-list">{data.roles.map((role) => <div className="role-list-row" key={role.name}><div className="role-symbol">◇</div><div><strong>{role.name}</strong><p>{role.permissions}</p></div><span className="role-user-count">{role.users} users</span></div>)}</div>
            </Card>
            <Card title="Recent audit activity" subtitle="A local activity log for this browser.">
              <div className="activity-list">{data.auditLogs.slice(0, 5).map((entry) => <div className="activity-item" key={entry.id}><span className="activity-mark" /><div><strong>{entry.action}</strong><p>{entry.actor} · {entry.target}</p></div><time>{entry.time}</time></div>)}</div>
            </Card>
          </div>
        </>
      )}

      {section === "Staff & users" && (
        <Card title="Staff & user accounts" subtitle="Create, edit, and enable local demo accounts." action={<SearchInput value={search} onChange={setSearch} placeholder="Search name, email, role" />}>
          <DataTable columns={columns} rows={staffRows} />
        </Card>
      )}

      {section === "Roles & permissions" && (
        <Card title="Roles & permissions" subtitle="Add a role or edit its permission summary for the demo workspace." action={<Button onClick={() => { setEditingRole(null); setRoleForm({ name: "", permissions: "" }); setModal("role"); }}>＋ Add role</Button>}>
          <DataTable columns={[
            { key: "name", label: "Role" },
            { key: "permissions", label: "Permissions" },
            { key: "users", label: "Assigned users", render: (row) => <span className="count-chip">{assignedUsers(row)}</span> },
            { key: "action", label: "Actions", render: (row) => <div className="table-actions"><button type="button" className="link-button" onClick={() => { setEditingRole(row); setRoleForm({ name: row.name, permissions: row.permissions }); setModal("role"); }}>Edit permissions</button>{assignedUsers(row) === 0 && <button type="button" className="link-button" onClick={() => { onUpdate((current) => ({ ...current, roles: current.roles.filter((role) => role.name !== row.name) }), `Removed role ${row.name}`); notify(`${row.name} removed.`); }}>Remove</button>}</div> },
          ]} rows={data.roles} />
        </Card>
      )}

      {section === "Clinic units" && (
        <Card title="Clinic units" subtitle="Add or remove units used by registration and staff directory." action={<form className="inline-add-form" onSubmit={(event) => { event.preventDefault(); const clean = unitName.trim(); if (!clean || data.units.includes(clean)) return; onUpdate((current) => ({ ...current, units: [...current.units, clean] }), `Added clinic unit ${clean}`); setUnitName(""); notify("Clinic unit added."); }}><input value={unitName} onChange={(event) => setUnitName(event.target.value)} placeholder="New clinic unit" aria-label="New clinic unit" /><Button type="submit">Add unit</Button></form>}>
          <div className="unit-grid">{data.units.map((unit) => <div className="unit-card" key={unit}><span className="unit-icon">▦</span><strong>{unit}</strong><button type="button" className="icon-text-button" onClick={() => { if (data.staff.some((staffMember) => staffMember.unit === unit)) { notify("Reassign staff before removing this clinic unit.", "error"); return; } onUpdate((current) => ({ ...current, units: current.units.filter((item) => item !== unit) }), `Removed clinic unit ${unit}`); notify(`${unit} removed.`); }} aria-label={`Remove ${unit}`}>×</button></div>)}</div>
        </Card>
      )}

      {section === "Audit log" && <Card title="Audit log" subtitle="Most recent actions are recorded locally in this browser."><DataTable columns={[{ key: "time", label: "Time" }, { key: "actor", label: "User" }, { key: "action", label: "Activity" }, { key: "target", label: "Record" }]} rows={data.auditLogs} /></Card>}

      {section === "Settings" && (
        <Card title="System settings" subtitle="Changes are saved to local browser storage." className="settings-card">
          <form className="settings-form" onSubmit={(event) => { event.preventDefault(); onUpdate((current) => ({ ...current, settings }), "Updated clinic system settings"); notify("System settings saved."); }}>
            <Field label="Clinic name" value={settings.clinicName} onChange={(value) => setSettings({ ...settings, clinicName: value })} required />
            <div className="form-grid-two"><Field label="Opening time" type="time" value={settings.openTime} onChange={(value) => setSettings({ ...settings, openTime: value })} /><Field label="Closing time" type="time" value={settings.closeTime} onChange={(value) => setSettings({ ...settings, closeTime: value })} /></div>
            <Field label="Appointment duration (minutes)" type="number" min="5" max="120" value={settings.appointmentDuration} onChange={(value) => setSettings({ ...settings, appointmentDuration: Number(value) })} />
            <label className="toggle-row"><span><strong>Patient portal</strong><small>Allow demo users to view and manage appointments</small></span><input type="checkbox" checked={settings.portalEnabled} onChange={(event) => setSettings({ ...settings, portalEnabled: event.target.checked })} /></label>
            <div className="form-actions"><Button type="submit">Save settings</Button></div>
          </form>
        </Card>
      )}

      {modal === "staff" && (
        <Modal title={editing ? "Edit staff member" : "Create staff account"} description={editing ? "Update the staff directory entry." : "Create a browser-local account for a clinic team member."} onClose={() => setModal("")}>
          <form className="modal-form" onSubmit={saveStaff}>
            <Field label="Full name" value={staffForm.name} onChange={(value) => setStaffForm({ ...staffForm, name: value })} required />
            <Field label="Email address" type="email" value={staffForm.email} onChange={(value) => setStaffForm({ ...staffForm, email: value })} required disabled={Boolean(editing)} />
            <div className="form-grid-two"><Field label="Role" value={staffForm.role} options={roleOptions} onChange={(value) => setStaffForm({ ...staffForm, role: value })} /><Field label="Clinic unit" value={staffForm.unit} options={data.units} onChange={(value) => setStaffForm({ ...staffForm, unit: value })} /></div>
            {!editing && <Field label="Temporary password" type="password" value={staffForm.password} onChange={(value) => setStaffForm({ ...staffForm, password: value })} required placeholder="At least 8 characters" />}
            <p className="form-note">Demo accounts and passwords are stored only in this browser; this is not production authentication.</p>
            <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setModal("")}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Create account"}</Button></div>
          </form>
        </Modal>
      )}
      {modal === "role" && <Modal title={editingRole ? "Edit role permissions" : "Add a clinic role"} description="Role labels and permission summaries are local demo settings." onClose={() => { setModal(""); setEditingRole(null); }}><form className="modal-form" onSubmit={saveRole}>
        <Field label="Role name" value={roleForm.name} onChange={(value) => setRoleForm({ ...roleForm, name: value })} required disabled={Boolean(editingRole)} />
        <Field label="Permissions summary" as="textarea" value={roleForm.permissions} onChange={(value) => setRoleForm({ ...roleForm, permissions: value })} required placeholder="Describe the demo modules this role can use." />
        <p className="form-note">All dashboards remain available in this local demo; permissions here are descriptive only.</p>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => { setModal(""); setEditingRole(null); }}>Cancel</Button><Button type="submit">{editingRole ? "Save permissions" : "Add role"}</Button></div>
      </form></Modal>}
    </div>
  );
}
