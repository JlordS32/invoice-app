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
  return (
    <Button variant="outline" asChild>
      <a href={exportUrl(props.kind, props.filter)} download>
        <Download aria-hidden />
        Export {scopeOf(props)}CSV{props.note && `, ${props.note}`}
      </a>
    </Button>
  );
}
