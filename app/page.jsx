import Link from "next/link";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="card">
        <h1 className="title">Authentication System</h1>
        <p className="subtitle">
          Full-stack Next.js authentication powered by MongoDB Atlas, bcrypt,
          and HTTP-only JWT cookies.
        </p>

        <div className="actions">
          <Link href="/signup" className="btn btn-primary">
            Sign Up
          </Link>
          <Link href="/login" className="btn btn-secondary">
            Log In
          </Link>
        </div>
      </section>
    </main>
  );
}
