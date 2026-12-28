
import { AnySchema } from 'ajv';

export const postSchema: AnySchema = {
  type: 'object',
  required: ['userId', 'id', 'title', 'body'],
  additionalProperties: false,
  properties: {
    userId: {
      type: 'integer',
      minimum: 1,
    },
    id: {
      type: 'integer',
      minimum: 1,
    },
    title: {
      type: 'string',
    },
    body: {
      type: 'string',
    },
  },
};
