
import { APIResponse } from '@playwright/test';

export interface ContractOptions {
  expectedStatus: number;
  expectedContentType?: string;
  maxResponseTimeMs?: number;
  requiredHeaders?: string[];
}

export class ApiContractValidator {
  async validate(
    response: APIResponse,
    durationMs: number,
    options: ContractOptions
  ): Promise<void> {
    const errors: string[] = [];

    if (response.status() !== options.expectedStatus) {
      errors.push(
        `Expected status ${options.expectedStatus}, received ${response.status()}`
      );
    }

    if (options.expectedContentType) {
      const contentType = response.headers()['content-type'] ?? '';

      if (!contentType.includes(options.expectedContentType)) {
        errors.push(
          `Expected Content-Type ${options.expectedContentType}, received ${contentType}`
        );
      }
    }

    if (options.maxResponseTimeMs !== undefined) {
      if (durationMs > options.maxResponseTimeMs) {
        errors.push(
          `Response time ${durationMs}ms exceeded limit ${options.maxResponseTimeMs}ms`
        );
      }
    }

    if (options.requiredHeaders) {
      const headers = response.headers();

      for (const header of options.requiredHeaders) {
        if (!headers[header.toLowerCase()]) {
          errors.push(`Required header missing: ${header}`);
        }
      }
    }

    if (errors.length > 0) {
      throw new Error(
        `API Contract Validation Failed:\n${errors.join('\n')}`
      );
    }
  }
}
