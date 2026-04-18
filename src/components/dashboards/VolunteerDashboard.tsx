import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatusBadge from "@/components/StatusBadge";
import { toast } from "sonner";

const VolunteerDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: volunteer } = useQuery({
    queryKey: ["volunteer", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("volunteers")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      if (error) console.error("Volunteer fetch error:", error);
      return data;
    },
    enabled: !!user,
  });

  // ✅ Fixed query — uses correct column names from your schema
  const { data: availableDeliveries = [] } = useQuery({
    queryKey: ["available-deliveries"],
    queryFn: async () => {
      // Step 1: Fetch accepted donations with correct columns
      const { data, error } = await supabase
        .from("donation_acceptances")
        .select(`
          id,
          status,
          quantity_accepted,
          created_at,
          ngo_id,
          donations (
            food_title,
            food_type,
            quantity,
            pickup_time_window,
            expiration_time,
            notes
          )
        `)
        .eq("status", "accepted")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Available deliveries fetch error:", error);
        return [];
      }

      // Step 2: Filter out already-assigned ones
      const { data: assigned, error: assignedError } = await supabase
        .from("assignments")
        .select("acceptance_id");

      if (assignedError) {
        console.error("Assignments fetch error:", assignedError);
        return data || [];
      }

      const assignedIds = new Set((assigned || []).map((a) => a.acceptance_id));
      return (data || []).filter((d) => !assignedIds.has(d.id));
    },
    // ✅ Changed: no longer gated on volunteer — fetches as soon as user is available
    enabled: !!user,
  });

  const { data: myAssignments = [] } = useQuery({
    queryKey: ["my-assignments", volunteer?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignments")
        .select(`
          *,
          donation_acceptances (
            quantity_accepted,
            donations (
              food_title,
              pickup_time_window
            )
          )
        `)
        .eq("volunteer_id", volunteer!.id)
        .order("created_at", { ascending: false });
      if (error) console.error("Assignments fetch error:", error);
      return data || [];
    },
    enabled: !!volunteer,
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ["volunteer-notifications", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) console.error("Notifications fetch error:", error);
      return data || [];
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`volunteer-dashboard-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "donation_acceptances" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "assignments",
          filter: volunteer ? `volunteer_id=eq.${volunteer.id}` : undefined,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["my-assignments"] });
          queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["volunteer-notifications"] });
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [queryClient, user, volunteer]);

  const acceptDelivery = useMutation({
    mutationFn: async (acceptanceId: string) => {
      const { error } = await supabase.rpc("volunteer_accept_delivery", {
        _acceptance_id: acceptanceId,
        _volunteer_id: volunteer!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["my-assignments"] });
      toast.success("Delivery accepted!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateStatus = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: "picked_up" | "delivered";
      acceptanceId: string;
    }) => {
      const { error } = await supabase.rpc("update_delivery_assignment_status", {
        _assignment_id: id,
        _next_status: status,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-assignments"] });
      queryClient.invalidateQueries({ queryKey: ["available-deliveries"] });
      toast.success("Status updated!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const active = myAssignments.filter((a) =>
    ["assigned", "picked_up"].includes(a.status)
  );
  const history = myAssignments.filter((a) => ["delivered"].includes(a.status));
  const unreadNotifications = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {volunteer?.name || "Volunteer"} Dashboard
        </h1>
        <p className="text-muted-foreground capitalize">
          {volunteer?.volunteer_role} • {volunteer?.availability || "Flexible"}
        </p>
      </div>

      {/* Notifications */}
      {unreadNotifications.length > 0 && (
        <Card className="border-accent">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-accent">
              🔔 Recent Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {unreadNotifications.slice(0, 3).map((n) => (
              <div key={n.id} className="text-sm p-2 rounded bg-muted">
                <p className="font-medium">{n.title}</p>
                <p className="text-muted-foreground">{n.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming">
            Available ({availableDeliveries.length})
          </TabsTrigger>
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="history">History ({history.length})</TabsTrigger>
        </TabsList>

        {/* ✅ Available Tab — now uses correct columns */}
        <TabsContent value="incoming">
          {availableDeliveries.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">
              No deliveries available.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableDeliveries.map((d) => {
                const donation = (d as any).donations;
                return (
                  <Card key={d.id}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">
                        {donation?.food_title || donation?.food_type || "Donation"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 text-sm">
                      {donation?.food_type && (
                        <p>
                          <span className="text-muted-foreground">Type: </span>
                          {donation.food_type}
                        </p>
                      )}
                      <p>
                        <span className="text-muted-foreground">Quantity: </span>
                        {d.quantity_accepted}
                      </p>
                      {donation?.pickup_time_window && (
                        <p>
                          <span className="text-muted-foreground">Pickup window: </span>
                          {donation.pickup_time_window}
                        </p>
                      )}
                      {donation?.expiration_time && (
                        <p>
                          <span className="text-muted-foreground">Expires: </span>
                          {new Date(donation.expiration_time).toLocaleString()}
                        </p>
                      )}
                      {donation?.notes && (
                        <p>
                          <span className="text-muted-foreground">Notes: </span>
                          {donation.notes}
                        </p>
                      )}
                      <Button
                        className="w-full mt-2"
                        size="sm"
                        onClick={() => acceptDelivery.mutate(d.id)}
                        disabled={acceptDelivery.isPending || !volunteer}
                      >
                        {volunteer ? "Accept Delivery" : "Loading..."}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Active Tab */}
        <TabsContent value="active">
          {active.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">
              No active deliveries.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {active.map((a) => (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">
                        {(a as any).donation_acceptances?.donations?.food_title}
                      </CardTitle>
                      <StatusBadge status={a.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p>
                      <span className="text-muted-foreground">Qty: </span>
                      {(a as any).donation_acceptances?.quantity_accepted}
                    </p>
                    <p>
                      <span className="text-muted-foreground">Pickup: </span>
                      {(a as any).donation_acceptances?.donations?.pickup_time_window}
                    </p>
                    <div className="flex gap-2">
                      {a.status === "assigned" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus.mutate({
                              id: a.id,
                              status: "picked_up",
                              acceptanceId: a.acceptance_id,
                            })
                          }
                        >
                          Mark Picked Up
                        </Button>
                      )}
                      {a.status === "picked_up" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus.mutate({
                              id: a.id,
                              status: "delivered",
                              acceptanceId: a.acceptance_id,
                            })
                          }
                        >
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">
              No delivery history.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {history.map((a) => (
                <Card key={a.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">
                        {(a as any).donation_acceptances?.donations?.food_title}
                      </CardTitle>
                      <StatusBadge status={a.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <p>
                      Delivered:{" "}
                      {a.delivered_at
                        ? new Date(a.delivered_at).toLocaleString()
                        : "—"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VolunteerDashboard;