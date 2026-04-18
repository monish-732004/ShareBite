import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<AppRole>("institution");
  const [loading, setLoading] = useState(false);

  // Common
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Institution
  const [institutionName, setInstitutionName] = useState("");
  const [location, setLocation] = useState("");
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  // NGO
  const [ngoName, setNgoName] = useState("");
  const [area, setArea] = useState("");
  const [contactPerson, setContactPerson] = useState("");

  // Volunteer
  const [volunteerRole, setVolunteerRole] = useState<"volunteer" | "driver">("volunteer");
  const [availability, setAvailability] = useState("");
  const [ngoAffiliation, setNgoAffiliation] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Sign up
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/login`
      },
    });

    if (authError || !authData.user) {
      toast.error(authError?.message || "Registration failed");
      setLoading(false);
      return;
    }

    const userId = authData.user.id;

    // Insert role
    await supabase.from("user_roles").insert({ user_id: userId, role });

    // Insert role-specific data
    if (role === "institution") {
      await supabase.from("institutions").insert({
        user_id: userId,
        institution_name: institutionName,
        admin_name: fullName,
        email,
        phone,
        location,
        safety_confirmed: safetyConfirmed,
      });
    } else if (role === "ngo") {
      await supabase.from("ngos").insert({
        user_id: userId,
        ngo_name: ngoName,
        area,
        contact_person: contactPerson,
        phone,
      });
    } else if (role === "volunteer") {
      await supabase.from("volunteers").insert({
        user_id: userId,
        name: fullName,
        phone,
        ngo_name: ngoAffiliation,
        volunteer_role: volunteerRole,
        availability,
      });
    }

    // Don't auto-login - user needs to confirm email first
    setLoading(false);
    toast.success("Registration successful! Please check your email to confirm your account, then sign in.");
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4 py-8">
      {/* Background Image */}
      <div className="absolute inset-0 bg-[url('/tree-plantation-drive-world-environment-day-19782137.webp')] bg-cover bg-center"></div>
      <div className="absolute inset-0 bg-black/40"></div>
      
      {/* Register Card */}
      <Card className="w-full max-w-lg relative z-10">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Join ShareBite</CardTitle>
          <CardDescription>Create your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label>I am a</Label>
              <Select value={role} onValueChange={(v) => setRole(v as AppRole)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="institution">Institution</SelectItem>
                  <SelectItem value="ngo">NGO</SelectItem>
                  <SelectItem value="volunteer">Volunteer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            </div>

            {role === "institution" && (
              <>
                <div className="space-y-2">
                  <Label>Institution Name</Label>
                  <Input value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} required />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="safety" checked={safetyConfirmed} onCheckedChange={(c) => setSafetyConfirmed(!!c)} />
                  <Label htmlFor="safety" className="text-sm">We ensure food is safe for consumption</Label>
                </div>
              </>
            )}

            {role === "ngo" && (
              <>
                <div className="space-y-2">
                  <Label>NGO Name</Label>
                  <Input value={ngoName} onChange={(e) => setNgoName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Area</Label>
                  <Input value={area} onChange={(e) => setArea(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Contact Person</Label>
                  <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} required />
                </div>
              </>
            )}

            {role === "volunteer" && (
              <>
                <div className="space-y-2">
                  <Label>Role Type</Label>
                  <Select value={volunteerRole} onValueChange={(v) => setVolunteerRole(v as "volunteer" | "driver")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="volunteer">Volunteer</SelectItem>
                      <SelectItem value="driver">Driver</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>NGO Affiliation</Label>
                  <Input value={ngoAffiliation} onChange={(e) => setNgoAffiliation(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Availability</Label>
                  <Input value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="e.g., Weekdays 9am-5pm" />
                </div>
              </>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Registering..." : "Create Account"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline font-medium">Sign In</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;
