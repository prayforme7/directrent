import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ShieldCheck, Home as HomeIcon, CheckCircle2 } from "lucide-react";
import { PropertyCard } from "@/components/PropertyCard";
import { useListProperties } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useState } from "react";

export function Home() {
  const [, setLocation] = useLocation();
  const [searchCity, setSearchCity] = useState("");
  const { data, isLoading } = useListProperties({ limit: 3 });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCity.trim()) {
      setLocation(`/properties?city=${encodeURIComponent(searchCity)}`);
    } else {
      setLocation("/properties");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          {/* landing page hero modern bright home */}
          <img 
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2000"
            alt="Beautiful modern living room" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-6 border border-primary/20 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4" />
                100% Verified Landlords
              </div>
              <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
                Skip the agent.<br />
                <span className="text-gradient">Rent directly.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
                DirectRent connects you with verified landlords for a safe, transparent, and fee-free rental experience. Find your next home with confidence.
              </p>
              
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 glass-panel p-3 rounded-2xl max-w-2xl">
                <div className="relative flex-grow">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input 
                    placeholder="Search by city (e.g. San Francisco)" 
                    className="h-14 pl-12 rounded-xl text-lg border-none bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-14 px-8 rounded-xl text-lg font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
                  Search Homes
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-secondary/50 border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-primary mb-2">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-display">Verified Landlords</h3>
              <p className="text-muted-foreground">Every landlord on our platform passes a strict identity and ownership verification process.</p>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-primary mb-2">
                <HomeIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-display">No Agent Fees</h3>
              <p className="text-muted-foreground">Communicate directly with property owners and save thousands on broker and middleman fees.</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-primary mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-display">Secure Messaging</h3>
              <p className="text-muted-foreground">Inquire, schedule viewings, and negotiate terms safely through our platform.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold font-display tracking-tight mb-4">Featured Properties</h2>
              <p className="text-muted-foreground text-lg">Hand-picked homes from highly rated verified landlords.</p>
            </div>
            <Button variant="outline" onClick={() => setLocation("/properties")} className="hidden sm:inline-flex rounded-xl font-semibold">
              View All Properties
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-[400px] rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data?.properties?.map((property, idx) => (
                <PropertyCard key={property.id} property={property} index={idx} />
              ))}
              {(!data?.properties || data.properties.length === 0) && (
                <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-2xl">
                  <p className="text-lg text-muted-foreground">No featured properties available at the moment.</p>
                </div>
              )}
            </div>
          )}
          
          <div className="mt-10 text-center sm:hidden">
            <Button variant="outline" size="lg" onClick={() => setLocation("/properties")} className="w-full rounded-xl">
              View All Properties
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
