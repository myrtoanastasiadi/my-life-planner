import { Suspense } from "react";
import { Dashboard } from "@/components/dashboard/Dashboard";

export default function Home() {
  return <Suspense fallback={<main className="min-h-screen bg-background" />}><Dashboard /></Suspense>;
}
