import {
  BarChart3,
  FileText,
  Home,
  Receipt,
  Repeat,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
}

export const WORKSPACE_ITEMS: NavItem[] = [
  { to: "/", icon: Home, label: "Overview", end: true },
  { to: "/invoices", icon: Receipt, label: "Invoices" },
  { to: "/recurring", icon: Repeat, label: "Repeat invoices" },
  { to: "/clients", icon: Users, label: "Clients" },
  { to: "/insights", icon: BarChart3, label: "Insights" },
];

export const CONFIGURE_ITEMS: NavItem[] = [
  { to: "/template", icon: FileText, label: "Template" },
  { to: "/settings", icon: Settings, label: "Settings" },
];
