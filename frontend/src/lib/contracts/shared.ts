import { z } from 'zod'

export class ApiContractError extends Error {
  constructor(
    message: string,
    public issues: z.ZodIssue[],
    public requestId?: string,
  ) {
    super(message)
    this.name = 'ApiContractError'
  }
}

export const LaravelEnvelopeSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    error: z.nullable(z.any()),
    meta: z.object({
      timestamp: z.string(),
      requestId: z.string(),
      pagination: z.object({
        total: z.number(),
        per_page: z.number(),
        current_page: z.number(),
        last_page: z.number(),
      }).optional(),
    }),
  })
