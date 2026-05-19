import { ChevronRight, FileText, Plus, Receipt, Users } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";
import { OverviewCard } from "./overview-card";

interface QuickActionsProps {
  draftsCount: number;
  onNewInvoice: () => void;
  onClients: () => void;
  onInvoices: () => void;
  onTemplate: () => void;
}

type LucideIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface ActionItem {
  title: string;
  sub: string;
  Icon: LucideIcon;
  iconClass: string;
  onClick: () => void;
}

const ICON_TONES = {
  accent: "bg-accent-soft text-accent-ink dark:text-primary",
  paid: "bg-status-paid-bg text-status-paid-fg",
  pending: "bg-status-pending-bg text-status-pending-fg",
} as const;

const buildActions = (props: QuickActionsProps): ActionItem[] => [
  {
    title: "New invoice",
    sub: "Send a fresh invoice",
    Icon: Plus,
    iconClass: ICON_TONES.accent,
    onClick: props.onNewInvoice,
  },
  {
    title: "Add client",
    sub: "Manage your roster",
    Icon: Users,
    iconClass: ICON_TONES.paid,
    onClick: props.onClients,
  },
  {
    title:
      props.draftsCount > 0
        ? `Finish ${props.draftsCount} draft${props.draftsCount === 1 ? "" : "s"}`
        : "Review drafts",
    sub: "Pick up where you left off",
    Icon: Receipt,
    iconClass: ICON_TONES.pending,
    onClick: props.onInvoices,
  },
  {
    title: "Customise paper",
    sub: "Tweak invoice template",
    Icon: FileText,
    iconClass: ICON_TONES.accent,
    onClick: props.onTemplate,
  },
];

export function QuickActions(props: QuickActionsProps) {
  return (
    <OverviewCard eyebrow="SHORTCUTS" title="Quick actions">
      <div className="flex flex-col gap-1.5">
        {buildActions(props).map((a) => (
          <ActionRow key={a.title} item={a} />
        ))}
      </div>
    </OverviewCard>
  );
}

function ActionRow({ item }: { item: ActionItem }) {
  const { Icon } = item;
  return (
    <button
      type="button"
      onClick={item.onClick}
      className="group grid grid-cols-[40px_1fr_auto] items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors hover:border-border hover:bg-surface-sunken"
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-[10px]",
          item.iconClass,
        )}
      >
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <div className="text-sm font-medium">{item.title}</div>
        <div className="text-xs text-ink-3">{item.sub}</div>
      </div>
      <ChevronRight className="size-3.5 text-ink-4 transition-colors group-hover:text-primary" />
    </button>
  );
}
