import { Plus, UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/features/settings";
import { fmtDate } from "@/lib/format";
import { buildGreeting, firstName } from "../utils/greeting";

interface OverviewHeaderProps {
  today?: string;
  onNewClient: () => void;
}

export function OverviewHeader({ today, onNewClient }: OverviewHeaderProps) {
  const { data: settings } = useSettings();
  const greeting = buildGreeting(new Date().getHours());
  const name = firstName(settings?.business.ownerName ?? "");
  return (
    <PageHeader
      eyebrow={today ? fmtDate(today) : "Today"}
      title={name ? `${greeting}, ${name}` : greeting}
      subtitle="What needs your attention, and what has come in."
      actions={
        <>
          <Button variant="outline" onClick={onNewClient}>
            <UserPlus aria-hidden />
            Add client
          </Button>
          <Button asChild>
            <Link to="/invoices?new=1">
              <Plus aria-hidden />
              New invoice
            </Link>
          </Button>
        </>
      }
    />
  );
}
