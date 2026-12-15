import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

async function DashboardContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const user = await verifyToken(token);

  if (!user) {
    redirect("/login");
  }

  return (
    <>
      <h1 className="title">Dashboard</h1>
      <p className="subtitle">You are signed in.</p>
      <p className="dashboard-welcome">
        Welcome, {user.name} ({user.email})
      </p>
      <LogoutButton />
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="page-shell">
      <section className="card">
        <Suspense fallback={<p className="subtitle">Loading dashboard...</p>}>
          <DashboardContent />
        </Suspense>
      </section>
    </main>
  );
}
