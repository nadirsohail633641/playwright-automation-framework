
import { test, expect } from '../../fixtures/api.fixture';
import { isPost } from './schemas/post.schema';

test.describe('API Tests', () => {
  test('GET request should return a list of posts @api', async ({ postService }) => {
    const response = await postService.getAllPosts();

    expect(response.status()).toBe(200);

    const posts = await response.json();

    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);
    expect(isPost(posts[0])).toBe(true);
  });

  test('POST request should create a post @api', async ({ postService }) => {
    const response = await postService.createPost({
      title: 'Playwright API Test',
      body: 'Testing POST request with Playwright',
      userId: 1,
    });

    expect(response.status()).toBe(201);

    const post = await response.json();

    expect(isPost(post)).toBe(true);
    expect(post.title).toBe('Playwright API Test');
    expect(post.body).toBe('Testing POST request with Playwright');
    expect(post.userId).toBe(1);
  });

  test('GET request should return a specific post @api', async ({ postService }) => {
    const response = await postService.getPostById(1);

    expect(response.status()).toBe(200);

    const post = await response.json();

    expect(isPost(post)).toBe(true);
    expect(post.id).toBe(1);
  });

  test('GET request should return 404 for non-existing post @api', async ({ postService }) => {
    const response = await postService.getPostById(999999);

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

  test('PUT request should update an existing post @api', async ({ postService }) => {
    const response = await postService.updatePost(1, {
      title: 'Updated Playwright Post',
      body: 'Testing PUT request',
      userId: 1,
    });

    expect(response.status()).toBe(200);

    const post = await response.json();

    expect(post.id).toBe(1);
    expect(post.title).toBe('Updated Playwright Post');
    expect(post.body).toBe('Testing PUT request');
    expect(post.userId).toBe(1);
  });

  test('PATCH request should partially update a post @api', async ({ postService }) => {
    const response = await postService.patchPost(1, {
      title: 'Partially Updated Post',
    });

    expect(response.status()).toBe(200);

    const post = await response.json();

    expect(post.id).toBe(1);
    expect(post.title).toBe('Partially Updated Post');
  });

  test('DELETE request should delete a post @api', async ({ postService }) => {
    const response = await postService.deletePost(1);

    expect(response.status()).toBe(200);
  });

});
