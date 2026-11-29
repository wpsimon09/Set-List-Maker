import { fail, redirect } from "@sveltejs/kit";
import { checkPassword, isAuthenticated, logIn, logOut } from "#lib/server/auth.ts";
import type { Actions, PageServerLoad } from "./$types";

// Only allow redirects back into this app, never to another site.
function safeRedirect(target: string | null) {
  return target && target.startsWith("/") && !target.startsWith("//") ? target : "/";
}

export const load: PageServerLoad = async ({ cookies, url }) => {
  if (await isAuthenticated(cookies)) {
    redirect(303, safeRedirect(url.searchParams.get("redirectTo")));
  }
};

export const actions: Actions = {
  login: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const password = form.get("password");

    if (typeof password !== "string" || !checkPassword(password)) {
      return fail(401, { incorrect: true });
    }

    await logIn(cookies);
    redirect(303, safeRedirect(url.searchParams.get("redirectTo")));
  },

  logout: async ({ cookies }) => {
    logOut(cookies);
    redirect(303, "/login");
  },
};
