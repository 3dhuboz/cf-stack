export interface Env {
  DB: D1Database;
  IMAGES: R2Bucket;
  CLERK_SECRET_KEY: string;
  RESEND_API_KEY: string;
  OPENROUTER_API_KEY: string;
  ENVIRONMENT: string;
}
