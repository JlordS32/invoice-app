import { Download, MoreHorizontal } from "lucide-react";
import type { InvoiceSummary } from "@shared/contract";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ACTION_META,
  BUTTON_ACTIONS,
  DESTRUCTIVE_ACTIONS,
  MENU_ACTIONS,
} from "../../constants/actions";
import type { InvoiceActions } from "../../hooks/use-invoice-actions";
import { availableActions, type InvoiceAction } from "../../utils/lifecycle";

interface ActionBarProps {
  invoice: InvoiceSummary;
  actions: InvoiceActions;
}

const mainAction = (allowed: Set<InvoiceAction>): InvoiceAction | undefined =>
  (["record-payment", "send"] as const).find((action) => allowed.has(action));

export function ActionBar({ invoice, actions }: ActionBarProps) {
  const allowed = availableActions(invoice);
  const main = mainAction(allowed);
  const side = BUTTON_ACTIONS.filter((action) => allowed.has(action) && action !== main);
  const labelOf = (action: InvoiceAction) =>
    action === "send" && invoice.status !== "draft" ? "Send again" : ACTION_META[action].label;
  return (
    <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
      {main && (
        <ActionButton
          action={main}
          label={labelOf(main)}
          isMain
          onRun={() => actions.run(main)}
        />
      )}
      {side.map((action) => (
        <ActionButton
          key={action}
          action={action}
          label={labelOf(action)}
          onRun={() => actions.run(action)}
        />
      ))}
      <Button variant="outline" disabled={!actions.canDownload} onClick={actions.download}>
        <Download aria-hidden />
        Download PDF
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={actions.isBusy}>
            <MoreHorizontal aria-hidden />
            More
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {MENU_ACTIONS.filter((action) => allowed.has(action)).map((action) => {
            const Icon = ACTION_META[action].icon;
            return (
              <DropdownMenuItem
                key={action}
                variant={DESTRUCTIVE_ACTIONS.has(action) ? "destructive" : "default"}
                onSelect={() => actions.run(action)}
              >
                <Icon aria-hidden />
                {ACTION_META[action].label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

interface ActionButtonProps {
  action: InvoiceAction;
  label: string;
  isMain?: boolean;
  onRun: () => void;
}

function ActionButton({ action, label, isMain = false, onRun }: ActionButtonProps) {
  const Icon = ACTION_META[action].icon;
  return (
    <Button
      variant={isMain ? "default" : "outline"}
      className={isMain ? "max-sm:w-full lg:order-last" : undefined}
      onClick={onRun}
    >
      <Icon aria-hidden />
      {label}
    </Button>
  );
}
