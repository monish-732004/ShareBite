import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import { Users, Package, Truck, Building2 } from "lucide-react";

const AdminDashboard = () => {
  const { data: donations = [] } = useQuery({
    queryKey: ["admin-donations"],
    queryFn: async () => {
      const { data } = await supabase
        .from("donations")
        .select("*, institutions(institution_name)")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("*, profiles(full_name, phone)");
      return data || [];
    },
  });

  const { data: assignments = [] } = useQuery({
    queryKey: ["admin-assignments"],
    queryFn: async () => {
      const { data } = await supabase
        .from("assignments")
        .select("*, volunteers(name), donation_acceptances(quantity_accepted, donations(food_title))")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const { data: ngos = [] } = useQuery({
    queryKey: ["admin-ngos"],
    queryFn: async () => {
      const { data } = await supabase.from("ngos").select("*");
      return data || [];
    },
  });

  const totalDonations = donations.length;
  const totalDelivered = donations.filter((d) => d.status === "delivered").length;
  const totalFoodSaved = donations.filter((d) => d.status === "delivered").reduce((sum, d) => sum + d.quantity, 0);
  const activeNgos = ngos.length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <Package className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="text-3xl font-bold text-foreground">{totalDonations}</p>
            <p className="text-sm text-muted-foreground">Total Donations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Truck className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="text-3xl font-bold text-foreground">{totalDelivered}</p>
            <p className="text-sm text-muted-foreground">Deliveries</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Package className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="text-3xl font-bold text-foreground">{totalFoodSaved}</p>
            <p className="text-sm text-muted-foreground">Food Saved (servings)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Building2 className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="text-3xl font-bold text-foreground">{activeNgos}</p>
            <p className="text-sm text-muted-foreground">Active NGOs</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users ({users.length})</TabsTrigger>
          <TabsTrigger value="donations">Donations ({donations.length})</TabsTrigger>
          <TabsTrigger value="deliveries">Deliveries ({assignments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>{(u as any).profiles?.full_name || "—"}</TableCell>
                      <TableCell className="capitalize">{u.role}</TableCell>
                      <TableCell>{new Date(u.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="donations">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Food</TableHead>
                    <TableHead>Institution</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>{d.food_title}</TableCell>
                      <TableCell>{(d as any).institutions?.institution_name}</TableCell>
                      <TableCell>{d.quantity}</TableCell>
                      <TableCell>{d.remaining_quantity}</TableCell>
                      <TableCell><StatusBadge status={d.status} /></TableCell>
                      <TableCell>{new Date(d.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deliveries">
          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Volunteer</TableHead>
                    <TableHead>Food</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Picked Up</TableHead>
                    <TableHead>Delivered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>{(a as any).volunteers?.name || "—"}</TableCell>
                      <TableCell>{(a as any).donation_acceptances?.donations?.food_title || "—"}</TableCell>
                      <TableCell>{(a as any).donation_acceptances?.quantity_accepted}</TableCell>
                      <TableCell><StatusBadge status={a.status} /></TableCell>
                      <TableCell>{a.picked_up_at ? new Date(a.picked_up_at).toLocaleString() : "—"}</TableCell>
                      <TableCell>{a.delivered_at ? new Date(a.delivered_at).toLocaleString() : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
