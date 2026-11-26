"use server";

import { t } from "@/i18n";
import { getCurrentUser } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { CONTACT_RULES, EMAIL_RE, isContactTopic, safePagePath } from "@/lib/contact-rules";

export type ContactField = "name" | "email" | "topic" | "message";

export interface ContactState {
  /** Email na koji odgovaramo, kad je poruka poslana */
  sentTo?: string;
  error?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
  values?: Record<ContactField, string>;
}

/**
 * Poruka s kontakt forme. Može je poslati i neprijavljen posjetilac.
 * Baza dodatno ograničava broj poruka (trigger rate_limit_contact) i dužine polja.
 */
export async function sendContactAction(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const E = t.info.contact.errors;
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? "").trim(),
  };

  // Zamka za botove: polje je skriveno, pa ga čovjek ne popuni
  if (String(formData.get("website") ?? "") !== "") return { sentTo: values.email };

  const fieldErrors: ContactState["fieldErrors"] = {};
  if (values.name.length < CONTACT_RULES.nameMin || values.name.length > CONTACT_RULES.nameMax) fieldErrors.name = E.name;
  if (!EMAIL_RE.test(values.email) || values.email.length > CONTACT_RULES.emailMax) fieldErrors.email = E.email;
  if (!isContactTopic(values.topic)) fieldErrors.topic = E.topic;
  if (values.message.length < CONTACT_RULES.messageMin) fieldErrors.message = E.messageShort;
  else if (values.message.length > CONTACT_RULES.messageMax) fieldErrors.message = E.messageLong;
  if (Object.keys(fieldErrors).length > 0 || !isContactTopic(values.topic)) return { fieldErrors, values };

  const user = await getCurrentUser();
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("contact_messages").insert({
    user_id: user?.id ?? null,
    name: values.name,
    email: values.email,
    topic: values.topic,
    message: values.message,
    page_path: safePagePath(formData.get("page")),
  });
  if (error) return { error: error.message.includes("Previše poruka") ? E.rateLimit : E.generic, values };

  return { sentTo: values.email };
}
