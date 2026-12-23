import {
  Archive,
  ArchiveRestore,
  Ban,
  BellRing,
  Check,
  Copy,
  Download,
  Eye,
  Mail,
  Pencil,
  Repeat,
  Trash2,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { InvoiceAction } from "../utils/lifecycle";

export const ACTION_META: Record<InvoiceAction, { label: string; icon: LucideIcon }> = {
  edit: { label: "Edit", icon: Pencil },
  send: { label: "Send", icon: Mail },
  "mark-sent": { label: "Mark as sent", icon: Check },
  "record-payment": { label: "Record payment", icon: Wallet },
  remind: { label: "Send reminder", icon: BellRing },
  view: { label: "See it as your client gets it", icon: Eye },
  download: { label: "Download PDF", icon: Download },
  duplicate: { label: "Duplicate", icon: Copy },
  repeat: { label: "Repeat this invoice", icon: Repeat },
  void: { label: "Void", icon: Ban },
  archive: { label: "Archive", icon: Archive },
  unarchive: { label: "Unarchive", icon: ArchiveRestore },
  delete: { label: "Delete", icon: Trash2 },
};

export const MENU_ORDER: InvoiceAction[] = [
  "edit",
  "send",
  "remind",
  "mark-sent",
  "view",
  "download",
  "duplicate",
  "repeat",
  "archive",
  "unarchive",
  "void",
  "delete",
];

export const DESTRUCTIVE_ACTIONS: ReadonlySet<InvoiceAction> = new Set(["void", "delete"]);
