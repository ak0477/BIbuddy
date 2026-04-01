import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  // Server
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  
  // DeepSeek
  DEEPSEEK_API_KEY: z.string().min(1, 'DeepSeek API key is required'),
  DEEPSEEK_BASE_URL: z.string().default('https://api.deepseek.com'),
  
  /**
   * Azure AD / Power BI (optional)
   *
   * These are only required if you use the backend's service-principal Power BI endpoints
   * (e.g. `/api/reports`). For Option A ("user owns data" embedding), the frontend uses
   * the signed-in user's AAD token and the backend does not need these secrets.
   */
  AZURE_TENANT_ID: z.string().optional(),
  AZURE_CLIENT_ID: z.string().optional(),
  AZURE_CLIENT_SECRET: z.string().optional(),
  POWERBI_WORKSPACE_ID: z.string().optional(),
  
  // Optional: Redis for caching (will use in-memory if not provided)
  REDIS_URL: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;

export type Config = z.infer<typeof envSchema>;
