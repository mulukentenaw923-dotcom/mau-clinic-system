import { useMemo, useState } from "react";
import { Button, Card, DataTable, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

function downloadCsv(filename, records) {
  const keys = ["id", "patientName", "patientId", "date", "department", "diagnosis", "doctor", "status", "notes"];
  const escapeCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const lines = [keys.join(","), ...records.map((record) => keys.map((key) => escapeCell(record[key])).join(","))];
  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function RecordsDashboard({ data, notify }) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [diagnosis, setDiagnosis] = useState("All diagnoses");
  const [selected, setSelected] = useState(null);
  const diagnoses = [...new Set(data.visits.map((visit) => visit.diagnosis))];
  const departments = [...new Set(data.visits.map((visit) => visit.department))];
  const records = useMemo(() => data.visits.filter((visit) => {
    const textMatch = `${visit.patientName} ${visit.patientId} ${visit.diagnosis} ${visit.doctor}`.toLowerCase().includes(query.toLowerCase());
    const departmentMatch = department === "All departments" || visit.department === department;
    const diagnosisMatch = diagnosis === "All diagnoses" || visit.diagnosis === diagnosis;
    return textMatch && departmentMatch && diagnosisMatch;
  }), [data.visits, query, department, diagnosis]);

  const printRecord = () => {
    document.body.classList.add("print-clinic-report");
    window.addEventListener("afterprint", () => document.body.classList.remove("print-clinic-report"), { once: true });
    window.print();
  };

  const exportReport = () => {
    if (!records.length) {
      notify("No matching records to export.", "error");
      return;
    }
    downloadCsv("mau-clinic-visit-summary.csv", records);
    notify(`${records.length} visit record${records.length === 1 ? "" : "s"} exported as CSV.`);
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="HEALTH INFORMATION" title="Medical records & reports" description="Search visit history and prepare a filtered synthetic summary for review." action={<div className="header-button-group"><Button variant="secondary" onClick={() => window.print()}>▤ Print summary</Button><Button onClick={exportReport}>↓ Export CSV</Button></div>} />
      <StatGrid stats={[
        { label: "Visit records", value: data.visits.length, icon: "▣", detail: "Synthetic demo archive" },
        { label: "Unique patients", value: new Set(data.visits.map((visit) => visit.patientId)).size, icon: "♙", tone: "blue", detail: "Across recorded visits" },
        { label: "Departments", value: departments.length, icon: "▦", tone: "teal", detail: "Represented in archive" },
        { label: "Completed visits", value: data.visits.filter((visit) => visit.status === "Completed").length, icon: "✓", tone: "green", detail: "Closed encounters" },
      ]} />
      <Card title="Visit history archive" subtitle={`${records.length} matching records`} action={<div className="table-toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Search patient, diagnosis, clinician" /><select className="select-control" value={department} onChange={(event) => setDepartment(event.target.value)}><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><select className="select-control" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)}><option>All diagnoses</option>{diagnoses.map((item) => <option key={item}>{item}</option>)}</select></div>}>
        <DataTable columns={[
          { key: "patient", label: "Patient", render: (visit) => <button type="button" className="patient-record-link" onClick={() => setSelected(visit)}><span className="avatar">{visit.patientName.slice(0, 1)}</span><span><strong>{visit.patientName}</strong><small>{visit.patientId}</small></span></button> },
          { key: "date", label: "Visit date" },
          { key: "department", label: "Department" },
          { key: "diagnosis", label: "Diagnosis" },
          { key: "doctor", label: "Clinician" },
          { key: "status", label: "Status", render: (visit) => <Status>{visit.status}</Status> },
          { key: "actions", label: "", render: (visit) => <button type="button" className="link-button" onClick={() => setSelected(visit)}>View record</button> },
        ]} rows={records} />
      </Card>
      <div className="records-note"><span>i</span><p>All records displayed in this workspace are synthetic demo data saved locally in your browser. Do not enter real patient information.</p></div>
      {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="record-title"><div className="modal-heading"><div><p className="eyebrow">MEDICAL RECORD</p><h2 id="record-title">{selected.patientName}</h2><p>{selected.patientId} · Visit {selected.id}</p></div><button type="button" className="modal-close" onClick={() => setSelected(null)} aria-label="Close record">×</button></div><div className="record-detail-grid"><div><span>Visit date</span><strong>{selected.date}</strong></div><div><span>Department</span><strong>{selected.department}</strong></div><div><span>Diagnosis</span><strong>{selected.diagnosis}</strong></div><div><span>Clinician</span><strong>{selected.doctor}</strong></div></div><div className="record-notes"><span>Clinical notes</span><p>{selected.notes || "No notes recorded."}</p></div><div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Close</Button><Button type="button" onClick={printRecord}>Print record</Button></div></section></div>}
    </div>
  );
}
