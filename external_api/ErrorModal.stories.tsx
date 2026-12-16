import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { GlobalErrorModal } from "./ErrorModal";
import { globalErrorNotifier } from "./errorNotifier";

const meta = {
  title: "Feedback/GlobalErrorModal",
  component: GlobalErrorModal,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof GlobalErrorModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = {
  play: async ({ canvasElement }) => {
    globalErrorNotifier.showError({
      title: "Not Found",
      message: "The requested resource could not be found.",
      action: "Please check the URL or try a different search.",
      technicalDetails: '{"path":"/fields/42"}',
      status: 404,
    });
    const canvas = within(canvasElement);

    await expect(await canvas.findByRole("heading", { name: "Not Found" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show Technical Details" }));
    await expect(canvas.getByText('{"path":"/fields/42"}')).toBeVisible();
  },
};

export const Dismissed: Story = {
  play: async ({ canvasElement }) => {
    globalErrorNotifier.showError({ title: "Session Expired", message: "Please log in again." });
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole("button", { name: "Dismiss" }));
    await expect(canvas.queryByRole("heading", { name: "Session Expired" })).toBeNull();
  },
};
