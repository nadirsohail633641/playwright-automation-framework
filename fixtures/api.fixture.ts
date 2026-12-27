
import { test as base, APIRequestContext } from '@playwright/test';

import { PostService } from '../services/api/post.service';
import { UserService } from '../services/api/user.service';
import { AuthService } from '../services/api/auth.service';

type APIFixtures = {
  api: APIRequestContext;
  authApi: APIRequestContext;
  authenticatedApi: APIRequestContext;
  authToken: string;
  postService: PostService;
  userService: UserService;
  authService: AuthService;
};

export const test = base.extend<APIFixtures>({
  api: async ({ playwright }, use) => {
    const apiBaseUrl = process.env.API_BASE_URL;

    if (!apiBaseUrl) {
      throw new Error('API_BASE_URL is missing from environment variables');
    }

    const api = await playwright.request.newContext({
      baseURL: apiBaseUrl,
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    await use(api);
    await api.dispose();
  },

  authApi: async ({ playwright }, use) => {
    const authApi = await playwright.request.newContext({
      baseURL: 'https://dummyjson.com',
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });

    await use(authApi);
    await authApi.dispose();
  },

  postService: async ({ api }, use) => {
    await use(new PostService(api));
  },

  userService: async ({ api }, use) => {
    await use(new UserService(api));
  },

  authService: async ({ authApi }, use) => {
    await use(new AuthService(authApi));
  },

  authToken: async ({ authService }, use) => {
    const response = await authService.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    if (response.status() !== 200) {
      throw new Error('Authentication failed: unable to obtain access token');
    }

    const data = await response.json();

    if (!data.accessToken) {
      throw new Error('Authentication response does not contain access token');
    }

    await use(data.accessToken);
  },

  authenticatedApi: async ({ playwright, authToken }, use) => {
    const authenticatedApi = await playwright.request.newContext({
      baseURL: 'https://dummyjson.com',
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
    });

    await use(authenticatedApi);
    await authenticatedApi.dispose();
  },
});

export { expect } from '@playwright/test';
