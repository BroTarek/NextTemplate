import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GlobalErrorModal } from "./ErrorModal";
import { globalErrorNotifier } from "./errorNotifier";

describe("GlobalErrorModal", () => {
  it("renders nothing until an error is published", () => {
    const { container } = render(<GlobalErrorModal />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the error, toggles details, and dismisses", () => {
    render(<GlobalErrorModal />);

    act(() =>
      globalErrorNotifier.showError({
        title: "Not Found",
        message: "The requested resource could not be found.",
        action: "Check the URL.",
        technicalDetails: '{"path":"/x"}',
        status: 404,
      }),
    );

    expect(screen.getByRole("heading", { name: "Not Found" })).toBeInTheDocument();
    expect(screen.getByText("HTTP 404")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show Technical Details" }));
    expect(screen.getByText('{"path":"/x"}')).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("heading", { name: "Not Found" })).not.toBeInTheDocument();
  });
});
