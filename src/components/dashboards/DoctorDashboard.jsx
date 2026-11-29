import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

export default function DoctorDashboard({ data, onUpdate, notify }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [consultation, setConsultation] = useState(null);
  const queue = useMemo(() => data.appointments.filter((item) => item.status !== "Completed" && item.status !== "Cancelled" && `${item.patientName} ${item.chiefComplaint}`.toLowerCase().includes(search.toLowerCase())), [data.appointments, search]);

  const selectPatient = (appointment) => {
    setSelected(appointment);
    setConsultation(null);
  };

  const startConsultation = (appointment) => {
    if (!appointment) return;
    setSelected(appointment);
    const visit = data.visits.find((item) => item.patientId === appointment.patientId && item.status !== "Completed");
    setConsultation({
      chiefComplaint: appointment.chiefComplaint,
      notes: visit?.notes || "",
      diagnosis: visit?.diagnosis === "Routine follow-up" ? "" : visit?.diagnosis || "",
      labTest: "",
      medication: "",
      prescriptionInstructions: "",
      complete: false,
    });
  };

  const saveConsultation = (event) => {
    event.preventDefault();
    const visitId = `VS-${Date.now().toString().slice(-5)}`;
    const labOrder = consultation.labTest.trim()
      ? { id: `LAB-${Date.now().toString().slice(-5)}`, patientName: selected.patientName, patientId: selected.patientId, test: consultation.labTest.trim(), orderedBy: "Current clinician", orderedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), status: "Pending", result: "" }
      : null;
    const prescription = consultation.medication.trim()
      ? { id: `RX-${Date.now().toString().slice(-5)}`, patientName: selected.patientName, patientId: selected.patientId, medication: consultation.medication.trim(), quantity: 1, instructions: consultation.prescriptionInstructions || "As directed by clinician.", status: "Pending" }
      : null;

    onUpdate((current) => {
      const currentVisit = current.visits.find((visit) => visit.patientId === selected.patientId && visit.status !== "Completed");
      const nextVisit = {
        id: currentVisit?.id || visitId,
        patientId: selected.patientId,
        patientName: selected.patientName,
        date: new Date().toISOString().slice(0, 10),
        department: "General Medicine",
        diagnosis: consultation.diagnosis || "Under assessment",
        doctor: selected.doctor === "Unassigned" ? "Current clinician" : selected.doctor,
        status: consultation.complete ? "Completed" : "In progress",
        notes: consultation.notes,
      };
      return {
        ...current,
        appointments: current.appointments.map((appointment) => appointment.id === selected.id ? { ...appointment, status: consultation.complete ? "Completed" : "In consultation" } : appointment),
        visits: currentVisit ? current.visits.map((visit) => visit.id === currentVisit.id ? nextVisit : visit) : [nextVisit, ...current.visits],
        labOrders: labOrder ? [labOrder, ...current.labOrders] : current.labOrders,
        prescriptions: prescription ? [prescription, ...current.prescriptions] : current.prescriptions,
      };
    }, `${consultation.complete ? "Completed" : "Updated"} consultation for ${selected.patientName}`);
    notify(consultation.complete ? "Visit marked completed and saved." : "Consultation notes saved.");
    setSelected(null);
    setConsultation(null);
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="CLINICAL WORKSPACE" title="Doctor consultation" description="Review the active queue, patient observations, and consultation history." action={<span className="availability-pill"><span /> On duty · General Medicine</span>} />
      <StatGrid stats={[
        { label: "Active queue", value: queue.length, icon: "◷", tone: "amber", detail: "Awaiting care or in consultation" },
        { label: "In consultation", value: data.appointments.filter((item) => item.status === "In consultation").length, icon: "✚", tone: "blue", detail: "Currently being seen" },
        { label: "Lab orders today", value: data.labOrders.length, icon: "⌕", detail: "Across active encounters" },
        { label: "Visits completed", value: data.visits.filter((visit) => visit.status === "Completed").length, icon: "✓", tone: "green", detail: "Documented in the record" },
      ]} />
      <div className="content-grid consultation-layout">
        <Card title="Consultation queue" subtitle="Open a patient encounter to document care." action={<SearchInput value={search} onChange={setSearch} placeholder="Search active patients" />}>
          <div className="consultation-queue">{queue.map((appointment) => <button type="button" className={`consultation-patient${selected?.id === appointment.id ? " selected" : ""}`} key={appointment.id} onClick={() => selectPatient(appointment)}><span className="avatar">{appointment.patientName.slice(0, 1)}</span><span className="consultation-patient-copy"><strong>{appointment.patientName}</strong><small>{appointment.id} · {appointment.time}</small><span className="consultation-reason">{appointment.chiefComplaint}</span></span><Status>{appointment.priority}</Status></button>)}</div>
          {!queue.length && <div className="inline-empty">No active patients match this search.</div>}
        </Card>
        <Card title="Clinical snapshot" subtitle={selected ? `${selected.patientName} · ${selected.patientId}` : "Select a patient to review their latest information."}>
          {selected ? <>
            <div className="vitals-strip">{[["BP", selected.vitals.bp], ["TEMP", `${selected.vitals.temp}°C`], ["PULSE", selected.vitals.pulse], ["SpO₂", `${selected.vitals.spo2}%`], ["WEIGHT", `${selected.vitals.weight} kg`]].map(([label, value]) => <div className="vital-tile" key={label}><span>{label}</span><strong>{value || "—"}</strong></div>)}</div>
            <div className="clinical-history"><h3>Recent visit history</h3>{data.visits.filter((visit) => visit.patientId === selected.patientId).slice(0, 3).map((visit) => <div className="history-item" key={visit.id}><div><strong>{visit.diagnosis}</strong><p>{visit.date} · {visit.department}</p></div><Status>{visit.status}</Status></div>)}</div>
            <Button className="full-width-button" onClick={() => startConsultation(selected)}>＋ Open consultation</Button>
          </> : <div className="snapshot-empty"><span>✚</span><strong>Patient information</strong><p>Vitals and previous visit history will appear here.</p></div>}
        </Card>
      </div>
      <Card title="Recent lab orders & prescriptions" subtitle="Items created from consultations appear here immediately." className="recent-orders-card">
        <div className="content-grid two-column"><div><h3 className="subsection-title">Laboratory orders</h3>{data.labOrders.slice(0, 3).map((order) => <div className="compact-record" key={order.id}><div><strong>{order.test}</strong><span>{order.patientName}</span></div><Status>{order.status}</Status></div>)}</div><div><h3 className="subsection-title">Prescriptions</h3>{data.prescriptions.slice(0, 3).map((rx) => <div className="compact-record" key={rx.id}><div><strong>{rx.medication}</strong><span>{rx.patientName}</span></div><Status>{rx.status}</Status></div>)}</div></div>
      </Card>
      {selected && consultation && <Modal title={`Consultation · ${selected.patientName}`} description={`${selected.id} · ${selected.chiefComplaint}`} onClose={() => { setSelected(null); setConsultation(null); }} size="modal-wide"><form className="modal-form" onSubmit={saveConsultation}>
        <div className="clinical-context"><strong>Vitals</strong><span>BP {selected.vitals.bp} · Temp {selected.vitals.temp}°C · Pulse {selected.vitals.pulse} · SpO₂ {selected.vitals.spo2}% · Weight {selected.vitals.weight} kg</span></div>
        <Field label="Chief complaint" value={consultation.chiefComplaint} onChange={(value) => setConsultation({ ...consultation, chiefComplaint: value })} />
        <div className="form-grid-two"><Field label="Diagnosis" value={consultation.diagnosis} onChange={(value) => setConsultation({ ...consultation, diagnosis: value })} placeholder="Enter diagnosis" /><Field label="Laboratory order (optional)" value={consultation.labTest} onChange={(value) => setConsultation({ ...consultation, labTest: value })} placeholder="e.g. Complete blood count" /></div>
        <Field label="Clinical notes" as="textarea" value={consultation.notes} onChange={(value) => setConsultation({ ...consultation, notes: value })} placeholder="Assessment, plan, and follow-up" />
        <div className="form-grid-two"><Field label="E-prescription (optional)" value={consultation.medication} onChange={(value) => setConsultation({ ...consultation, medication: value })} placeholder="Medicine and strength" /><Field label="Prescription instructions" value={consultation.prescriptionInstructions} onChange={(value) => setConsultation({ ...consultation, prescriptionInstructions: value })} placeholder="Dose and instructions" /></div>
        <label className="check-label"><input type="checkbox" checked={consultation.complete} onChange={(event) => setConsultation({ ...consultation, complete: event.target.checked })} /><span>Mark this visit completed</span></label>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => { setSelected(null); setConsultation(null); }}>Cancel</Button><Button type="submit">Save encounter</Button></div>
      </form></Modal>}
    </div>
  );
}
