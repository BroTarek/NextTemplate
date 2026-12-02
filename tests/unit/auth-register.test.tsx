import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock component simulating the useActionState Register Form from handelingAuth/auth.ts
interface RegisterFormProps {
  onSubmitAction: (formData: FormData) => Promise<{ error?: string } | void>;
  initialError?: string;
  isPending?: boolean;
}

function RegisterForm({
  onSubmitAction,
  initialError,
  isPending = false,
}: RegisterFormProps) {
  const [error, setError] = React.useState<string | undefined>(initialError);
  const [pending, setPending] = React.useState(isPending);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    const formData = new FormData(e.currentTarget);
    const result = await onSubmitAction(formData);
    if (result?.error) {
      setError(result.error);
    }
    setPending(false);
  };

  return (
    <form onSubmit={handleSubmit} aria-label="registration-form" className="space-y-4">
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="Email"
          className="border p-2"
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          placeholder="Password"
          className="border p-2"
        />
      </div>

      <button type="submit" disabled={pending} className="bg-blue-600 text-white p-2">
        {pending ? "Creating Account..." : "Register"}
      </button>

      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
    </form>
  );
}

describe("RegisterForm DOM Component Interaction (React Testing Library)", () => {
  it("renders email, password inputs and submit button", () => {
    render(<RegisterForm onSubmitAction={jest.fn()} />);

    expect(screen.getByPlaceholderText(/Email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Register/i })
    ).toBeInTheDocument();
  });

  it("allows user to type credentials and submit form", async () => {
    const user = userEvent.setup();
    const mockSubmit = jest.fn().mockResolvedValue(undefined);

    render(<RegisterForm onSubmitAction={mockSubmit} />);

    const emailInput = screen.getByPlaceholderText(/Email/i);
    const passwordInput = screen.getByPlaceholderText(/Password/i);
    const submitButton = screen.getByRole("button", { name: /Register/i });

    // Type credentials
    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "Secret123!");

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("Secret123!");

    // Click submit
    await user.click(submitButton);

    expect(mockSubmit).toHaveBeenCalledTimes(1);
  });

  it("displays server error message when submission fails", async () => {
    const user = userEvent.setup();
    const mockSubmit = jest.fn().mockResolvedValue({
      error: "User with this email already exists",
    });

    render(<RegisterForm onSubmitAction={mockSubmit} />);

    await user.type(screen.getByPlaceholderText(/Email/i), "existing@example.com");
    await user.type(screen.getByPlaceholderText(/Password/i), "Secret123!");
    await user.click(screen.getByRole("button", { name: /Register/i }));

    const errorMessage = await screen.findByRole("alert");
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent(/User with this email already exists/i);
  });
});
