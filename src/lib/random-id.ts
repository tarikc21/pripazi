/**
 * Nasumičan ID za imena fajlova u storage-u.
 * crypto.randomUUID postoji samo na HTTPS-u i na localhostu, a ne i na http://192.168.x.x
 * (test s telefona na Wi-Fi mreži), pa ima rezervu sa samo slovima, brojevima i crticom.
 */
export function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}
