import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/StatusBadge";

const InstitutionDashboard = () => {
  const { user } = useAuth();

  // Helper function to format datetime for display
  const formatDateTime = (dateTimeString: string) => {
    try {
      const date = new Date(dateTimeString);
      if (isNaN(date.getTime())) {
        return "Invalid date";
      }
      return date.toLocaleString();
    } catch (error) {
      return "Invalid date";
    }
  };
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [foodTitle, setFoodTitle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [pickupWindow, setPickupWindow] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [expTime, setExpTime] = useState("");
  const [foodType, setFoodType] = useState<string>("");
  const [notes, setNotes] = useState("");

  const { data: institution } = useQuery({
    queryKey: ["institution", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("institutions").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: donations = [] } = useQuery({
    queryKey: ["my-donations", institution?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("donations")
        .select("*")
        .eq("institution_id", institution!.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!institution,
  });

  // Real-time subscription for donation status changes
  useEffect(() => {
    if (!institution) return;

    const subscription = supabase
      .channel(`institution-dashboard-${institution.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'donations',
          filter: `institution_id=eq.${institution.id}`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["my-donations"] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'donation_acceptances'
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["my-donations"] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assignments'
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["my-donations"] });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [institution, queryClient]);

  const addDonation = useMutation({
    mutationFn: async () => {
      const qty = parseInt(quantity);
      const { error } = await supabase.from("donations").insert({
        institution_id: institution!.id,
        food_title: foodTitle,
        quantity: qty,
        remaining_quantity: qty,
        pickup_time_window: pickupWindow,
        preparation_time: new Date(prepTime).toISOString(),
        expiration_time: new Date(expTime).toISOString(),
        food_type: foodType ? (foodType as "veg" | "non_veg") : null,
        notes: notes || null,
        location: institution!.location,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-donations"] });
      toast.success("Donation added!");
      setOpen(false);
      setFoodTitle(""); setQuantity(""); setPickupWindow(""); setPrepTime(""); setExpTime(""); setFoodType(""); setNotes("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const pending = donations.filter((d) => d.status === "pending");
  const accepted = donations.filter((d) => ["accepted", "assigned", "picked_up"].includes(d.status));
  const history = donations.filter((d) => ["delivered", "expired"].includes(d.status));

  return (
    <div className="min-h-screen w-full p-6">
    
    <div className="bg-white rounded-xl p-6">
      <h1 className="text-2xl font-bold text-foreground">{institution?.institution_name || "Institution"} Dashboard</h1>
      <p className="text-muted-foreground">Manage your food donations</p>
      
      <div className="mt-6">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> Add Donation</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Donation</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); addDonation.mutate(); }} className="space-y-3">
              <div className="space-y-1">
                <Label>Food Title *</Label>
                <Input value={foodTitle} onChange={(e) => setFoodTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Quantity (servings) *</Label>
                  <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>Food Type</Label>
                  <Select value={foodType} onValueChange={setFoodType}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="veg">Veg</SelectItem>
                      <SelectItem value="non_veg">Non-Veg</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Pickup Time Window *</Label>
                <Input value={pickupWindow} onChange={(e) => setPickupWindow(e.target.value)} required placeholder="e.g., Today 2PM - 5PM" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Preparation Time *</Label>
                  <Input type="datetime-local" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} required />
                </div>
                <div className="space-y-1">
                  <Label>Expiration Time *</Label>
                  <Input type="datetime-local" value={expTime} onChange={(e) => setExpTime(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Notes</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={addDonation.isPending}>
                {addDonation.isPending ? "Adding..." : "Add Donation"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-6">
        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="accepted">Active ({accepted.length})</TabsTrigger>
            <TabsTrigger value="history">History ({history.length})</TabsTrigger>
          </TabsList>
          {["pending", "accepted", "history"].map((tab) => {
            const items = tab === "pending" ? pending : tab === "accepted" ? accepted : history;
            return (
              <TabsContent key={tab} value={tab}>
                {items.length === 0 ? (
                  <p className="text-muted-foreground text-center py-10">No donations here yet.</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((d) => (
                      <Card key={d.id}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-lg">{d.food_title}</CardTitle>
                            <StatusBadge status={d.status} />
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-1 text-sm">
                          <p><span className="text-muted-foreground">Quantity:</span> {d.quantity} (Remaining: {d.remaining_quantity})</p>
                          <p><span className="text-muted-foreground">Pickup:</span> {d.pickup_time_window}</p>
                          <p><span className="text-muted-foreground">Type:</span> {d.food_type === "veg" ? "Veg" : d.food_type === "non_veg" ? "Non-Veg" : "Not specified"}</p>
                          <p><span className="text-muted-foreground">Expires:</span> {formatDateTime(d.expiration_time)}</p>
                          {d.notes && <p className="text-muted-foreground italic">{d.notes}</p>}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
    </div>
  );
};

export default InstitutionDashboard;
