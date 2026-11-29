import { useMemo, useState } from "react";
import { Button, Card, Field, Modal, PageHeader, Progress, StatGrid, Status } from "./DashboardPrimitives";

export default function DirectorDashboard({ data, onUpdate, notify }) {
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [notice, setNotice] = useState({ title: "", detail: "" });
  const waiting = data.appointments.filter((item) => item.status === "Waiting");
  const completedVisits = data.visits.filter((visit) => visit.status === "Completed").length;
  const averageWait = waiting.length
    ? `${Math.round(waiting.reduce((total, appointment) => total + (appointment.waitMinutes ?? 18), 0) / waiting.length)} min`
    : "—";
  const occupancy = data.observationBeds.filter((bed) => bed.status === "Occupied").length;
  const diagnosisSummary = useMemo(() => {
    const counts = {};
    data.visits.forEach((visit) => { counts[visit.diagnosis] = (counts[visit.diagnosis] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, [data.visits]);

  const addNotice = (event) => {
    event.preventDefault();
    if (!notice.title.trim() || !notice.detail.trim()) return;
    const item = { id: `NT-${Date.now()}`, ...notice, tone: "teal" };
    onUpdate((current) => ({ ...current, notices: [item, ...current.notices] }), `Published clinic notice ${notice.title}`);
    setNotice({ title: "", detail: "" });
    setShowNoticeForm(false);
    notify("Clinic notice published.");
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="LEADERSHIP OVERVIEW" title="Clinic director dashboard" description="A live snapshot of today's clinic operations and service capacity." action={<Button onClick={() => setShowNoticeForm(true)}>＋ Publish notice</Button>} />
      <StatGrid stats={[
        { label: "Patient visits today", value: data.appointments.filter((appointment) => appointment.status !== "Cancelled").length, icon: "♙", trend: "+12%", detail: `${completedVisits} visits completed · ${waiting.length} waiting` },
        { label: "Average wait time", value: averageWait, icon: "◷", tone: "blue", detail: "Across active triage queue" },
        { label: "Observation utilization", value: `${occupancy}/${data.observationBeds.length}`, icon: "▣", tone: "amber", detail: "Beds and bays in use" },
        { label: "Completed visits", value: completedVisits, icon: "✓", tone: "green", detail: "Today's completed records" },
      ]} />
      <div className="content-grid two-column">
        <Card title="Department performance" subtitle="Current workflow volume by service area.">
          <div className="metric-list">
            {[
              ["General Medicine", data.appointments.length + 2, 14, "teal"],
              ["Nursing & Observation", data.nurseTasks.filter((task) => !task.done).length + occupancy, 10, "blue"],
              ["Laboratory", data.labOrders.filter((order) => order.status !== "Completed").length, 8, "amber"],
              ["Pharmacy", data.prescriptions.filter((rx) => rx.status === "Pending").length, 10, "purple"],
            ].map(([name, value, max, tone]) => <Progress key={name} label={name} value={value} max={max} tone={tone} />)}
          </div>
          <div className="department-footer"><span>Queue health</span><Status>Operational</Status></div>
        </Card>
        <Card title="Top diagnoses" subtitle="Based on recorded clinic visits.">
          <div className="diagnosis-list">
            {diagnosisSummary.map(([diagnosis, count], index) => <div className="diagnosis-row" key={diagnosis}><span className="diagnosis-rank">0{index + 1}</span><strong>{diagnosis}</strong><span className="diagnosis-count">{count} visit{count === 1 ? "" : "s"}</span></div>)}
          </div>
          <div className="insight-callout"><span>✦</span><p>Use this summary to coordinate staffing and patient flow across clinic units.</p></div>
        </Card>
      </div>
      <Card title="Clinic notices" subtitle="Announcements visible to clinic staff and the patient portal." action={<span className="count-chip">{data.notices.length} active</span>}>
        <div className="notice-grid">{data.notices.map((item) => <article className={`notice-card notice-${item.tone || "teal"}`} key={item.id}><div className="notice-symbol">◈</div><div className="notice-copy"><strong>{item.title}</strong><p>{item.detail}</p></div><button type="button" className="icon-text-button" onClick={() => { onUpdate((current) => ({ ...current, notices: current.notices.filter((entry) => entry.id !== item.id) }), `Removed clinic notice ${item.title}`); notify("Notice removed."); }} aria-label={`Remove notice: ${item.title}`}>×</button></article>)}</div>
      </Card>
      {showNoticeForm && <Modal title="Publish clinic notice" description="Add an operational update for the clinic workspace." onClose={() => setShowNoticeForm(false)}><form className="modal-form" onSubmit={addNotice}><Field label="Notice title" value={notice.title} onChange={(value) => setNotice({ ...notice, title: value })} required /><Field label="Message" as="textarea" value={notice.detail} onChange={(value) => setNotice({ ...notice, detail: value })} required /><div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowNoticeForm(false)}>Cancel</Button><Button type="submit">Publish notice</Button></div></form></Modal>}
    </div>
  );
}
