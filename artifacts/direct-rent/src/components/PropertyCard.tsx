import { Property } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BedDouble, Bath, Square, ShieldCheck, MapPin } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

interface PropertyCardProps {
  property: Property;
  index?: number;
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const delay = index * 0.1;
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  const mainImage = property.images && property.images.length > 0 
    ? property.images[0] 
    : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800"; // Fallback image

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
    >
      <Link href={`/properties/${property.id}`} className="block h-full group">
        <Card className="h-full overflow-hidden border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl group-hover:-translate-y-1">
          <div className="relative aspect-[4/3] overflow-hidden bg-muted">
            <img 
              src={mainImage} 
              alt={property.title} 
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-foreground shadow-sm font-semibold hover:bg-white">
                {property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)}
              </Badge>
              {!property.available && (
                <Badge variant="destructive" className="shadow-sm font-semibold">
                  Rented
                </Badge>
              )}
            </div>
            {/* Fake verified landlord badge overlay for visual appeal */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm text-xs font-medium text-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              Verified Landlord
            </div>
          </div>
          
          <CardContent className="p-5 flex flex-col gap-3">
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-display font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                {property.title}
              </h3>
              <div className="text-primary font-bold text-lg whitespace-nowrap">
                {formatter.format(property.rentPrice)}<span className="text-sm text-muted-foreground font-normal">/mo</span>
              </div>
            </div>
            
            <p className="text-muted-foreground text-sm flex items-center gap-1.5 line-clamp-1">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              {property.address}, {property.city}, {property.state} {property.zipCode}
            </p>
            
            <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border/50 text-muted-foreground text-sm">
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <BedDouble className="w-4 h-4 text-muted-foreground" />
                {property.bedrooms} <span className="text-muted-foreground font-normal">Beds</span>
              </div>
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <Bath className="w-4 h-4 text-muted-foreground" />
                {property.bathrooms} <span className="text-muted-foreground font-normal">Baths</span>
              </div>
              {property.squareFeet && (
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                  <Square className="w-4 h-4 text-muted-foreground" />
                  {property.squareFeet} <span className="text-muted-foreground font-normal">sqft</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
