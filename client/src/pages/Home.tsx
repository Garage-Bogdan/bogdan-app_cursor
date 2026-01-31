import { useCar } from "@/hooks/use-cars";
import { useConversations, useCreateConversation } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Gauge, MessageCircle, Wrench, ChevronRight } from "lucide-react";
import { MileageModal } from "@/components/MileageModal";

// 3D/Pixar-style placeholder car image
// Using Unsplash placeholder with car aesthetic
const HERO_IMAGE = "https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1000&auto=format&fit=crop"; 

export default function Home() {
  const { data: car, isLoading } = useCar(1);
  const { mutate: createChat, isPending: creatingChat } = useCreateConversation();
  const [, setLocation] = useLocation();

  const handleStartChat = () => {
    // Check for existing chat or create new
    // Simplified: always create new or redirect to latest (logic could be improved)
    createChat("General Help", {
      onSuccess: (chat) => setLocation(`/chat/${chat.id}`)
    });
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!car) {
    return <div className="p-8 text-center text-muted-foreground">Car not found. Please seed the database.</div>;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 pb-24 md:p-8 space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-display text-white uppercase tracking-wider">
            {car.model}
          </h1>
          <p className="text-muted-foreground font-mono mt-1">{car.plateNumber || "AA 0000 AA"}</p>
        </div>
        
        <MileageModal currentMileage={car.mileage} carId={car.id}>
          <button className="flex items-center gap-2 bg-card/50 px-4 py-2 rounded-full border border-white/10 hover:bg-card hover:border-primary/50 transition-colors group">
            <Gauge className="w-4 h-4 text-primary group-hover:animate-pulse" />
            <span className="font-mono text-lg font-bold text-white">{car.mileage.toLocaleString()} km</span>
          </button>
        </MileageModal>
      </div>

      {/* Hero Car Card */}
      <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/5 group">
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
        <img 
          src={car.imageUrl || HERO_IMAGE} 
          alt={car.model} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute bottom-6 left-6 z-20">
          <div className="text-sm font-medium text-primary uppercase tracking-widest mb-1">Status</div>
          <div className="text-2xl font-display text-white">All Systems Normal</div>
        </div>
      </div>

      {/* Primary Action - Ask Bogdan */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleStartChat}
        disabled={creatingChat}
        className="w-full bg-gradient-to-r from-primary to-yellow-500 text-background p-6 rounded-2xl shadow-[0_0_30px_-5px_rgba(241,196,15,0.4)] relative overflow-hidden group"
      >
        <div className="relative z-10 flex items-center justify-between">
          <div className="text-left">
            <h2 className="text-2xl font-bold font-display">Ask Bogdan</h2>
            <p className="text-background/80 font-medium mt-1">AI Mechanic Assistant</p>
          </div>
          <div className="bg-black/10 p-3 rounded-full">
            <MessageCircle className="w-8 h-8" />
          </div>
        </div>
        
        {/* Decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500" />
      </motion.button>

      {/* Quick Links Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Link href="/service" className="block">
          <div className="bg-card hover:bg-card/80 p-5 rounded-2xl border border-white/5 transition-all hover:border-primary/30 group cursor-pointer h-full">
            <Wrench className="w-6 h-6 text-muted-foreground group-hover:text-primary mb-4 transition-colors" />
            <h3 className="text-lg font-semibold text-white">Maintenance</h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-muted-foreground">View schedule</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </Link>
        
        <Link href="/expenses" className="block">
          <div className="bg-card hover:bg-card/80 p-5 rounded-2xl border border-white/5 transition-all hover:border-primary/30 group cursor-pointer h-full">
            <div className="w-6 h-6 mb-4 rounded-full border-2 border-muted-foreground/30 group-hover:border-primary transition-colors" />
            <h3 className="text-lg font-semibold text-white">Expenses</h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-muted-foreground">Track costs</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </Link>
      </div>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 bg-card" />
          <Skeleton className="h-4 w-24 bg-card" />
        </div>
        <Skeleton className="h-10 w-32 rounded-full bg-card" />
      </div>
      <Skeleton className="aspect-video w-full rounded-3xl bg-card" />
      <Skeleton className="h-24 w-full rounded-2xl bg-card" />
    </div>
  );
}
