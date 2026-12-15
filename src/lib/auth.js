import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { emailOTP } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { Resend } from "resend";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

const globalForMongo = globalThis;
const client = globalForMongo._wedplanMongoClient || new MongoClient(uri);
if (!globalForMongo._wedplanMongoClient) {
  globalForMongo._wedplanMongoClient = client;
}

const db = client.db(process.env.MONGODB_DB_NAME || "wedplan_db");
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const appBaseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

const trustedOrigins = Array.from(
  new Set(
    [
      "https://wed-plan-roan.vercel.app",
      "http://localhost:3000",
      appBaseURL,
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.BETTER_AUTH_URL,
    ].filter(Boolean)
  )
);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: appBaseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      allowDifferentEmails: false,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "Customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "Free",
        input: false,
      },
    },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      sendVerificationOnSignUp: true,
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        console.log(`[WedPlan OTP] Email: ${email} | Type: ${type} | OTP: ${otp}`);

        if (!resend) {
          console.warn("[WedPlan OTP] RESEND_API_KEY missing; skipped sending email.");
          return;
        }

        const subject =
          type === "email-verification"
            ? "Verify your WedPlan account"
            : "Your WedPlan verification code";

        try {
          await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
            to: email,
            subject,
            html: `
              <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #f3e8ee; border-radius: 12px;">
                <h2 style="color: #9f1239; margin-bottom: 8px;">WedPlan Verification Code</h2>
                <p style="color: #374151; font-size: 15px;">Use the 6-digit code below to verify your email address. This code expires in 5 minutes.</p>
                <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111827; background: #fff1f2; padding: 16px; text-align: center; border-radius: 8px; margin: 20px 0;">
                  ${otp}
                </div>
                <p style="color: #6b7280; font-size: 13px;">If you did not request this code, please ignore this email.</p>
              </div>
            `,
          });
        } catch (error) {
          console.error("[WedPlan OTP] Failed to send email via Resend:", error);
        }
      },
    }),
  ],
});