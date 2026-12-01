
import { test, expect } from '../../fixtures/api.fixture';
import { isPost } from './schemas/post.schema';

test.describe('API Tests', () => {
  test('GET request should return a list of posts @api', async ({ api }) => {
    const response = await api.get('/posts');

    expect(response.status()).toBe(200);

    const posts = await response.json();

    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    expect(isPost(posts[0])).toBe(true);
  });

  test('POST request should create a post @api', async ({ api }) => {
    const response = await api.post('/posts', {
      data: {
        title: 'Playwright API Test',
        body: 'Testing POST request with Playwright',
        userId: 1,
      },
    });

    expect(response.status()).toBe(201);

    const post = await response.json();

    expect(isPost(post)).toBe(true);
    expect(post.title).toBe('Playwright API Test');
    expect(post.body).toBe('Testing POST request with Playwright');
    expect(post.userId).toBe(1);
  });

  test('GET request should return a specific post @api', async ({ api }) => {
    const response = await api.get('/posts/1');

    expect(response.status()).toBe(200);

    const post = await response.json();

    expect(isPost(post)).toBe(true);
    expect(post.id).toBe(1);
  });
  
  test('GET request should return 404 for non-existing post @api', async ({ api }) => {
  const response = await api.get('/posts/999999');

  expect(response.status()).toBe(404);
  });

  test('POST request should handle empty payload @api', async ({ api }) => {
  const response = await api.post('/posts', {
    data: {},
  });

  expect(response.status()).toBe(201);

  const post = await response.json();

  expect(post.id).toBeTruthy();
});

});
