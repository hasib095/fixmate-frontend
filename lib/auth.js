import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Set ${name} in .env.local.`);
  }
  return value;
}

const client = (globalThis.mongo ??= new MongoClient(requiredEnv("MONGODB_URI")));
const db = client.db("fixmate");
const str = (defaultValue) => ({ type: "string", required: false, defaultValue });
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (Boolean(googleClientId) !== Boolean(googleClientSecret)) {
  throw new Error("Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable Google sign-in.");
}

export const auth = betterAuth({
  baseURL: requiredEnv("BETTER_AUTH_URL"),
  secret: requiredEnv("BETTER_AUTH_SECRET"),
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  ...(googleClientId && googleClientSecret
    ? { socialProviders: { google: { clientId: googleClientId, clientSecret: googleClientSecret } } }
    : {}),
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
  user: { additionalFields: { role: str("customer"), phone: str(""), area: str(""), bio: str("") } },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, role: user.role === "technician" ? "technician" : "customer" }
        })
      }
    }
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/update-user" && ctx.body?.role !== undefined)
        throw new APIError("FORBIDDEN", { message: "Role cannot be changed" });
      if (ctx.path === "/sign-up/email" && !/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(ctx.body?.password ?? ""))
        throw new APIError("BAD_REQUEST", { message: "Password needs 6+ characters with upper and lower case" });
    })
  },
  plugins: [jwt()],
});
