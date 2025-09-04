'use client'

import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignIn() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (session) {
      router.push('/dashboard')
    }
  }, [session, router])

  const handleSignIn = async () => {
    setIsLoading(true)
    try {
      await signIn('google', { callbackUrl: '/dashboard' })
    } catch (error) {
      console.error('Sign in error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 overflow-hidden relative">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-200/40 to-blue-300/40 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-purple-200/40 to-purple-300/40 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-pulse animation-delay-4000"></div>
      </div>
      
      <div className="flex items-center justify-center py-12 px-4 relative z-10 min-h-screen">
        <div className="w-full max-w-md animate-fade-in-up">
          <Card className="castra-card border-0 backdrop-blur-sm bg-white/80">
            <CardHeader className="text-center space-y-6 pb-8">
              {/* Brand Badge */}
              
              <div>
                <h1 className="text-4xl font-bold castra-gradient-text mb-2">Castra</h1>
              </div>
              
              <div className="animate-fade-in-up animation-delay-200">
                <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                  Welcome Back
                </CardTitle>
                <CardDescription className="text-gray-600 text-lg">
                  Sign in with your Google account to continue
                </CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6 animate-fade-in-up animation-delay-400">
              <Button
                onClick={handleSignIn}
                disabled={isLoading}
                className="w-full castra-button-primary text-lg font-semibold py-6 border-0"
                size="lg"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    Signing in...
                  </div>
                ) : (
                  'Continue with Google'
                )}
              </Button>
              
              {/* Trust Indicators */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-gray-500 pt-4">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Secure & Private
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  No spam, ever
                </div>
              </div>
              
              <p className="text-xs text-gray-500 text-center pt-2">
                By signing in, you agree to our Terms of Service and Privacy Policy
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}