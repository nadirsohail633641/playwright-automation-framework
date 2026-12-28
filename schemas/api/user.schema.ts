
import { AnySchema } from 'ajv';

export const userSchema: AnySchema = {
  type: 'object',
  required: [
    'id',
    'name',
    'username',
    'email',
  ],
  properties: {
    id: {
      type: 'integer',
      minimum: 1,
    },
    name: {
      type: 'string',
      minLength: 1,
    },
    username: {
      type: 'string',
      minLength: 1,
    },
    email: {
      type: 'string',
      format: 'email',
    },
    phone: {
      type: 'string',
    },
    website: {
      type: 'string',
    },
  },
};
