import { z } from 'zod';

/**
 * Validate environment variables once at startup.
 * Only VITE_* variables reach the browser, and every one of them is PUBLIC.
 * Never add a Supabase secret / service_role key here.
 */
const schema = z
  .object({
    VITE_SUPABASE_URL: z.string().url().optional().or(z.literal('')),
    VITE_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
  })
  .refine((v) => !!v.VITE_SUPABASE_URL === !!v.VITE_SUPABASE_PUBLISHABLE_KEY, {
    message: 'Set both VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, or neither (Demo mode).',
  });

const parsed = schema.safeParse(import.meta.env);

if (!parsed.success && import.meta.env.DEV) {
  console.warn('[INKSPACE] Invalid environment configuration:', parsed.error.issues[0]?.message);
}

export const env = {
  supabaseUrl: parsed.success ? parsed.data.VITE_SUPABASE_URL || '' : '',
  supabaseKey: parsed.success ? parsed.data.VITE_SUPABASE_PUBLISHABLE_KEY || '' : '',
  get supabaseConfigured() {
    return !!this.supabaseUrl && !!this.supabaseKey;
  },
};
