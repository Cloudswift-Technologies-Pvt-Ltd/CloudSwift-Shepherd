import Link from "next/link";

const PAGES = [
  ["/", "Live team"],
  ["/employees", "Employees"],
  ["/approvals", "Approvals"],
  ["/reports", "Reports"],
  ["/my-data", "My data"],
] as const;

export function Nav() {
  return (
    <nav>
      <strong>Shepherd</strong>
      {/* No prefetch: opening a page with someone's data will be logged. */}
      {PAGES.map(([href, label]) => (
        <Link key={href} href={href} prefetch={false}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
