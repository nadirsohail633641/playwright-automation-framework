
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

export const isUser = (data: unknown): data is User => {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const user = data as Record<string, unknown>;

  return (
    typeof user.id === 'number' &&
    typeof user.name === 'string' &&
    typeof user.username === 'string' &&
    typeof user.email === 'string'
  );
};
