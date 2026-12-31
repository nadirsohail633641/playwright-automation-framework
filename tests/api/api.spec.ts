import { createPostData } from '../../test-data/post.factory';
import { test, expect } from '../../fixtures/api.fixture';
import { isPost } from './schemas/post.schema';
import { SchemaValidator } from '../../services/api/schema-validator';
import { postSchema } from '../../schemas/api/post.schema';
import { ApiContractValidator } from '../../services/api/contract-validator';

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
  const postData = createPostData();

  const response = await postService.createPost(postData);

  expect(response.status()).toBe(201);

  const post = await response.json();

  expect(post.title).toBe(postData.title);
  expect(post.body).toBe(postData.body);
  expect(post.userId).toBe(postData.userId);
  expect(post.id).toBeTruthy();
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


  test('GET request should return 404 for negative post ID @api', async ({ postService }) => {
    const response = await postService.getPostById(-1);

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

  test('POST request should handle invalid payload types @api', async ({ api }) => {
  const response = await api.post('/posts', {
    data: {
      title: 123,
      body: true,
      userId: 'invalid',
    },
  });

  expect(response.status()).toBe(201);

  const post = await response.json();

  expect(post.title).toBe(123);
  expect(post.body).toBe(true);
  expect(post.userId).toBe('invalid');
  });

  test('PUT request should update an existing post @api', async ({ postService }) => {
  const postData = createPostData({
    title: 'Updated Playwright Post',
    body: 'Testing PUT request',
  });

  const response = await postService.updatePost(1, postData);

  expect(response.status()).toBe(200);

  const post = await response.json();

  expect(post.id).toBe(1);
  expect(post.title).toBe(postData.title);
  expect(post.body).toBe(postData.body);
  expect(post.userId).toBe(postData.userId);
  });

  test('PATCH request should partially update a post @api', async ({ postService }) => {
  const postData = createPostData({
    title: 'Partially Updated Post',
  });

  const response = await postService.patchPost(1, {
    title: postData.title,
  });

  expect(response.status()).toBe(200);

  const post = await response.json();

  expect(post.id).toBe(1);
  expect(post.title).toBe(postData.title);
  
  });

  test('DELETE request should delete a post @api', async ({ postService }) => {
    const response = await postService.deletePost(1);

    expect(response.status()).toBe(200);
  });

  test('GET request should validate post response against JSON schema @api', async ({
    request,
  }) => {
    const response = await request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    expect(response.status()).toBe(200);

    const post = await response.json();

    const schemaValidator = new SchemaValidator();

    await schemaValidator.assertValid(postSchema, post);
  });

  test('Schema validator should reject invalid post response @api', async () => {
    const schemaValidator = new SchemaValidator();

    const invalidPost = {
      userId: 'invalid-user',
      id: 1,
      title: 'Test Post',
      // body intentionally missing
    };

    const isValid = await schemaValidator.validate(
      postSchema,
      invalidPost
    );

    expect(isValid).toBe(false);
  });
  
  test('GET request should validate API response contract @api', async ({
    request,
  }) => {
    const startTime = Date.now();

    const response = await request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const duration = Date.now() - startTime;

    const contractValidator = new ApiContractValidator();

    await contractValidator.validate(response, duration, {
      expectedStatus: 200,
      expectedContentType: 'application/json',
      maxResponseTimeMs: 5000,
      requiredHeaders: ['content-type'],
    });
  });

  test('API contract validator should reject invalid response status @api', async ({
    request,
  }) => {
    const response = await request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const contractValidator = new ApiContractValidator();

    await expect(
      contractValidator.validate(response, 100, {
        expectedStatus: 201,
        expectedContentType: 'application/json',
        maxResponseTimeMs: 5000,
        requiredHeaders: ['content-type'],
      })
    ).rejects.toThrow('Expected status 201, received 200');
  });

  test('API contract validator should reject slow response @api', async ({
    request,
  }) => {
    const response = await request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const contractValidator = new ApiContractValidator();

    await expect(
      contractValidator.validate(response, 6000, {
        expectedStatus: 200,
        expectedContentType: 'application/json',
        maxResponseTimeMs: 5000,
        requiredHeaders: ['content-type'],
      })
    ).rejects.toThrow('Response time 6000ms exceeded limit 5000ms');
  });

  test('API contract validator should reject missing required header @api', async ({
    request,
  }) => {
    const response = await request.get(
      'https://jsonplaceholder.typicode.com/posts/1'
    );

    const contractValidator = new ApiContractValidator();

    await expect(
      contractValidator.validate(response, 100, {
        expectedStatus: 200,
        expectedContentType: 'application/json',
        maxResponseTimeMs: 5000,
        requiredHeaders: ['x-required-custom-header'],
      })
    ).rejects.toThrow(
      'Required header missing: x-required-custom-header'
    );
  });

});
