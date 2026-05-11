import { useEffect, useState } from "react";

export type Notification = {
  id: string;
  title: string;
  body: string;
  kind: "report" | "system" | "alert";
  createdAt: string;
  read: boolean;
  href?: string;
};

const KEY = "pilapila.notifications";

function emit() {
  window.dispatchEvent(new Event("pilapila-notifs-change"));
}

export function getNotifications(): Notification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Notification[]) : seed();
  } catch {
    return [];
  }
}

function seed(): Notification[] {
  const now = Date.now();
  const seeded: Notification[] = [
    { id: crypto.randomUUID(), title: "Welcome to Pila-Pila!", body: "Help your kababayan by reporting wait times when you visit your local office.", kind: "system", createdAt: new Date(now - 1000 * 60 * 60).toISOString(), read: false },
    { id: crypto.randomUUID(), title: "New municipal offices added", body: "We now cover 85 municipalities across all 17 PH regions.", kind: "system", createdAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(), read: false },
    { id: crypto.randomUUID(), title: "High wait time alert", body: "Several offices in NCR are reporting slower-than-usual lines today.", kind: "alert", createdAt: new Date(now - 1000 * 60 * 60 * 18).toISOString(), read: true },
  ];
  localStorage.setItem(KEY, JSON.stringify(seeded));
  return seeded;
}

export function addNotification(n: Omit<Notification, "id" | "createdAt" | "read">) {
  const all = getNotifications();
  const next: Notification = { ...n, id: crypto.randomUUID(), createdAt: new Date().toISOString(), read: false };
  const updated = [next, ...all].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(updated));
  emit();
}

export function markAllRead() {
  const all = getNotifications().map((n) => ({ ...n, read: true }));
  localStorage.setItem(KEY, JSON.stringify(all));
  emit();
}

export function markRead(id: string) {
  const all = getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
  localStorage.setItem(KEY, JSON.stringify(all));
  emit();
}

export function clearAll() {
  localStorage.setItem(KEY, JSON.stringify([]));
  emit();
}

export function useNotifications() {
  const [items, setItems] = useState<Notification[]>(() => getNotifications());
  useEffect(() => {
    const h = () => setItems(getNotifications());
    window.addEventListener("pilapila-notifs-change", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("pilapila-notifs-change", h);
      window.removeEventListener("storage", h);
    };
  }, []);
  return items;
}
