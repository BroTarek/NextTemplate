import { http, HttpResponse } from "msw";

export const handlers = [
  // Mock POST /api/auth/register
  http.post("https://yourdotnetbackend.com/api/auth/register", async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };

    if (body?.email === "existing@example.com") {
      return HttpResponse.json(
        { message: "User with this email already exists" },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        token: "fake-jwt-token-12345",
        expiresOn: new Date(Date.now() + 3600000).toISOString(),
        user: { email: body?.email, name: "Test User" },
      },
      {
        status: 201,
        headers: {
          "Set-Cookie": "jwt=fake-jwt-token-12345; Path=/; HttpOnly; Secure; SameSite=None",
        },
      }
    );
  }),

  // Mock GET /api/users (for TanStack Table / query tests)
  http.get("https://yourdotnetbackend.com/api/users", ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";

    const allUsers = [
      { id: "1", name: "Alex Johnson", email: "alex@example.com", role: "Admin" },
      { id: "2", name: "Sarah Connor", email: "sarah@example.com", role: "Editor" },
      { id: "3", name: "John Doe", email: "john@example.com", role: "Viewer" },
    ];

    const filtered = allUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return HttpResponse.json({
      users: filtered,
      totalPages: 1,
      totalCount: filtered.length,
    });
  }),
];
