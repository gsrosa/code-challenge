import z from "zod";

export const transactionSchema = z.object({
  id: z.string(),
  description: z.string(),
  amount: z.coerce.number(),
  date: z.string()
})

export type Transaction = z.infer<typeof transactionSchema>