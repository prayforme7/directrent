import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateProperty, CreatePropertyInputPropertyType } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";

export function NewListing() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createMutation = useCreateProperty();

  const [formData, setFormData] = useState({
    title: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    rentPrice: "",
    bedrooms: "",
    bathrooms: "",
    squareFeet: "",
    propertyType: "apartment" as CreatePropertyInputPropertyType,
    description: "",
    amenities: "",
    images: ""
  });

  if (!user || user.role !== "landlord") {
    setLocation("/");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createMutation.mutate({
      data: {
        title: formData.title,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        rentPrice: parseInt(formData.rentPrice),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseFloat(formData.bathrooms),
        squareFeet: formData.squareFeet ? parseInt(formData.squareFeet) : undefined,
        propertyType: formData.propertyType,
        description: formData.description,
        amenities: formData.amenities ? formData.amenities.split(',').map(s => s.trim()) : [],
        images: formData.images ? formData.images.split(',').map(s => s.trim()) : []
      }
    }, {
      onSuccess: () => {
        toast({ title: "Property Listed!", description: "Your listing is now live." });
        setLocation("/dashboard");
      },
      onError: (err: any) => {
        toast({
          title: "Failed to create listing",
          description: err.message || "An error occurred.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <Button variant="ghost" onClick={() => setLocation("/dashboard")} className="mb-6 -ml-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Button>
      
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight">Add New Listing</h1>
        <p className="text-muted-foreground mt-2">Fill out the details to list your property on DirectRent.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Basic Details */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm space-y-6">
          <h2 className="text-xl font-bold font-display border-b border-border pb-4">Basic Details</h2>
          
          <div className="space-y-2">
            <Label htmlFor="title">Listing Title</Label>
            <Input id="title" required className="h-12 rounded-xl" placeholder="e.g. Beautiful Modern Downtown Loft" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="propertyType">Property Type</Label>
              <Select value={formData.propertyType} onValueChange={(val: any) => setFormData({...formData, propertyType: val})}>
                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                  <SelectItem value="townhouse">Townhouse</SelectItem>
                  <SelectItem value="studio">Studio</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rentPrice">Monthly Rent ($)</Label>
              <Input id="rentPrice" type="number" required className="h-12 rounded-xl" min="0" value={formData.rentPrice} onChange={e => setFormData({...formData, rentPrice: e.target.value})} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Input id="bedrooms" type="number" required className="h-12 rounded-xl" min="0" value={formData.bedrooms} onChange={e => setFormData({...formData, bedrooms: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Input id="bathrooms" type="number" step="0.5" required className="h-12 rounded-xl" min="0" value={formData.bathrooms} onChange={e => setFormData({...formData, bathrooms: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="squareFeet">Square Feet</Label>
              <Input id="squareFeet" type="number" className="h-12 rounded-xl" min="0" value={formData.squareFeet} onChange={e => setFormData({...formData, squareFeet: e.target.value})} />
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm space-y-6">
          <h2 className="text-xl font-bold font-display border-b border-border pb-4">Location</h2>
          
          <div className="space-y-2">
            <Label htmlFor="address">Street Address</Label>
            <Input id="address" required className="h-12 rounded-xl" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" required className="h-12 rounded-xl" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" required className="h-12 rounded-xl" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zipCode">Zip Code</Label>
              <Input id="zipCode" className="h-12 rounded-xl" value={formData.zipCode} onChange={e => setFormData({...formData, zipCode: e.target.value})} />
            </div>
          </div>
        </section>

        {/* Details & Media */}
        <section className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm space-y-6">
          <h2 className="text-xl font-bold font-display border-b border-border pb-4">Description & Media</h2>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" className="rounded-xl resize-none" rows={6} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amenities">Amenities (comma separated)</Label>
            <Input id="amenities" className="h-12 rounded-xl" placeholder="e.g. Pool, Gym, In-unit Laundry" value={formData.amenities} onChange={e => setFormData({...formData, amenities: e.target.value})} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="images">Image URLs (comma separated)</Label>
            <Input id="images" className="h-12 rounded-xl" placeholder="https://image1.jpg, https://image2.jpg" value={formData.images} onChange={e => setFormData({...formData, images: e.target.value})} />
            <p className="text-xs text-muted-foreground mt-1">In a real app, this would be an image upload dropzone.</p>
          </div>
        </section>

        <Button type="submit" size="lg" className="w-full h-14 rounded-xl text-lg font-semibold shadow-xl" disabled={createMutation.isPending}>
          {createMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Publish Listing"}
        </Button>
      </form>
    </div>
  );
}
