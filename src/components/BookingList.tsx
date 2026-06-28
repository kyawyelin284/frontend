import { Trash2 } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/components/ui/use-toast";
import { Booking } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  bookings: Booking[];
  onChanged: () => void;
}

export function BookingList({ bookings, onChanged }: Props) {
  const { currentUser } = useUser();
  const { toast } = useToast();

  if (!currentUser) return null;

  const canDelete = (b: Booking) =>
    currentUser.role === "admin" || currentUser.role === "owner" || b.userId === currentUser.id;

  async function handleDelete(b: Booking) {
    try {
      await api.deleteBooking(currentUser!.id, b.id);
      toast({ title: "Booking deleted" });
      onChanged();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to delete booking.";
      toast({ variant: "destructive", title: "Could not delete", description: message });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Bookings ({bookings.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <ul className="divide-y">
            {bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {formatDateTime(b.startTime)} &rarr; {formatDateTime(b.endTime)}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant="outline">{b.userName ?? "Unknown"}</Badge>
                    {b.userId === currentUser.id && (
                      <span className="text-xs text-muted-foreground">(you)</span>
                    )}
                  </div>
                </div>
                {canDelete(b) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(b)}
                    aria-label="Delete booking"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
