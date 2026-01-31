import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export Chat Models from Integration
export * from "./models/chat";

// Car Profile
export const cars = pgTable("cars", {
  id: serial("id").primaryKey(),
  model: text("model").notNull(), // e.g., "Volkswagen Golf"
  year: integer("year").notNull(),
  mileage: integer("mileage").notNull().default(0),
  imageUrl: text("image_url"), // For the "Pixar" style car image
  plateNumber: text("plate_number"),
});

// Maintenance Items (Service)
export const maintenance = pgTable("maintenance", {
  id: serial("id").primaryKey(),
  carId: integer("car_id").notNull().references(() => cars.id),
  name: text("name").notNull(), // e.g., "Oil Change", "Timing Belt"
  lastPerformedKm: integer("last_performed_km").notNull(),
  intervalKm: integer("interval_km").notNull(),
  nextDueKm: integer("next_due_km").notNull(),
  status: text("status").notNull().default("ok"), // ok, warning, critical
});

// Expenses
export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  carId: integer("car_id").notNull().references(() => cars.id),
  category: text("category").notNull(), // Fuel, Service, Wash, Other
  amount: integer("amount").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  description: text("description"),
});

// Relations
export const carsRelations = relations(cars, ({ many }) => ({
  maintenance: many(maintenance),
  expenses: many(expenses),
}));

export const maintenanceRelations = relations(maintenance, ({ one }) => ({
  car: one(cars, {
    fields: [maintenance.carId],
    references: [cars.id],
  }),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  car: one(cars, {
    fields: [expenses.carId],
    references: [cars.id],
  }),
}));

// Schemas
export const insertCarSchema = createInsertSchema(cars).omit({ id: true });
export const insertMaintenanceSchema = createInsertSchema(maintenance).omit({ id: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true });

// Types
export type Car = typeof cars.$inferSelect;
export type InsertCar = z.infer<typeof insertCarSchema>;
export type MaintenanceItem = typeof maintenance.$inferSelect;
export type InsertMaintenance = z.infer<typeof insertMaintenanceSchema>;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

// API Types
export type CarResponse = Car & {
  maintenance?: MaintenanceItem[];
  expenses?: Expense[];
};
