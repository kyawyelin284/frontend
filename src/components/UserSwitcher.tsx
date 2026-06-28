import { CalendarClock, UserCog } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Role } from "@/types";

const roleVariant: Record<Role, "default" | "secondary" | "destructive" | "outline"> = {
  admin: "destructive",
  owner: "default",
  user: "secondary",
};

export function UserSwitcher() {
  const { users, currentUser, selectUser } = useUser();

  return (
    <header className="border-b bg-white">
      <div className="container flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-lg font-bold leading-tight">Meeting Room Booking</h1>
            <p className="text-xs text-muted-foreground">Single room · role-based access</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <UserCog className="h-4 w-4" />
            <span>Login / Switch User</span>
          </div>
          <Select value={currentUser?.id ?? ""} onValueChange={selectUser}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select a user..." />
            </SelectTrigger>
            <SelectContent>
              {users.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {currentUser && (
            <Badge variant={roleVariant[currentUser.role]} className="uppercase">
              {currentUser.role}
            </Badge>
          )}
        </div>
      </div>
    </header>
  );
}
