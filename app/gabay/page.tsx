import type { Metadata } from "next";
import { GuideView } from "./guide-view";

export const metadata: Metadata = { title: "Gabay — KaBatas" };

export default function GuidePage() {
  return <GuideView />;
}
