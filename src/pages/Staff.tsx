import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Users, Shield, UserCheck, UserX, Crown, User } from 'lucide-react';
import { format } from 'date-fns';
import type { Database } from '@/integrations/supabase/types';

type AppRole = Database['public']['Enums']['app_role'];

interface StaffMember {
  id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  role: AppRole;
}

export default function Staff() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const { data: staffMembers, isLoading } = useQuery({
    queryKey: ['staff-members'],
    queryFn: async () => {
      // Get all profiles with their roles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Get all roles
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      // Merge profiles with roles
      const staffWithRoles: StaffMember[] = profiles.map(profile => {
        const userRole = roles.find(r => r.user_id === profile.user_id);
        return {
          ...profile,
          role: userRole?.role || 'user'
        };
      });

      return staffWithRoles;
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: AppRole }) => {
      // First check if user has a role entry
      const { data: existingRole } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (existingRole) {
        // Update existing role
        const { error } = await supabase
          .from('user_roles')
          .update({ role: newRole })
          .eq('user_id', userId);
        if (error) throw error;
      } else {
        // Insert new role
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role: newRole });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-members'] });
      toast({
        title: 'Role updated',
        description: 'User role has been updated successfully.',
      });
      setUpdatingUserId(null);
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      setUpdatingUserId(null);
    }
  });

  const handleRoleChange = (userId: string, newRole: AppRole) => {
    setUpdatingUserId(userId);
    updateRoleMutation.mutate({ userId, newRole });
  };

  const getRoleBadge = (role: AppRole) => {
    const variants: Record<AppRole, { variant: 'default' | 'secondary' | 'outline'; icon: typeof Crown }> = {
      admin: { variant: 'default', icon: Crown },
      staff: { variant: 'secondary', icon: UserCheck },
      user: { variant: 'outline', icon: User },
    };

    const { variant, icon: Icon } = variants[role];

    return (
      <Badge variant={variant} className="gap-1 capitalize">
        <Icon className="h-3 w-3" />
        {role}
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const stats = {
    total: staffMembers?.length || 0,
    admins: staffMembers?.filter(s => s.role === 'admin').length || 0,
    staff: staffMembers?.filter(s => s.role === 'staff').length || 0,
    users: staffMembers?.filter(s => s.role === 'user').length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-foreground">Staff Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage user roles and permissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-blue">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-stats-blue" style={{ filter: 'brightness(0) invert(1)' }} strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Users</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.total}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-orange">
                <Crown className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Admins</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.admins}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-green">
                <UserCheck className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Staff</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.staff}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-cyan">
                <User className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Users</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.users}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Table */}
      <Card className="shadow-card border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Shield className="h-5 w-5 text-primary" />
            All Users
          </CardTitle>
          <CardDescription>
            View and manage user roles. Admins have full access, staff can manage orders and customers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Current Role</TableHead>
                <TableHead>Change Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffMembers?.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={member.avatar_url || undefined} alt={member.full_name} />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {getInitials(member.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{member.full_name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.email || '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.phone || '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(member.created_at), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    {getRoleBadge(member.role)}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={member.role}
                      onValueChange={(value: AppRole) => handleRoleChange(member.user_id, value)}
                      disabled={updatingUserId === member.user_id}
                    >
                      <SelectTrigger className="w-32">
                        {updatingUserId === member.user_id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <SelectValue />
                        )}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">
                          <div className="flex items-center gap-2">
                            <Crown className="h-3 w-3" />
                            Admin
                          </div>
                        </SelectItem>
                        <SelectItem value="staff">
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-3 w-3" />
                            Staff
                          </div>
                        </SelectItem>
                        <SelectItem value="user">
                          <div className="flex items-center gap-2">
                            <UserX className="h-3 w-3" />
                            User
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
              {(!staffMembers || staffMembers.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
