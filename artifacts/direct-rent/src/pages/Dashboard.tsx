import { useAuth } from "@/hooks/use-auth";
import { useListProperties, useListInquiries, useUpdateInquiry } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldAlert, Plus, MessageSquare, Home as HomeIcon, CheckCircle2, XCircle, Gift, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export function Dashboard() {
  const { user } = useAuth();
  
  // Both roles need to see inquiries
  const { data: inquiries, isLoading: loadingInq } = useListInquiries();
  
  // Only landlords need to see their properties (simplified: fetch all and filter client side if backend doesn't support landlordId filter yet)
  const { data: properties, isLoading: loadingProps } = useListProperties();
  const myProperties = properties?.properties?.filter(p => p.landlordId === user?.id) || [];

  const updateInquiry = useUpdateInquiry();

  const handleUpdateStatus = (id: number, status: "responded" | "closed") => {
    updateInquiry.mutate({ id, data: { status } });
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Welcome, {user.name}</h1>
          <p className="text-muted-foreground">Manage your account and activity</p>
        </div>
        {user.role === "landlord" && (
          <Link href="/landlord/new-listing">
            <Button size="lg" className="rounded-xl shadow-md font-semibold" disabled={!user.isVerified}>
              <Plus className="w-5 h-5 mr-2" /> New Listing
            </Button>
          </Link>
        )}
      </div>

      {/* Refer & Earn banner */}
      <Link href="/referrals">
        <Card className="mb-6 border border-primary/20 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors shadow-none rounded-2xl">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2.5 rounded-xl">
                <Gift className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm text-primary">Refer & Earn ₦2,000</p>
                <p className="text-xs text-muted-foreground">Invite friends and earn for every signup.</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-primary shrink-0" />
          </CardContent>
        </Card>
      </Link>

      {user.role === "landlord" && !user.isVerified && (
        <Card className="mb-8 border-destructive/30 bg-destructive/5 shadow-none rounded-2xl">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-destructive">
              <ShieldAlert className="w-8 h-8 flex-shrink-0" />
              <div>
                <h3 className="font-bold">Verification Required</h3>
                <p className="text-sm opacity-90">You must verify your identity to list properties on DirectRent.</p>
              </div>
            </div>
            <Link href="/landlord/verify">
              <Button variant="destructive" className="whitespace-nowrap rounded-xl shadow-sm">Complete Verification</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue={user.role === "landlord" ? "properties" : "inquiries"} className="w-full">
        <TabsList className="mb-8 bg-secondary/50 rounded-xl p-1">
          {user.role === "landlord" && (
            <TabsTrigger value="properties" className="rounded-lg data-[state=active]:shadow-sm">My Properties</TabsTrigger>
          )}
          <TabsTrigger value="inquiries" className="rounded-lg data-[state=active]:shadow-sm">
            {user.role === "landlord" ? "Received Inquiries" : "My Inquiries"}
          </TabsTrigger>
        </TabsList>

        {user.role === "landlord" && (
          <TabsContent value="properties">
            {loadingProps ? (
              <div className="h-40 flex items-center justify-center text-muted-foreground">Loading properties...</div>
            ) : myProperties.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl bg-secondary/20">
                <HomeIcon className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-bold mb-2">No properties yet</h3>
                <p className="text-muted-foreground mb-6">List your first property to start receiving inquiries.</p>
                <Link href="/landlord/new-listing">
                  <Button className="rounded-xl shadow-md" disabled={!user.isVerified}>Create Listing</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myProperties.map(p => (
                  <Card key={p.id} className="overflow-hidden rounded-2xl shadow-sm border-border/50">
                    <div className="h-40 bg-muted relative">
                      {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                      {!p.available && <div className="absolute inset-0 bg-background/50 flex items-center justify-center font-bold text-lg backdrop-blur-sm">Rented</div>}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-bold truncate">{p.title}</h3>
                      <p className="text-sm text-muted-foreground truncate mb-4">{p.address}</p>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="w-full rounded-lg text-xs" asChild>
                          <Link href={`/properties/${p.id}`}>View</Link>
                        </Button>
                        <Button variant="secondary" size="sm" className="w-full rounded-lg text-xs">Edit</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        )}

        <TabsContent value="inquiries">
          <Card className="rounded-3xl shadow-sm border-border/50">
            <CardHeader className="border-b border-border/50">
              <CardTitle>Inquiries</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loadingInq ? (
                <div className="p-8 text-center text-muted-foreground">Loading inquiries...</div>
              ) : !inquiries?.length ? (
                <div className="p-12 text-center text-muted-foreground">
                  <MessageSquare className="w-10 h-10 mx-auto mb-4 opacity-50" />
                  <p>No inquiries found.</p>
                </div>
              ) : (
                <div className="divide-y divide-border/50">
                  {inquiries.map(inq => (
                    <div key={inq.id} className="p-6 flex flex-col md:flex-row gap-6 hover:bg-secondary/20 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            inq.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                            inq.status === 'responded' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {inq.status.toUpperCase()}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {inq.createdAt ? format(new Date(inq.createdAt), 'MMM d, yyyy') : ''}
                          </span>
                        </div>
                        <h4 className="font-bold text-lg mb-1">{inq.propertyTitle || `Property #${inq.propertyId}`}</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          From: <span className="font-medium text-foreground">{inq.tenantName}</span> ({inq.tenantEmail})
                          {inq.tenantPhone && ` • Ph: ${inq.tenantPhone}`}
                        </p>
                        <div className="bg-background p-4 rounded-xl border border-border/50 text-sm">
                          "{inq.message}"
                        </div>
                      </div>
                      
                      {user.role === "landlord" && inq.status === "pending" && (
                        <div className="flex md:flex-col gap-2 shrink-0 md:w-40">
                          <Button size="sm" className="w-full rounded-lg" onClick={() => handleUpdateStatus(inq.id, "responded")}>
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Replied
                          </Button>
                          <Button size="sm" variant="outline" className="w-full rounded-lg text-destructive hover:text-destructive" onClick={() => handleUpdateStatus(inq.id, "closed")}>
                            <XCircle className="w-4 h-4 mr-2" /> Close
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
