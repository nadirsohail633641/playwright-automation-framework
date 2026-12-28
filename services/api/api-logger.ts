
import {
  APIRequestContext,
  APIResponse,
} from '@playwright/test';

type ApiRequestOptions = Parameters<APIRequestContext['fetch']>[1];

type AccessTokenProvider = () => string;
type TokenRefreshHandler = () => Promise<void>;

export class ApiLogger {
  constructor(
    private readonly api: APIRequestContext,
    private readonly getAccessToken?: AccessTokenProvider,
    private readonly refreshAccessToken?: TokenRefreshHandler
  ) {}

  async request(
    method: string,
    url: string,
    options?: ApiRequestOptions
  ): Promise<APIResponse> {
    const startTime = Date.now();

    console.log(`[API REQUEST] ${method} ${url}`);

    try {
      const headers: Record<string, string> = {
        ...options?.headers,
      };

      if (this.getAccessToken) {
        headers['Authorization'] =
          `Bearer ${this.getAccessToken()}`;
      }

      let response = await this.api.fetch(url, {
        ...options,
        headers,
        method,
      });

      // Detect expired or invalid access token
      if (response.status() === 401 && this.refreshAccessToken) {
        console.log('[API AUTH] 401 detected. Refreshing access token...');

        await this.refreshAccessToken();

        // Retry original request with updated access token
        headers['Authorization'] =
          `Bearer ${this.getAccessToken!()}`;

        console.log(`[API RETRY] ${method} ${url}`);

        response = await this.api.fetch(url, {
          ...options,
          headers,
          method,
        });
      }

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
