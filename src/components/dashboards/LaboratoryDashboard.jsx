import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

export default function LaboratoryDashboard({ data, onUpdate, notify }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState("");
  const [reportMode, setReportMode] = useState(false);

  const orders = useMemo(() => data.labOrders.filter((order) => {
    const matchesText = `${order.patientName} ${order.patientId} ${order.test}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (statusFilter === "All statuses" || order.status === statusFilter);
  }), [data.labOrders, query, statusFilter]);

  const updateStatus = (order, status) => {
    onUpdate((current) => ({ ...current, labOrders: current.labOrders.map((item) => item.id === order.id ? { ...item, status } : item) }), `Updated lab order ${order.id} to ${status}`);
    notify(`${order.test}: ${status}.`);
  };

  const saveResult = (event) => {
    event.preventDefault();
    onUpdate((current) => ({ ...current, labOrders: current.labOrders.map((item) => item.id === selected.id ? { ...item, result: result.trim(), status: "Completed" } : item) }), `Entered result for ${selected.test} · ${selected.patientName}`);
    notify("Lab result saved and marked completed.");
    setSelected(null);
  };

  const printReport = (order) => {
    setSelected(order);
    setResult(order.result || "");
    setReportMode(true);
    window.setTimeout(() => {
      document.body.classList.add("print-clinic-report");
      window.addEventListener("afterprint", () => document.body.classList.remove("print-clinic-report"), { once: true });
      window.print();
    }, 100);
  };

  const openResult = (order) => {
    setSelected(order);
    setResult(order.result || "");
    setReportMode(false);
  };

  const columns = [
    { key: "patient", label: "Patient", render: (row) => <div className="person-cell"><span className="avatar">{row.patientName.slice(0, 1)}</span><div><strong>{row.patientName}</strong><small>{row.patientId}</small></div></div> },
    { key: "test", label: "Investigation" },
    { key: "orderedBy", label: "Ordered by" },
    { key: "orderedAt", label: "Ordered" },
    { key: "status", label: "Sample status", render: (row) => <Status>{row.status}</Status> },
    { key: "actions", label: "Actions", render: (row) => <div className="table-actions"><button type="button" className="link-button" onClick={() => row.status === "Processing" ? openResult(row) : updateStatus(row, row.status === "Pending" ? "Sample Collected" : row.status === "Sample Collected" ? "Processing" : "Processing")}>{row.status === "Pending" ? "Collect sample" : row.status === "Sample Collected" ? "Start processing" : row.status === "Processing" ? "Enter result" : "Reopen"}</button><button type="button" className="link-button" onClick={() => row.status === "Completed" ? (setSelected(row), setResult(row.result || ""), setReportMode(true)) : openResult(row)}>{row.status === "Completed" ? "View report" : "Result entry"}</button></div> },
  ];

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="DIAGNOSTIC SERVICES" title="Laboratory & diagnostics" description="Track incoming orders, update sample progress, and document results." action={<Button variant="secondary" onClick={() => { const completed = data.labOrders.find((order) => order.status === "Completed"); if (completed) printReport(completed); else notify("Complete a test before printing a report.", "error"); }}>▤ Print latest report</Button>} />
      <StatGrid stats={[
        { label: "Incoming orders", value: data.labOrders.length, icon: "⌕", detail: "All current investigations" },
        { label: "Awaiting collection", value: data.labOrders.filter((order) => order.status === "Pending").length, icon: "◷", tone: "amber", detail: "Samples to collect" },
        { label: "Processing", value: data.labOrders.filter((order) => order.status === "Processing" || order.status === "Sample Collected").length, icon: "◉", tone: "blue", detail: "Active lab workflow" },
        { label: "Completed", value: data.labOrders.filter((order) => order.status === "Completed").length, icon: "✓", tone: "green", detail: "Results documented" },
      ]} />
      <Card title="Incoming laboratory orders" subtitle="Move each order through collection, processing, and result entry." action={<div className="table-toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Search patient or test" /><select className="select-control" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Pending</option><option>Sample Collected</option><option>Processing</option><option>Completed</option></select></div>}>
        <DataTable columns={columns} rows={orders} />
      </Card>
      <div className="lab-process-strip"><div><span className="process-step-count">01</span><strong>Collect</strong><small>Verify patient and sample</small></div><span className="process-connector" /><div><span className="process-step-count">02</span><strong>Process</strong><small>Run requested investigation</small></div><span className="process-connector" /><div><span className="process-step-count">03</span><strong>Report</strong><small>Record and share result</small></div></div>
      {selected && <Modal title={reportMode ? `Lab report · ${selected.patientName}` : `Lab result · ${selected.patientName}`} description={`${selected.test} · ${selected.id}`} onClose={() => setSelected(null)}>{reportMode
        ? <div className="lab-report-print"><div className="lab-report-brand"><span className="brand-mark brand-mark-small">MAU</span><div><strong>Mekdela Amba University Clinic</strong><span>Laboratory & diagnostics · Local demo report</span></div></div><div className="record-detail-grid"><div><span>Patient</span><strong>{selected.patientName} · {selected.patientId}</strong></div><div><span>Investigation</span><strong>{selected.test}</strong></div><div><span>Order ID</span><strong>{selected.id}</strong></div><div><span>Ordered by</span><strong>{selected.orderedBy}</strong></div><div><span>Order time</span><strong>{selected.orderedAt}</strong></div><div><span>Status</span><strong>{selected.status}</strong></div></div><div className="record-notes"><span>Result / interpretation</span><p>{selected.result || "Result not entered."}</p></div><p className="form-note">Synthetic demo report only. Not a verified clinical laboratory result.</p><div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Close</Button><Button type="button" onClick={() => printReport(selected)}>Print report</Button></div></div>
        : <form className="modal-form" onSubmit={saveResult}><div className="clinical-context"><strong>Patient</strong><span>{selected.patientName} · {selected.patientId} · Ordered by {selected.orderedBy}</span></div><Field label="Result / interpretation" as="textarea" value={result} onChange={setResult} required placeholder="Enter findings, units, and reference information as applicable." /><p className="form-note">This local demo report is not a clinical interpretation or a substitute for verified lab systems.</p><div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Cancel</Button><Button type="submit">Save result</Button></div></form>}
      </Modal>}
    </div>
  );
}
