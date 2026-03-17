export type AgentDefinition = {
  id: string;
  nombre: string;
  rol: string;
  bio: string;
  color: string;
};

export type StudentProfile = {
  profileId: string;
  agentId: string;
  nombre: string;
  rol: string;
  color: string;
  displayName: string;
  clase: string;
  pinHash: string;
  pinSalt: string;
  createdAt: string;
  updatedAt: string;
};

const PROFILES_KEY = "guardianes_student_profiles";
const ACTIVE_PROFILE_KEY = "guardianes_active_profile";

function isBrowser() {
  return typeof window !== "undefined";
}

function encodeHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function randomSalt() {
  const array = new Uint8Array(16);
  window.crypto.getRandomValues(array);
  return encodeHex(array);
}

async function sha256(value: string) {
  const encoded = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  return encodeHex(new Uint8Array(digest));
}

export function loadProfiles(): StudentProfile[] {
  if (!isBrowser()) return [];

  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || "[]") as StudentProfile[];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: StudentProfile[]) {
  if (!isBrowser()) return;
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export async function createProfile(agent: AgentDefinition, displayName: string, clase: string, pin: string) {
  const pinSalt = randomSalt();
  const pinHash = await sha256(`${pinSalt}:${pin}`);
  const timestamp = new Date().toISOString();

  const profile: StudentProfile = {
    profileId: `${agent.id}-${Date.now()}`,
    agentId: agent.id,
    nombre: agent.nombre,
    rol: agent.rol,
    color: agent.color,
    displayName: displayName.trim(),
    clase: clase.trim().toUpperCase(),
    pinHash,
    pinSalt,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const profiles = loadProfiles();
  profiles.push(profile);
  saveProfiles(profiles);
  setActiveProfile(profile);
  return profile;
}

export async function verifyPin(profile: StudentProfile, pin: string) {
  const attempted = await sha256(`${profile.pinSalt}:${pin}`);
  return attempted === profile.pinHash;
}

export function setActiveProfile(profile: StudentProfile) {
  if (!isBrowser()) return;

  const activeProfile = {
    profileId: profile.profileId,
    id: profile.agentId,
    nombre: profile.displayName,
    personaje: profile.nombre,
    clase: profile.clase,
    rol: profile.rol,
    color: profile.color,
  };

  localStorage.setItem(ACTIVE_PROFILE_KEY, JSON.stringify(activeProfile));
  localStorage.setItem("agente_activo", JSON.stringify(activeProfile));
}

export function getActiveProfile() {
  if (!isBrowser()) return null;

  try {
    const raw = localStorage.getItem(ACTIVE_PROFILE_KEY) || localStorage.getItem("agente_activo");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function removeProfile(profileId: string) {
  if (!isBrowser()) return;

  const profiles = loadProfiles().filter((profile) => profile.profileId !== profileId);
  saveProfiles(profiles);

  const active = getActiveProfile();
  if (active?.profileId === profileId) {
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
    localStorage.removeItem("agente_activo");
  }
}