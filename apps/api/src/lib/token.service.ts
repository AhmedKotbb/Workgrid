import { createHash, randomBytes } from 'node:crypto';

export class TokenService {
  createToken() {
    return randomBytes(32).toString('hex');
  }

  hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
