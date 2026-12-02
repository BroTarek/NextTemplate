import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/authz/types";
import { Can } from "./Can";
import { SessionProvider } from "./SessionProvider";

const sessionFor = (role: Role) => ({
  expiresAt: Date.now() / 1000 + 900,
  user: { id: "u1", email: "sara@example.com", name: "Sara", role, department: "hr", clearanceLevel: 2, isMfaEnabled: true },
});

/** Switch the role control to see which actions each role gets. */
const meta = {
  title: "Auth/Can",
  argTypes: { role: { control: "inline-radio", options: ["viewer", "editor", "manager", "admin"] } },
  args: { role: "viewer" as Role },
  render: ({ role }: { role: Role }) => (
    <SessionProvider session={sessionFor(role)}>
      <div className="flex gap-2">
        <Can I="view" a="users"><Button variant="outline">View users</Button></Can>
        <Can I="update" a="users" fallback={<Button disabled>Edit (no permission)</Button>}>
          <Button>Edit users</Button>
        </Can>
        <Can I="delete" a="users"><Button variant="destructive">Delete users</Button></Can>
      </div>
    </SessionProvider>
  ),
} satisfies Meta<{ role: Role }>;

export default meta;
export const Viewer: StoryObj<typeof meta> = { args: { role: "viewer" } };
export const Manager: StoryObj<typeof meta> = { args: { role: "manager" } };
export const Admin: StoryObj<typeof meta> = { args: { role: "admin" } };
