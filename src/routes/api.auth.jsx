import { createFileRoute } from "@tanstack/react-router";
import { getAuthStatus, logIn, logOut } from "../server/auth";

export const Route = createFileRoute("/api/auth")({
  server: {
    handlers: {
      GET: async ({ request }) => getAuthStatus(request),
      POST: async ({ request }) => logIn(request),
      DELETE: async ({ request }) => logOut(request),
    },
  },
});
