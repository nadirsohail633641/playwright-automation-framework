
import { test as base, APIRequestContext } from '@playwright/test';

type APIFixtures = {
  api: APIRequestContext;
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
});

export { expect } from '@playwright/test';
