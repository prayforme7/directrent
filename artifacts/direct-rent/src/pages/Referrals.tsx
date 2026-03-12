import { useGetMyReferrals, useListMyReferralHistory } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Gift, Copy, Check, Users, BadgeDollarSign, Share2, ChevronRight, Sparkles } from "lucide-react";
import { format } from "date-fns";

export function Referrals() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const { data: stats, isLoading: loadingStats } = useGetMyReferrals({ query: { enabled: isAuthenticated } });
  const { data: history, isLoading: loadingHistory } = useListMyReferralHistory({ query: { enabled: isAuthenticated } });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center justify-center text-center gap-6">
        <div className="bg-primary/10 p-5 rounded-full">
          <Gift className="w-12 h-12 text-primary" />
        </div>
        <h1 className="text-3xl font-bold">Refer & Earn ₦2,000</h1>
        <p className="text-muted-foreground max-w-md text-base">
          Sign in to get your personal referral link and start earning ₦2,000 for every friend who joins DirectRent.
        </p>
        <div className="flex gap-3">
          <Button onClick={() => setLocation("/register")} size="lg" className="rounded-xl font-semibold px-8">
            Sign Up Free
          </Button>
          <Button onClick={() => setLocation("/login")} variant="outline" size="lg" className="rounded-xl font-semibold">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <Gift className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">Refer & Earn</h1>
        </div>
        <p className="text-muted-foreground">
          Earn <span className="text-primary font-semibold">₦2,000</span> for every friend who signs up using your referral link.
        </p>
      </motion.div>

      {/* How it works */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-8">
        <Card className="border border-primary/20 bg-primary/5 rounded-2xl shadow-none">
          <CardContent className="p-6">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> How It Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { step: "1", title: "Share Your Link", desc: "Copy your unique referral link and share it with friends." },
                { step: "2", title: "Friend Signs Up", desc: "Your friend registers on DirectRent using your link." },
                { step: "3", title: "You Earn ₦2,000", desc: "Instantly credited to your account once they join." },
              ].map(({ step, title, desc }) => (
                <div key={step} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                    {step}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Card className="rounded-2xl border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-xl">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{loadingStats ? "—" : stats?.totalReferrals ?? 0}</p>
              <p className="text-sm text-muted-foreground">Total Referrals</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl">
              <BadgeDollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">₦{loadingStats ? "—" : (stats?.totalEarnings ?? 0).toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Earned</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/50">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-xl">
              <Gift className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">₦2,000</p>
              <p className="text-sm text-muted-foreground">Per Referral</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Referral Link */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-8">
        <Card className="rounded-2xl border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 className="w-4 h-4" /> Your Referral Link
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingStats ? (
              <div className="h-12 bg-muted animate-pulse rounded-xl" />
            ) : (
              <>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted rounded-xl px-4 py-3 text-sm font-mono text-muted-foreground truncate select-all">
                    {stats?.referralLink}
                  </div>
                  <Button
                    onClick={() => handleCopy(stats?.referralLink || "")}
                    className="rounded-xl shrink-0 gap-2"
                    variant={copied ? "secondary" : "default"}
                  >
                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                  </Button>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-sm text-muted-foreground">Your code:</span>
                  <Badge className="font-mono text-sm tracking-widest px-3 py-1">
                    {stats?.referralCode}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => handleCopy(stats?.referralCode || "")}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Referral History */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="rounded-2xl border-border/50">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="w-4 h-4" /> Referral History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loadingHistory ? (
              <div className="p-8 text-center text-muted-foreground">Loading...</div>
            ) : !history?.length ? (
              <div className="p-12 text-center text-muted-foreground">
                <Users className="w-10 h-10 mx-auto mb-4 opacity-30" />
                <p className="font-medium">No referrals yet</p>
                <p className="text-sm mt-1">Share your link to start earning!</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {history.map(ref => (
                  <div key={ref.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {ref.referredUserName?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{ref.referredUserName || "Anonymous"}</p>
                        <p className="text-xs text-muted-foreground">
                          {ref.createdAt ? format(new Date(ref.createdAt), "MMM d, yyyy") : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={`text-xs ${ref.status === "completed" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                        {ref.status}
                      </Badge>
                      <span className="font-semibold text-emerald-600 text-sm">+₦{ref.rewardAmount.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
