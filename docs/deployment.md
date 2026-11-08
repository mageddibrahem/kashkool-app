# Production deployment

1. Import the repository into Vercel and use the repository's existing build command:
   `npm run build`.
2. Add the variables from `.env.example` to the Vercel Production environment.
3. Use a managed PostgreSQL database for `DATABASE_URL`.
4. Generate `BETTER_AUTH_SECRET` as a long random value and never commit it.
5. Register the production callback URLs with the Grok auth broker:
   - `/api/auth/oauth2/callback/grok-google`
   - `/api/auth/oauth2/callback/grok-x`
6. Redeploy after saving the variables, then verify account creation, sign-in,
   sign-out, and the protected home page.

Email/password account creation is enabled. Password reset still requires an
email delivery provider and a reset-email handler before it should be advertised
to users.
