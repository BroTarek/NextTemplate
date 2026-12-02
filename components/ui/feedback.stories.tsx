import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { useState } from "react";
import { Button } from "./button";
import { useConfirm } from "./confirm-dialog";
import { Dialog } from "./dialog";
import { EmptyState } from "./empty-state";
import { CardSkeleton, ChartSkeleton, TableSkeleton } from "./skeleton";
import { toast } from "./toast";

const meta = { title: "UI/Feedback" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Toasts: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button onClick={() => toast.success("Saved")}>Success</Button>
      <Button variant="destructive" onClick={() => toast.error("Could not save", { description: "Network error" })}>Error</Button>
      <Button variant="outline" onClick={() => toast("User deleted", { action: { label: "Undo", onClick: () => toast("Restored") } })}>With undo</Button>
    </div>
  ),
};

function ConfirmDemo() {
  const confirm = useConfirm();
  const [result, setResult] = useState<string>("–");
  return (
    <div className="space-y-2">
      <Button
        variant="destructive"
        onClick={async () =>
          setResult(String(await confirm({ title: "Delete Sara?", description: "This cannot be undone.", destructive: true })))
        }
      >
        Delete
      </Button>
      <p>Result: {result}</p>
    </div>
  );
}

export const ConfirmDialog: Story = {
  render: () => <ConfirmDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Delete" }));
    // Destructive confirmations focus "Cancel" first and use role="alertdialog".
    const dialog = within(document.body).getByRole("alertdialog");
    await expect(within(dialog).getByRole("button", { name: /cancel/i })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByText("Result: false")).toBeInTheDocument();
  },
};

function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Edit profile" description="Changes are saved when you click Save." footer={<Button onClick={() => setOpen(false)}>Save</Button>}>
        <input aria-label="Name" className="w-full rounded-md border px-3 py-2" defaultValue="Sara" />
      </Dialog>
    </>
  );
}
export const AccessibleDialog: Story = { render: () => <DialogDemo /> };

export const Skeletons: Story = {
  render: () => (
    <div className="grid w-[40rem] gap-4">
      <CardSkeleton />
      <ChartSkeleton />
      <TableSkeleton rows={3} />
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <EmptyState
      icon={<span className="text-4xl">🗂️</span>}
      title="No fields yet"
      description="Fields group job titles. Create the first one to get started."
      action={<Button>Create field</Button>}
    />
  ),
};
