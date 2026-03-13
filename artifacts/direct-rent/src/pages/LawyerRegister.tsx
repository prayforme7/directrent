import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Scale, CheckCircle2, ShieldCheck, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl } from "@/lib/api";

export function LawyerRegister() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    phone: "",
    bio: "",
    barNumber: "",
    specialization: "",
    yearsExp: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      let res;

      if (isAuthenticated && user?.role !== "lawyer") {
        // Existing user switching to lawyer role — register new account
        res = await fetch(getApiUrl("/api/users/register"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
            bio: `[Lawyer] ${form.bio} | Bar#: ${form.barNumber} | Specialization: ${form.specialization} | ${form.yearsExp}yr exp`,
            role: "lawyer",
          }),
        });
      } else if (!isAuthenticated) {
        res = await fetch(getApiUrl("/api/users/register"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
            bio: `[Lawyer] ${form.bio} | Bar#: ${form.barNumber} | Specialization: ${form.specialization} | ${form.yearsExp}yr exp`,
            role: "lawyer",
          }),
        });
      } else {
        toast({ title: "Already registered as lawyer" });
        setDone(true);
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Registration failed");
      }

      setDone(true);
    } catch (err: any) {
      toast({ title: "Registration failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="container mx-auto px-4 py-20 max-w-lg text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold mb-3">Registration Submitted!</h2>
        <p className="text-muted-foreground mb-6">
          Your lawyer registration is pending admin review. You will be notified once approved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/login">
            <Button variant="outline" className="rounded-xl">Sign In</Button>
          </Link>
          <Link href="/">
            <Button className="rounded-xl">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="text-center mb-10">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Scale className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-display mb-2">Lawyer Registration</h1>
        <p className="text-muted-foreground">Join DirectRent's legal network and help resolve property disputes</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { icon: <Scale className="w-5 h-5" />, title: "Legal Authority", desc: "Handle property disputes" },
          { icon: <ShieldCheck className="w-5 h-5" />, title: "Admin Assigned", desc: "Cases matched by admin" },
          { icon: <CheckCircle2 className="w-5 h-5" />, title: "Earn Fees", desc: "Platform collects on your behalf" },
        ].map((item, i) => (
          <Card key={i} className="rounded-2xl shadow-none border-border/50">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-2">
                {item.icon}
              </div>
              <p className="font-semibold text-sm">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-3xl shadow-sm border-border/50">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-lg">Your Details</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Barr. Emeka Okafor" required className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="lawyer@example.com" required className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password *</Label>
                <Input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 8 characters" required minLength={8} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="+234 801 000 0000" className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="barNumber">Bar Number / License #</Label>
                <Input id="barNumber" name="barNumber" value={form.barNumber} onChange={handleChange} placeholder="NBA/2023/12345" className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="specialization">Specialization</Label>
                <Input id="specialization" name="specialization" value={form.specialization} onChange={handleChange} placeholder="Property Law, Dispute Resolution" className="rounded-xl" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="yearsExp">Years of Experience</Label>
                <Input id="yearsExp" name="yearsExp" type="number" value={form.yearsExp} onChange={handleChange} placeholder="5" min="0" className="rounded-xl" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Professional Bio</Label>
              <Textarea id="bio" name="bio" value={form.bio} onChange={handleChange} placeholder="Brief professional background..." rows={3} className="rounded-xl resize-none" />
            </div>
            <Button type="submit" className="w-full rounded-xl h-12 font-semibold shadow-md" disabled={loading}>
              {loading ? "Registering..." : <>Submit Registration <ArrowRight className="ml-2 w-4 h-4" /></>}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Already have an account? <Link href="/login" className="text-primary hover:underline">Sign in</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
