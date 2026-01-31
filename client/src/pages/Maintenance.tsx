import { useMaintenance, useUpdateMaintenance } from "@/hooks/use-maintenance";
import { useCar } from "@/hooks/use-cars";
import { motion } from "framer-motion";
import { Wrench, CheckCircle2, AlertTriangle, XCircle, RotateCw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MileageModal } from "@/components/MileageModal";

export default function Maintenance() {
  const { data: car } = useCar(1);
  const { data: items, isLoading } = useMaintenance(1);
  const { mutate: updateItem, isPending } = useUpdateMaintenance();

  const handleReset = (id: number, interval: number) => {
    if (!car) return;
    updateItem({
      id,
      data: {
        lastPerformedKm: car.mileage,
        nextDueKm: car.mileage + interval,
        status: "ok"
      }
    });
  };

  if (isLoading || !car) return <div className="p-8 text-center text-muted-foreground">Loading maintenance data...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 pb-24 md:p-8 max-w-4xl mx-auto"
    >
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-display text-white">Maintenance</h1>
          <p className="text-muted-foreground">Service intervals & health</p>
        </div>
        <MileageModal currentMileage={car.mileage} carId={car.id}>
          <Button variant="outline" size="sm" className="hidden md:flex">
            Update Odometer
          </Button>
        </MileageModal>
      </div>

      <div className="space-y-4">
        {items?.map((item) => {
          // Calculate health
          const kmSinceService = car.mileage - item.lastPerformedKm;
          const percentageUsed = Math.min((kmSinceService / item.intervalKm) * 100, 100);
          const remainingKm = item.nextDueKm - car.mileage;
          
          let statusColor = "bg-primary";
          let statusText = "Good";
          let StatusIcon = CheckCircle2;

          if (percentageUsed > 90) {
            statusColor = "bg-red-500";
            statusText = "Critical";
            StatusIcon = XCircle;
          } else if (percentageUsed > 75) {
            statusColor = "bg-yellow-500";
            statusText = "Due Soon";
            StatusIcon = AlertTriangle;
          }

          return (
            <motion.div 
              key={item.id}
              layout
              className="bg-card border border-white/5 p-5 rounded-2xl shadow-lg relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg bg-background/50", 
                    statusText === "Critical" ? "text-red-500" : "text-primary"
                  )}>
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-white">{item.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <StatusIcon className={cn("w-3 h-3", 
                         statusText === "Critical" ? "text-red-500" : "text-green-500"
                      )} />
                      <span>{statusText}</span>
                      <span>•</span>
                      <span>{remainingKm > 0 ? `${remainingKm.toLocaleString()} km remaining` : `${Math.abs(remainingKm).toLocaleString()} km overdue`}</span>
                    </div>
                  </div>
                </div>

                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="hover:text-primary hover:bg-primary/10"
                  onClick={() => handleReset(item.id, item.intervalKm)}
                  disabled={isPending}
                  title="Mark as Done"
                >
                  <RotateCw className={cn("w-5 h-5", isPending && "animate-spin")} />
                </Button>
              </div>

              {/* Progress Bar */}
              <div className="relative z-10 space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{kmSinceService.toLocaleString()} km used</span>
                  <span>{item.intervalKm.toLocaleString()} km interval</span>
                </div>
                <Progress value={percentageUsed} className="h-2 bg-background/50" indicatorClassName={statusColor} />
              </div>
              
              {/* Subtle background glow based on status */}
              {percentageUsed > 90 && (
                <div className="absolute inset-0 bg-red-500/5 z-0 animate-pulse" />
              )}
            </motion.div>
          );
        })}

        {items?.length === 0 && (
          <div className="text-center py-12 text-muted-foreground bg-card/50 rounded-2xl border border-dashed border-white/10">
            No maintenance items configured.
          </div>
        )}
      </div>
    </motion.div>
  );
}
