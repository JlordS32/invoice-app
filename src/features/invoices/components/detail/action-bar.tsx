import { MoreHorizontal } from "lucide-react";
import type { InvoiceSummary } from "@shared/contract";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ACTION_META, DESTRUCTIVE_ACTIONS, MENU_ORDER } from "../../constants/actions";
import type { InvoiceActions } from "../../hooks/use-invoice-actions";
import { headerActions, type InvoiceAction } from "../../utils/lifecycle";

interface ActionBarProps {
  invoice: InvoiceSummary;
  needsResend: boolean;
  actions: InvoiceActions;
}

export function ActionBar({ invoice, needsResend, actions }: ActionBarProps) {
  const { main, side, rest } = headerActions(invoice, needsResend);
  const labelOf = (action: InvoiceAction) =>
    action === "send" && invoice.status !== "draft" ? "Send again" : ACTION_META[action].label;
  const buttonProps = (action: InvoiceAction) => ({
    action,
    label: labelOf(action),
    disabled: actions.isBusy || (action === "download" && !actions.canDownload),
    onRun: () => actions.run(action),
  });
  return (
    <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
      {main && <ActionButton {...buttonProps(main)} isMain />}
      {side && <ActionButton {...buttonProps(side)} />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={actions.isBusy}>
            <MoreHorizontal aria-hidden />
            More
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {MENU_ORDER.filter((action) => rest.has(action)).map((action) => {
            const Icon = ACTION_META[action].icon;
            return (
              <DropdownMenuItem
                key={action}
                disabled={action === "download" && !actions.canDownload}
                variant={DESTRUCTIVE_ACTIONS.has(action) ? "destructive" : "default"}
                onSelect={() => actions.run(action)}
              >
                <Icon aria-hidden />
                {labelOf(action)}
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
  disabled: boolean;
  isMain?: boolean;
  onRun: () => void;
}

function ActionButton({ action, label, disabled, isMain = false, onRun }: ActionButtonProps) {
  const Icon = ACTION_META[action].icon;
  return (
    <Button
      variant={isMain ? "default" : "outline"}
      className={isMain ? "col-span-2" : undefined}
      disabled={disabled}
      onClick={onRun}
    >
      <Icon aria-hidden />
      {label}
    </Button>
  );
}
