import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListProperties } from "@workspace/api-client-react";
import { PropertyCard } from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Search, Filter, Loader2, Home } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function Properties() {
  // Parse initial state from URL query params
  const searchParams = new URLSearchParams(window.location.search);
  
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [propertyType, setPropertyType] = useState<string>(searchParams.get("propertyType") || "all");
  const [bedrooms, setBedrooms] = useState<string>(searchParams.get("bedrooms") || "any");
  const [priceRange, setPriceRange] = useState([0, 10000]);

  // Construct filters for API
  const filters = {
    ...(city && { city }),
    ...(propertyType !== "all" && { propertyType }),
    ...(bedrooms !== "any" && { bedrooms: parseInt(bedrooms) }),
    ...(priceRange[1] < 10000 && { maxPrice: priceRange[1] }),
    ...(priceRange[0] > 0 && { minPrice: priceRange[0] })
  };

  const { data, isLoading, isError } = useListProperties(filters);

  // Filter UI
  const FilterContent = () => (
    <div className="space-y-8">
      <div className="space-y-3">
        <Label className="text-sm font-semibold">City / Location</Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search city..." 
            className="pl-9 rounded-xl"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-semibold">Property Type</Label>
        <Select value={propertyType} onValueChange={setPropertyType}>
          <SelectTrigger className="rounded-xl">
            <SelectValue placeholder="Any Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Type</SelectItem>
            <SelectItem value="apartment">Apartment</SelectItem>
            <SelectItem value="house">House</SelectItem>
            <SelectItem value="condo">Condo</SelectItem>
            <SelectItem value="townhouse">Townhouse</SelectItem>
            <SelectItem value="studio">Studio</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label className="text-sm font-semibold">Bedrooms</Label>
        <Select value={bedrooms} onValueChange={setBedrooms}>
          <SelectTrigger className="rounded-xl">
            <SelectValue placeholder="Any Beds" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any Beds</SelectItem>
            <SelectItem value="1">1+ Beds</SelectItem>
            <SelectItem value="2">2+ Beds</SelectItem>
            <SelectItem value="3">3+ Beds</SelectItem>
            <SelectItem value="4">4+ Beds</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Label className="text-sm font-semibold">Max Price</Label>
          <span className="text-sm font-medium text-primary">${priceRange[1] === 10000 ? "10k+" : priceRange[1]}</span>
        </div>
        <Slider 
          defaultValue={[10000]} 
          max={10000} 
          step={100}
          value={[priceRange[1]]}
          onValueChange={(vals) => setPriceRange([priceRange[0], vals[0]])}
        />
      </div>
      
      <Button 
        variant="outline" 
        className="w-full rounded-xl"
        onClick={() => {
          setCity("");
          setPropertyType("all");
          setBedrooms("any");
          setPriceRange([0, 10000]);
        }}
      >
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold font-display">Properties</h1>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-lg">
              <Filter className="w-4 h-4 mr-2" /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader className="mb-6">
              <SheetTitle>Filter Properties</SheetTitle>
            </SheetHeader>
            <FilterContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-72 shrink-0">
        <div className="sticky top-24 bg-card p-6 rounded-2xl border border-border/50 shadow-sm">
          <h2 className="text-xl font-bold font-display mb-6">Filters</h2>
          <FilterContent />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow">
        <div className="hidden md:flex justify-between items-end mb-6">
          <h1 className="text-3xl font-bold font-display">
            {city ? `Properties in ${city}` : "All Properties"}
          </h1>
          <p className="text-muted-foreground font-medium">
            {data?.total || 0} homes found
          </p>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
            <p className="text-lg">Finding the best homes for you...</p>
          </div>
        ) : isError ? (
          <div className="bg-destructive/10 text-destructive p-6 rounded-2xl text-center">
            <p className="font-semibold">Failed to load properties. Please try again.</p>
          </div>
        ) : !data?.properties?.length ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-border rounded-3xl bg-secondary/20">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
              <Home className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No properties found</h3>
            <p className="text-muted-foreground max-w-md">
              We couldn't find any properties matching your exact filters. Try broadening your search criteria.
            </p>
            <Button 
              className="mt-6 rounded-xl"
              onClick={() => {
                setCity("");
                setPropertyType("all");
                setBedrooms("any");
                setPriceRange([0, 10000]);
              }}
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {data.properties.map((property, idx) => (
              <PropertyCard key={property.id} property={property} index={idx} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
