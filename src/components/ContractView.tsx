import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Contract, ContractService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Edit3, Save, Signature, Type, CheckCircle2, Loader2 } from "lucide-react";

interface ContractViewProps {
  contract: Contract;
  onUpdate: () => void;
  onBack: () => void;
}

export const ContractView = ({ contract, onUpdate, onBack }: ContractViewProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(contract.content);
  const [isSignatureMode, setIsSignatureMode] = useState(false);
  const [signatureType, setSignatureType] = useState<'drawn' | 'typed'>('drawn');
  const [typedSignature, setTypedSignature] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const handleSaveContent = async () => {
    setIsSaving(true);
    try {
      ContractService.updateContract(contract.id, { content });
      toast({
        title: "Contract updated",
        description: "Your changes have been saved.",
      });
      setIsEditing(false);
      onUpdate();
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Unable to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSign = async () => {
    let signature = "";
    
    if (signatureType === 'drawn') {
      const canvas = canvasRef.current;
      if (canvas) {
        signature = canvas.toDataURL();
      }
    } else {
      signature = typedSignature;
    }

    if (!signature) {
      toast({
        title: "No signature",
        description: "Please provide a signature before signing.",
        variant: "destructive",
      });
      return;
    }

    try {
      ContractService.updateContract(contract.id, {
        status: 'signed',
        signature,
        signatureType,
      });
      
      toast({
        title: "Contract signed!",
        description: "The contract has been officially signed.",
      });
      
      setIsSignatureMode(false);
      onUpdate();
    } catch (error) {
      toast({
        title: "Signing failed",
        description: "Unable to sign contract. Please try again.",
        variant: "destructive",
      });
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    
    const draw = (e: MouseEvent) => {
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.stroke();
    };

    const stopDrawing = () => {
      document.removeEventListener('mousemove', draw);
      document.removeEventListener('mouseup', stopDrawing);
    };

    document.addEventListener('mousemove', draw);
    document.addEventListener('mouseup', stopDrawing);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <header className="bg-card/80 backdrop-blur-sm border-b shadow-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-xl font-semibold">{contract.clientName}</h1>
              <p className="text-sm text-muted-foreground">
                {new Date(contract.eventDate).toLocaleDateString()} • {contract.eventVenue}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant={contract.status === 'signed' ? 'default' : 'secondary'}
              className={contract.status === 'signed' ? 'bg-success text-success-foreground' : ''}
            >
              {contract.status === 'signed' ? (
                <>
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Signed
                </>
              ) : (
                'Draft'
              )}
            </Badge>
            {!isEditing && contract.status === 'draft' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
            {contract.status === 'draft' && !isSignatureMode && (
              <Button
                onClick={() => setIsSignatureMode(true)}
                className="bg-gradient-primary hover:shadow-glow transition-all duration-300"
              >
                <Signature className="w-4 h-4 mr-2" />
                Sign Contract
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Contract Details */}
        <Card className="shadow-card mb-6">
          <CardHeader>
            <CardTitle>Contract Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Client</span>
                <p className="font-semibold">{contract.clientName}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-muted-foreground">Event Date</span>
                <p className="font-semibold">{new Date(contract.eventDate).toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-muted-foreground">Venue</span>
                <p className="font-semibold">{contract.eventVenue}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-muted-foreground">Amount</span>
                <p className="font-semibold">${contract.amount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Signature Section */}
        {isSignatureMode && (
          <Card className="shadow-card mb-6">
            <CardHeader>
              <CardTitle>Digital Signature</CardTitle>
              <CardDescription>
                Sign your contract by drawing or typing your signature
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Button
                  variant={signatureType === 'drawn' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSignatureType('drawn')}
                >
                  <Signature className="w-4 h-4 mr-2" />
                  Draw Signature
                </Button>
                <Button
                  variant={signatureType === 'typed' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSignatureType('typed')}
                >
                  <Type className="w-4 h-4 mr-2" />
                  Type Signature
                </Button>
              </div>

              {signatureType === 'drawn' ? (
                <div className="space-y-2">
                  <canvas
                    ref={canvasRef}
                    width={400}
                    height={150}
                    className="border border-input rounded-md cursor-crosshair bg-background"
                    onMouseDown={startDrawing}
                    onLoad={setupCanvas}
                  />
                  <Button variant="outline" size="sm" onClick={clearCanvas}>
                    Clear
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder="Type your full name"
                    className="w-full p-4 border border-input rounded-md text-2xl font-script bg-background"
                    style={{ fontFamily: 'cursive' }}
                  />
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleSign}
                  className="bg-success text-success-foreground hover:bg-success/90"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Sign Contract
                </Button>
                <Button variant="outline" onClick={() => setIsSignatureMode(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contract Content */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Contract Content</CardTitle>
            {isEditing && (
              <div className="flex gap-2">
                <Button
                  onClick={handleSaveContent}
                  disabled={isSaving}
                  size="sm"
                  className="bg-gradient-primary"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsEditing(false);
                    setContent(contract.content);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[500px] font-mono text-sm resize-none"
              />
            ) : (
              <div className="min-h-[500px] p-4 bg-muted/30 rounded-md">
                <pre className="whitespace-pre-wrap font-mono text-sm">{contract.content}</pre>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Signature Display */}
        {contract.status === 'signed' && contract.signature && (
          <Card className="shadow-card mt-6">
            <CardHeader>
              <CardTitle>Signature</CardTitle>
            </CardHeader>
            <CardContent>
              {contract.signatureType === 'drawn' ? (
                <img 
                  src={contract.signature} 
                  alt="Contract signature" 
                  className="border border-input rounded-md max-w-md"
                />
              ) : (
                <div className="text-2xl font-script p-4 border border-input rounded-md max-w-md bg-muted/30">
                  {contract.signature}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Signed on {new Date(contract.updatedAt).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};