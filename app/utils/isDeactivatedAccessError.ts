interface DeactivatedErrorBody {
  message?: unknown;
  statusMessage?: unknown;
}

function getString(value: unknown): string | null {
  if (typeof value === 'string') return value;
  return null;
}

export function isDeactivatedAccessError(status: number | undefined, body: unknown): boolean {
  if (status !== 403) return false;
  if (!body || typeof body !== 'object') return false;

  const candidate = body as DeactivatedErrorBody;
  const message = getString(candidate.message);
  const statusMessage = getString(candidate.statusMessage);

  return message === 'User access has been deactivated' || statusMessage === 'User access has been deactivated';
}
