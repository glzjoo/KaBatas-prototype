import type { Metadata } from "next";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = { title: "Mga setting — KaBatas" };

export default function SettingsPage() {
  return <SettingsView />;
}
