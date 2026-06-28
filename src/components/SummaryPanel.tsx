import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { UserSummary } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  refreshKey: number;
}

export function SummaryPanel({ refreshKey }: Props) {
  const { currentUser } = useUser();
  const [summary, setSummary] = useState<UserSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role !== "owner" && currentUser.role !== "admin") return;

    api
      .summary(currentUser.id)
      .then((data) => {
        setSummary(data);
        setError(null);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load summary."));
  }, [currentUser, refreshKey]);

  if (!currentUser || (currentUser.role !== "owner" && currentUser.role !== "admin")) {
    return null;
  }

  const total = summary.reduce((acc, s) => acc + s.totalBookings, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" /> Usage Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted-foreground">
              Total bookings across all users: <span className="font-semibold">{total}</span>
            </p>
            <ul className="space-y-2">
              {summary.map((s) => (
                <li key={s.userId} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    {s.userName ?? "Unknown"}
                    {s.role && <Badge variant="outline" className="uppercase">{s.role}</Badge>}
                  </span>
                  <span className="font-semibold">{s.totalBookings}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
