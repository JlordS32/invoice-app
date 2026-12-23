import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Drawer } from "./drawer";

function Page({ keepsOpener }: { keepsOpener: boolean }) {
  const [open, setOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);
  const start = () => {
    setOpen(true);
    setWasOpened(true);
  };
  return (
    <>
      <h1>Page</h1>
      {(keepsOpener || !wasOpened) && <button onClick={start}>Open it</button>}
      {open && (
        <Drawer title="Panel" description="Text" onClose={() => setOpen(false)}>
          <button onClick={() => setOpen(false)}>Save</button>
        </Drawer>
      )}
    </>
  );
}

it("gives focus back to the button that opened it, also after a save", async () => {
  const user = userEvent.setup();
  render(<Page keepsOpener />);
  await user.click(screen.getByRole("button", { name: "Open it" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open it" })),
  );
});

it("falls back to the page heading when the button is gone", async () => {
  const user = userEvent.setup();
  render(<Page keepsOpener={false} />);
  await user.click(screen.getByRole("button", { name: "Open it" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(document.activeElement?.textContent).toBe("Page"));
});
