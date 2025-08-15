import React, { useEffect, useState } from 'react';
import { UserIcon, PencilIcon } from '@heroicons/react/24/outline';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

interface User {
  id: string;
  username?: string;
  display_name?: string;
  role: 'guest' | 'applicant' | 'driver' | 'staff' | 'admin';
  division_id?: string;
  avatar_url?: string;
  bio?: string;
  discord_username?: string;
  steam_id?: string;
  truckersmp_id?: string;
  hire_date?: string;
  total_distance: number;
  total_jobs: number;
  created_at: string;
  updated_at: string;
  divisions?: {
    name: string;
    color: string;
  };
}

interface Division {
  id: string;
  name: string;
  color: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'guest' | 'applicant' | 'driver' | 'staff' | 'admin'>('all');

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      // Load divisions
      const { data: divisionsData } = await supabase
        .from('divisions')
        .select('*')
        .order('name');
      
      setDivisions(divisionsData || []);

      // Load users
      let query = supabase
        .from('profiles')
        .select(`
          *,
          divisions (name, color)
        `)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('role', filter);
      }

      const { data: usersData, error } = await query;

      if (error) throw error;
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditModalOpen(true);
  };

  const handleUpdateUser = async (updates: Partial<User>) => {
    if (!editingUser) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', editingUser.id);

      if (error) throw error;

      setEditModalOpen(false);
      setEditingUser(null);
      await loadData();
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const getRoleBadge = (role: string) => {
    const styles = {
      guest: 'bg-gray-100 text-gray-800',
      applicant: 'bg-yellow-100 text-yellow-800',
      driver: 'bg-blue-100 text-blue-800',
      staff: 'bg-purple-100 text-purple-800',
      admin: 'bg-red-100 text-red-800',
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${styles[role as keyof typeof styles]}`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="mt-2 text-gray-600">Manage user accounts and permissions</p>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-2">
          {[
            { value: 'all', label: 'All Users' },
            { value: 'guest', label: 'Guests' },
            { value: 'applicant', label: 'Applicants' },
            { value: 'driver', label: 'Drivers' },
            { value: 'staff', label: 'Staff' },
            { value: 'admin', label: 'Admins' },
          ].map((filterOption) => (
            <Button
              key={filterOption.value}
              variant={filter === filterOption.value ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter(filterOption.value as any)}
            >
              {filterOption.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({users.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">User</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Division</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Stats</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Joined</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        {user.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={user.display_name}
                            className="w-8 h-8 rounded-full mr-3"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                            <UserIcon className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-gray-900">
                            {user.display_name || user.username || 'Unknown'}
                          </div>
                          {user.discord_username && (
                            <div className="text-sm text-gray-500">
                              Discord: {user.discord_username}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="py-3 px-4">
                      {user.divisions ? (
                        <span 
                          className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                          style={{ 
                            backgroundColor: `${user.divisions.color}20`,
                            color: user.divisions.color 
                          }}
                        >
                          {user.divisions.name}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-sm">No Division</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <div>{user.total_jobs} jobs</div>
                      <div className="text-gray-500">{user.total_distance.toLocaleString()} mi</div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditUser(user)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit User Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit User"
        maxWidth="lg"
      >
        {editingUser && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const updates = {
                role: formData.get('role') as string,
                division_id: formData.get('division_id') as string || null,
                display_name: formData.get('display_name') as string,
                discord_username: formData.get('discord_username') as string || null,
                steam_id: formData.get('steam_id') as string || null,
                truckersmp_id: formData.get('truckersmp_id') as string || null,
              };
              handleUpdateUser(updates);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Display Name
                </label>
                <input
                  name="display_name"
                  type="text"
                  defaultValue={editingUser.display_name || ''}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  name="role"
                  defaultValue={editingUser.role}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="guest">Guest</option>
                  <option value="applicant">Applicant</option>
                  <option value="driver">Driver</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Division
                </label>
                <select
                  name="division_id"
                  defaultValue={editingUser.division_id || ''}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">No Division</option>
                  {divisions.map((division) => (
                    <option key={division.id} value={division.id}>
                      {division.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discord Username
                </label>
                <input
                  name="discord_username"
                  type="text"
                  defaultValue={editingUser.discord_username || ''}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Steam ID
                </label>
                <input
                  name="steam_id"
                  type="text"
                  defaultValue={editingUser.steam_id || ''}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  TruckersMP ID
                </label>
                <input
                  name="truckersmp_id"
                  type="text"
                  defaultValue={editingUser.truckersmp_id || ''}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}