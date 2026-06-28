import { useState } from "react";
import { Plus } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { localInputToIso } from "@/lib/utils";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  onCreated: () => void;
}

export function BookingForm({ onCreated }: Props) {
  const { currentUser } = useUser();
  const { toast } = useToast();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;

    if (!start || !end) {
      toast({ variant: "destructive", title: "Missing fields", description: "Pick both a start and end time." });
      return;
    }

    setSubmitting(true);
    try {
      await api.createBooking(currentUser.id, {
        startTime: localInputToIso(start),
        endTime: localInputToIso(end),
      });
      toast({ title: "Booking created", description: "Your booking was added successfully." });
      setStart("");
      setEnd("");
      onCreated();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to create booking.";
      toast({ variant: "destructive", title: "Could not create booking", description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Booking</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startTime">Start time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endTime">End time</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" disabled={submitting || !currentUser}>
            <Plus className="h-4 w-4" />
            {submitting ? "Creating..." : "Add Booking"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Times are entered in your local timezone and stored as UTC. Back-to-back bookings
            (one ends exactly when the next begins) are allowed.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
