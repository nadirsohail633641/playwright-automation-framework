
import { test, expect } from '../../fixtures/api.fixture';
import { isUser } from './schemas/user.schema';
import { SchemaValidator } from '../../services/api/schema-validator';
import { userSchema } from '../../schemas/api/user.schema';

test.describe('User API Tests', () => {
  test('GET request should return a list of users @api', async ({ userService }) => {
    const response = await userService.getAllUsers();

    expect(response.status()).toBe(200);

    const users = await response.json();

    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBeGreaterThan(0);
    expect(isUser(users[0])).toBe(true);
  });

  test('GET request should return a specific user @api', async ({ userService }) => {
    const response = await userService.getUserById(1);

    expect(response.status()).toBe(200);

    const user = await response.json();

    expect(isUser(user)).toBe(true);
    expect(user.id).toBe(1);
  });

  test('GET request should return 404 for non-existing user @api', async ({ userService }) => {
  const response = await userService.getUserById(999999);

  expect(response.status()).toBe(404);
  });
  

  test('GET request should validate user response against JSON schema @api', async ({
    userService,
  }) => {
    const response = await userService.getUserById(1);

    expect(response.status()).toBe(200);

    const user = await response.json();

    const schemaValidator = new SchemaValidator();

    await schemaValidator.assertValid(userSchema, user);
  });


});
