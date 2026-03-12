import { useParams } from "wouter";
import { useGetProperty, useCreateInquiry } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, BedDouble, Bath, Square, ShieldCheck, Check, Info, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { motion } from "framer-motion";

export function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: property, isLoading, isError } = useGetProperty(parseInt(id));
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [message, setMessage] = useState("Hi, I'm interested in this property. Is it still available for viewing?");
  const [phone, setPhone] = useState("");

  const createInquiry = useCreateInquiry();

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;

    createInquiry.mutate({
      data: {
        propertyId: property.id,
        message,
        phone,
      }
    }, {
      onSuccess: () => {
        setInquiryOpen(false);
        toast({
          title: "Inquiry Sent!",
          description: "The landlord has been notified and will contact you soon.",
        });
      },
      onError: () => {
        toast({
          title: "Failed to send",
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    });
  };

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );
  if (isError || !property) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold text-destructive">Property not found</h2>
    </div>
  );

  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const images = property.images?.length ? property.images : [
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1200",
    "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&q=80&w=1200",
    "https://images.unsplash.com/photo-1560184897-ae75f418493e?auto=format&fit=crop&q=80&w=1200"
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-[40vh] md:h-[60vh] mb-10 rounded-3xl overflow-hidden">
        <div className="md:col-span-2 md:row-span-2 relative group cursor-pointer">
          <img src={images[0]} alt="Main" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
        {images.slice(1, 3).map((img, idx) => (
          <div key={idx} className="hidden md:block col-span-1 row-span-1 relative group cursor-pointer overflow-hidden">
            <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
        ))}
        <div className="hidden md:flex col-span-2 row-span-1 bg-secondary items-center justify-center relative cursor-pointer group overflow-hidden">
          {images[3] ? (
            <>
              <img src={images[3]} alt="Gallery 3" className="w-full h-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Button variant="secondary" className="rounded-xl shadow-lg font-semibold">View All Photos</Button>
              </div>
            </>
          ) : (
            <div className="text-muted-foreground flex flex-col items-center">
              <Info className="w-6 h-6 mb-2" />
              <span>More images coming soon</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Main Content */}
        <div className="lg:w-2/3 space-y-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary" className="bg-primary/10 text-primary font-semibold text-sm px-3 py-1">
                {property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)}
              </Badge>
              {property.available ? (
                <Badge className="bg-accent hover:bg-accent text-accent-foreground font-semibold text-sm px-3 py-1">Available Now</Badge>
              ) : (
                <Badge variant="destructive" className="font-semibold text-sm px-3 py-1">Rented</Badge>
              )}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold font-display leading-tight mb-4">{property.title}</h1>
            
            <p className="text-xl text-muted-foreground flex items-center gap-2">
              <MapPin className="w-6 h-6 text-primary" />
              {property.address}, {property.city}, {property.state} {property.zipCode}
            </p>
          </motion.div>

          <hr className="border-border/50" />

          <div className="flex flex-wrap gap-8 py-2">
            <div className="flex items-center gap-3">
              <div className="bg-secondary p-3 rounded-2xl">
                <BedDouble className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-xl">{property.bedrooms}</p>
                <p className="text-muted-foreground text-sm">Bedrooms</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-secondary p-3 rounded-2xl">
                <Bath className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-xl">{property.bathrooms}</p>
                <p className="text-muted-foreground text-sm">Bathrooms</p>
              </div>
            </div>
            {property.squareFeet && (
              <div className="flex items-center gap-3">
                <div className="bg-secondary p-3 rounded-2xl">
                  <Square className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-xl">{property.squareFeet}</p>
                  <p className="text-muted-foreground text-sm">Square Feet</p>
                </div>
              </div>
            )}
          </div>

          <hr className="border-border/50" />

          <div>
            <h2 className="text-2xl font-bold font-display mb-4">About this property</h2>
            <div className="prose prose-lg text-muted-foreground max-w-none">
              {property.description?.split('\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              )) || <p>No description provided.</p>}
            </div>
          </div>

          <hr className="border-border/50" />

          <div>
            <h2 className="text-2xl font-bold font-display mb-6">Amenities</h2>
            {property.amenities && property.amenities.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.amenities.map(amenity => (
                  <div key={amenity} className="flex items-center gap-2 text-muted-foreground">
                    <Check className="w-5 h-5 text-accent flex-shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Contact landlord for amenity details.</p>
            )}
          </div>
        </div>

        {/* Sticky Sidebar */}
        <div className="lg:w-1/3">
          <div className="sticky top-24 space-y-6">
            <Card className="p-6 border-border/50 shadow-lg rounded-3xl">
              <div className="mb-6">
                <span className="text-4xl font-bold text-primary">{formatter.format(property.rentPrice)}</span>
                <span className="text-muted-foreground text-lg"> / month</span>
              </div>
              
              <Dialog open={inquiryOpen} onOpenChange={setInquiryOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full h-14 rounded-xl text-lg font-semibold shadow-md" disabled={!property.available}>
                    {property.available ? "Request to Tour" : "Not Available"}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px] rounded-3xl p-8">
                  <DialogHeader className="mb-4">
                    <DialogTitle className="text-2xl font-display">Contact Landlord</DialogTitle>
                    <DialogDescription className="text-base">
                      Send a message directly to {property.landlord?.name || property.landlordName || 'the landlord'}.
                    </DialogDescription>
                  </DialogHeader>
                  
                  {!isAuthenticated ? (
                    <div className="bg-secondary/50 p-6 rounded-2xl text-center">
                      <p className="mb-4 font-medium">Please sign in to contact landlords.</p>
                      <Button onClick={() => window.location.href = '/login'} className="w-full rounded-xl">Sign In to Continue</Button>
                    </div>
                  ) : (
                    <form onSubmit={handleInquiry} className="space-y-5">
                      <div className="space-y-2">
                        <Label>Phone Number (Optional)</Label>
                        <Input 
                          placeholder="(555) 123-4567" 
                          value={phone} 
                          onChange={e => setPhone(e.target.value)} 
                          className="h-12 rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Message</Label>
                        <Textarea 
                          rows={5} 
                          value={message} 
                          onChange={e => setMessage(e.target.value)}
                          className="rounded-xl resize-none"
                          required
                        />
                      </div>
                      <Button type="submit" disabled={createInquiry.isPending} className="w-full h-12 rounded-xl text-base font-semibold">
                        {createInquiry.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Message"}
                      </Button>
                    </form>
                  )}
                </DialogContent>
              </Dialog>

              <div className="mt-6 flex items-center justify-center text-sm text-muted-foreground">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-accent" />
                No hidden agent fees
              </div>
            </Card>

            {/* Landlord Card */}
            <Card className="p-6 border-border/50 shadow-sm rounded-3xl bg-secondary/20">
              <h3 className="font-semibold mb-4 flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" /> Listed by Owner
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold">
                  {(property.landlord?.name || property.landlordName || "L").charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-lg flex items-center gap-1.5">
                    {property.landlord?.name || property.landlordName || "Verified Landlord"}
                    <ShieldCheck className="w-5 h-5 text-accent" />
                  </div>
                  <p className="text-sm text-muted-foreground">DirectRent Verified Owner</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
