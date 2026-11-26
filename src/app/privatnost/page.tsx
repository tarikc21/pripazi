import type { Metadata } from "next";
import { t } from "@/i18n";
import { LegalDocumentView } from "@/components/info/InfoParts";

const doc = t.info.privacy;

export const metadata: Metadata = {
  title: doc.metaTitle,
  description: doc.metaDescription,
  alternates: { canonical: "/privatnost" },
};

export default function PrivacyPage() {
  return <LegalDocumentView doc={doc} />;
}
