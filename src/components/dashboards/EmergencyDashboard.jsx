import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

export default function EmergencyDashboard({ data, onUpdate, notify }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [arrivalForm, setArrivalForm] = useState({ patientName: "", patientId: "", severity: "Urgent", complaint: "", vitals: "" });
  const [showArrival, setShowArrival] = useState(false);
  const cases = useMemo(() => data.emergencyCases.filter((item) => `${item.patientName} ${item.patientId} ${item.complaint}`.toLowerCase().includes(query.toLowerCase())), [data.emergencyCases, query]);
  const activeCases = data.emergencyCases.filter((item) => item.disposition === "Awaiting decision" || item.disposition === "Under care");

  const updateCase = (caseId, changes, action) => {
    onUpdate((current) => ({ ...current, emergencyCases: current.emergencyCases.map((item) => item.id === caseId ? { ...item, ...changes } : item) }), action);
  };

  const addArrival = (event) => {
    event.preventDefault();
    const patient = data.patients.find((item) => item.id === arrivalForm.patientId);
    const record = {
      id: `ER-${Date.now().toString().slice(-4)}`,
      patientName: patient?.name || arrivalForm.patientName.trim(),
      patientId: patient?.id || arrivalForm.patientId.trim() || "VISITOR",
      severity: arrivalForm.severity,
      arrival: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      complaint: arrivalForm.complaint,
      vitals: arrivalForm.vitals || "Not recorded",
      note: "",
      disposition: "Awaiting decision",
    };
    onUpdate((current) => ({ ...current, emergencyCases: [record, ...current.emergencyCases] }), `Recorded ${record.severity.toLowerCase()} arrival for ${record.patientName}`);
    setArrivalForm({ patientName: "", patientId: "", severity: "Urgent", complaint: "", vitals: "" });
    setShowArrival(false);
    notify("Emergency arrival added to the tracker.");
  };

  const disposition = (record, action) => {
    const status = action === "Admit" ? "Admitted" : action === "Transfer" ? "Transferred" : "Discharged";
    updateCase(record.id, { disposition: status }, `${status} emergency case ${record.id}`);
    notify(`${record.patientName}: ${status.toLowerCase()}.`);
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="URGENT CARE" title="Emergency & urgent care" description="Track urgent arrivals, severity, immediate care notes, and patient disposition." action={<Button onClick={() => setShowArrival(true)}>＋ Record arrival</Button>} />
      <StatGrid stats={[
        { label: "Active arrivals", value: activeCases.length, icon: "!", tone: "red", detail: "Awaiting decision or under care" },
        { label: "Emergency severity", value: data.emergencyCases.filter((item) => item.severity === "Emergency" && activeCases.some((active) => active.id === item.id)).length, icon: "⚑", tone: "red", detail: "Immediate attention" },
        { label: "Urgent cases", value: data.emergencyCases.filter((item) => item.severity === "Urgent" && activeCases.some((active) => active.id === item.id)).length, icon: "↗", tone: "amber", detail: "Priority review" },
        { label: "Disposition complete", value: data.emergencyCases.length - activeCases.length, icon: "✓", tone: "green", detail: "Admitted, transferred, or discharged" },
      ]} />
      <Card title="Urgent arrivals tracker" subtitle="Update severity and select a disposition when the care team decides." action={<SearchInput value={query} onChange={setQuery} placeholder="Search patient or complaint" />}>
        <DataTable columns={[
          { key: "patient", label: "Patient", render: (row) => <div className="person-cell"><span className="avatar emergency-avatar">{row.patientName.slice(0, 1)}</span><div><strong>{row.patientName}</strong><small>{row.patientId} · Arrived {row.arrival}</small></div></div> },
          { key: "severity", label: "Severity", render: (row) => <Status>{row.severity}</Status> },
          { key: "complaint", label: "Chief complaint" },
          { key: "vitals", label: "Rapid vitals" },
          { key: "disposition", label: "Disposition", render: (row) => <Status>{row.disposition}</Status> },
          { key: "actions", label: "Actions", render: (row) => <button type="button" className="link-button" onClick={() => setSelected(row)}>Care & disposition</button> },
        ]} rows={cases} />
      </Card>
      <div className="emergency-protocol"><span className="emergency-protocol-icon">!</span><div><strong>Emergency escalation</strong><p>Use established clinic protocols and contact emergency services as appropriate. This demo tracker does not provide clinical guidance.</p></div><Status tone="red">Demo workflow</Status></div>
      {selected && <Modal title={`Urgent care · ${selected.patientName}`} description={`${selected.id} · ${selected.complaint}`} onClose={() => setSelected(null)} size="modal-wide"><div className="emergency-vitals-banner"><span>RAPID VITALS</span><strong>{selected.vitals}</strong><Status>{selected.severity}</Status></div>
        <label className="form-field"><span>Immediate care notes</span><textarea rows="4" value={selected.note || ""} onChange={(event) => setSelected({ ...selected, note: event.target.value })} placeholder="Document actions taken and handoff details." /></label>
        <div className="form-grid-two"><Field label="Severity" value={selected.severity} options={["Routine", "Urgent", "Emergency"]} onChange={(value) => setSelected({ ...selected, severity: value })} /><Field label="Disposition status" value={selected.disposition} options={["Awaiting decision", "Under care", "Admitted", "Transferred", "Discharged"]} onChange={(value) => setSelected({ ...selected, disposition: value })} /></div>
        <div className="form-actions emergency-actions"><Button type="button" variant="secondary" onClick={() => { updateCase(selected.id, { note: selected.note, severity: selected.severity, disposition: selected.disposition }, `Updated care notes for ${selected.patientName}`); setSelected(null); notify("Care notes saved."); }}>Save care notes</Button><Button type="button" variant="secondary" onClick={() => { disposition(selected, "Transfer"); setSelected(null); }}>Transfer</Button><Button type="button" variant="secondary" onClick={() => { disposition(selected, "Admit"); setSelected(null); }}>Admit</Button><Button type="button" variant="danger" onClick={() => { disposition(selected, "Discharge"); setSelected(null); }}>Discharge</Button></div>
      </Modal>}
      {showArrival && <Modal title="Record urgent arrival" description="Add an existing patient or visitor to the care tracker." onClose={() => setShowArrival(false)}><form className="modal-form" onSubmit={addArrival}>
        <Field label="Registered patient (optional)" value={arrivalForm.patientId} options={[{ value: "", label: "Visitor / not registered" }, ...data.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={(value) => setArrivalForm({ ...arrivalForm, patientId: value })} />
        {!arrivalForm.patientId && <Field label="Visitor name" value={arrivalForm.patientName} onChange={(value) => setArrivalForm({ ...arrivalForm, patientName: value })} required />}
        <Field label="Severity" value={arrivalForm.severity} options={["Urgent", "Emergency"]} onChange={(value) => setArrivalForm({ ...arrivalForm, severity: value })} />
        <Field label="Chief complaint" value={arrivalForm.complaint} onChange={(value) => setArrivalForm({ ...arrivalForm, complaint: value })} required />
        <Field label="Rapid vitals (if available)" value={arrivalForm.vitals} onChange={(value) => setArrivalForm({ ...arrivalForm, vitals: value })} placeholder="e.g. BP 120/80 · HR 88 · SpO₂ 98%" />
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowArrival(false)}>Cancel</Button><Button type="submit">Add arrival</Button></div>
      </form></Modal>}
    </div>
  );
}
