import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import InstitutionDashboard from "@/components/dashboards/InstitutionDashboard";
import NgoDashboard from "@/components/dashboards/NgoDashboard";
import VolunteerDashboard from "@/components/dashboards/VolunteerDashboard";
import AdminDashboard from "@/components/dashboards/AdminDashboard";
import DashboardLayout from "@/components/layout/DashboardLayout";

const Dashboard = () => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;
  if (!role) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading your profile...</p>
      </div>
    );
  }

  const dashboardMap = {
    institution: <InstitutionDashboard />,
    ngo: <NgoDashboard />,
    volunteer: <VolunteerDashboard />,
    admin: <AdminDashboard />,
  };

  return (
    <DashboardLayout>
      {dashboardMap[role]}
    </DashboardLayout>
  );
};

export default Dashboard;
