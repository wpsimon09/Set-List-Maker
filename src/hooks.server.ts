import { redirect } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import { isAuthenticated } from "#lib/server/auth.ts";

// Every page and API route requires the password, except the login page itself.
export const handle: Handle = async ({ event, resolve }) => {
  const { pathname, search } = event.url;

  if (pathname === "/login" || (await isAuthenticated(event.cookies))) {
    return resolve(event);
  }

  if (pathname.startsWith("/api/")) {
    return new Response("Unauthorized", { status: 401 });
  }

  const redirectTo = pathname === "/" ? "" : `?redirectTo=${encodeURIComponent(pathname + search)}`;
  redirect(303, `/login${redirectTo}`);
};
