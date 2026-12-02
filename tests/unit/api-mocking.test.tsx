import React, { useEffect, useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { server } from "../mocks/server";
import { http, HttpResponse } from "msw";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Example component that fetches users from backend
function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("https://yourdotnetbackend.com/api/users")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch users");
        return res.json();
      })
      .then((data) => {
        setUsers(data.users);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading users...</div>;
  if (error) return <div role="alert" className="text-red-500">Error: {error}</div>;

  return (
    <div>
      <h2>User Directory</h2>
      <ul>
        {users.map((u) => (
          <li key={u.id}>
            <span>{u.name}</span> - <span>{u.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

describe("API Layer Mocking with MSW + Jest", () => {
  it("renders users after successful intercepted API call", async () => {
    render(<UserList />);

    // Initial loading state
    expect(screen.getByText(/Loading users.../i)).toBeInTheDocument();

    // Data rendered from MSW handler
    const alexUser = await screen.findByText(/Alex Johnson/i);
    const sarahUser = await screen.findByText(/Sarah Connor/i);

    expect(alexUser).toBeInTheDocument();
    expect(sarahUser).toBeInTheDocument();
    expect(screen.queryByText(/Loading users.../i)).not.toBeInTheDocument();
  });

  it("handles server 500 failure gracefully with error UI", async () => {
    // Override MSW handler for this specific test case
    server.use(
      http.get("https://yourdotnetbackend.com/api/users", () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<UserList />);

    const errorAlert = await screen.findByRole("alert");
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveTextContent(/Failed to fetch users/i);
  });
});
