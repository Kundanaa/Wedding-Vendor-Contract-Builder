import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AuthService, ContractService, AIService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Sparkles, Save, Loader2 } from "lucide-react";

interface ContractFormProps {
  onSave: () => void;
  onCancel: () => void;
}

export const ContractForm = ({ onSave, onCancel }: ContractFormProps) => {
  const [clientName, setClientName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventVenue, setEventVenue] = useState("");
  const [servicePackage, setServicePackage] = useState("");
  const [amount, setAmount] = useState("");
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  
  const user = AuthService.getCurrentUser();

  const handleGenerateContent = async () => {
    if (!clientName || !eventDate || !eventVenue || !servicePackage || !amount) {
      toast({
        title: "Missing information",
        description: "Please fill in all the basic details before generating content.",
        variant: "destructive",
      });
      return;
    }

    if (!user) return;

    setIsGenerating(true);
    try {
      const generatedContent = await AIService.generateContractContent(
        user.vendorType,
        clientName,
        eventDate,
        eventVenue,
        servicePackage,
        parseFloat(amount)
      );
      setContent(generatedContent);
      toast({
        title: "Content generated!",
        description: "AI has created your contract template. Review and edit as needed.",
      });
    } catch (error) {
      toast({
        title: "Generation failed",
        description: "Unable to generate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!clientName || !eventDate || !eventVenue || !servicePackage || !amount || !content) {
      toast({
        title: "Missing information",
        description: "Please fill in all fields before saving.",
        variant: "destructive",
      });
      return;
    }

    if (!user) return;

    setIsSaving(true);
    try {
      ContractService.saveContract({
        clientName,
        eventDate,
        eventVenue,
        servicePackage,
        amount: parseFloat(amount),
        content,
        status: 'draft',
        vendorId: user.id,
      });

      toast({
        title: "Contract saved!",
        description: "Your contract has been saved as a draft.",
      });
      onSave();
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Unable to save contract. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="bg-card/80 backdrop-blur-sm border-b shadow-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <h1 className="text-xl font-semibold">Create New Contract</h1>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Contract
              </>
            )}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contract Details Form */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Contract Details</CardTitle>
                <CardDescription>
                  Basic information about the client and event
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="John & Jane Smith"
                    className="transition-all duration-300 focus:shadow-glow"
                  />
                </div>

                <div>
                  <Label htmlFor="eventDate">Event Date</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="transition-all duration-300 focus:shadow-glow"
                  />
                </div>

                <div>
                  <Label htmlFor="eventVenue">Event Venue</Label>
                  <Input
                    id="eventVenue"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                    placeholder="The Grand Ballroom"
                    className="transition-all duration-300 focus:shadow-glow"
                  />
                </div>

                <div>
                  <Label htmlFor="servicePackage">Service Package</Label>
                  <Input
                    id="servicePackage"
                    value={servicePackage}
                    onChange={(e) => setServicePackage(e.target.value)}
                    placeholder="Premium Wedding Package"
                    className="transition-all duration-300 focus:shadow-glow"
                  />
                </div>

                <div>
                  <Label htmlFor="amount">Contract Amount ($)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="5000"
                    className="transition-all duration-300 focus:shadow-glow"
                  />
                </div>

                <Button
                  onClick={handleGenerateContent}
                  disabled={isGenerating}
                  className="w-full bg-gradient-accent text-accent-foreground hover:shadow-glow transition-all duration-300"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate with AI
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Contract Content Editor */}
          <div className="lg:col-span-2">
            <Card className="shadow-card h-full">
              <CardHeader>
                <CardTitle>Contract Content</CardTitle>
                <CardDescription>
                  Edit your contract terms and conditions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Use the 'Generate with AI' button to create a professional contract template, or write your own content here..."
                  className="min-h-[500px] font-mono text-sm transition-all duration-300 focus:shadow-glow resize-none"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};