
import { test as base, APIRequestContext } from '@playwright/test';

import { PostService } from '../services/api/post.service';
import { UserService } from '../services/api/user.service';
import { AuthService } from '../services/api/auth.service';
import { TokenManager } from '../services/api/token.manager';
import { ApiLogger } from '../services/api/api-logger';

type APIFixtures = {
  api: APIRequestContext;
  authApi: APIRequestContext;
  authenticatedApi: APIRequestContext;
  authToken: string;
  tokenManager: TokenManager;
  apiLogger: ApiLogger;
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

  tokenManager: async ({ authService }, use) => {
    const manager = new TokenManager(authService);
    await use(manager);
  },

  authToken: async ({ tokenManager }, use) => {
    await tokenManager.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    await use(tokenManager.getAccessToken());
  },

  apiLogger: async ({ authApi, tokenManager }, use) => {
    await tokenManager.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    const logger = new ApiLogger(
      authApi,
      () => tokenManager.getAccessToken(),
      () => tokenManager.refresh()
    );

    await use(logger);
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
