
import {
  APIRequestContext,
  APIResponse,
} from '@playwright/test';

type ApiRequestOptions = Parameters<APIRequestContext['fetch']>[1];

export class ApiLogger {
  constructor(private readonly api: APIRequestContext) {}

  async request(
    method: string,
    url: string,
    options?: ApiRequestOptions
  ): Promise<APIResponse> {
    const startTime = Date.now();

    console.log(`[API REQUEST] ${method} ${url}`);

    try {
      const response = await this.api.fetch(url, {
        ...options,
        method,
      });

      const duration = Date.now() - startTime;

      console.log(
        `[API RESPONSE] ${method} ${url} | Status: ${response.status()} | Duration: ${duration}ms`
      );

      if (!response.ok()) {
        console.error(
          `[API ERROR] ${method} ${url} | Status: ${response.status()}`
        );
      }

      return response;
    } catch (error) {
      console.error(`[API FAILED] ${method} ${url}`, error);
      throw error;
    }
  }
}
