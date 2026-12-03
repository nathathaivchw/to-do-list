import { z } from 'zod';

try {
  process.loadEnvFile();
} catch {
  // No .env file: the platform supplies the variables.
}

const optional = z
  .string()
  .optional()
  .transform((s) => s || undefined);

export const env = z
  .object({
    APP_PASSWORD: z.string().min(1),
    JWT_SECRET: z.string().min(32),
    MONGODB_URI: z.string().min(1),
    PORT: z.coerce.number().default(4000),
    NODE_ENV: z.string().default('development'),
    APP_URL: z.string().default('http://localhost:3000'),
    CRON_SECRET: optional,
    LINE_CHANNEL_ACCESS_TOKEN: optional,
    LINE_USER_ID: optional,
  })
  .parse(process.env);
