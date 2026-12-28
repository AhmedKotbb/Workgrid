import type { PrismaClient, User } from '../../generated/prisma/client';

export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: { name: string; email: string; passwordHash: string }) {
    return this.prisma.user.create({ data });
  }

  updateName(id: string, name: string) {
    return this.prisma.user.update({
      where: { id },
      data: { name },
    });
  }

  updatePassword(id: string, passwordHash: string) {
    return this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }

  listForAdmin() {
    return this.prisma.user.findMany({
      include: { _count: { select: { memberships: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findForAdmin(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        memberships: {
          include: {
            organization: { select: { id: true, name: true, slug: true, status: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { memberships: true } },
      },
    });
  }

  markEmailVerified(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { emailVerifiedAt: new Date() },
    });
  }
}

export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'emailVerifiedAt' | 'isSuperAdmin'>;

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerifiedAt: user.emailVerifiedAt,
    isSuperAdmin: user.isSuperAdmin,
  };
}
