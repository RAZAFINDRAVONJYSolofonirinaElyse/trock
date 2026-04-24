'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'

const AUTH_PATHS = ['/login', '/register', '/']

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAuth = AUTH_PATHS.includes(pathname)

  if (isAuth) return <>{children}</>

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </>
  )
}
