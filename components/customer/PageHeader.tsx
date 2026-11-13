import Link from "next/link";
import { Icon } from "@/components/Icon";

export function PageHeader({
  title,
  backHref = "/",
  action,
}: {
  title: string;
  backHref?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="page-header">
      <Link href={backHref} className="page-header-back" aria-label="Go back">
        <Icon name="arrow-left" size={20} />
      </Link>
      <h1>{title}</h1>
      <div className="page-header-action">{action}</div>
    </header>
  );
}
