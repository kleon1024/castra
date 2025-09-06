'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { cn } from '../lib/utils'
import { 
  LayoutDashboard,
  FolderOpen,
  Download,
  Package,
  Share2, 
  BarChart3,
  Settings,
  LogOut,
  User,
  Menu,
  X
} from 'lucide-react'
import { Button } from './ui/button'
import { useState } from 'react'

function Navigation({ onMobileClose }: { onMobileClose?: () => void }) {
  const pathname = usePathname()
  const { data: session } = useSession()

  const navigation = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Ideas', href: '/ideas', icon: Download },
    { name: 'Projects', href: '/projects', icon: FolderOpen },
    { name: 'Assignments', href: '/assignments', icon: Package },
    { name: 'Bundles', href: '/bundles', icon: Package },
    { name: 'Packs', href: '/packs', icon: Package },
    { name: 'Publish', href: '/publish', icon: Share2 },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' })
  }

  return (
    <div className="w-64 bg-white shadow-sm flex flex-col h-full">
      <div className="p-4 lg:p-6">
        <h1 className="text-xl font-bold text-gray-900">Castra</h1>
      </div>
      <nav className="mt-4 lg:mt-6 flex-1 overflow-y-auto">
        <div className="px-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onMobileClose}
                className={cn(
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200',
                  pathname === item.href
                    ? 'bg-indigo-50 text-indigo-700 border-r-2 border-indigo-500'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon
                  className={cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    pathname === item.href
                      ? 'text-indigo-500'
                      : 'text-gray-400 group-hover:text-gray-500'
                  )}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            )
          })}
        </div>
      </nav>
      
      {/* User section */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        {session?.user && (
          <div className="flex items-center mb-3">
            <div className="flex-shrink-0">
              {session.user.image ? (
                <img
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm"
                  src={session.user.image}
                  alt={session.user.name || session.user.email || 'User avatar'}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    const fallback = target.nextElementSibling as HTMLElement
                    if (fallback) fallback.style.display = 'flex'
                  }}
                />
              ) : null}
              <div 
                className={cn(
                  "h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-2 ring-white shadow-sm",
                  session.user.image ? "hidden" : "flex"
                )}
              >
                <User className="h-5 w-5 text-white" />
              </div>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {session.user.name || session.user.email?.split('@')[0] || 'User'}
              </p>
              {session.user.email && (
                <p className="text-xs text-gray-500 truncate">
                  {session.user.email}
                </p>
              )}
            </div>
          </div>
        )}
        <Button
          onClick={handleSignOut}
          variant="outline"
          size="sm"
          className="w-full flex items-center justify-center hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-colors duration-200"
        >
          <LogOut className="h-4 w-4 mr-2" />
          登出
        </Button>
      </div>
    </div>
  )
}

function MobileHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: session } = useSession()
  
  return (
    <div className="lg:hidden bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuClick}
          className="mr-3 p-2"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-bold text-gray-900">Castra</h1>
      </div>
      
      {session?.user && (
        <div className="flex items-center">
          {session.user.image ? (
            <img
              className="h-8 w-8 rounded-full object-cover ring-2 ring-white shadow-sm"
              src={session.user.image}
              alt={session.user.name || session.user.email || 'User avatar'}
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-2 ring-white shadow-sm">
              <User className="h-4 w-4 text-white" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const isLanding = pathname === '/'
  const isAuth = pathname?.startsWith('/auth')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }
  
  if (!session || isLanding || isAuth) {
    return (
      <div className="min-h-screen">
        {children}
      </div>
    )
  }
  
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div 
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(false)}
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              >
                <X className="h-6 w-6 text-white" />
              </Button>
            </div>
            <Navigation onMobileClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}
      
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <Navigation />
      </div>
      
      <div className="flex flex-col flex-1 overflow-hidden">
        <MobileHeader onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-auto">
          <div className="p-4 lg:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
