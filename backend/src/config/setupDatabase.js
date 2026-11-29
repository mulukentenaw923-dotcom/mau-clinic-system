import { connectDatabase, disconnectDatabase } from './db.js';
import { loadEnvironment } from './loadEnvironment.js';
import { seedInitialAdmin } from './seedAdmin.js';
import { ContactMessage } from '../models/contactMessageModel.js';
import { Inventory } from '../models/medicineModel.js';
import { MedicalRecord } from '../models/medicalRecordModel.js';
import { Patient } from '../models/patientModel.js';
import { QueueEntry } from '../models/queueEntryModel.js';
import { User } from '../models/userModel.js';
import { Counter } from '../models/counterModel.js';

loadEnvironment();

try {
  await connectDatabase();
  await Promise.all([User, Patient, MedicalRecord, Inventory, QueueEntry, Counter, ContactMessage].map((model) => model.createIndexes()));
  console.log('MongoDB indexes are ready.');

  await seedInitialAdmin();
} catch (error) {
  console.error('Could not set up MongoDB indexes.', error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
