import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/drizzle/db";
import * as schema from "@/drizzle/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg", // or "mysql", "sqlite"
    schema: schema,
  }),
  emailAndPassword: { enabled: true },
  advanced: {
    cookiePrefix: "limo",
  },
  user: {
    additionalFields: {
      bio: { type: "string", required: false },
      location: { type: "string", required: false },
      coverImage: { type: "string", required: false },
    },
  },
});
