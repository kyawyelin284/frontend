import { useCallback, useEffect, useState } from "react";
import { Info } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { Booking } from "@/types";
import { UserSwitcher } from "@/components/UserSwitcher";
import { BookingForm } from "@/components/BookingForm";
import { BookingList } from "@/components/BookingList";
import { SummaryPanel } from "@/components/SummaryPanel";
import { UserManagement } from "@/components/UserManagement";
import { Toaster } from "@/components/ui/toaster";
import { Card, CardContent } from "@/components/ui/card";

export default function App() {
  const { currentUser, loading } = useUser();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [listError, setListError] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!currentUser) {
      setBookings([]);
      return;
    }
    try {
      const data = await api.listBookings(currentUser.id);
      setBookings(data);
      setListError(null);
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : "Failed to load bookings.");
    }
  }, [currentUser]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings, refreshKey]);

  const triggerRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return (
    <div className="min-h-screen bg-background">
      <UserSwitcher />

      <main className="container py-6">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : !currentUser ? (
          <Card>
            <CardContent className="flex items-center gap-3 py-8 text-muted-foreground">
              <Info className="h-5 w-5" />
              <span>Select a user from the dropdown above to begin.</span>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <BookingForm onCreated={triggerRefresh} />
              {listError && <p className="text-sm text-destructive">{listError}</p>}
              <BookingList bookings={bookings} onChanged={triggerRefresh} />
            </div>
            <div className="space-y-6">
              <SummaryPanel refreshKey={refreshKey} />
              <UserManagement onUsersChanged={triggerRefresh} />
            </div>
          </div>
        )}
      </main>

      <Toaster />
    </div>
  );
}
