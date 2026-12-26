
import { APIRequestContext, APIResponse } from '@playwright/test';
import { ApiLogger } from './api-logger';

export class UserService {
  private readonly logger: ApiLogger;

  constructor(api: APIRequestContext) {
    this.logger = new ApiLogger(api);
  }

  async getAllUsers(): Promise<APIResponse> {
    return this.logger.request('GET', '/users');
  }

  async getUserById(id: number): Promise<APIResponse> {
    return this.logger.request('GET', `/users/${id}`);
  }
}
