import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useRegisterUser } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Home, Loader2, Key, User as UserIcon, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const registerMutation = useRegisterUser();

  const urlParams = new URLSearchParams(window.location.search);
  const refFromUrl = urlParams.get("ref") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "tenant" as "tenant" | "landlord",
    referralCode: refFromUrl,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({
      data: { name: formData.name, email: formData.email, password: formData.password, phone: formData.phone, role: formData.role, referralCode: formData.referralCode || undefined } as any
    }, {
      onSuccess: () => {
        toast({ title: "Account created!", description: "Please sign in to continue." });
        setLocation("/login");
      },
      onError: (err: any) => {
        toast({
          title: "Registration failed",
          description: err.message || "An error occurred during registration.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row-reverse">
      <div className="hidden md:flex flex-1 bg-secondary relative items-center justify-center overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-30 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
        
        <div className="relative z-10 p-12 text-foreground max-w-lg">
          <Link href="/" className="inline-flex items-center gap-2 mb-12 opacity-80 hover:opacity-100 transition-opacity text-primary">
            <Home className="w-5 h-5" />
            <span className="font-display font-bold text-xl">DirectRent</span>
          </Link>
          <h1 className="text-5xl font-bold font-display leading-tight mb-6">
            Join the modern rental network.
          </h1>
          <div className="space-y-6 mt-10">
            <div className="flex gap-4">
              <div className="bg-primary/10 p-3 rounded-xl h-fit text-primary"><UserIcon className="w-6 h-6" /></div>
              <div>
                <h3 className="font-bold text-lg">For Tenants</h3>
                <p className="text-muted-foreground">Find verified homes and communicate directly with owners.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-accent/10 p-3 rounded-xl h-fit text-accent"><Key className="w-6 h-6" /></div>
              <div>
                <h3 className="font-bold text-lg">For Landlords</h3>
                <p className="text-muted-foreground">List your properties for free and manage inquiries effortlessly.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-8 md:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="md:hidden flex items-center justify-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 text-primary">
              <Home className="w-6 h-6" />
              <span className="font-display font-bold text-2xl">DirectRent</span>
            </Link>
          </div>

          <div>
            <h2 className="text-3xl font-bold font-display mb-2 text-foreground">Create an Account</h2>
            <p className="text-muted-foreground">Get started with DirectRent today</p>
          </div>

          {formData.referralCode && (
            <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3 text-sm text-primary font-medium">
              <Gift className="w-4 h-4 shrink-0" />
              You were referred! Code <Badge className="font-mono mx-1">{formData.referralCode}</Badge> applied.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-3 mb-6 bg-secondary/30 p-4 rounded-2xl border border-border/50">
              <Label className="text-base font-semibold">I want to...</Label>
              <RadioGroup 
                defaultValue="tenant" 
                value={formData.role}
                onValueChange={(val: any) => setFormData({...formData, role: val})}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2 bg-background p-3 rounded-xl border border-border flex-1">
                  <RadioGroupItem value="tenant" id="tenant" />
                  <Label htmlFor="tenant" className="cursor-pointer">Rent a home</Label>
                </div>
                <div className="flex items-center space-x-2 bg-background p-3 rounded-xl border border-border flex-1">
                  <RadioGroupItem value="landlord" id="landlord" />
                  <Label htmlFor="landlord" className="cursor-pointer">List property</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input 
                id="name" 
                required 
                className="h-12 rounded-xl" 
                placeholder="John Doe"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input 
                id="email" 
                type="email" 
                required 
                className="h-12 rounded-xl" 
                placeholder="name@example.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                className="h-12 rounded-xl"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold shadow-md" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-muted-foreground text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
