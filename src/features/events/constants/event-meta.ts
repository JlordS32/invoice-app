import {
  Ban,
  CheckCheck,
  FileCheck2,
  FilePlus2,
  MailWarning,
  MailCheck,
  BellRing,
  Pencil,
  Send,
  Undo2,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { EventType } from "@shared/contract";

interface EventMeta {
  label: string;
  icon: LucideIcon;
  tone: string;
}

const NEUTRAL = "bg-surface-hover text-ink-2";
const ACCENT = "bg-accent-soft text-accent-ink";
const GOOD = "bg-status-paid-bg text-status-paid-fg";
const WARNING = "bg-status-pending-bg text-status-pending-fg";
const BAD = "bg-status-overdue-bg text-status-overdue-fg";

export const EVENT_META: Record<EventType, EventMeta> = {
  invoice_created: { label: "Draft created", icon: FilePlus2, tone: NEUTRAL },
  invoice_edited: { label: "Invoice edited", icon: Pencil, tone: NEUTRAL },
  invoice_issued: { label: "Issued", icon: FileCheck2, tone: NEUTRAL },
  invoice_marked_sent: { label: "Marked as sent", icon: Send, tone: ACCENT },
  invoice_emailed: { label: "Invoice emailed", icon: MailCheck, tone: ACCENT },
  reminder_sent: { label: "Reminder emailed", icon: BellRing, tone: WARNING },
  payment_received: { label: "Payment received", icon: Wallet, tone: GOOD },
  payment_removed: { label: "Payment removed", icon: Undo2, tone: WARNING },
  invoice_paid: { label: "Paid in full", icon: CheckCheck, tone: GOOD },
  invoice_voided: { label: "Invoice voided", icon: Ban, tone: BAD },
  email_failed: { label: "Email not sent", icon: MailWarning, tone: BAD },
};
