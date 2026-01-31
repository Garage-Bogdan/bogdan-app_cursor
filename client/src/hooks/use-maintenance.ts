import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { insertMaintenanceSchema } from "@shared/schema";
import type { InsertMaintenance } from "@shared/schema";

// Get Maintenance List for a Car
export function useMaintenance(carId: number = 1) {
  return useQuery({
    queryKey: [api.maintenance.list.path, carId],
    queryFn: async () => {
      const url = buildUrl(api.maintenance.list.path, { carId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch maintenance records");
      return api.maintenance.list.responses[200].parse(await res.json());
    },
  });
}

// Update Maintenance Item (e.g., marking as done / resetting interval)
export function useUpdateMaintenance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertMaintenance> }) => {
      const validated = insertMaintenanceSchema.partial().parse(data);
      const url = buildUrl(api.maintenance.update.path, { id });
      
      const res = await fetch(url, {
        method: api.maintenance.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update maintenance item");
      return api.maintenance.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate all maintenance queries
      queryClient.invalidateQueries({ queryKey: [api.maintenance.list.path] });
    },
  });
}
