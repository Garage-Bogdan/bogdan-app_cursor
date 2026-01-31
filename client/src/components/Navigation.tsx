import { Link, useLocation } from "wouter";
import { Car, Wrench, PieChart, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Car, label: "Home" },
    { href: "/service", icon: Wrench, label: "Service" },
    { href: "/expenses", icon: PieChart, label: "Expenses" },
    { href: "/chat", icon: MessageCircle, label: "Ask Bogdan" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border/50 pb-safe md:pb-0 md:sticky md:top-0 md:bottom-auto md:h-screen md:w-20 md:flex-col md:border-t-0 md:border-r md:justify-start md:pt-8">
      <div className="flex justify-around items-center h-16 md:flex-col md:h-auto md:gap-8 md:w-full">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 md:w-12 md:h-12",
                isActive 
                  ? "text-primary bg-primary/10 md:bg-transparent md:text-primary md:shadow-[0_0_15px_-3px_rgba(241,196,15,0.4)]" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
              <span className="text-[10px] mt-1 font-medium md:hidden">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
