import { ApiLogger } from '../../services/api/api-logger';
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
    const loginResponse = await authService.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    expect(loginResponse.status()).toBe(200);

    const loginData = await loginResponse.json();

    expect(loginData.accessToken).toBeTruthy();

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

  test('POST request should refresh authentication token @api', async ({ authService }) => {
    const loginResponse = await authService.login({
      username: 'emilys',
      password: 'emilyspass',
    });

    expect(loginResponse.status()).toBe(200);

    const loginData = await loginResponse.json();

    expect(loginData.refreshToken).toBeTruthy();

    const refreshResponse = await authService.refreshAuthToken(
      loginData.refreshToken
    );

    expect(refreshResponse.status()).toBe(200);

    const refreshData = await refreshResponse.json();

    expect(refreshData.accessToken).toBeTruthy();
    expect(refreshData.refreshToken).toBeTruthy();
  });

  test('POST request should reject invalid refresh token @api', async ({ authService }) => {
    const response = await authService.refreshAuthToken(
      'invalid_refresh_token_12345'
    );

    expect(response.status()).toBe(403);
  });

  test('GET request should access protected endpoint using authenticated fixture @api', async ({ authenticatedApi }) => {
    const response = await authenticatedApi.get('/auth/me');

    expect(response.status()).toBe(200);

    const user = await response.json();

    expect(user.username).toBe('emilys');
    expect(user.id).toBeTruthy();
  });

 test('POST request should refresh and reuse managed authentication token @api', async ({
  tokenManager,
  authApi,
 }) => {
  await tokenManager.login({
    username: 'emilys',
    password: 'emilyspass',
  });

  expect(tokenManager.getAccessToken()).toBeTruthy();
  expect(tokenManager.getRefreshToken()).toBeTruthy();

  await tokenManager.refresh();

  const refreshedAccessToken = tokenManager.getAccessToken();

  expect(refreshedAccessToken).toBeTruthy();

  const response = await authApi.get('/auth/me', {
    headers: {
      Authorization: `Bearer ${refreshedAccessToken}`,
    },
  });

  expect(response.status()).toBe(200);

  const user = await response.json();

  expect(user.username).toBe('emilys');
 });

 test('GET request should automatically inject Bearer Token using ApiLogger @api', async ({
    authApi,
    tokenManager,
    }) => {
    await tokenManager.login({
        username: 'emilys',
        password: 'emilyspass',
    });

    const apiLogger = new ApiLogger(
        authApi,
        () => tokenManager.getAccessToken()
    );

    const response = await apiLogger.request('GET', '/auth/me');

    expect(response.status()).toBe(200);

    const user = await response.json();

    expect(user.username).toBe('emilys');
 });

 test('GET request should automatically refresh token and retry after 401 @api', async ({
  authApi,
  authService,
  tokenManager,
 }) => {
  await tokenManager.login({
    username: 'emilys',
    password: 'emilyspass',
  });

  const refreshToken = tokenManager.getRefreshToken();

  let accessToken = 'invalid_access_token';

  const apiLogger = new ApiLogger(
    authApi,
    () => accessToken,
    async () => {
      const response = await authService.refreshAuthToken(refreshToken);

      expect(response.status()).toBe(200);

      const data = await response.json();

      expect(data.accessToken).toBeTruthy();

      accessToken = data.accessToken;
    }
  );

  const response = await apiLogger.request('GET', '/auth/me');

  expect(response.status()).toBe(200);

  const user = await response.json();

  expect(user.username).toBe('emilys');
 });

});
