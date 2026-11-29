export const dashboardItems = [
  { id: "admin", label: "System Admin", shortLabel: "Admin", icon: "⚙" },
  { id: "director", label: "Clinic Director", shortLabel: "Director", icon: "▥" },
  { id: "reception", label: "Patient Registration", shortLabel: "Reception", icon: "＋" },
  { id: "triage", label: "Appointments & Triage", shortLabel: "Triage", icon: "◷" },
  { id: "doctor", label: "Doctor Consultation", shortLabel: "Doctor", icon: "✚" },
  { id: "nursing", label: "Nursing & Observation", shortLabel: "Nursing", icon: "♡" },
  { id: "laboratory", label: "Laboratory & Diagnostics", shortLabel: "Laboratory", icon: "⌕" },
  { id: "pharmacy", label: "Pharmacy & Dispensing", shortLabel: "Pharmacy", icon: "▤" },
  { id: "emergency", label: "Emergency & Urgent Care", shortLabel: "Emergency", icon: "!" },
  { id: "records", label: "Medical Records", shortLabel: "Records", icon: "▣" },
  { id: "portal", label: "Student & Staff Portal", shortLabel: "Patient portal", icon: "◎" },
];

const relativeDate = (daysFromToday) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
};

export const initialClinicData = {
  patients: [
    { id: "PT-1001", name: "Abebe Bekele", category: "Student", mauId: "MAU/2023/0184", department: "Computer Science", phone: "0911 234 567", emergencyContact: "Martha Bekele · 0912 111 222", checkedIn: true, queueNumber: "Q-014", createdAt: "2025-03-08" },
    { id: "PT-1002", name: "Hana Tadesse", category: "Staff", mauId: "EMP-042", department: "Nursing", phone: "0922 333 444", emergencyContact: "Dawit Tadesse · 0911 555 666", checkedIn: true, queueNumber: "Q-015", createdAt: "2025-03-08" },
    { id: "PT-1003", name: "Samuel Girma", category: "Student", mauId: "MAU/2022/0917", department: "Public Health", phone: "0933 444 555", emergencyContact: "Selam Girma · 0912 777 888", checkedIn: false, queueNumber: "—", createdAt: "2025-03-07" },
    { id: "PT-1004", name: "Liya Mekonnen", category: "Visitor", mauId: "VIS-2025-031", department: "Administration", phone: "0911 777 888", emergencyContact: "Mekonnen W. · 0922 100 200", checkedIn: false, queueNumber: "—", createdAt: "2025-03-06" },
    { id: "PT-1005", name: "Dawit Alemu", category: "Student", mauId: "MAU/2021/0712", department: "Agriculture", phone: "0944 555 666", emergencyContact: "Aster Alemu · 0911 222 999", checkedIn: false, queueNumber: "—", createdAt: "2025-03-05" },
  ],
  appointments: [
    { id: "AP-0241", patientId: "PT-1001", patientName: "Abebe Bekele", time: "09:15", type: "Walk-in", priority: "Urgent", status: "Waiting", doctor: "Dr. Meron", room: "Room 02", waitMinutes: 22, chiefComplaint: "Persistent headache", vitals: { bp: "128/82", temp: "37.2", pulse: "84", spo2: "98", weight: "67" } },
    { id: "AP-0242", patientId: "PT-1002", patientName: "Hana Tadesse", time: "09:30", type: "Scheduled", priority: "Routine", status: "In consultation", doctor: "Dr. Dawit", room: "Room 01", waitMinutes: 14, chiefComplaint: "Follow-up visit", vitals: { bp: "116/76", temp: "36.8", pulse: "72", spo2: "99", weight: "61" } },
    { id: "AP-0243", patientId: "PT-1003", patientName: "Samuel Girma", time: "09:45", type: "Walk-in", priority: "Emergency", status: "Waiting", doctor: "Unassigned", room: "Triage bay", waitMinutes: 9, chiefComplaint: "Shortness of breath", vitals: { bp: "142/94", temp: "37.8", pulse: "112", spo2: "91", weight: "74" } },
    { id: "AP-0244", patientId: "PT-1005", patientName: "Dawit Alemu", time: "10:00", type: "Scheduled", priority: "Routine", status: "Waiting", doctor: "Dr. Meron", room: "Room 02", waitMinutes: 27, chiefComplaint: "Seasonal allergy", vitals: { bp: "120/80", temp: "36.7", pulse: "76", spo2: "99", weight: "70" } },
  ],
  visits: [
    { id: "VS-0501", patientId: "PT-1001", patientName: "Abebe Bekele", date: "2025-03-08", department: "General Medicine", diagnosis: "Tension headache", doctor: "Dr. Meron", status: "In progress", notes: "Headache for two days, no red-flag symptoms." },
    { id: "VS-0498", patientId: "PT-1002", patientName: "Hana Tadesse", date: "2025-03-08", department: "General Medicine", diagnosis: "Routine follow-up", doctor: "Dr. Dawit", status: "In progress", notes: "Reviewing previous treatment." },
    { id: "VS-0487", patientId: "PT-1003", patientName: "Samuel Girma", date: "2025-03-07", department: "Emergency", diagnosis: "Acute respiratory symptoms", doctor: "Dr. Meron", status: "Completed", notes: "Returned for follow-up if symptoms worsen." },
    { id: "VS-0472", patientId: "PT-1005", patientName: "Dawit Alemu", date: "2025-03-05", department: "General Medicine", diagnosis: "Allergic rhinitis", doctor: "Dr. Dawit", status: "Completed", notes: "Symptoms improving with treatment." },
  ],
  staff: [
    { id: "ST-001", name: "Muluwork Tadesse", email: "mulu@gmail.com", role: "System Administrator", unit: "Administration", active: true },
    { id: "ST-002", name: "Meron Bekele", email: "meron.bekele@mau.edu.et", role: "Physician", unit: "General Medicine", active: true },
    { id: "ST-003", name: "Dawit Alemu", email: "dawit.alemu@mau.edu.et", role: "Nurse", unit: "Nursing", active: true },
    { id: "ST-004", name: "Selam Tesfaye", email: "selam.tesfaye@mau.edu.et", role: "Receptionist", unit: "Reception", active: false },
  ],
  units: ["Administration", "Emergency", "General Medicine", "Laboratory", "Nursing", "Pharmacy", "Reception"],
  roles: [
    { name: "System Administrator", permissions: "All modules", users: 1 },
    { name: "Physician", permissions: "Consultations, records, lab orders", users: 2 },
    { name: "Nurse", permissions: "Triage, nursing, observations", users: 4 },
    { name: "Receptionist", permissions: "Registration, appointments", users: 3 },
    { name: "Patient", permissions: "Own portal and appointments", users: 0 },
  ],
  auditLogs: [
    { id: "AU-001", time: "09:02", actor: "Muluwork Tadesse", action: "Signed in to the clinic workspace", target: "System" },
    { id: "AU-002", time: "08:57", actor: "Dawit Alemu", action: "Updated observation vital signs", target: "PT-1002" },
    { id: "AU-003", time: "08:41", actor: "Meron Bekele", action: "Opened a consultation", target: "PT-1001" },
  ],
  settings: { clinicName: "Mekdela Amba University Clinic", openTime: "08:00", closeTime: "17:00", appointmentDuration: 20, portalEnabled: true },
  notices: [
    { id: "NT-01", title: "Annual health screening", detail: "Staff screening is available at the clinic this week.", tone: "teal" },
    { id: "NT-02", title: "Laboratory hours", detail: "Sample collection closes at 4:30 PM.", tone: "amber" },
  ],
  nurseTasks: [
    { id: "NTK-01", patientName: "Hana Tadesse", task: "Record follow-up vital signs", due: "09:30", done: false },
    { id: "NTK-02", patientName: "Abebe Bekele", task: "Review pain assessment", due: "09:45", done: true },
    { id: "NTK-03", patientName: "Samuel Girma", task: "Repeat SpO₂ after observation", due: "10:00", done: false },
  ],
  vitalLog: [
    { id: "VT-010", patientName: "Hana Tadesse", patientId: "PT-1002", time: "09:01", bp: "116/76", temp: "36.8", pulse: "72", spo2: "99", weight: "61" },
    { id: "VT-009", patientName: "Abebe Bekele", patientId: "PT-1001", time: "08:48", bp: "128/82", temp: "37.2", pulse: "84", spo2: "98", weight: "67" },
  ],
  observationBeds: [
    { id: "OBS-01", label: "Bay 1", patient: "Samuel Girma", status: "Occupied" },
    { id: "OBS-02", label: "Bay 2", patient: "—", status: "Available" },
    { id: "OBS-03", label: "Bed 1", patient: "—", status: "Available" },
    { id: "OBS-04", label: "Bed 2", patient: "Hana Tadesse", status: "Occupied" },
  ],
  labOrders: [
    { id: "LAB-081", patientName: "Abebe Bekele", patientId: "PT-1001", test: "Complete blood count", orderedBy: "Dr. Meron", orderedAt: "09:12", status: "Pending", result: "" },
    { id: "LAB-082", patientName: "Samuel Girma", patientId: "PT-1003", test: "Random blood glucose", orderedBy: "Dr. Meron", orderedAt: "09:20", status: "Sample Collected", result: "" },
    { id: "LAB-083", patientName: "Hana Tadesse", patientId: "PT-1002", test: "Urinalysis", orderedBy: "Dr. Dawit", orderedAt: "09:26", status: "Processing", result: "" },
  ],
  inventory: [
    { id: "MED-001", name: "Paracetamol 500 mg", category: "Analgesic", stock: 240, lowStock: 50, batch: "PCM-2409A", expiresOn: "2026-09-30", unit: "tablets" },
    { id: "MED-002", name: "Amoxicillin 500 mg", category: "Antibiotic", stock: 36, lowStock: 40, batch: "AMX-2411B", expiresOn: "2026-11-30", unit: "capsules" },
    { id: "MED-003", name: "Cetirizine 10 mg", category: "Antihistamine", stock: 128, lowStock: 30, batch: "CTZ-2501C", expiresOn: "2027-01-31", unit: "tablets" },
    { id: "MED-004", name: "Oral rehydration salts", category: "Rehydration", stock: 19, lowStock: 25, batch: "ORS-2412D", expiresOn: "2026-12-31", unit: "sachets" },
  ],
  prescriptions: [
    { id: "RX-031", patientName: "Abebe Bekele", patientId: "PT-1001", medication: "Paracetamol 500 mg", quantity: 12, instructions: "Take one tablet every 8 hours as needed.", status: "Pending" },
    { id: "RX-032", patientName: "Dawit Alemu", patientId: "PT-1005", medication: "Cetirizine 10 mg", quantity: 10, instructions: "Take one tablet once daily.", status: "Pending" },
  ],
  emergencyCases: [
    { id: "ER-014", patientName: "Samuel Girma", patientId: "PT-1003", severity: "Emergency", arrival: "09:18", complaint: "Difficulty breathing", vitals: "BP 142/94 · HR 112 · SpO₂ 91%", note: "", disposition: "Awaiting decision" },
    { id: "ER-015", patientName: "Liya Mekonnen", patientId: "PT-1004", severity: "Urgent", arrival: "08:52", complaint: "Deep cut to hand", vitals: "BP 124/80 · HR 92 · SpO₂ 99%", note: "Wound assessment in progress.", disposition: "Awaiting decision" },
  ],
  portalAppointments: [
    { id: "PA-101", patientName: "Abebe Bekele", date: relativeDate(3), time: "10:20", department: "General Medicine", status: "Upcoming" },
    { id: "PA-099", patientName: "Abebe Bekele", date: relativeDate(-6), time: "09:00", department: "General Medicine", status: "Completed" },
  ],
};

export function createInitialClinicData() {
  return JSON.parse(JSON.stringify(initialClinicData));
}
