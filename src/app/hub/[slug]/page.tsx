'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { ExternalLink, Download, Mail, Globe, Twitter, Instagram, Linkedin } from 'lucide-react'
import Script from 'next/script'

interface Project {
  id: string
  name: string
  persona_json: any
  landing_mode: 'external' | 'linkhub'
  landing_base_url?: string
  linkhub_slug?: string
  analytics_mode: 'user_ga4' | 'system_builtin'
  ga4_measurement_id?: string
  ga4_api_secret?: string
  created_at: string
}

interface LinkHubData {
  project: Project
  links: {
    title: string
    url: string
    description?: string
    icon?: string
  }[]
  social_links: {
    platform: string
    url: string
  }[]
}

export default function LinkHubPage() {
  const params = useParams()
  const [hubData, setHubData] = useState<LinkHubData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [emailSubscription, setEmailSubscription] = useState('')
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [subscriptionStatus, setSubscriptionStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const slug = params.slug as string

  useEffect(() => {
    fetchHubData()
  }, [slug])

  // Track page view when component mounts
  useEffect(() => {
    if (hubData) {
      // Track page view in GA4
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'page_view', {
          page_title: `${hubData.project.name} - LinkHub`,
          page_location: window.location.href
        })
      }

      // Also send to our analytics API
      const trackPageView = async () => {
        try {
          await fetch('/api/metrics/ga4/collect', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              pack_id: `linkhub_${slug}`,
              event_name: 'page_view',
              event_data: {
                page_title: `${hubData.project.name} - LinkHub`,
                page_location: window.location.href
              }
            })
          })
        } catch (analyticsError) {
          console.error('Analytics tracking error:', analyticsError)
        }
      }

      trackPageView()
    }
  }, [hubData, slug])

  const fetchHubData = async () => {
    try {
      const response = await fetch(`/api/hub/${slug}`)
      if (!response.ok) {
        throw new Error('Hub not found')
      }
      const data = await response.json()
      setHubData(data)
    } catch (err) {
      setError('Failed to load hub data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!emailSubscription.trim()) return

    setIsSubscribing(true)
    try {
      const response = await fetch(`/api/hub/${slug}/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: emailSubscription.trim() })
      })

      if (!response.ok) {
        throw new Error('Subscription failed')
      }

      setSubscriptionStatus('success')
      setEmailSubscription('')
      
      // Track conversion event in GA4
      if (typeof window !== 'undefined' && window.gtag) {
        window.gtag('event', 'conversion', {
          event_category: 'engagement',
          event_label: 'email_subscription',
          value: 1
        })
      }

      // Also send to our analytics API for server-side tracking
      try {
        await fetch('/api/metrics/ga4/collect', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            pack_id: `linkhub_${slug}`,
            event_name: 'conversion',
            event_data: {
              event_category: 'engagement',
              event_label: 'email_subscription',
              value: 1
            }
          })
        })
      } catch (analyticsError) {
        console.error('Analytics tracking error:', analyticsError)
      }
    } catch (err) {
      setSubscriptionStatus('error')
      console.error('Subscription error:', err)
    } finally {
      setIsSubscribing(false)
      setTimeout(() => setSubscriptionStatus('idle'), 3000)
    }
  }

  const handleLinkClick = async (url: string, title: string) => {
    // Track CTA click event in GA4
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'cta_click', {
        event_category: 'engagement',
        event_label: title,
        value: 1
      })
    }

    // Also send to our analytics API for server-side tracking
    try {
      await fetch('/api/metrics/ga4/collect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pack_id: `linkhub_${slug}`,
          event_name: 'cta_click',
          event_data: {
            event_category: 'engagement',
            event_label: title,
            value: 1
          }
        })
      })
    } catch (analyticsError) {
      console.error('Analytics tracking error:', analyticsError)
    }

    window.open(url, '_blank')
  }

  const getSocialIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'twitter':
      case 'x':
        return <Twitter className="h-5 w-5" />
      case 'instagram':
        return <Instagram className="h-5 w-5" />
      case 'linkedin':
        return <Linkedin className="h-5 w-5" />
      default:
        return <Globe className="h-5 w-5" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (error || !hubData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hub Not Found</h1>
          <p className="text-gray-600">{error || 'The requested hub does not exist.'}</p>
        </div>
      </div>
    )
  }

  const { project, links, social_links } = hubData
  const persona = project.persona_json || {}

  return (
    <>
      {/* GA4 Integration */}
      {project.ga4_measurement_id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${project.ga4_measurement_id}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${project.ga4_measurement_id}', {
                page_title: '${project.name} - LinkHub',
                page_location: window.location.href
              });
            `}
          </Script>
        </>
      )}

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-md mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            {persona.avatar_url && (
              <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden border-4 border-white shadow-lg">
                <Image
                  src={persona.avatar_url}
                  alt={project.name}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.name}</h1>
            {persona.bio && (
              <p className="text-gray-600 text-sm leading-relaxed">{persona.bio}</p>
            )}
          </div>

          {/* Main Links */}
          <div className="space-y-4 mb-8">
            {links.map((link, index) => (
              <button
                key={index}
                onClick={() => handleLinkClick(link.url, link.title)}
                className="w-full bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-200 text-left group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {link.title}
                    </h3>
                    {link.description && (
                      <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                    )}
                  </div>
                  <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
              </button>
            ))}
          </div>

          {/* Email Subscription */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-8">
            <div className="text-center mb-4">
              <Mail className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-900">Stay Updated</h3>
              <p className="text-sm text-gray-600">Get the latest updates and content</p>
            </div>
            
            <form onSubmit={handleSubscribe} className="space-y-3">
              <input
                type="email"
                placeholder="Enter your email"
                value={emailSubscription}
                onChange={(e) => setEmailSubscription(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <button
                type="submit"
                disabled={isSubscribing || !emailSubscription.trim()}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            
            {subscriptionStatus === 'success' && (
              <p className="text-green-600 text-sm text-center mt-2">Successfully subscribed!</p>
            )}
            {subscriptionStatus === 'error' && (
              <p className="text-red-600 text-sm text-center mt-2">Subscription failed. Please try again.</p>
            )}
          </div>

          {/* Social Links */}
          {social_links.length > 0 && (
            <div className="text-center">
              <h3 className="font-semibold text-gray-900 mb-4">Follow Us</h3>
              <div className="flex justify-center space-x-4">
                {social_links.map((social, index) => (
                  <a
                    key={index}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow border border-gray-200 text-gray-600 hover:text-blue-600"
                    onClick={async () => {
                      // Track social click in GA4
                      if (typeof window !== 'undefined' && window.gtag) {
                        window.gtag('event', 'cta_click', {
                          event_category: 'social',
                          event_label: social.platform,
                          value: 1
                        })
                      }

                      // Also send to our analytics API
                      try {
                        await fetch('/api/metrics/ga4/collect', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json'
                          },
                          body: JSON.stringify({
                            pack_id: `linkhub_${slug}`,
                            event_name: 'cta_click',
                            event_data: {
                              event_category: 'social',
                              event_label: social.platform,
                              value: 1
                            }
                          })
                        })
                      } catch (analyticsError) {
                        console.error('Analytics tracking error:', analyticsError)
                      }
                    }}
                  >
                    {getSocialIcon(social.platform)}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="text-center mt-12 pt-8 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Powered by AI Content Pipeline
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void
  }
}