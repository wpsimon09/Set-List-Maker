import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  DATABASE_URL: {},
  APP_PASSWORD: {
    description: "Password required to enter the app.",
    schema: (value) => {
      if (!value) throw new Error("APP_PASSWORD must be set");
      return value;
    },
  },
});
