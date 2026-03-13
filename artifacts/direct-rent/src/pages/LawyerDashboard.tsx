import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useListLawyerCases, useUpdateLawyerCase } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scale, FolderOpen, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Link } from "wouter";

const caseTypeColors: Record<string, string> = {
  dispute: "bg-red-100 text-red-800",
  damage: "bg-orange-100 text-orange-800",
  flagged_landlord: "bg-yellow-100 text-yellow-800",
  other: "bg-gray-100 text-gray-800",
};

const statusColors: Record<string, string> = {
  open: "bg-blue-100 text-blue-800",
  assigned: "bg-purple-100 text-purple-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

export function LawyerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: cases = [], isLoading, refetch } = useListLawyerCases();
  const updateCase = useUpdateLawyerCase();
  const [noteEditing, setNoteEditing] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");

  if (!user || (user.role !== "lawyer" && user.role !== "admin")) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Scale className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Access Restricted</h2>
        <p className="text-muted-foreground mb-6">This dashboard is only available to registered lawyers.</p>
        <Link href="/lawyer/register">
          <Button className="rounded-xl">Register as Lawyer</Button>
        </Link>
      </div>
    );
  }

  const open = cases.filter(c => c.status === "open" || c.status === "assigned");
  const resolved = cases.filter(c => c.status === "resolved" || c.status === "closed");

  const handleResolve = (id: number) => {
    updateCase.mutate({ id, data: { status: "resolved" } }, {
      onSuccess: () => { toast({ title: "Case marked as resolved" }); refetch(); },
    });
  };

  const handleSaveNote = (id: number) => {
    updateCase.mutate({ id, data: { notes: noteText } }, {
      onSuccess: () => { toast({ title: "Note saved" }); setNoteEditing(null); refetch(); },
    });
  };

  const stats = [
    { label: "Total Cases", value: cases.length, icon: <FolderOpen className="w-5 h-5 text-primary" />, color: "bg-primary/10" },
    { label: "Active", value: open.length, icon: <Clock className="w-5 h-5 text-orange-600" />, color: "bg-orange-50" },
    { label: "Resolved", value: resolved.length, icon: <CheckCircle2 className="w-5 h-5 text-green-600" />, color: "bg-green-50" },
    { label: "Disputes", value: cases.filter(c => c.caseType === "dispute").length, icon: <AlertTriangle className="w-5 h-5 text-red-600" />, color: "bg-red-50" },
  ];

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display mb-1 flex items-center gap-3">
          <Scale className="w-7 h-7 text-primary" /> Lawyer Dashboard
        </h1>
        <p className="text-muted-foreground">Manage your assigned cases and disputes</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s, i) => (
          <Card key={i} className="rounded-2xl shadow-none border-border/50">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>{s.icon}</div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="active">
        <TabsList className="mb-6 bg-secondary/50 rounded-xl p-1">
          <TabsTrigger value="active" className="rounded-lg">Active Cases ({open.length})</TabsTrigger>
          <TabsTrigger value="resolved" className="rounded-lg">Resolved ({resolved.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {isLoading ? (
            <div className="space-y-4">{[1,2].map(i => <div key={i} className="h-40 bg-muted rounded-2xl animate-pulse" />)}</div>
          ) : open.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
              <FolderOpen className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active cases assigned to you.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {open.map(c => (
                <Card key={c.id} className="rounded-2xl shadow-sm border-border/50">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${caseTypeColors[c.caseType]}`}>
                            {c.caseType.replace("_", " ").toUpperCase()}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[c.status]}`}>
                            {c.status.toUpperCase()}
                          </span>
                          {c.createdAt && (
                            <span className="text-xs text-muted-foreground">{format(new Date(c.createdAt), "MMM d, yyyy")}</span>
                          )}
                        </div>
                        <h3 className="font-bold text-lg mb-1">{c.title}</h3>
                        {c.description && <p className="text-sm text-muted-foreground mb-3">{c.description}</p>}
                        {noteEditing === c.id ? (
                          <div className="space-y-2">
                            <Textarea
                              value={noteText}
                              onChange={e => setNoteText(e.target.value)}
                              placeholder="Add your case notes..."
                              rows={3}
                              className="rounded-xl resize-none text-sm"
                            />
                            <div className="flex gap-2">
                              <Button size="sm" className="rounded-lg" onClick={() => handleSaveNote(c.id)}>Save Note</Button>
                              <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setNoteEditing(null)}>Cancel</Button>
                            </div>
                          </div>
                        ) : (
                          c.notes && (
                            <div className="bg-secondary/30 p-3 rounded-xl text-sm text-muted-foreground italic">
                              "{c.notes}"
                            </div>
                          )
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg text-xs"
                          onClick={() => { setNoteEditing(c.id); setNoteText(c.notes || ""); }}
                        >
                          Add Note
                        </Button>
                        <Button
                          size="sm"
                          className="rounded-lg text-xs"
                          onClick={() => handleResolve(c.id)}
                        >
                          Mark Resolved
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="resolved">
          {resolved.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-3xl">
              <CheckCircle2 className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No resolved cases yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {resolved.map(c => (
                <Card key={c.id} className="rounded-2xl shadow-sm border-border/50 opacity-75">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${caseTypeColors[c.caseType]}`}>
                        {c.caseType.replace("_", " ").toUpperCase()}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[c.status]}`}>
                        {c.status.toUpperCase()}
                      </span>
                    </div>
                    <h3 className="font-bold">{c.title}</h3>
                    {c.notes && <p className="text-sm text-muted-foreground mt-2 italic">"{c.notes}"</p>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
