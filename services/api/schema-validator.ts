
import Ajv, { AnySchema } from 'ajv';
import addFormats from 'ajv-formats';

export class SchemaValidator {
  private readonly ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({
      allErrors: true,
      strict: false,
    });

    addFormats(this.ajv);
  }

  async validate(
    schema: AnySchema,
    data: unknown
  ): Promise<boolean> {
    const validate = this.ajv.compile(schema);
    const result = await validate(data);

    if (!result) {
      console.error(
        '[SCHEMA VALIDATION ERROR]',
        validate.errors
      );
    }

    return result === true;
  }

  async assertValid(
    schema: AnySchema,
    data: unknown
  ): Promise<void> {
    const isValid = await this.validate(schema, data);

    if (!isValid) {
      throw new Error('API response schema validation failed');
    }
  }
}
