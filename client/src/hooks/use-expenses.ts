import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { insertExpenseSchema } from "@shared/schema";
import type { InsertExpense } from "@shared/schema";
import { z } from "zod";

// Get Expenses List
export function useExpenses(carId: number = 1) {
  return useQuery({
    queryKey: [api.expenses.list.path, carId],
    queryFn: async () => {
      const url = buildUrl(api.expenses.list.path, { carId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch expenses");
      
      // Parse dates since JSON returns strings
      const data = await res.json();
      return api.expenses.list.responses[200].parse(data);
    },
  });
}

// Create Expense
export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertExpense) => {
      // Ensure numeric coercion
      const validated = insertExpenseSchema.extend({
        amount: z.coerce.number(),
        carId: z.coerce.number(),
      }).parse(data);

      const res = await fetch(api.expenses.create.path, {
        method: api.expenses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to add expense");
      return api.expenses.create.responses[201].parse(await res.json());
    },
    onSuccess: (newExpense) => {
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path, newExpense.carId] });
    },
  });
}

// Delete Expense
export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.expenses.delete.path, { id });
      const res = await fetch(url, {
        method: api.expenses.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete expense");
    },
    onSuccess: () => {
      // Invalidate generally as we don't strictly know the carId here without passing it
      // A more robust app would pass carId or invalidate all expenses
      queryClient.invalidateQueries({ queryKey: [api.expenses.list.path] });
    },
  });
}
