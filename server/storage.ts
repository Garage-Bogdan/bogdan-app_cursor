import { db } from "./db";
import { cars, maintenance, expenses, type InsertCar, type InsertMaintenance, type InsertExpense } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Cars
  getCar(id: number): Promise<typeof cars.$inferSelect | undefined>;
  updateCar(id: number, car: Partial<InsertCar>): Promise<typeof cars.$inferSelect | undefined>;
  createCar(car: InsertCar): Promise<typeof cars.$inferSelect>;

  // Maintenance
  getMaintenanceItems(carId: number): Promise<typeof maintenance.$inferSelect[]>;
  updateMaintenanceItem(id: number, item: Partial<InsertMaintenance>): Promise<typeof maintenance.$inferSelect | undefined>;
  createMaintenanceItem(item: InsertMaintenance): Promise<typeof maintenance.$inferSelect>;

  // Expenses
  getExpenses(carId: number): Promise<typeof expenses.$inferSelect[]>;
  createExpense(expense: InsertExpense): Promise<typeof expenses.$inferSelect>;
  deleteExpense(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Cars
  async getCar(id: number) {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car;
  }

  async updateCar(id: number, update: Partial<InsertCar>) {
    const [car] = await db.update(cars).set(update).where(eq(cars.id, id)).returning();
    return car;
  }

  async createCar(insertCar: InsertCar) {
    const [car] = await db.insert(cars).values(insertCar).returning();
    return car;
  }

  // Maintenance
  async getMaintenanceItems(carId: number) {
    return db.select().from(maintenance).where(eq(maintenance.carId, carId));
  }

  async updateMaintenanceItem(id: number, update: Partial<InsertMaintenance>) {
    const [item] = await db.update(maintenance).set(update).where(eq(maintenance.id, id)).returning();
    return item;
  }

  async createMaintenanceItem(item: InsertMaintenance) {
    const [newItem] = await db.insert(maintenance).values(item).returning();
    return newItem;
  }

  // Expenses
  async getExpenses(carId: number) {
    return db.select().from(expenses).where(eq(expenses.carId, carId)).orderBy(desc(expenses.date));
  }

  async createExpense(item: InsertExpense) {
    const [expense] = await db.insert(expenses).values(item).returning();
    return expense;
  }

  async deleteExpense(id: number) {
    await db.delete(expenses).where(eq(expenses.id, id));
  }
}

export const storage = new DatabaseStorage();
