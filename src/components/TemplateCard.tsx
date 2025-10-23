import { Card } from "@/components/ui/card";

interface TemplateCardProps {
  name: string;
  icon: string;
  gradient: string;
  onClick: () => void;
}

export function TemplateCard({ name, icon, gradient, onClick }: TemplateCardProps) {
  return (
    <Card
      onClick={onClick}
      className="cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden group"
    >
      <div className={`aspect-video w-full ${gradient} flex items-center justify-center text-6xl group-hover:scale-105 transition-transform duration-300`}>
        {icon}
      </div>
      <div className="p-4">
        <p className="text-sm font-medium text-center">{name}</p>
      </div>
    </Card>
  );
}
