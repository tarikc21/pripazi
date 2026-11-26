import type { Metadata } from "next";
import { t } from "@/i18n";
import { LegalDocumentView } from "@/components/info/InfoParts";

const doc = t.info.rules;

export const metadata: Metadata = {
  title: doc.metaTitle,
  description: doc.metaDescription,
  alternates: { canonical: "/pravila" },
};

export default function RulesPage() {
  return <LegalDocumentView doc={doc} />;
}
