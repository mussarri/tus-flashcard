import { AIProviderType } from '@prisma/client';
import { AIRouterService } from './ai-router.service';
import { AITaskType } from './types';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAIProvider } from './providers/openai.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { OpenRouterProvider } from './providers/openrouter.provider';
import { PricingService } from './pricing.service';

describe('AIRouterService configured model', () => {
  it.each([
    ['OPENROUTER', 'openai/text-embedding-3-large'],
    ['OPENAI', 'text-embedding-3-large'],
    ['GEMINI', 'gemini-embedding-1.0'],
  ] as const)('uses %s and preserves %s', async (provider, model) => {
    const prisma = {
      aITaskConfig: {
        findUnique: jest.fn().mockResolvedValue({
          provider: provider as AIProviderType,
          model,
          isActive: true,
          temperature: 0,
          maxTokens: 1000,
        }),
        update: jest.fn(),
      },
    };
    const openai = { runEmbedding: jest.fn().mockResolvedValue([1, 2]) };
    const gemini = { runEmbedding: jest.fn().mockResolvedValue([1, 2]) };
    const openrouter = { runEmbedding: jest.fn().mockResolvedValue([1, 2]) };
    const service = new AIRouterService(
      prisma as unknown as PrismaService,
      openai as unknown as OpenAIProvider,
      gemini as unknown as GeminiProvider,
      openrouter as unknown as OpenRouterProvider,
      {} as PricingService,
    );

    await expect(
      service.runTask(AITaskType.EMBEDDING, { text: 'sample' }),
    ).resolves.toEqual([1, 2]);

    const selected = { OPENAI: openai, GEMINI: gemini, OPENROUTER: openrouter }[
      provider
    ];
    expect(selected.runEmbedding).toHaveBeenCalledWith('sample', model);
    expect(prisma.aITaskConfig.update).not.toHaveBeenCalled();
  });

  it('routes exam question analysis through its configured model', async () => {
    const prisma = {
      aITaskConfig: {
        findUnique: jest.fn().mockResolvedValue({
          provider: 'OPENROUTER',
          model: 'google/gemini-2.5-flash',
          isActive: true,
          temperature: 0.1,
          maxTokens: 2000,
        }),
        update: jest.fn(),
      },
    };
    const openrouter = {
      runText: jest.fn().mockResolvedValue({ content: '{"spotRule":"rule"}' }),
    };
    const service = new AIRouterService(
      prisma as unknown as PrismaService,
      {} as OpenAIProvider,
      {} as GeminiProvider,
      openrouter as unknown as OpenRouterProvider,
      {} as PricingService,
    );

    await expect(
      service.runTask(AITaskType.EXAM_QUESTION_ANALYSIS, {
        question: 'sample',
        correctAnswer: 'A',
      }),
    ).resolves.toBe('{"spotRule":"rule"}');
    expect(openrouter.runText).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('sample'),
      'google/gemini-2.5-flash',
      expect.objectContaining({ responseFormat: 'json_object' }),
    );
    expect(prisma.aITaskConfig.update).not.toHaveBeenCalled();
  });
});
