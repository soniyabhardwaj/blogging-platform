/**
 * The one place that decides where data comes from.
 *
 * Today INKSPACE runs in Demo mode: every service stores data in this browser.
 * When Supabase is configured (Phase 3), this file will return Supabase-backed
 * services instead. Components import `services` and never know the difference.
 */
import { env } from '@/lib/env';
import { demoArticleService } from './demo/articles';
import { demoAuthService } from './demo/auth';
import { onExternalChange, resetState } from './demo/db';
import {
  demoCommentService,
  demoEngagementService,
  demoInteractionService,
  demoMediaService,
  demoProfileService,
} from './demo/social';
import type { Services } from './types';

const demoServices: Services = {
  mode: 'demo',
  auth: demoAuthService,
  profiles: demoProfileService,
  articles: demoArticleService,
  interactions: demoInteractionService,
  comments: demoCommentService,
  media: demoMediaService,
  engagement: demoEngagementService,
  resetDemoData: resetState,
  onExternalChange,
};

if (env.supabaseConfigured && import.meta.env.DEV) {
  console.info(
    '[INKSPACE] Supabase keys detected, but Live mode is not wired up yet (Phase 3). Running in Demo mode.',
  );
}

export const services: Services = demoServices;
export const appMode = services.mode;

export { AppError, errorMessage, isAppError } from './errors';
