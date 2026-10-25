import { Link } from "react-router-dom";

export function NotFoundView() {
  return (
    <div className="py-24 text-center">
      <div className="mono text-[var(--muted)]">404</div>
      <h1 className="display mt-2 text-3xl">Not found</h1>
      <Link to="/" className="mt-3 inline-block text-[0.85rem] text-[var(--cobalt)] hover:underline">
        Back to skills
      </Link>
    </div>
  );
}
