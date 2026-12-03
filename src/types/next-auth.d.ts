// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// import type { DefaultSession } from "next-auth";
//
// declare module "next-auth" {
//   interface Session {
//     user: {
//       /** Axess customer id from the Auth0 `pos_customer_id` claim. */
//       providerId?: string;
//       /** Boyne contact id from the Auth0 `customIntegration` claim. */
//       boyneContactId?: string;
//       firstName?: string;
//       lastName?: string;
//     } & DefaultSession["user"];
//   }
// }
//
// declare module "next-auth/jwt" {
//   interface JWT {
//     accessToken?: string;
//     providerId?: string;
//     boyneContactId?: string;
//     firstName?: string;
//     lastName?: string;
//   }
// }

export {};
