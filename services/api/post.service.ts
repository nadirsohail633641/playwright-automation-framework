
import { APIRequestContext, APIResponse } from '@playwright/test';
import { ApiLogger } from './api-logger';

export interface PostPayload {
  title: string;
  body: string;
  userId: number;
}

export class PostService {
  private readonly logger: ApiLogger;

  constructor(api: APIRequestContext) {
    this.logger = new ApiLogger(api);
  }

  async getAllPosts(): Promise<APIResponse> {
    return this.logger.request('GET', '/posts');
  }

  async getPostById(id: number): Promise<APIResponse> {
    return this.logger.request('GET', `/posts/${id}`);
  }

  async createPost(data: PostPayload): Promise<APIResponse> {
    return this.logger.request('POST', '/posts', { data });
  }

  async updatePost(
    id: number,
    data: PostPayload
  ): Promise<APIResponse> {
    return this.logger.request('PUT', `/posts/${id}`, { data });
  }

  async patchPost(
    id: number,
    data: Partial<PostPayload>
  ): Promise<APIResponse> {
    return this.logger.request('PATCH', `/posts/${id}`, { data });
  }

  async deletePost(id: number): Promise<APIResponse> {
    return this.logger.request('DELETE', `/posts/${id}`);
  }
}
