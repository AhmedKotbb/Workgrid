import { AppError } from '../../lib/errors';
import { toPublicUser, UserRepository } from './user.repository';

export class UserService {
  constructor(private readonly users: UserRepository) {}

  async updateProfile(userId: string, name: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError('User not found', 'NOT_FOUND');
    }

    return toPublicUser(await this.users.updateName(userId, name));
  }
}
