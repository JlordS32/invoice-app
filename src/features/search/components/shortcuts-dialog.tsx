import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SHORTCUTS } from "../constants/shortcuts";

const isMac = () => /mac|iphone|ipad/i.test(navigator.userAgent);

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>They work anywhere except while you type in a field.</DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-hairline">
          {SHORTCUTS.map((shortcut) => {
            const keys = "macKeys" in shortcut && isMac() ? shortcut.macKeys : shortcut.keys;
            return (
              <div key={shortcut.label} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-sm">{shortcut.label}</dt>
                <dd className="flex gap-1">
                  {keys.map((key) => (
                    <kbd
                      key={key}
                      className="min-w-6 rounded-md border border-border-strong bg-muted px-1.5 py-0.5 text-center text-xs"
                    >
                      {key}
                    </kbd>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
