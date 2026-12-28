import type { Comment, PrismaClient } from '../../generated/prisma/client';

export class CommentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findByIdForOrganization(id: string, organizationId: string) {
    return this.prisma.comment.findFirst({
      where: { id, organizationId },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
  }

  listByTask(organizationId: string, taskId: string) {
    return this.prisma.comment.findMany({
      where: { organizationId, taskId, parentCommentId: null },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  create(data: {
    organizationId: string;
    projectId: string;
    taskId: string;
    authorUserId: string;
    body: string;
  }) {
    return this.prisma.comment.create({
      data,
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
  }

  update(id: string, body: string) {
    return this.prisma.comment.update({
      where: { id },
      data: { body },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });
  }

  delete(id: string) {
    return this.prisma.comment.delete({ where: { id } });
  }
}

type CommentWithAuthor = Comment & {
  author: { id: string; name: string; email: string };
};

export function toCommentDto(comment: CommentWithAuthor) {
  return {
    id: comment.id,
    organizationId: comment.organizationId,
    projectId: comment.projectId,
    taskId: comment.taskId,
    parentCommentId: comment.parentCommentId,
    authorUserId: comment.authorUserId,
    author: comment.author,
    body: comment.body,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    isEdited: comment.updatedAt.getTime() !== comment.createdAt.getTime(),
  };
}
