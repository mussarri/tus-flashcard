import { NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';

describe('AdminService.deleteFlashcard', () => {
  const flashcardId = 'flashcard-id';
  const knowledgePointId = 'knowledge-point-id';

  function setup(knowledgePointIdForCard: string | null | undefined) {
    const tx = {
      flashcard: {
        findUnique: jest
          .fn()
          .mockResolvedValue(
            knowledgePointIdForCard === undefined
              ? null
              : { knowledgePointId: knowledgePointIdForCard },
          ),
        delete: jest.fn(),
      },
      knowledgePoint: { delete: jest.fn() },
    };
    const prisma = {
      $transaction: jest
        .fn()
        .mockImplementation(
          (callback: (transaction: typeof tx) => Promise<unknown>) =>
            callback(tx),
        ),
    };
    const service = Object.assign(Object.create(AdminService.prototype), {
      prisma,
      logger: { log: jest.fn() },
    }) as AdminService;

    return { service, prisma, tx };
  }

  it('deletes the source knowledge point when the card has one', async () => {
    const { service, prisma, tx } = setup(knowledgePointId);

    await service.deleteFlashcard(flashcardId);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.knowledgePoint.delete).toHaveBeenCalledWith({
      where: { id: knowledgePointId },
    });
    expect(tx.flashcard.delete).not.toHaveBeenCalled();
  });

  it('deletes only the card when it has no source knowledge point', async () => {
    const { service, tx } = setup(null);

    await service.deleteFlashcard(flashcardId);

    expect(tx.flashcard.delete).toHaveBeenCalledWith({
      where: { id: flashcardId },
    });
    expect(tx.knowledgePoint.delete).not.toHaveBeenCalled();
  });

  it('rejects an unknown card without deleting anything', async () => {
    const { service, tx } = setup(undefined);

    await expect(service.deleteFlashcard(flashcardId)).rejects.toThrow(
      NotFoundException,
    );
    expect(tx.flashcard.delete).not.toHaveBeenCalled();
    expect(tx.knowledgePoint.delete).not.toHaveBeenCalled();
  });
});
