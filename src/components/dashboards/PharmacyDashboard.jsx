import { useMemo, useState } from "react";
import { Button, Card, DataTable, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

export default function PharmacyDashboard({ data, onUpdate, notify }) {
  const [query, setQuery] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const lowStock = data.inventory.filter((item) => item.stock <= item.lowStock);
  const inventory = useMemo(() => data.inventory.filter((item) => {
    const matchesSearch = `${item.name} ${item.category} ${item.batch}`.toLowerCase().includes(query.toLowerCase());
    return matchesSearch && (!lowStockOnly || item.stock <= item.lowStock);
  }), [data.inventory, query, lowStockOnly]);

  const dispense = (prescription) => {
    if (prescription.status !== "Pending") {
      notify("This prescription has already been dispensed.", "error");
      return;
    }
    const medication = data.inventory.find((item) => item.name.toLowerCase() === prescription.medication.toLowerCase());
    if (!medication) {
      notify(`No inventory item matches ${prescription.medication}. Update the stock list before dispensing.`, "error");
      return;
    }
    if (medication.stock < prescription.quantity) {
      notify(`Insufficient stock: ${medication.stock} ${medication.unit} available, ${prescription.quantity} required.`, "error");
      return;
    }
    onUpdate((current) => ({
      ...current,
      inventory: current.inventory.map((item) => item.id === medication.id ? { ...item, stock: item.stock - prescription.quantity } : item),
      prescriptions: current.prescriptions.map((item) => item.id === prescription.id ? { ...item, status: "Dispensed", dispensedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) } : item),
    }), `Dispensed ${prescription.medication} for ${prescription.patientName}`);
    notify(`${prescription.medication} dispensed. Stock updated.`);
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="MEDICATION SERVICES" title="Pharmacy & dispensing" description="Review prescriptions, check stock levels, and dispense available medication." action={<button type="button" className={`filter-chip-button${lowStockOnly ? " selected" : ""}`} onClick={() => setLowStockOnly((enabled) => !enabled)}>{lowStockOnly ? "✓ Showing low stock" : `⚠ ${lowStock.length} low-stock alerts`}</button>} />
      <StatGrid stats={[
        { label: "Pending prescriptions", value: data.prescriptions.filter((rx) => rx.status === "Pending").length, icon: "▤", tone: "amber", detail: "Waiting to be dispensed" },
        { label: "Dispensed today", value: data.prescriptions.filter((rx) => rx.status === "Dispensed").length, icon: "✓", tone: "green", detail: "Completed items" },
        { label: "Inventory items", value: data.inventory.length, icon: "▦", tone: "blue", detail: "Tracked medicine batches" },
        { label: "Low stock", value: lowStock.length, icon: "!", tone: "red", detail: "At or below reorder level" },
      ]} />
      <Card title="Prescription queue" subtitle="Dispensing deducts the prescribed quantity from matching available stock.">
        <DataTable columns={[
          { key: "patient", label: "Patient", render: (rx) => <div className="person-cell"><span className="avatar">{rx.patientName.slice(0, 1)}</span><div><strong>{rx.patientName}</strong><small>{rx.patientId} · {rx.id}</small></div></div> },
          { key: "medication", label: "Medication" },
          { key: "instructions", label: "Instructions" },
          { key: "quantity", label: "Qty" },
          { key: "status", label: "Status", render: (rx) => <Status>{rx.status}</Status> },
          { key: "actions", label: "Action", render: (rx) => <Button variant={rx.status === "Pending" ? "primary" : "secondary"} className="table-button" disabled={rx.status !== "Pending"} onClick={() => dispense(rx)}>{rx.status === "Pending" ? "Dispense" : "Dispensed"}</Button> },
        ]} rows={data.prescriptions} />
      </Card>
      <Card title="Medicine inventory" subtitle="Batch, expiry, stock levels, and reorder thresholds." action={<div className="table-toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Search medicine or batch" /><button type="button" className={`filter-chip-button${lowStockOnly ? " selected" : ""}`} onClick={() => setLowStockOnly((enabled) => !enabled)}>Low stock only</button></div>}>
        <DataTable columns={[
          { key: "name", label: "Medicine", render: (item) => <div className="medicine-cell"><span className="medicine-icon">✚</span><div><strong>{item.name}</strong><small>{item.category}</small></div></div> },
          { key: "stock", label: "Available stock", render: (item) => <span className={item.stock <= item.lowStock ? "stock-low" : "stock-normal"}><strong>{item.stock}</strong> {item.unit}</span> },
          { key: "lowStock", label: "Reorder at" },
          { key: "batch", label: "Batch no." },
          { key: "expiresOn", label: "Expiry date" },
          { key: "status", label: "Inventory", render: (item) => <Status>{item.stock <= item.lowStock ? "Low stock" : "In stock"}</Status> },
        ]} rows={inventory} />
      </Card>
      {lowStock.length > 0 && <div className="inline-alert"><span>!</span><div><strong>Stock attention required</strong><p>{lowStock.map((item) => item.name).join(", ")} {lowStock.length === 1 ? "is" : "are"} at or below the reorder threshold.</p></div><Button variant="secondary" onClick={() => setLowStockOnly(true)}>Review low stock</Button></div>}
    </div>
  );
}
