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
import { Save, Download, Sparkles, Plus, Trash2 } from "lucide-react";

interface ResumeData {
  personal: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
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
  projects: Array<{
    name: string;
    description: string;
    technologies: string;
    link: string;
  }>;
  certificates: Array<{
    name: string;
    issuer: string;
    date: string;
    description: string;
  }>;
  skills: string[];
}

const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [data, setData] = useState<ResumeData>({
    personal: { name: "", email: "", phone: "", location: "", linkedin: "" },
    summary: "",
    experience: [{ company: "", position: "", duration: "", description: "" }],
    education: [{ school: "", degree: "", year: "" }],
    projects: [{ name: "", description: "", technologies: "", link: "" }],
    certificates: [{ name: "", issuer: "", date: "", description: "" }],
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
                <div>
                  <Label>LinkedIn Profile</Label>
                  <Input
                    value={data.personal.linkedin}
                    onChange={(e) => updatePersonal("linkedin", e.target.value)}
                    placeholder="linkedin.com/in/yourprofile"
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

            <Card>
              <CardHeader>
                <CardTitle>Work Experience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.experience.map((exp, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Company</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => {
                            const newExp = [...data.experience];
                            newExp[index].company = e.target.value;
                            setData(prev => ({ ...prev, experience: newExp }));
                          }}
                          placeholder="Company Name"
                        />
                      </div>
                      <div>
                        <Label>Position</Label>
                        <Input
                          value={exp.position}
                          onChange={(e) => {
                            const newExp = [...data.experience];
                            newExp[index].position = e.target.value;
                            setData(prev => ({ ...prev, experience: newExp }));
                          }}
                          placeholder="Job Title"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Duration</Label>
                      <Input
                        value={exp.duration}
                        onChange={(e) => {
                          const newExp = [...data.experience];
                          newExp[index].duration = e.target.value;
                          setData(prev => ({ ...prev, experience: newExp }));
                        }}
                        placeholder="Jan 2020 - Present"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={exp.description}
                        onChange={(e) => {
                          const newExp = [...data.experience];
                          newExp[index].description = e.target.value;
                          setData(prev => ({ ...prev, experience: newExp }));
                        }}
                        placeholder="Describe your responsibilities and achievements..."
                        rows={3}
                      />
                    </div>
                    {data.experience.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newExp = data.experience.filter((_, i) => i !== index);
                          setData(prev => ({ ...prev, experience: newExp }));
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => {
                    setData(prev => ({
                      ...prev,
                      experience: [...prev.experience, { company: "", position: "", duration: "", description: "" }]
                    }));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Experience
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Education</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.education.map((edu, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg">
                    <div>
                      <Label>School/University</Label>
                      <Input
                        value={edu.school}
                        onChange={(e) => {
                          const newEdu = [...data.education];
                          newEdu[index].school = e.target.value;
                          setData(prev => ({ ...prev, education: newEdu }));
                        }}
                        placeholder="University Name"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Degree</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => {
                            const newEdu = [...data.education];
                            newEdu[index].degree = e.target.value;
                            setData(prev => ({ ...prev, education: newEdu }));
                          }}
                          placeholder="Bachelor of Science"
                        />
                      </div>
                      <div>
                        <Label>Year</Label>
                        <Input
                          value={edu.year}
                          onChange={(e) => {
                            const newEdu = [...data.education];
                            newEdu[index].year = e.target.value;
                            setData(prev => ({ ...prev, education: newEdu }));
                          }}
                          placeholder="2020"
                        />
                      </div>
                    </div>
                    {data.education.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newEdu = data.education.filter((_, i) => i !== index);
                          setData(prev => ({ ...prev, education: newEdu }));
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => {
                    setData(prev => ({
                      ...prev,
                      education: [...prev.education, { school: "", degree: "", year: "" }]
                    }));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Education
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Projects</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.projects.map((project, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg">
                    <div>
                      <Label>Project Name</Label>
                      <Input
                        value={project.name}
                        onChange={(e) => {
                          const newProjects = [...data.projects];
                          newProjects[index].name = e.target.value;
                          setData(prev => ({ ...prev, projects: newProjects }));
                        }}
                        placeholder="Project Title"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={project.description}
                        onChange={(e) => {
                          const newProjects = [...data.projects];
                          newProjects[index].description = e.target.value;
                          setData(prev => ({ ...prev, projects: newProjects }));
                        }}
                        placeholder="Describe the project..."
                        rows={2}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Technologies</Label>
                        <Input
                          value={project.technologies}
                          onChange={(e) => {
                            const newProjects = [...data.projects];
                            newProjects[index].technologies = e.target.value;
                            setData(prev => ({ ...prev, projects: newProjects }));
                          }}
                          placeholder="React, Node.js, MongoDB"
                        />
                      </div>
                      <div>
                        <Label>Link</Label>
                        <Input
                          value={project.link}
                          onChange={(e) => {
                            const newProjects = [...data.projects];
                            newProjects[index].link = e.target.value;
                            setData(prev => ({ ...prev, projects: newProjects }));
                          }}
                          placeholder="github.com/yourproject"
                        />
                      </div>
                    </div>
                    {data.projects.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newProjects = data.projects.filter((_, i) => i !== index);
                          setData(prev => ({ ...prev, projects: newProjects }));
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => {
                    setData(prev => ({
                      ...prev,
                      projects: [...prev.projects, { name: "", description: "", technologies: "", link: "" }]
                    }));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Project
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Certificates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.certificates.map((cert, index) => (
                  <div key={index} className="space-y-3 p-4 border rounded-lg">
                    <div>
                      <Label>Certificate Name</Label>
                      <Input
                        value={cert.name}
                        onChange={(e) => {
                          const newCerts = [...data.certificates];
                          newCerts[index].name = e.target.value;
                          setData(prev => ({ ...prev, certificates: newCerts }));
                        }}
                        placeholder="AWS Certified Solutions Architect"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Issuer</Label>
                        <Input
                          value={cert.issuer}
                          onChange={(e) => {
                            const newCerts = [...data.certificates];
                            newCerts[index].issuer = e.target.value;
                            setData(prev => ({ ...prev, certificates: newCerts }));
                          }}
                          placeholder="Amazon Web Services"
                        />
                      </div>
                      <div>
                        <Label>Date</Label>
                        <Input
                          value={cert.date}
                          onChange={(e) => {
                            const newCerts = [...data.certificates];
                            newCerts[index].date = e.target.value;
                            setData(prev => ({ ...prev, certificates: newCerts }));
                          }}
                          placeholder="Jan 2023"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Description (Optional)</Label>
                      <Input
                        value={cert.description}
                        onChange={(e) => {
                          const newCerts = [...data.certificates];
                          newCerts[index].description = e.target.value;
                          setData(prev => ({ ...prev, certificates: newCerts }));
                        }}
                        placeholder="Brief description or credential ID"
                      />
                    </div>
                    {data.certificates.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newCerts = data.certificates.filter((_, i) => i !== index);
                          setData(prev => ({ ...prev, certificates: newCerts }));
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => {
                    setData(prev => ({
                      ...prev,
                      certificates: [...prev.certificates, { name: "", issuer: "", date: "", description: "" }]
                    }));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Certificate
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.skills.map((skill, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={skill}
                      onChange={(e) => {
                        const newSkills = [...data.skills];
                        newSkills[index] = e.target.value;
                        setData(prev => ({ ...prev, skills: newSkills }));
                      }}
                      placeholder="JavaScript, Python, etc."
                    />
                    {data.skills.length > 1 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newSkills = data.skills.filter((_, i) => i !== index);
                          setData(prev => ({ ...prev, skills: newSkills }));
                        }}
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => {
                    setData(prev => ({
                      ...prev,
                      skills: [...prev.skills, ""]
                    }));
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Skill
                </Button>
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
                        {data.personal.linkedin && <span>• {data.personal.linkedin}</span>}
                      </div>
                    </div>

                    {data.summary && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Professional Summary</h3>
                        <p className="text-sm text-muted-foreground">{data.summary}</p>
                      </div>
                    )}

                    {data.experience.some(exp => exp.company || exp.position) && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Work Experience</h3>
                        <div className="space-y-3">
                          {data.experience.map((exp, index) => (
                            (exp.company || exp.position) && (
                              <div key={index} className="space-y-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-semibold text-sm">{exp.position}</p>
                                    <p className="text-sm text-muted-foreground">{exp.company}</p>
                                  </div>
                                  {exp.duration && (
                                    <p className="text-xs text-muted-foreground">{exp.duration}</p>
                                  )}
                                </div>
                                {exp.description && (
                                  <p className="text-xs text-muted-foreground">{exp.description}</p>
                                )}
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    )}

                    {data.education.some(edu => edu.school || edu.degree) && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Education</h3>
                        <div className="space-y-2">
                          {data.education.map((edu, index) => (
                            (edu.school || edu.degree) && (
                              <div key={index} className="flex justify-between items-start">
                                <div>
                                  <p className="font-semibold text-sm">{edu.degree}</p>
                                  <p className="text-sm text-muted-foreground">{edu.school}</p>
                                </div>
                                {edu.year && (
                                  <p className="text-xs text-muted-foreground">{edu.year}</p>
                                )}
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    )}

                    {data.projects.some(proj => proj.name) && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Projects</h3>
                        <div className="space-y-3">
                          {data.projects.map((proj, index) => (
                            proj.name && (
                              <div key={index} className="space-y-1">
                                <p className="font-semibold text-sm">{proj.name}</p>
                                {proj.description && (
                                  <p className="text-xs text-muted-foreground">{proj.description}</p>
                                )}
                                {proj.technologies && (
                                  <p className="text-xs text-muted-foreground italic">Technologies: {proj.technologies}</p>
                                )}
                                {proj.link && (
                                  <p className="text-xs text-primary">{proj.link}</p>
                                )}
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    )}

                    {data.certificates.some(cert => cert.name) && (
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Certificates</h3>
                        <div className="space-y-2">
                          {data.certificates.map((cert, index) => (
                            cert.name && (
                              <div key={index} className="flex justify-between items-start">
                                <div>
                                  <p className="font-semibold text-sm">{cert.name}</p>
                                  <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                                  {cert.description && (
                                    <p className="text-xs text-muted-foreground">{cert.description}</p>
                                  )}
                                </div>
                                {cert.date && (
                                  <p className="text-xs text-muted-foreground">{cert.date}</p>
                                )}
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    )}

                    {data.skills.some(skill => skill) && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {data.skills.filter(skill => skill).map((skill, index) => (
                            <span key={index} className="text-xs bg-muted px-3 py-1 rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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