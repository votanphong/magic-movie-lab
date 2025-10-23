import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FeatureCardProps {
  title: string;
  description: string;
  image: string;
  onTryIt: () => void;
}

export function FeatureCard({ title, description, image, onTryIt }: FeatureCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer">
      <div className="aspect-video w-full overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <Button onClick={onTryIt} variant="secondary" size="sm">
          Try it
        </Button>
      </div>
    </Card>
  );
}
