import { Plus, Sparkles, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeroCard } from "@/components/HeroCard";
import { FeatureCard } from "@/components/FeatureCard";
import { TemplateCard } from "@/components/TemplateCard";
import { useToast } from "@/hooks/use-toast";
import recordFeature from "@/assets/record-feature.jpg";
import ttsFeature from "@/assets/tts-feature.jpg";

const Index = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleFeatureClick = (feature: string) => {
    toast({
      title: "Coming Soon",
      description: `${feature} feature will be available soon!`,
    });
  };

  const templates = [
    { name: "YouTube", icon: "▶️", gradient: "bg-gradient-to-br from-red-500 to-red-600" },
    { name: "Instagram", icon: "📸", gradient: "bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400" },
    { name: "Intro & outro", icon: "🎬", gradient: "bg-gradient-to-br from-yellow-400 to-yellow-500" },
    { name: "Gaming", icon: "🎮", gradient: "bg-gradient-to-br from-purple-600 to-indigo-600" },
    { name: "Corporate", icon: "💼", gradient: "bg-gradient-to-br from-blue-500 to-cyan-500" },
    { name: "Slideshows", icon: "📊", gradient: "bg-gradient-to-br from-violet-500 to-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1400px] mx-auto px-8 py-8 space-y-10">
        {/* Welcome Section */}
        <div className="space-y-6">
          <h1 className="text-2xl font-semibold">Good to see you again</h1>
          
          <div className="grid md:grid-cols-2 gap-4">
            <HeroCard
              title="Create a new video"
              description="Start from scratch"
              icon={Plus}
              gradient="purple"
              onClick={() => navigate("/editor")}
            />
            <HeroCard
              title="Create a video with AI"
              description="Quickly auto compose a video using your own media"
              icon={Sparkles}
              gradient="blue"
              onClick={() => handleFeatureClick("AI Video")}
            />
          </div>
        </div>

        {/* Quick Features Section */}
        <div className="space-y-6 bg-muted/20 rounded-xl p-8">
          <h2 className="text-xl font-semibold">Get started with these easy edits</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <FeatureCard
              title="Record yourself"
              description="Use your microphone, screen or webcam"
              image={recordFeature}
              onTryIt={() => handleFeatureClick("Record")}
            />
            <FeatureCard
              title="Text to speech"
              description="Explore lifelike voices in over 80 languages"
              image={ttsFeature}
              onTryIt={() => handleFeatureClick("Text to Speech")}
            />
          </div>
        </div>

        {/* Templates Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Get inspired with a template</h2>
            <Button variant="link" className="text-primary">
              All templates
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {templates.map((template) => (
              <TemplateCard
                key={template.name}
                name={template.name}
                icon={template.icon}
                gradient={template.gradient}
                onClick={() => handleFeatureClick(template.name)}
              />
            ))}
          </div>
        </div>

        {/* Your Videos Section */}
        <div className="space-y-6 pb-12">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your videos</h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search videos"
                  className="pl-10 w-64"
                />
              </div>
              <Button variant="ghost" size="sm">
                Sort by
              </Button>
            </div>
          </div>
          
          <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
            <p className="text-muted-foreground">No videos yet. Start creating your first video!</p>
            <Button
              onClick={() => handleFeatureClick("Create First Video")}
              className="mt-4"
              variant="default"
            >
              Create your first video
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
