import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Disclosure, Menu, Transition } from '@headlessui/react';
import { 
  Bars3Icon, 
  XMarkIcon, 
  TruckIcon,
  UserCircleIcon 
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store/auth';
import { authService } from '../../lib/auth';
import Button from '../ui/Button';
import { cn } from '../../lib/utils';

const navigation = [
  { name: 'Home', href: '/', public: true },
  { name: 'About', href: '/about', public: true },
  { name: 'Rules', href: '/rules', public: true },
  { name: 'News', href: '/news', public: true },
  { name: 'Events', href: '/events', public: true },
  { name: 'Fleet', href: '/fleet', public: true },
  { name: 'Careers', href: '/apply', public: true },
  { name: 'Contact', href: '/contact', public: true },
];

const authenticatedNavigation = [
  { name: 'Dashboard', href: '/dashboard', roles: ['driver', 'staff', 'admin'] },
  { name: 'Jobs', href: '/dashboard/jobs', roles: ['driver', 'staff', 'admin'] },
  { name: 'Leaderboards', href: '/leaderboards', roles: ['driver', 'staff', 'admin'] },
  { name: 'Admin', href: '/admin', roles: ['staff', 'admin'] },
];

export default function Navbar() {
  const location = useLocation();
  const { user, signOut } = useAuthStore();

  const canAccess = (roles: string[]) => {
    return user?.profile?.role ? roles.includes(user.profile.role) : false;
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <Disclosure as="nav" className="bg-white border-b border-gray-200">
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link to="/" className="flex items-center space-x-2">
                  <TruckIcon className="h-8 w-8 text-blue-600" />
                  <span className="font-bold text-xl text-gray-900">
                    {import.meta.env.VITE_SITE_NAME || 'VTC'}
                  </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:ml-10 md:flex md:space-x-1">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                        location.pathname === item.href
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                      )}
                    >
                      {item.name}
                    </Link>
                  ))}
                  
                  {user && authenticatedNavigation.map((item) => (
                    canAccess(item.roles) && (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={cn(
                          'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                          location.pathname.startsWith(item.href)
                            ? 'bg-blue-50 text-blue-600'
                            : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                        )}
                      >
                        {item.name}
                      </Link>
                    )
                  ))}
                </div>
              </div>

              {/* Desktop Auth */}
              <div className="hidden md:flex md:items-center md:space-x-4">
                {user ? (
                  <Menu as="div" className="relative">
                    <Menu.Button className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-gray-900 focus:outline-none">
                      <UserCircleIcon className="h-6 w-6" />
                      <span>{user.profile?.display_name || user.email}</span>
                    </Menu.Button>
                    <Transition
                      as={React.Fragment}
                      enter="transition ease-out duration-100"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                        <div className="py-1">
                          <Menu.Item>
                            {({ active }) => (
                              <Link
                                to="/dashboard"
                                className={cn(
                                  'block px-4 py-2 text-sm',
                                  active ? 'bg-gray-100' : 'text-gray-700'
                                )}
                              >
                                Dashboard
                              </Link>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={handleSignOut}
                                className={cn(
                                  'block w-full text-left px-4 py-2 text-sm',
                                  active ? 'bg-gray-100' : 'text-gray-700'
                                )}
                              >
                                Sign Out
                              </button>
                            )}
                          </Menu.Item>
                        </div>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                ) : (
                  <div className="flex items-center space-x-4">
                    <Link to="/login">
                      <Button variant="ghost">Sign In</Button>
                    </Link>
                    <Link to="/register">
                      <Button>Join Now</Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile menu button */}
              <div className="md:hidden flex items-center">
                <Disclosure.Button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500">
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          {/* Mobile Navigation */}
          <Disclosure.Panel className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navigation.map((item) => (
                <Disclosure.Button
                  key={item.name}
                  as={Link}
                  to={item.href}
                  className={cn(
                    'block px-3 py-2 rounded-md text-base font-medium',
                    location.pathname === item.href
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                  )}
                >
                  {item.name}
                </Disclosure.Button>
              ))}
              
              {user && authenticatedNavigation.map((item) => (
                canAccess(item.roles) && (
                  <Disclosure.Button
                    key={item.name}
                    as={Link}
                    to={item.href}
                    className={cn(
                      'block px-3 py-2 rounded-md text-base font-medium',
                      location.pathname.startsWith(item.href)
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                    )}
                  >
                    {item.name}
                  </Disclosure.Button>
                )
              ))}
            </div>
            
            {/* Mobile Auth */}
            <div className="pt-4 pb-3 border-t border-gray-200">
              {user ? (
                <div className="px-5 space-y-3">
                  <div className="flex items-center">
                    <UserCircleIcon className="h-8 w-8 text-gray-400" />
                    <div className="ml-3">
                      <div className="text-base font-medium text-gray-800">
                        {user.profile?.display_name || user.email}
                      </div>
                      <div className="text-sm font-medium text-gray-500">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    className="w-full"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="px-5 space-y-3">
                  <Link to="/login" className="block">
                    <Button variant="outline" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" className="block">
                    <Button className="w-full">
                      Join Now
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
}