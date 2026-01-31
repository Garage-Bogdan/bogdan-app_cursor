import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

// Seed Data Function
async function seedDatabase() {
  const existingCar = await storage.getCar(1);
  if (!existingCar) {
    console.log("Seeding database...");
    
    // Create Default Car
    const car = await storage.createCar({
      model: "Volkswagen Golf",
      year: 2015,
      mileage: 125400,
      plateNumber: "KA 1234 AB",
      imageUrl: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" // Placeholder
    });

    // Create Maintenance Items
    await storage.createMaintenanceItem({
      carId: car.id,
      name: "Oil Change",
      lastPerformedKm: 120000,
      intervalKm: 10000,
      nextDueKm: 130000,
      status: "ok"
    });

    await storage.createMaintenanceItem({
      carId: car.id,
      name: "Timing Belt",
      lastPerformedKm: 100000,
      intervalKm: 60000,
      nextDueKm: 160000,
      status: "ok"
    });

    await storage.createMaintenanceItem({
      carId: car.id,
      name: "Brake Pads",
      lastPerformedKm: 115000,
      intervalKm: 30000,
      nextDueKm: 145000,
      status: "ok"
    });

    // Create Expenses
    await storage.createExpense({
      carId: car.id,
      category: "Fuel",
      amount: 1500,
      description: "Full tank at OKKO",
      date: new Date("2023-10-01")
    });

    await storage.createExpense({
      carId: car.id,
      category: "Service",
      amount: 4500,
      description: "Oil change and filters",
      date: new Date("2023-09-15")
    });

    await storage.createExpense({
      carId: car.id,
      category: "Wash",
      amount: 300,
      description: "Express wash",
      date: new Date("2023-10-05")
    });

    console.log("Database seeded!");
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register Integration Routes
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Seed Data
  await seedDatabase();

  // Cars Routes
  app.get(api.cars.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const car = await storage.getCar(id);
    if (!car) return res.status(404).json({ message: "Car not found" });
    res.json(car);
  });

  app.patch(api.cars.update.path, async (req, res) => {
    const id = parseInt(req.params.id);
    try {
      const input = api.cars.update.input.parse(req.body);
      const car = await storage.updateCar(id, input);
      if (!car) return res.status(404).json({ message: "Car not found" });
      res.json(car);
    } catch (error) {
       if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Maintenance Routes
  app.get(api.maintenance.list.path, async (req, res) => {
    const carId = parseInt(req.params.carId);
    const items = await storage.getMaintenanceItems(carId);
    res.json(items);
  });

  app.patch(api.maintenance.update.path, async (req, res) => {
    const id = parseInt(req.params.id);
    try {
      const input = api.maintenance.update.input.parse(req.body);
      const item = await storage.updateMaintenanceItem(id, input);
      if (!item) return res.status(404).json({ message: "Item not found" });
      res.json(item);
    } catch (error) {
       if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Expenses Routes
  app.get(api.expenses.list.path, async (req, res) => {
    const carId = parseInt(req.params.carId);
    const expenses = await storage.getExpenses(carId);
    res.json(expenses);
  });

  app.post(api.expenses.create.path, async (req, res) => {
    try {
      // Coerce amount to number if it comes as string
      const input = api.expenses.create.input.parse({
        ...req.body,
        amount: Number(req.body.amount)
      });
      const expense = await storage.createExpense(input);
      res.status(201).json(expense);
    } catch (error) {
       if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.expenses.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteExpense(id);
    res.status(204).send();
  });

  return httpServer;
}
