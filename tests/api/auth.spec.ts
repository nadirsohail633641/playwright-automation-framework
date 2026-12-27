
import { test, expect } from '../../fixtures/api.fixture';

test.describe('API Authentication Tests', () => {

  test('POST request should login with valid credentials @api', async ({ authService }) => {
    const response = await authService.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data.accessToken).toBeTruthy();
    expect(data.refreshToken).toBeTruthy();
    expect(data.username).toBe('emilys');
  });

  test('POST request should reject invalid credentials @api', async ({ authService }) => {
    const response = await authService.login({
      username: 'invalid_user',
      password: 'wrong_password',
    });

    expect(response.status()).toBe(400);
  });


test('GET request should access protected user endpoint with Bearer Token @api', async ({ authService }) => {
  // Login and get access token
  const loginResponse = await authService.login({
    username: 'emilys',
    password: 'emilyspass',
  });

  expect(loginResponse.status()).toBe(200);

  const loginData = await loginResponse.json();

  expect(loginData.accessToken).toBeTruthy();

  // Access protected endpoint
  const response = await authService.getCurrentUser(
    loginData.accessToken
  );

  expect(response.status()).toBe(200);

  const user = await response.json();

  expect(user.username).toBe('emilys');
  expect(user.id).toBeTruthy();

 });

 test('GET request should reject invalid Bearer Token @api', async ({ authService }) => {
  const response = await authService.getCurrentUser(
    'invalid_token_12345'
  );

  expect(response.status()).toBe(401);
 });

 test('GET request should reject missing Authorization header @api', async ({ authApi }) => {
  const response = await authApi.get('/auth/me');

  expect(response.status()).toBe(401);
});

});
