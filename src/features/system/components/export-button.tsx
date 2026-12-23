import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Query } from "@/lib/http";
import { exportUrl } from "../api/system";

interface ExportButtonProps {
  kind: "invoices" | "clients";
  filter: Query;
  isFiltered: boolean;
  bucket: "active" | "archived";
  hasArchived: boolean;
  note?: string;
}

const scopeOf = ({ isFiltered, bucket, hasArchived }: ExportButtonProps) => {
  if (isFiltered) return "filtered ";
  if (bucket === "archived") return "archived ";
  return hasArchived ? "active " : "";
};

export function ExportButton(props: ExportButtonProps) {
  const label = `Export ${scopeOf(props)}CSV${props.note ? `, ${props.note}` : ""}`;
  return (
    <Button variant="outline" className="max-sm:size-11 max-sm:px-0" asChild>
      <a href={exportUrl(props.kind, props.filter)} title={label} download>
        <Download aria-hidden />
        <span className="max-sm:sr-only">{label}</span>
      </a>
    </Button>
  );
}
