import { Link } from "react-router-dom";

export function NotFoundView() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <div className="mono text-[9px] text-[color:var(--muted)]">404 / off the shelf</div>
      <h1 className="display mt-3 text-5xl">This page is not in the catalog.</h1>
      <p className="mt-3 max-w-md text-[0.92rem] leading-relaxed text-[color:var(--muted)]">
        The link may be old, or the skill may have been deprecated. The index is the authoritative
        list.
      </p>
      <Link to="/library" className="btn btn-primary mt-6">
        Back to the index
      </Link>
    </div>
  );
}
