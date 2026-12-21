
import { test as base, APIRequestContext } from '@playwright/test';
import { PostService } from '../services/api/post.service';
import { UserService } from '../services/api/user.service';

type APIFixtures = {
  api: APIRequestContext;
  postService: PostService;
  userService: UserService;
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

  postService: async ({ api }, use) => {
    const postService = new PostService(api);
    await use(postService);
  },

  userService: async ({ api }, use) => {
    const userService = new UserService(api);
    await use(userService);
  },
});

export { expect } from '@playwright/test';
