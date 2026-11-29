import { safeStorage } from "./safeStorage";

const ACCOUNT_KEY = "mau_clinic_accounts_v1";
const SESSION_KEY = "mau_clinic_session_v1";
const REMEMBER_KEY = "mau_clinic_remembered_id";

const demoEmail = (import.meta.env.VITE_DEMO_EMAIL || "mulu@gmail.com").trim().toLowerCase();
const demoUsername = (import.meta.env.VITE_DEMO_USERNAME || "mulu").trim().toLowerCase();
const demoPassword = import.meta.env.VITE_DEMO_PASSWORD || "12345678";

function getCrypto() {
  if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues) {
    throw new Error("Secure browser storage is unavailable. Use a modern browser on localhost.");
  }
  return globalThis.crypto;
}

function toBase64(bytes) {
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
}

async function hashPassword(password, salt) {
  const cryptoApi = getCrypto();
  const key = await cryptoApi.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const digest = await cryptoApi.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
    key,
    256
  );
  return new Uint8Array(digest);
}

function readAccounts() {
  const stored = safeStorage.getItem(ACCOUNT_KEY);
  if (!stored) return [];
  const accounts = JSON.parse(stored);
  if (!Array.isArray(accounts)) {
    throw new Error("Saved demo accounts are invalid. Clear this browser's demo data and try again.");
  }
  return accounts;
}

function safeUser(account) {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    username: account.username,
    role: account.role,
    active: account.active !== false,
    createdAt: account.createdAt,
  };
}

async function makeAccount({ name, email, username, password, role = "Clinic User" }) {
  const salt = getCrypto().getRandomValues(new Uint8Array(16));
  const passwordHash = await hashPassword(password, salt);
  return {
    id: `USR-${getCrypto().randomUUID()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    username: username.trim().toLowerCase(),
    role,
    active: true,
    salt: toBase64(salt),
    passwordHash: toBase64(passwordHash),
    createdAt: new Date().toISOString(),
  };
}

function persistAccounts(accounts) {
  return safeStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
}

export async function initializeDemoAccounts() {
  const accounts = readAccounts();
  if (!demoEmail || !demoPassword) return accounts.map(safeUser);
  if (accounts.some((account) => account.email === demoEmail)) return accounts.map(safeUser);

  const username = demoUsername || demoEmail.split("@")[0];
  const account = await makeAccount({
    name: "Muluwork Tadesse",
    email: demoEmail,
    username,
    password: demoPassword,
    role: "System Administrator",
  });
  const latestAccounts = readAccounts();
  if (!latestAccounts.some((candidate) => candidate.email === demoEmail)) {
    latestAccounts.push(account);
    persistAccounts(latestAccounts);
  }
  return readAccounts().map(safeUser);
}

export function listDemoAccounts() {
  return readAccounts().map(safeUser);
}

export function getRememberedIdentifier() {
  return safeStorage.getItem(REMEMBER_KEY) || "";
}

export async function signIn(identifier, password, rememberMe) {
  const normalized = identifier.trim().toLowerCase();
  const account = readAccounts().find(
    (candidate) =>
      candidate.active &&
      (candidate.email.toLowerCase() === normalized || candidate.username.toLowerCase() === normalized)
  );
  if (!account || !account.salt || !account.passwordHash) {
    throw new Error("Email or password is incorrect.");
  }
  const actualHash = await hashPassword(password, fromBase64(account.salt));
  const expectedHash = fromBase64(account.passwordHash);
  if (
    actualHash.length !== expectedHash.length ||
    actualHash.some((byte, index) => byte !== expectedHash[index])
  ) {
    throw new Error("Email or password is incorrect.");
  }

  const session = {
    token: toBase64(getCrypto().getRandomValues(new Uint8Array(32))),
    user: safeUser(account),
    signedInAt: new Date().toISOString(),
  };
  safeStorage.setItem(SESSION_KEY, JSON.stringify(session));
  safeStorage.setItem("token", session.token);
  safeStorage.setItem("user", JSON.stringify(session.user));
  if (rememberMe) safeStorage.setItem(REMEMBER_KEY, identifier.trim());
  else safeStorage.removeItem(REMEMBER_KEY);
  return session;
}

export async function createDemoAccount({ name, email, password, role = "Clinic User" }) {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((account) => account.email.toLowerCase() === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }
  const username = normalizedEmail.split("@")[0];
  if (accounts.some((account) => account.username.toLowerCase() === username)) {
    throw new Error("That username is already in use.");
  }
  const account = await makeAccount({
    name,
    email: normalizedEmail,
    username,
    password,
    role,
  });
  accounts.push(account);
  persistAccounts(accounts);
  return safeUser(account);
}

export function updateDemoAccount(id, changes) {
  const accounts = readAccounts();
  const index = accounts.findIndex((account) => account.id === id);
  if (index < 0) throw new Error("The selected account could not be found.");
  const allowedChanges = {};
  if (typeof changes.name === "string" && changes.name.trim()) allowedChanges.name = changes.name.trim();
  if (typeof changes.role === "string" && changes.role.trim()) allowedChanges.role = changes.role.trim();
  if (typeof changes.active === "boolean") allowedChanges.active = changes.active;
  accounts[index] = { ...accounts[index], ...allowedChanges };
  persistAccounts(accounts);
  return accounts.map(safeUser);
}

export function restoreDemoSession() {
  const stored = safeStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  const session = JSON.parse(stored);
  if (!session?.token || !session?.user?.id) {
    throw new Error("Saved demo session is invalid. Sign in again.");
  }
  return session;
}

export function signOutDemo() {
  safeStorage.removeItem(SESSION_KEY);
  safeStorage.removeItem("token");
  safeStorage.removeItem("user");
}
