/**
 * The one place that decides where data comes from: the INK & SOUL API.
 * Components import `services` and never call fetch() themselves.
 */
import {
  activityService,
  articleService,
  authService,
  commentService,
  engagementService,
  interactionService,
  mediaService,
  profileService,
} from './api';
import type { Services } from './types';

export const services: Services = {
  activity: activityService,
  auth: authService,
  profiles: profileService,
  articles: articleService,
  interactions: interactionService,
  comments: commentService,
  media: mediaService,
  engagement: engagementService,
};

export { AppError, errorMessage, isAppError } from './errors';
