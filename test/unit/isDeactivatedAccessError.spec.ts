import { describe, expect, it } from 'vitest';
import { isDeactivatedAccessError } from '../../app/utils/isDeactivatedAccessError';

describe('isDeactivatedAccessError', () => {
  it('returns false for non-403 status', () => {
    expect(isDeactivatedAccessError(401, { message: 'User access has been deactivated' })).toBe(false);
  });

  it('matches by message', () => {
    expect(isDeactivatedAccessError(403, { message: 'User access has been deactivated' })).toBe(true);
  });

  it('matches by statusMessage', () => {
    expect(isDeactivatedAccessError(403, { statusMessage: 'User access has been deactivated' })).toBe(true);
  });

  it('returns false for other bodies', () => {
    expect(isDeactivatedAccessError(403, null)).toBe(false);
    expect(isDeactivatedAccessError(403, {})).toBe(false);
    expect(isDeactivatedAccessError(403, { message: 'Forbidden' })).toBe(false);
  });
});
