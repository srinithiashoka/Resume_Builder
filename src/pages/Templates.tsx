import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import templateModern from "@/assets/template-modern.jpg";
import templateClean from "@/assets/template-clean.jpg";
import templateCorporate from "@/assets/template-corporate.jpg";
import templateCreative from "@/assets/template-creative.jpg";
import templateMinimal from "@/assets/template-minimal.jpg";
import templateExecutive from "@/assets/template-executive.jpg";

const templates = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean and contemporary design with elegant typography",
    image: templateModern,
  },
  {
    id: "clean",
    name: "Clean",
    description: "Professional traditional layout perfect for any industry",
    image: templateClean,
  },
  {
    id: "corporate",
    name: "Corporate",
    description: "Structured business-oriented design for corporate roles",
    image: templateCorporate,
  },
  {
    id: "creative",
    name: "Creative",
    description: "Bold and colorful design for creative professionals",
    image: templateCreative,
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Elegant simplicity with focus on white space",
    image: templateMinimal,
  },
  {
    id: "executive",
    name: "Executive",
    description: "Sophisticated design for senior-level positions",
    image: templateExecutive,
  },
];

const Templates = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleUseTemplate = async (templateId: string) => {
    if (!user) {
      toast.error("Please sign in to create a resume");
      navigate("/auth");
      return;
    }

    setIsLoading(templateId);
    try {
      const { data, error } = await supabase
        .from("resumes")
        .insert({
          user_id: user.id,
          template_id: templateId,
          title: `New ${templates.find(t => t.id === templateId)?.name} Resume`,
          data: {
            personal: { name: "", email: "", phone: "", location: "", linkedin: "" },
            summary: "",
            experience: [],
            education: [],
            projects: [],
            certificates: [],
            skills: [],
          },
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Resume created successfully!");
      navigate(`/editor/${data.id}`);
    } catch (error) {
      toast.error("Failed to create resume");
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Template</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select a professional template to get started. You can customize it later.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {templates.map((template) => (
            <Card key={template.id} className="overflow-hidden hover:shadow-xl transition-shadow">
              <div className="aspect-[8.5/11] overflow-hidden bg-muted">
                <img
                  src={template.image}
                  alt={`${template.name} template`}
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => handleUseTemplate(template.id)}
                  disabled={isLoading === template.id}
                >
                  {isLoading === template.id ? "Creating..." : "Use This Template"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Templates;