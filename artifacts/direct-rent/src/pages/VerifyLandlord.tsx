import { useState } from "react";
import { useLocation } from "wouter";
import { useVerifyLandlord } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, Loader2 } from "lucide-react";

export function VerifyLandlord() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const verifyMutation = useVerifyLandlord();

  const [formData, setFormData] = useState({
    idType: "",
    idNumber: "",
    phone: "",
    bio: ""
  });

  if (!user || user.role !== "landlord") {
    setLocation("/");
    return null;
  }

  if (user.isVerified || user.verificationStatus === "pending") {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-lg">
        <ShieldCheck className="w-16 h-16 text-accent mx-auto mb-6" />
        <h2 className="text-3xl font-bold font-display mb-4">Verification Status: {user.verificationStatus}</h2>
        <p className="text-muted-foreground mb-8">
          {user.isVerified 
            ? "Your account is already verified! You can list properties." 
            : "Your verification request is currently under review. We'll notify you soon."}
        </p>
        <Button onClick={() => setLocation("/dashboard")} className="rounded-xl">Return to Dashboard</Button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.idType) {
      toast({ title: "Error", description: "Please select an ID type.", variant: "destructive" });
      return;
    }

    verifyMutation.mutate({
      data: formData
    }, {
      onSuccess: () => {
        toast({ title: "Verification Submitted", description: "We will review your documents shortly." });
        setLocation("/dashboard");
        // In a real app we might want to refresh the user context here, 
        // but invalidating queries handles it if dashboard relies on me endpoint
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight mb-3">Get Verified</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          To maintain a safe community, we require all landlords to verify their identity before listing properties.
        </p>
      </div>

      <Card className="rounded-3xl shadow-lg border-border/50 overflow-hidden">
        <div className="bg-secondary/30 p-6 border-b border-border/50">
          <h3 className="font-semibold text-lg">Identity Details</h3>
          <p className="text-sm text-muted-foreground">Your information is encrypted and securely stored.</p>
        </div>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="idType">ID Type</Label>
                <Select onValueChange={(val) => setFormData({...formData, idType: val})}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select ID Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="drivers_license">Driver's License</SelectItem>
                    <SelectItem value="state_id">State ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="idNumber">ID Number</Label>
                <Input 
                  id="idNumber" 
                  required 
                  className="h-12 rounded-xl"
                  value={formData.idNumber}
                  onChange={e => setFormData({...formData, idNumber: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone Number</Label>
              <Input 
                id="phone" 
                required 
                className="h-12 rounded-xl"
                placeholder="(555) 123-4567"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Public Bio (Optional)</Label>
              <Textarea 
                id="bio" 
                placeholder="Tell prospective tenants a bit about yourself as a landlord..."
                className="rounded-xl resize-none"
                rows={4}
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
              />
              <p className="text-xs text-muted-foreground">This will be shown on your public landlord profile.</p>
            </div>

            <div className="bg-blue-50 text-blue-900 p-4 rounded-xl text-sm mt-8 border border-blue-100">
              <span className="font-semibold">Note:</span> In a production environment, you would be prompted to upload photos of your ID documents here.
            </div>

            <Button type="submit" size="lg" className="w-full h-14 rounded-xl text-lg font-semibold shadow-md mt-6" disabled={verifyMutation.isPending}>
              {verifyMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit for Verification"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
