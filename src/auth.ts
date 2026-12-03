// PARKED: Auth0 session check. Not active, not yet configured or confirmed.
//
// This app is reached by redirect from another app, so it is not the full storefront. The
// login that is live is the Axess one (POST /v1/<resort>/auth/login on the local Node API,
// see src/app/login/actions.ts). Auth0 will only be used to tell whether the current session
// is valid. Uncomment the files marked PARKED when that is ready. See the Authentication
// section of the README for the full list.
//
// import NextAuth from "next-auth";
// import Auth0 from "next-auth/providers/auth0";
//
// /**
//  * Auth0 login through Auth.js, matching the old storefront. Auth0 Universal Login handles the
//  * credentials, so this app never sees a password. The session is a JWT kept in an httpOnly cookie.
//  *
//  * Env vars (same names as the old storefront):
//  *   AUTH_SECRET                    signs and encrypts the session cookie
//  *   AUTH_URL, AUTH_TRUST_HOST      public URL of this app
//  *   NEXT_PUBLIC_AUTH_AUTH0_ID      Auth0 application client id
//  *   AUTH_AUTH0_SECRET              Auth0 application client secret
//  *   NEXT_PUBLIC_AUTH_AUTH0_ISSUER  Auth0 tenant URL, for example https://tenant.us.auth0.com
//  */
// export const { handlers, auth, signIn, signOut } = NextAuth({
//   providers: [
//     Auth0({
//       clientId: process.env.NEXT_PUBLIC_AUTH_AUTH0_ID,
//       clientSecret: process.env.AUTH_AUTH0_SECRET,
//       issuer: process.env.NEXT_PUBLIC_AUTH_AUTH0_ISSUER,
//     }),
//   ],
//   session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
//   pages: { signIn: "/login" },
//   callbacks: {
//     // Runs at login with the Auth0 profile, then on every read with just the token.
//     async jwt({ token, profile, account }) {
//       if (profile) {
//         token.providerId = asString(profile.pos_customer_id);
//         token.boyneContactId = asString(profile.customIntegration);
//         token.firstName = asString(profile.given_name);
//         token.lastName = asString(profile.family_name);
//         token.email = asString(profile.email);
//       }
//       // Only the access token is kept. The id token would push the cookie past browser limits.
//       if (account?.access_token) {
//         token.accessToken = account.access_token;
//       }
//       return token;
//     },
//     // The session object is returned to the browser by /api/auth/session, so it must not carry
//     // the access token. Server code reads that from the token in src/lib/session.ts.
//     async session({ session, token }) {
//       session.user.providerId = token.providerId;
//       session.user.boyneContactId = token.boyneContactId;
//       session.user.firstName = token.firstName;
//       session.user.lastName = token.lastName;
//       return session;
//     },
//   },
// });
//
// function asString(value: unknown): string | undefined {
//   return typeof value === "string" && value ? value : undefined;
// }

export {};
