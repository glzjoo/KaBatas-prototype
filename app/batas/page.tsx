import type { Metadata } from "next";
import { LawsView } from "./laws-view";

export const metadata: Metadata = { title: "Mga batas — KaBatas" };

export default function LawsPage() {
  return <LawsView />;
}
