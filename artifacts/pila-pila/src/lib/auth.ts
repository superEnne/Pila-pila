import { useEffect, useState } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  role: "citizen" | "admin";
  region?: string;
  joinedAt: string;
  avatarColor: string;
};

const STORAGE_KEY = "pilapila.user";
const USERS_KEY = "pilapila.users";

const AVATAR_COLORS = ["#0038a8", "#ce1126", "#fcd116", "#10b981", "#8b5cf6", "#f97316"];

function emit() {
  window.dispatchEvent(new Event("pilapila-auth-change"));
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function getAllUsers(): Record<string, { user: User; password: string }> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAllUsers(users: Record<string, { user: User; password: string }>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function login(email: string, password: string): { ok: true; user: User } | { ok: false; error: string } {
  const users = getAllUsers();
  const entry = users[email.toLowerCase()];
  if (!entry) return { ok: false, error: "No account found with that email." };
  if (entry.password !== password) return { ok: false, error: "Incorrect password." };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entry.user));
  emit();
  return { ok: true, user: entry.user };
}

export function register(input: { name: string; email: string; password: string; role: "citizen" | "admin"; region?: string }): { ok: true; user: User } | { ok: false; error: string } {
  const email = input.email.toLowerCase();
  const users = getAllUsers();
  if (users[email]) return { ok: false, error: "An account with that email already exists." };
  const user: User = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    role: input.role,
    region: input.region,
    joinedAt: new Date().toISOString(),
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]!,
  };
  users[email] = { user, password: input.password };
  saveAllUsers(users);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  emit();
  return { ok: true, user };
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY);
  emit();
}

export function updateUser(patch: Partial<User>) {
  const current = getUser();
  if (!current) return;
  const updated = { ...current, ...patch };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  // also update the users registry
  const users = getAllUsers();
  const entry = users[current.email];
  if (entry) {
    entry.user = updated;
    saveAllUsers(users);
  }
  emit();
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => getUser());
  useEffect(() => {
    const handler = () => setUser(getUser());
    window.addEventListener("pilapila-auth-change", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("pilapila-auth-change", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);
  return user;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
