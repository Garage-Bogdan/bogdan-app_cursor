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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useCreateExpense } from "@/hooks/use-expenses";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AddExpenseModalProps {
  carId: number;
}

export function AddExpenseModal({ carId }: AddExpenseModalProps) {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateExpense();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    amount: "",
    category: "Fuel",
    description: "",
  });

  const handleSubmit = () => {
    if (!formData.amount) return;
    
    mutate(
      {
        carId,
        amount: parseInt(formData.amount),
        category: formData.category,
        description: formData.description,
        date: new Date(),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setFormData({ amount: "", category: "Fuel", description: "" });
          toast({ title: "Added!", description: "Expense recorded." });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full w-12 h-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
          <Plus className="w-6 h-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border/50 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Add New Expense</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Amount (UAH)</label>
            <Input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="bg-background/50 border-border"
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Category</label>
            <Select 
              value={formData.category} 
              onValueChange={(val) => setFormData({ ...formData, category: val })}
            >
              <SelectTrigger className="bg-background/50 border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fuel">Fuel</SelectItem>
                <SelectItem value="Service">Service</SelectItem>
                <SelectItem value="Wash">Wash & Detailing</SelectItem>
                <SelectItem value="Tuning">Tuning</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Description (Optional)</label>
            <Input
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-background/50 border-border"
              placeholder="e.g. WOG Mustang 95"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isPending || !formData.amount}
            className="bg-primary text-primary-foreground"
          >
            {isPending ? <Loader2 className="animate-spin" /> : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
