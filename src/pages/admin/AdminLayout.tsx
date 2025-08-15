import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  TruckIcon,
  CalendarIcon,
  NewspaperIcon,
  CogIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/auth';
import { cn } from '../../lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: HomeIcon },
  { name: 'Users', href: '/admin/users', icon: UsersIcon },
  { name: 'Applications', href: '/admin/applications', icon: ClipboardDocumentListIcon },
  { name: 'Jobs', href: '/admin/jobs', icon: TruckIcon },
  { name: 'Events', href: '/admin/events', icon: CalendarIcon },
  { name: 'News', href: '/admin/news', icon: NewspaperIcon },
  { name: 'Fleet', href: '/admin/fleet', icon: DocumentTextIcon },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
            <p className="text-sm text-gray-600 mt-1">
              {user?.profile?.display_name || user?.email}
            </p>
          </div>
          
          <nav className="px-4 pb-4">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={cn(
                        'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                        isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                      )}
                    >
                      <item.icon className="h-5 w-5 mr-3" />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}