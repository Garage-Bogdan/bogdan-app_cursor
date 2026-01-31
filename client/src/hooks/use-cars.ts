import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { insertCarSchema } from "@shared/schema";
import type { CarResponse, InsertCar } from "@shared/schema";
import { z } from "zod";

// Fetch Car by ID (Defaulting to 1 for this app)
export function useCar(id: number = 1) {
  return useQuery({
    queryKey: [api.cars.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.cars.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch car profile");
      return api.cars.get.responses[200].parse(await res.json());
    },
  });
}

// Update Car (e.g., Mileage)
export function useUpdateCar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertCar> }) => {
      // Validate partial input
      const validated = insertCarSchema.partial().parse(data);
      const url = buildUrl(api.cars.update.path, { id });
      
      const res = await fetch(url, {
        method: api.cars.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update car");
      return api.cars.update.responses[200].parse(await res.json());
    },
    onSuccess: (updatedCar) => {
      queryClient.setQueryData([api.cars.get.path, updatedCar.id], updatedCar);
      // Invalidate maintenance lists as they depend on mileage
      queryClient.invalidateQueries({ queryKey: [api.maintenance.list.path] });
    },
  });
}
