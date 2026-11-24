import type { Metadata } from "next";
import { NotFoundView } from "./not-found-view";

export const metadata: Metadata = { title: "Hindi makita — KaBatas" };

// Server Component: Next.js ships the root not-found with every page.
export default function NotFound() {
  return <NotFoundView />;
}
