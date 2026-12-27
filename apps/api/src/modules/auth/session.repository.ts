import type { PrismaClient } from '../../generated/prisma/client';

export class SessionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return this.prisma.session.create({ data });
  }

  findByTokenHash(tokenHash: string) {
    return this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  }

  touch(id: string) {
    return this.prisma.session.update({
      where: { id },
      data: { lastUsedAt: new Date() },
    });
  }

  deleteById(id: string) {
    return this.prisma.session.delete({ where: { id } });
  }

  deleteByUserId(userId: string) {
    return this.prisma.session.deleteMany({ where: { userId } });
  }
}
