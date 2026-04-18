import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import StatusBadge from "@/components/StatusBadge";
import { toast } from "sonner";

const NgoDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<string>("all");
  const [acceptDialog, setAcceptDialog] = useState<string | null>(null);
  const [acceptQty, setAcceptQty] = useState("");

  const { data: ngo } = useQuery({
    queryKey: ["ngo", user?.id],
    queryFn: async () => {
      const { data } = await supabase.from("ngos").select("*").eq("user_id", user!.id).single();
      return data;
    },
    enabled: !!user,
  });

  const { data: availableDonations = [] } = useQuery({
    queryKey: ["available-donations", filterType],
    queryFn: async () => {
      let query = supabase
        .from("donations")
        .select("*, institutions(institution_name, location)")
        .gt("remaining_quantity", 0)
        .not("status", "in", '("delivered","expired")')
        .order("expiration_time", { ascending: true });
      if (filterType && filterType !== "all") {
        query = query.eq("food_type", filterType as "veg" | "non_veg");
      }
      const { data } = await query;
      return data || [];
    },
    enabled: !!ngo,
  });

  const { data: myAcceptances = [] } = useQuery({
    queryKey: ["my-acceptances", ngo?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("donation_acceptances")
        .select("*, donations(food_title, pickup_time_window, status, institutions(institution_name))")
        .eq("ngo_id", ngo!.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!ngo,
  });

  useEffect(() => {
    if (!ngo) return;

    const channel = supabase
      .channel(`ngo-dashboard-${ngo.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "donations" }, () => {
        queryClient.invalidateQueries({ queryKey: ["available-donations"] });
        queryClient.invalidateQueries({ queryKey: ["my-donations"] });
      })
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "donation_acceptances", filter: `ngo_id=eq.${ngo.id}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["my-acceptances"] });
          queryClient.invalidateQueries({ queryKey: ["available-donations"] });
          queryClient.invalidateQueries({ queryKey: ["my-donations"] });
          queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
        }
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "assignments" }, () => {
        queryClient.invalidateQueries({ queryKey: ["my-acceptances"] });
        queryClient.invalidateQueries({ queryKey: ["my-donations"] });
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [ngo, queryClient]);

  const acceptDonation = useMutation({
    mutationFn: async ({ donationId, qty }: { donationId: string; qty: number }) => {
      const { data: acceptance, error } = await supabase.rpc("accept_donation_partial", {
        _donation_id: donationId,
        _ngo_id: ngo!.id,
        _accepted_quantity: qty,
      });
      if (error) throw error;

      // Notify volunteers
      const { data: volunteers } = await supabase.from("volunteers").select("user_id");
      if (volunteers) {
        const notifications = volunteers.map((v) => ({
          user_id: v.user_id,
          title: "New Delivery Available",
          message: `${ngo!.ngo_name} accepted ${acceptance?.quantity_accepted ?? qty} servings. Pickup needed!`,
          type: "delivery",
        }));
        await supabase.from("notifications").insert(notifications);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["available-donations"] });
      queryClient.invalidateQueries({ queryKey: ["my-acceptances"] });
      // Invalidate institution queries to reflect status changes
      queryClient.invalidateQueries({ queryKey: ["my-donations"] });
      queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
      toast.success("Donation accepted!");
      setAcceptDialog(null);
      setAcceptQty("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const active = myAcceptances.filter((a) => ["accepted", "assigned", "picked_up"].includes(a.status));
  const history = myAcceptances.filter((a) => ["delivered", "expired"].includes(a.status));

  const selectedDonation = availableDonations.find((d) => d.id === acceptDialog);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{ngo?.ngo_name || "NGO"} Dashboard</h1>
        <p className="text-muted-foreground">Browse and accept food donations</p>
      </div>

      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming">Incoming ({availableDonations.length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({active.length})</TabsTrigger>
          <TabsTrigger value="history">History ({history.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="space-y-4">
          <div className="flex gap-2 items-center">
            <span className="text-sm text-muted-foreground">Filter:</span>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="veg">Veg</SelectItem>
                <SelectItem value="non_veg">Non-Veg</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {availableDonations.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No available donations.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableDonations.map((d) => (
                <Card key={d.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{d.food_title}</CardTitle>
                      <StatusBadge status={d.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">From:</span> {(d as any).institutions?.institution_name}</p>
                    <p><span className="text-muted-foreground">Available:</span> {d.remaining_quantity} / {d.quantity}</p>
                    <p><span className="text-muted-foreground">Pickup:</span> {d.pickup_time_window}</p>
                    <p><span className="text-muted-foreground">Type:</span> {d.food_type === "veg" ? "🟢 Veg" : d.food_type === "non_veg" ? "🔴 Non-Veg" : "—"}</p>
                    <p><span className="text-muted-foreground">Expires:</span> {new Date(d.expiration_time).toLocaleString()}</p>
                    <Button className="w-full mt-2" size="sm" onClick={() => { setAcceptDialog(d.id); setAcceptQty(String(d.remaining_quantity)); }}>
                      Accept Donation
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="accepted">
          {active.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No active acceptances.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {active.map((a) => (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{(a as any).donations?.food_title}</CardTitle>
                      <StatusBadge status={a.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <p><span className="text-muted-foreground">Quantity:</span> {a.quantity_accepted}</p>
                    <p><span className="text-muted-foreground">Pickup:</span> {(a as any).donations?.pickup_time_window}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No history yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {history.map((a) => (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{(a as any).donations?.food_title}</CardTitle>
                      <StatusBadge status={a.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <p>Quantity: {a.quantity_accepted}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Accept Dialog */}
      <Dialog open={!!acceptDialog} onOpenChange={() => setAcceptDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept Donation: {selectedDonation?.food_title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Available: {selectedDonation?.remaining_quantity} servings. You can accept partial or full quantity.
            </p>
            <div className="space-y-1">
              <Label>Quantity to Accept</Label>
              <Input type="number" min={1} max={selectedDonation?.remaining_quantity} value={acceptQty} onChange={(e) => setAcceptQty(e.target.value)} />
            </div>
            <Button
              className="w-full"
              disabled={acceptDonation.isPending}
              onClick={() => {
                const qty = parseInt(acceptQty, 10);
                if (
                  acceptDialog &&
                  Number.isFinite(qty) &&
                  qty > 0 &&
                  qty <= (selectedDonation?.remaining_quantity ?? 0)
                ) {
                  acceptDonation.mutate({ donationId: acceptDialog, qty });
                } else {
                  toast.error("Enter a valid quantity within the remaining donation amount.");
                }
              }}
            >
              {acceptDonation.isPending ? "Accepting..." : "Confirm Acceptance"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NgoDashboard;
