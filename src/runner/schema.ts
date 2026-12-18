import { z } from 'zod'
const cell = z.union([z.string().max(80), z.number().finite(), z.boolean(), z.null()])
export const event = z.strictObject({
  version: z.literal(1),
  line: z.number().int().min(1).max(60001),
  operation: z.string().min(1).max(50),
  variables: z.array(z.tuple([z.string().max(40), cell])).max(10),
  indices: z.array(z.number().int().min(0).max(31)).max(8),
  snapshot: z.array(cell).max(32),
})
export const response = z.strictObject({
  version: z.literal(1),
  output: z.string().max(10000),
  error: z.string().max(500),
  log: z.array(z.string().max(256)).max(20),
  events: z.array(event).max(400),
  truncated: z.boolean(),
})
export type Result = z.infer<typeof response>
export function parseResult(raw: unknown) {
  if (typeof raw !== 'string' || raw.length > 500000) throw Error('Invalid or oversized response')
  return response.parse(JSON.parse(raw))
}
