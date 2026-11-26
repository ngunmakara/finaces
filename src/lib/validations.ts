import { z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().min(2, "ឈ្មោះត្រូវមានយ៉ាងហោចណាស់ 2 តួអក្សរ"),
  email: z.string().email("អាសយដ្ឋានអ៊ីមែលមិនត្រឹមត្រូវ"),
  password: z.string().min(6, "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ 6 តួអក្សរ"),
  currency: z.string().default("USD"),
});

export const LoginSchema = z.object({
  email: z.string().email("អាសយដ្ឋានអ៊ីមែលមិនត្រឹមត្រូវ"),
  password: z.string().min(1, "ត្រូវការពាក្យសម្ងាត់"),
});

export const TransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.coerce.number().positive("ចំនួនទឹកប្រាក់ត្រូវតែធំជាងសូន្យ"),
  category: z.string().min(1, "ត្រូវការប្រភេទ"),
  date: z.string().min(1, "ត្រូវការកាលបរិច្ឆេទ"),
  description: z.string().min(1, "ត្រូវការការពិពណ៌នា"),
  notes: z.string().optional().nullable(),
});

export const BudgetSchema = z.object({
  category: z.string().min(1, "ត្រូវការប្រភេទ"),
  amount: z.coerce.number().positive("ចំនួនថវិកាត្រូវតែជាលេខវិជ្ជមាន"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "ខែត្រូវតែមានទម្រង់ YYYY-MM"),
});

export const SettingsSchema = z.object({
  name: z.string().min(2, "ឈ្មោះត្រូវមានយ៉ាងហោចណាស់ 2 តួអក្សរ"),
  currency: z.string().min(1, "ត្រូវការរូបិយប័ណ្ណ"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type TransactionInput = z.infer<typeof TransactionSchema>;
export type BudgetInput = z.infer<typeof BudgetSchema>;
export type SettingsInput = z.infer<typeof SettingsSchema>;
