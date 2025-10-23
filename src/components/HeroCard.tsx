import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface HeroCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: "purple" | "blue";
  onClick: () => void;
}

export function HeroCard({ title, description, icon: Icon, gradient, onClick }: HeroCardProps) {
  const gradientClass = gradient === "purple" 
    ? "bg-gradient-to-r from-primary via-accent to-primary"
    : "bg-gradient-to-r from-secondary via-primary to-secondary";

  return (
    <Card
      onClick={onClick}
      className={`${gradientClass} p-8 cursor-pointer hover:opacity-90 transition-all duration-300 hover:shadow-xl border-0 text-primary-foreground group`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="text-primary-foreground/90 text-base">{description}</p>
        </div>
        <div className="rounded-full bg-white/20 p-3 group-hover:bg-white/30 transition-colors">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}
