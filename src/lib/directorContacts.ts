// Constantes et garde-fous partagés (compatibles client & serveur, sans dépendance Node.js)

export const DIRECTOR_EMAIL = "ahmedtall08@gmail.com";
export const DIRECTOR_WHATSAPP = "221776026783";

export function isDirectorEmail(email: string): boolean {
  return email.trim().toLowerCase() === DIRECTOR_EMAIL;
}

export function isDirectorWhatsapp(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, "");
  return (
    digits === DIRECTOR_WHATSAPP ||
    digits === "776026783" ||
    digits === "00221776026783"
  );
}
