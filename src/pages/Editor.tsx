import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/Navigation";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Save, Download, Sparkles } from "lucide-react";

interface ResumeData {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  summary: string;
  experience: Array<{
    company: string;
    position: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    school: string;
    degree: string;
    year: string;
  }>;
  skills: string[];
}

const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [data, setData] = useState<ResumeData>({
    personal: { name: "", email: "", phone: "", location: "" },
    summary: "",
    experience: [{ company: "", position: "", duration: "", description: "" }],
    education: [{ school: "", degree: "", year: "" }],
    skills: [""],
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      fetchResume();
    };

    checkAuth();
  }, [id, navigate]);

  const fetchResume = async () => {
    try {
      const { data: resume, error } = await supabase
        .from("resumes")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      setTitle(resume.title);
      setTemplateId(resume.template_id);
      setData(resume.data as unknown as ResumeData);
    } catch (error) {
      toast.error("Failed to load resume");
      navigate("/dashboard");
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("resumes")
        .update({ title, data: data as any })
        .eq("id", id);

      if (error) throw error;

      toast.success("Resume saved successfully!");
    } catch (error) {
      toast.error("Failed to save resume");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    toast.info("Export functionality coming soon!");
  };

  const handleOptimize = async () => {
    try {
      toast.info("Optimizing your resume with AI...");
      
      // Optimize summary if exists
      if (data.summary) {
        const { data: summaryResult, error: summaryError } = await supabase.functions.invoke(
          "optimize-resume",
          { body: { content: data.summary, type: "summary" } }
        );
        
        if (summaryError) throw summaryError;
        
        if (summaryResult?.optimizedContent) {
          setData(prev => ({ ...prev, summary: summaryResult.optimizedContent }));
        }
      }
      
      toast.success("Resume optimized for ATS!");
    } catch (error: any) {
      console.error("Optimization error:", error);
      if (error?.message?.includes("Rate limit")) {
        toast.error("Rate limit reached. Please try again later.");
      } else if (error?.message?.includes("credits")) {
        toast.error("AI credits exhausted. Please add credits to continue.");
      } else {
        toast.error("Failed to optimize resume");
      }
    }
  };

  const updatePersonal = (field: keyof ResumeData["personal"], value: string) => {
    setData(prev => ({
      ...prev,
      personal: { ...prev.personal, [field]: value }
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-2xl font-bold max-w-md border-none shadow-none focus-visible:ring-0 px-0"
            placeholder="Resume Title"
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleOptimize}>
              <Sparkles className="mr-2 h-4 w-4" />
              Optimize with AI
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        {/* Editor Layout */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Full Name</Label>
                  <Input
                    value={data.personal.name}
                    onChange={(e) => updatePersonal("name", e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={data.personal.email}
                    onChange={(e) => updatePersonal("email", e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={data.personal.phone}
                    onChange={(e) => updatePersonal("phone", e.target.value)}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    value={data.personal.location}
                    onChange={(e) => updatePersonal("location", e.target.value)}
                    placeholder="New York, NY"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Professional Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={data.summary}
                  onChange={(e) => setData(prev => ({ ...prev, summary: e.target.value }))}
                  placeholder="Write a brief summary about your professional background..."
                  rows={5}
                />
              </CardContent>
            </Card>
          </div>

          {/* Preview Panel */}
          <div className="lg:sticky lg:top-20 h-fit">
            <Card className="bg-card">
              <CardHeader>
                <CardTitle>Live Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-background rounded-lg shadow-lg p-8 min-h-[600px]">
                  {/* Resume Preview */}
                  <div className="space-y-6">
                    <div className="text-center border-b pb-4">
                      <h2 className="text-3xl font-bold">{data.personal.name || "Your Name"}</h2>
                      <div className="text-sm text-muted-foreground mt-2 space-x-2">
                        <span>{data.personal.email}</span>
                        {data.personal.phone && <span>• {data.personal.phone}</span>}
                        {data.personal.location && <span>• {data.personal.location}</span>}
                      </div>
                    </div>

                    {data.summary && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Professional Summary</h3>
                        <p className="text-sm text-muted-foreground">{data.summary}</p>
                      </div>
                    )}

                    <div>
                      <h3 className="text-lg font-semibold mb-2">Experience</h3>
                      <p className="text-sm text-muted-foreground">Add your work experience...</p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2">Education</h3>
                      <p className="text-sm text-muted-foreground">Add your education...</p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-2">Skills</h3>
                      <p className="text-sm text-muted-foreground">Add your skills...</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;