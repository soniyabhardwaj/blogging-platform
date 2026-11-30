import type { ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { GuestOnly, RequireAuth } from '@/components/feedback/Guards';
import { NotFoundPage, RouteErrorPage } from '@/components/feedback/ErrorPages';
import { BareLayout, RootLayout } from '@/components/layout/RootLayout';
import { PageLoader } from '@/components/ui/Spinner';

/**
 * Every page is lazy-loaded: visiting the home page never downloads the
 * editor (TipTap) or other heavy code. Each `lazy` import becomes its own chunk.
 */
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    // Shown while the first lazy page chunk loads on a fresh visit.
    hydrateFallbackElement: <PageLoader />,
    children: [
      { index: true, lazy: page(() => import('@/pages/HomePage')) },
      { path: 'explore', lazy: page(() => import('@/pages/ExplorePage')) },
      { path: 'topics', lazy: page(() => import('@/pages/TopicsPage')) },
      { path: 'topics/:slug', lazy: page(() => import('@/pages/TopicPage')) },
      { path: 'tags/:tag', lazy: page(() => import('@/pages/TagPage')) },
      { path: 'stories/:slug', lazy: page(() => import('@/pages/ArticlePage')) },
      { path: 'writers/:username', lazy: page(() => import('@/pages/ProfilePage')) },
      { path: 'about', lazy: page(() => import('@/pages/AboutPage')) },
      { path: 'contact', lazy: page(() => import('@/pages/ContactPage')) },
      { path: 'reset-password', lazy: page(() => import('@/pages/auth/ResetPasswordPage')) },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', lazy: page(() => import('@/pages/auth/LoginPage')) },
          { path: 'signup', lazy: page(() => import('@/pages/auth/SignupPage')) },
          { path: 'forgot-password', lazy: page(() => import('@/pages/auth/ForgotPasswordPage')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: 'dashboard', lazy: page(() => import('@/pages/DashboardPage')) },
          { path: 'notifications', lazy: page(() => import('@/pages/NotificationsPage')) },
          { path: 'saved', lazy: page(() => import('@/pages/SavedPage')) },
          { path: 'settings', lazy: page(() => import('@/pages/SettingsPage')) },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    element: <BareLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      {
        element: <RequireAuth />,
        children: [
          // One route with an optional id, so saving a new draft (/write → /write/:id)
          // doesn't remount the editor and lose the writer's cursor.
          { path: 'write/:id?', lazy: page(() => import('@/pages/EditorPage')) },
        ],
      },
    ],
  },
]);
