import { useListLandlords } from "@workspace/api-client-react";
import { ShieldCheck, Phone, Mail, Home } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function Landlords() {
  const { data: landlords, isLoading } = useListLandlords();

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Verified Landlords</h1>
        </div>
        <p className="text-muted-foreground text-base">
          Every landlord on DirectRent is identity-verified. Rent with confidence — no agents, no hidden fees.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-44 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : !landlords || landlords.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <ShieldCheck className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">No verified landlords yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {landlords.map((landlord, i) => (
            <motion.div
              key={landlord.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <Card className="h-full hover:shadow-md transition-shadow border border-border/60">
                <CardContent className="p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                      {landlord.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground truncate">{landlord.name}</span>
                        {landlord.isVerified && (
                          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 flex items-center gap-1 shrink-0 text-xs px-2 py-0.5">
                            <ShieldCheck className="w-3 h-3" /> Verified
                          </Badge>
                        )}
                      </div>
                      {landlord.totalListings !== undefined && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <Home className="w-3 h-3" />
                          <span>{landlord.totalListings} listing{landlord.totalListings !== 1 ? "s" : ""}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {landlord.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{landlord.bio}</p>
                  )}

                  <div className="flex flex-col gap-1.5 mt-auto">
                    {landlord.phone && (
                      <a
                        href={`tel:${landlord.phone}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{landlord.phone}</span>
                      </a>
                    )}
                    {landlord.email && (
                      <a
                        href={`mailto:${landlord.email}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{landlord.email}</span>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
