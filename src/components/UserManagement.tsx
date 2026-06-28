import { useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/components/ui/use-toast";
import { Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES: Role[] = ["admin", "owner", "user"];

interface Props {
  onUsersChanged: () => void;
}

export function UserManagement({ onUsersChanged }: Props) {
  const { currentUser, users, refreshUsers } = useUser();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("user");
  const [submitting, setSubmitting] = useState(false);

  if (!currentUser || currentUser.role !== "admin") return null;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast({ variant: "destructive", title: "Name required" });
      return;
    }
    setSubmitting(true);
    try {
      await api.createUser(currentUser!.id, { name: name.trim(), role });
      toast({ title: "User created", description: `${name.trim()} added as ${role}.` });
      setName("");
      setRole("user");
      await refreshUsers();
      onUsersChanged();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to create user.";
      toast({ variant: "destructive", title: "Could not create user", description: message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRoleChange(targetId: string, newRole: Role) {
    try {
      await api.updateUserRole(currentUser!.id, targetId, newRole);
      toast({ title: "Role updated" });
      await refreshUsers();
      onUsersChanged();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to update role.";
      toast({ variant: "destructive", title: "Could not update role", description: message });
    }
  }

  async function handleDelete(targetId: string, targetName: string) {
    try {
      const res = await api.deleteUser(currentUser!.id, targetId);
      toast({
        title: "User deleted",
        description: `${targetName} removed. ${res.deletedBookings} booking(s) cascade-deleted.`,
      });
      await refreshUsers();
      onUsersChanged();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to delete user.";
      toast({ variant: "destructive", title: "Could not delete user", description: message });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management (Admin)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_140px_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="newUserName">Name</Label>
              <Input
                id="newUserName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="New user name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r} className="capitalize">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={submitting}>
              <UserPlus className="h-4 w-4" />
              Add
            </Button>
          </div>
        </form>

        <ul className="divide-y">
          {users.map((u) => (
            <li key={u.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {u.name}
                  {u.id === currentUser.id && (
                    <span className="ml-2 text-xs text-muted-foreground">(you)</span>
                  )}
                </p>
                <Badge variant="outline" className="mt-1 uppercase">
                  {u.role}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Select value={u.role} onValueChange={(v) => handleRoleChange(u.id, v as Role)}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => (
                      <SelectItem key={r} value={r} className="capitalize">
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="destructive"
                  size="icon"
                  disabled={u.id === currentUser.id}
                  onClick={() => handleDelete(u.id, u.name)}
                  aria-label="Delete user"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
