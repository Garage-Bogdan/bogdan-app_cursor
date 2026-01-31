import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateCar } from "@/hooks/use-cars";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MileageModalProps {
  currentMileage: number;
  carId: number;
  children: React.ReactNode;
}

export function MileageModal({ currentMileage, carId, children }: MileageModalProps) {
  const [open, setOpen] = useState(false);
  const [mileage, setMileage] = useState(currentMileage.toString());
  const { mutate, isPending } = useUpdateCar();
  const { toast } = useToast();

  const handleUpdate = () => {
    const newMileage = parseInt(mileage);
    if (isNaN(newMileage) || newMileage < currentMileage) {
      toast({
        title: "Invalid Mileage",
        description: "New mileage must be greater than current mileage.",
        variant: "destructive",
      });
      return;
    }

    mutate(
      { id: carId, data: { mileage: newMileage } },
      {
        onSuccess: () => {
          setOpen(false);
          toast({ title: "Updated!", description: "Mileage updated successfully." });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="bg-card border-border/50 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-display text-foreground">Update Mileage</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Current Odometer (km)</label>
            <Input
              type="number"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              className="bg-background/50 border-border text-lg font-mono"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Updating mileage will recalculate maintenance due dates automatically.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleUpdate} 
            disabled={isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
