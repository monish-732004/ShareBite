import { Badge } from "@/components/ui/badge";
import type { Database } from "@/integrations/supabase/types";

type Status = Database["public"]["Enums"]["donation_status"];

const statusConfig: Record<Status, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  accepted: { label: "Accepted", className: "bg-blue-100 text-blue-800 border-blue-200" },
  assigned: { label: "Assigned", className: "bg-purple-100 text-purple-800 border-purple-200" },
  picked_up: { label: "Picked Up", className: "bg-orange-100 text-orange-800 border-orange-200" },
  delivered: { label: "Delivered", className: "bg-green-100 text-green-800 border-green-200" },
  expired: { label: "Expired", className: "bg-red-100 text-red-800 border-red-200" },
};

const StatusBadge = ({ status }: { status: Status }) => {
  const config = statusConfig[status];
  return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
};

export default StatusBadge;
