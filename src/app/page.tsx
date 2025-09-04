'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { ArrowRight, BarChart3, Zap, Target, CheckCircle, Star, Smartphone, Globe } from 'lucide-react'
import { Language, getTranslations, detectLanguage } from '@/lib/i18n'

export default function HomePage() {
  const [language, setLanguage] = useState<Language>('en')
  const [mounted, setMounted] = useState(false)
  const t = getTranslations(language)

  useEffect(() => {
    setLanguage(detectLanguage())
    setMounted(true)
  }, [])

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
  }

  if (!mounted) {
    return null // Prevent hydration mismatch
  }
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-32 bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-200/40 to-blue-300/40 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-purple-200/40 to-purple-300/40 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-pulse animation-delay-2000"></div>
          <div className="absolute top-40 left-1/2 w-80 h-80 bg-gradient-to-br from-pink-200/30 to-rose-200/30 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-pulse animation-delay-4000"></div>
          <div className="absolute top-20 right-1/4 w-64 h-64 bg-gradient-to-br from-indigo-200/30 to-blue-200/30 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-pulse animation-delay-6000"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600/90 to-purple-600/90 backdrop-blur-sm text-white text-sm font-medium rounded-full mb-8 animate-fade-in shadow-lg border border-white/20">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse shadow-sm"></span>
              AI-Powered Content Pipeline
            </div>
            
            {/* Main Title */}
            <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-6 animate-fade-in-up">
              <span className="block castra-gradient-text mb-2">
                Castra
              </span>
              Complete Content Marketing
              <span className="block text-gray-700 text-5xl md:text-6xl">
                Value Chain
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-2xl text-gray-600 mb-4 max-w-3xl mx-auto animate-fade-in-up animation-delay-200">
              From ideas to conversion, every step is AI-powered
            </p>
            
            {/* Description */}
            <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto animate-fade-in-up animation-delay-400">
              Generate, adapt, and distribute content across Twitter, Pinterest, and Reddit with intelligent analytics and conversion tracking.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in-up animation-delay-600">
              <Link href="/auth/signin">
                <Button size="lg" className="castra-button-primary px-8 py-4 text-lg font-semibold border-0">
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" className="castra-button-secondary px-8 py-4 text-lg font-semibold">
                  View Live Demo
                </Button>
              </Link>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-gray-500 animate-fade-in-up animation-delay-800">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                No credit card required
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Setup in 2 minutes
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Cancel anytime
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proof Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Trusted by Content Creators Worldwide</h2>
            <p className="text-gray-600">Join thousands of marketers who've transformed their content strategy</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">10K+</div>
              <div className="text-sm text-gray-600">Content Pieces Generated</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">3</div>
              <div className="text-sm text-gray-600">Platforms Supported</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">85%</div>
              <div className="text-sm text-gray-600">Time Saved</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">24/7</div>
              <div className="text-sm text-gray-600">Analytics Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">See Castra in Action</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From a single idea to multi-platform distribution. Watch how AI transforms your content workflow.
            </p>
          </div>
          
          {/* Platform Examples */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {/* Twitter Card Example */}
            <div className="bg-gray-50 rounded-2xl p-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group min-h-[600px] flex flex-col hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50/30 relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute top-10 right-10 w-20 h-20 bg-blue-200/20 rounded-full animate-pulse"></div>
                <div className="absolute bottom-20 left-10 w-16 h-16 bg-blue-300/15 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/2 right-1/4 w-12 h-12 bg-blue-400/10 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
              </div>
              
              <div className="flex items-center mb-4 relative z-10">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3 group-hover:scale-125 group-hover:rotate-12 group-hover:bg-blue-600 transition-all duration-500 shadow-lg group-hover:shadow-xl">
                  <span className="text-white font-bold text-sm group-hover:scale-110 transition-transform duration-300">𝕏</span>
                </div>
                <span className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Twitter/X Optimization</span>
              </div>
              {/* Realistic Twitter Preview */}
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200 mb-4 group-hover:border-blue-300 group-hover:shadow-xl group-hover:scale-[1.01] transition-all duration-500 shadow-sm relative overflow-hidden">
              {/* Twitter card animated background */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-blue-50/0 to-transparent group-hover:via-blue-50/30 transition-all duration-700"></div>
              <div className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                    <span className="text-white font-bold text-lg">C</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1 mb-1">
                      <span className="font-bold text-gray-900 text-[15px]">Castra AI</span>
                      <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-500 text-[15px]">@castra_ai</span>
                      <span className="text-gray-500 text-[15px]">·</span>
                      <span className="text-gray-500 text-[15px]">2h</span>
                    </div>
                    <p className="text-gray-900 text-[15px] leading-5 mb-3">
                      🚀 Just discovered an amazing AI tool that's revolutionizing content marketing!<br/><br/>
                      ✨ Generate ideas → Create content → Distribute everywhere<br/><br/>
                      Perfect for busy marketers who want results without the hassle.<br/><br/>
                      <span className="text-blue-500">#ContentMarketing #AI #MarketingTools</span>
                    </p>
                    <div className="text-blue-500 text-[15px] mb-3">castra.ai/demo</div>
                    
                    {/* Twitter engagement buttons */}
                    <div className="flex items-center justify-between max-w-md text-gray-500 text-[13px]">
                      <div className="flex items-center space-x-2 hover:text-blue-500 cursor-pointer transition-colors group/reply">
                        <div className="p-2 rounded-full group-hover/reply:bg-blue-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <span>24</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 hover:text-green-500 cursor-pointer transition-colors group/retweet">
                        <div className="p-2 rounded-full group-hover/retweet:bg-green-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </div>
                        <span>89</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 hover:text-red-500 cursor-pointer transition-colors group/like">
                        <div className="p-2 rounded-full group-hover/like:bg-red-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </div>
                        <span>156</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 hover:text-blue-500 cursor-pointer transition-colors group/share">
                        <div className="p-2 rounded-full group-hover/share:bg-blue-50 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
              <div className="space-y-2 mt-auto mb-4">
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Optimized for 280 characters with maximum impact</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Engaging hooks and compelling call-to-actions</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Trending hashtags for maximum reach and visibility</span>
                </div>
              </div>
              
              {/* Performance metrics */}
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="text-xs font-medium text-blue-800 mb-2">Twitter Analytics</div>
                <div className="grid grid-cols-3 gap-2 text-xs text-blue-700">
                  <div className="text-center">
                    <div className="font-semibold">+340%</div>
                    <div>Impressions</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">+180%</div>
                    <div>Engagements</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">+250%</div>
                    <div>Link Clicks</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pinterest Card Example */}
            <div className="bg-gray-50 rounded-2xl p-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group min-h-[600px] flex flex-col hover:bg-gradient-to-br hover:from-gray-50 hover:to-red-50/30 relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute top-8 right-8 w-24 h-24 bg-red-200/20 rounded-full animate-pulse"></div>
                <div className="absolute bottom-16 left-8 w-20 h-20 bg-pink-300/15 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/3 right-1/3 w-16 h-16 bg-red-400/10 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
                <div className="absolute bottom-1/3 right-1/4 w-12 h-12 bg-pink-200/20 rounded-full animate-pulse" style={{animationDelay: '3s'}}></div>
              </div>
              
              <div className="flex items-center mb-4 relative z-10">
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center mr-3 group-hover:scale-125 group-hover:rotate-12 group-hover:from-red-600 group-hover:to-pink-700 transition-all duration-500 shadow-lg group-hover:shadow-2xl">
                  <span className="text-white font-bold text-sm group-hover:scale-110 transition-transform duration-300">P</span>
                </div>
                <span className="font-semibold text-gray-900 group-hover:text-red-600 transition-colors duration-300">Pinterest Optimization</span>
              </div>
              
              {/* Realistic Pinterest Preview */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-3 group-hover:shadow-2xl group-hover:scale-[1.03] transition-all duration-500 hover:border-red-200 relative">
                {/* Pinterest card glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/0 via-transparent to-pink-500/0 group-hover:from-red-500/5 group-hover:to-pink-500/5 transition-all duration-700 rounded-2xl"></div>
                {/* Pinterest Pin Image */}
                <div className="aspect-[4/3] bg-gradient-to-br from-purple-400 via-pink-400 to-red-400 flex items-center justify-center relative overflow-hidden group-hover:from-purple-500 group-hover:via-pink-500 group-hover:to-red-500 transition-all duration-700">
                  {/* Enhanced animated background elements */}
                  <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                    <div className="absolute top-1/4 left-1/4 w-8 h-8 bg-white/30 rounded-full animate-pulse group-hover:scale-125 transition-transform duration-500"></div>
                    <div className="absolute top-3/4 right-1/4 w-6 h-6 bg-white/20 rounded-full animate-pulse group-hover:scale-110 transition-transform duration-500" style={{animationDelay: '1s'}}></div>
                    <div className="absolute top-1/2 right-1/3 w-4 h-4 bg-white/25 rounded-full animate-pulse group-hover:scale-150 transition-transform duration-500" style={{animationDelay: '2s'}}></div>
                    <div className="absolute top-1/6 right-1/2 w-5 h-5 bg-white/15 rounded-full animate-pulse group-hover:scale-125 transition-transform duration-500" style={{animationDelay: '3s'}}></div>
                    <div className="absolute bottom-1/4 left-1/3 w-7 h-7 bg-white/20 rounded-full animate-pulse group-hover:scale-110 transition-transform duration-500" style={{animationDelay: '4s'}}></div>
                    
                    {/* Floating geometric shapes */}
                    <div className="absolute top-1/3 left-1/6 w-3 h-3 bg-white/25 rotate-45 animate-pulse group-hover:rotate-90 transition-transform duration-700" style={{animationDelay: '2.5s'}}></div>
                    <div className="absolute bottom-1/3 right-1/6 w-4 h-4 bg-white/20 rotate-12 animate-pulse group-hover:rotate-45 transition-transform duration-700" style={{animationDelay: '3.5s'}}></div>
                    
                    {/* Additional decorative elements */}
                    <div className="absolute top-1/5 left-1/2 w-2 h-8 bg-white/15 rounded-full animate-pulse group-hover:scale-125 transition-transform duration-500" style={{animationDelay: '5s'}}></div>
                    <div className="absolute bottom-1/5 right-1/5 w-6 h-2 bg-white/20 rounded-full animate-pulse group-hover:scale-110 transition-transform duration-500" style={{animationDelay: '6s'}}></div>
                  </div>
                  
                  {/* Overlay elements */}
                  <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-medium hover:bg-red-700 hover:scale-110 transition-all duration-300 cursor-pointer shadow-lg">
                    Save
                  </div>
                  
                  <div className="text-white text-center p-4 relative z-10 group-hover:scale-105 transition-transform duration-500">
                    <div className="text-xl font-bold mb-1 animate-fade-in">5 AI Tools</div>
                    <div className="text-base mb-1 animate-fade-in" style={{animationDelay: '0.2s'}}>Every Marketer</div>
                    <div className="text-base mb-3 animate-fade-in" style={{animationDelay: '0.4s'}}>Needs in 2024</div>
                    <div className="px-3 py-1 bg-white/90 text-gray-900 rounded-full text-sm font-medium hover:bg-white hover:scale-105 transition-all duration-300 cursor-pointer shadow-md animate-fade-in" style={{animationDelay: '0.6s'}}>
                      Free Download
                    </div>
                  </div>
                  
                  {/* Pinterest-style bottom overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent h-16 group-hover:from-black/60 transition-all duration-500"></div>
                </div>
                
                {/* Pinterest Pin Details */}
                <div className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm text-gray-900 mb-1">5 AI Marketing Tools Every Marketer Needs</h3>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        Boost your marketing efficiency with these game-changing AI tools. Perfect for content creation, analytics, and automation.
                      </p>
                    </div>
                  </div>
                  
                  {/* Pinterest engagement */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-3">
                      <span>❤️ 1.2K</span>
                      <span>💬 89</span>
                      <span>📤 Share</span>
                    </div>
                    <span className="text-red-600 font-medium">castra.ai</span>
                  </div>
                </div>
              </div>
              
              {/* Enhanced feature list */}
              <div className="space-y-2 mt-auto mb-4">
                <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Vertical 4:3 ratio optimized for Pinterest feed</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Rich Pins with branded domain verification</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 group-hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Seasonal trending keywords for better discovery</span>
                </div>
              </div>
              
              {/* Performance metrics */}
              <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                 <div className="text-xs font-medium text-red-800 mb-2">Pinterest Analytics</div>
                 <div className="grid grid-cols-3 gap-2 text-xs text-red-700">
                   <div className="text-center">
                     <div className="font-semibold">+340%</div>
                     <div>Saves</div>
                   </div>
                   <div className="text-center">
                     <div className="font-semibold">+180%</div>
                     <div>Outbound Clicks</div>
                   </div>
                   <div className="text-center">
                     <div className="font-semibold">+250%</div>
                     <div>Impressions</div>
                   </div>
                 </div>
               </div>
            </div>

            {/* Reddit Card Example */}
            <div className="bg-gray-50 rounded-2xl p-6 hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group min-h-[600px] flex flex-col hover:bg-gradient-to-br hover:from-gray-50 hover:to-orange-50/30 relative overflow-hidden">
              {/* Animated background elements */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute top-8 right-8 w-24 h-24 bg-orange-200/20 rounded-full animate-pulse"></div>
                <div className="absolute bottom-16 left-8 w-20 h-20 bg-red-300/15 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/3 right-1/3 w-16 h-16 bg-orange-400/10 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
                <div className="absolute bottom-1/3 right-1/4 w-12 h-12 bg-red-200/20 rounded-full animate-pulse" style={{animationDelay: '3s'}}></div>
              </div>
              
              <div className="flex items-center mb-4 relative z-10">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mr-3 group-hover:scale-125 group-hover:rotate-12 group-hover:from-orange-600 group-hover:to-red-700 transition-all duration-500 shadow-lg group-hover:shadow-2xl">
                  <span className="text-white font-bold text-sm group-hover:scale-110 transition-transform duration-300">R</span>
                </div>
                <span className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors duration-300">Reddit Optimization</span>
              </div>
              {/* Realistic Reddit Preview */}
            <div className="bg-white rounded-lg border border-gray-300 mb-4 group-hover:border-orange-300 group-hover:shadow-2xl group-hover:scale-[1.02] transition-all duration-500 shadow-sm relative">
              {/* Reddit card glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 via-transparent to-red-500/0 group-hover:from-orange-500/5 group-hover:to-red-500/5 transition-all duration-700 rounded-lg"></div>
              <div className="flex">
                {/* Reddit upvote section */}
                <div className="flex flex-col items-center bg-gray-50 px-2 py-3 border-r border-gray-200 group-hover:bg-orange-50/50 transition-colors duration-500 relative z-10">
                  <button className="text-gray-400 hover:text-orange-500 hover:scale-125 transition-all duration-300">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 4.414 6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <span className="text-sm font-bold text-orange-500 my-1 group-hover:scale-110 group-hover:text-orange-600 transition-all duration-300">247</span>
                  <button className="text-gray-400 hover:text-blue-500 hover:scale-125 transition-all duration-300">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L10 15.586l3.293-3.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                
                {/* Reddit content section */}
                <div className="flex-1 p-3">
                  <div className="flex items-center text-xs text-gray-500 mb-2">
                    <span className="text-orange-500 font-medium">r/marketing</span>
                    <span className="mx-1">•</span>
                    <span>Posted by</span>
                    <span className="text-blue-600 hover:underline cursor-pointer mx-1">u/yourname</span>
                    <span>2 hours ago</span>
                  </div>
                  
                  <h3 className="text-[16px] font-medium text-gray-900 mb-3 leading-tight hover:text-blue-600 cursor-pointer">
                    I built an AI content pipeline that saves me 20+ hours per week
                  </h3>
                  
                  <div className="text-[14px] text-gray-700 leading-relaxed mb-3">
                    After struggling with content creation across multiple platforms, I discovered this workflow that changed everything...
                    <br/><br/>
                    Here's exactly how I automated my entire content marketing process and you can too:
                    <br/><br/>
                    <br/><br/>
                    <span className="text-blue-600 hover:underline cursor-pointer">castra.ai</span> - Happy to answer questions!
                  </div>
                  
                  {/* Reddit action buttons */}
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <button className="flex items-center space-x-1 hover:bg-gray-100 px-2 py-1 rounded transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span>42 Comments</span>
                    </button>
                    
                    <button className="flex items-center space-x-1 hover:bg-gray-100 px-2 py-1 rounded transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                      </svg>
                      <span>Share</span>
                    </button>
                    
                    <button className="flex items-center space-x-1 hover:bg-gray-100 px-2 py-1 rounded transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
              <div className="space-y-2 mt-auto mb-4">
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Community-focused approach for authentic engagement</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Value-first content that builds trust and authority</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                  <span>Subreddit-specific optimization and rules compliance</span>
                </div>
              </div>
              
              {/* Performance metrics */}
              <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                <div className="text-xs font-medium text-orange-800 mb-2">Reddit Analytics</div>
                <div className="grid grid-cols-3 gap-2 text-xs text-orange-700">
                  <div className="text-center">
                    <div className="font-semibold">+340%</div>
                    <div>Upvotes</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">+180%</div>
                    <div>Comments</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">+250%</div>
                    <div>Traffic</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* CTA */}
          <div className="text-center mt-16">
            <Link href="/auth/signin">
              <Button size="lg" className="castra-button-primary px-8 py-4 text-lg font-semibold">
                Create Your First Campaign
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Chain Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 fade-in">
            <div className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-4">
              End-to-End Workflow
            </div>
            <h2 className="text-3xl font-bold mb-4">Complete Content Marketing Value Chain</h2>
            <p className="text-lg text-gray-600">From ideas to conversion, every step is AI-powered and seamlessly connected</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="castra-card fade-in animation-delay-200">
              <CardHeader className="text-center p-6">
                <div className="mx-auto w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg font-bold">{t.valueChain.smartIdeas.title}</CardTitle>
                <CardDescription className="text-sm text-gray-600">{t.valueChain.smartIdeas.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="space-y-3">
                  {t.valueChain.smartIdeas.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="castra-card fade-in animation-delay-400">
              <CardHeader className="text-center p-6">
                <div className="mx-auto w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                  <Target className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg font-bold">{t.valueChain.contentGeneration.title}</CardTitle>
                <CardDescription className="text-sm text-gray-600">{t.valueChain.contentGeneration.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="space-y-3">
                  {t.valueChain.contentGeneration.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="castra-card fade-in animation-delay-600">
              <CardHeader className="text-center p-6">
                <div className="mx-auto w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-lg font-bold">{t.valueChain.platformAdaptation.title}</CardTitle>
                <CardDescription className="text-sm text-gray-600">{t.valueChain.platformAdaptation.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="space-y-3">
                  {t.valueChain.platformAdaptation.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="castra-card fade-in animation-delay-800">
              <CardHeader className="text-center p-6">
                <div className="mx-auto w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle className="text-lg font-bold">{t.valueChain.dataInsights.title}</CardTitle>
                <CardDescription className="text-sm text-gray-600">{t.valueChain.dataInsights.description}</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="space-y-3">
                  {t.valueChain.dataInsights.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 fade-in">
            <div className="inline-flex items-center px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium mb-4">
              Platform Capabilities
            </div>
            <h2 className="text-3xl font-bold mb-4">Core Features</h2>
            <p className="text-lg text-gray-600">Powerful AI-driven tools designed for modern content marketers</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {/* AI Content Generation */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-200">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">AI Content Generation</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Multi-version copy generation with LLM</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">AI-powered image creation and editing</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Trending topic analysis and suggestions</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Brand voice consistency across content</span>
                </div>
              </div>
            </div>

            {/* Multi-Platform Optimization */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-400">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                <Globe className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">Multi-Platform Optimization</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Auto-adapt content for Twitter, Pinterest, Reddit</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Platform-specific image sizing and formats</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Character limits and hashtag optimization</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Community guidelines compliance checking</span>
                </div>
              </div>
            </div>

            {/* Mobile-First Distribution */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-600">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <Smartphone className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">Mobile-First Distribution</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">One-tap sharing to social platforms</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Direct app integration and deep linking</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Automatic UTM parameter generation</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Mobile-optimized preview and editing</span>
                </div>
              </div>
            </div>

            {/* Advanced Analytics */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-800">
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mb-6">
                <BarChart3 className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">Advanced Analytics</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Dual-layer metrics: referral + on-site tracking</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Real-time performance monitoring</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Conversion funnel optimization insights</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">ROI tracking across all platforms</span>
                </div>
              </div>
            </div>

            {/* Content Library Management */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-1000">
              <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">Content Library Management</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Centralized asset and copy management</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Version control and collaboration tools</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Template library with best practices</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Smart tagging and search functionality</span>
                </div>
              </div>
            </div>

            {/* Automation & Workflows */}
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 fade-in animation-delay-1200">
              <div className="w-16 h-16 bg-pink-100 rounded-2xl flex items-center justify-center mb-6">
                <ArrowRight className="h-8 w-8 text-pink-600" />
              </div>
              <h3 className="text-xl font-bold mb-4 text-gray-900">Automation & Workflows</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Automated content pipeline from idea to post</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Smart scheduling based on audience insights</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Bulk operations and batch processing</span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Custom workflow triggers and actions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-3xl font-bold mb-4">{t.socialProof.title}</h2>
            <p className="text-lg text-gray-600">{t.socialProof.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.socialProof.testimonials.map((testimonial, index) => (
              <Card key={index} className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gray-50 rounded-2xl fade-in animation-delay-${(index + 1) * 200}`}>
                <CardContent className="p-6">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-700 mb-6 text-sm leading-relaxed">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold mr-3 text-sm">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-gray-900">{testimonial.name}</div>
                      <div className="text-xs text-gray-500">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-20 w-32 h-32 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-200"></div>
          <div className="absolute bottom-20 left-1/2 w-32 h-32 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-400"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">{t.finalCta.title}</h2>
            <p className="text-xl mb-10 text-gray-300 max-w-2xl mx-auto leading-relaxed">
              {t.finalCta.subtitle}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-6 justify-center fade-in animation-delay-200">
            <Link href="/auth/signin">
              <Button size="lg" className="castra-button-primary px-8 py-4 text-lg font-semibold">
                {t.finalCta.primaryButton} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" className="bg-white/10 text-white border-2 border-white/30 hover:bg-white/20 hover:border-white/50 hover:scale-105 transition-all duration-300 px-8 py-4 text-lg font-semibold backdrop-blur-sm">
                {t.finalCta.secondaryButton}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 text-gray-600 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 fade-in">
            <div>
              <h3 className="text-xl font-bold mb-4 castra-gradient-text">Castra</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t.footer.description}
              </p>
            </div>
            <div className="fade-in animation-delay-200">
              <h4 className="font-semibold mb-4 text-gray-900">{t.footer.product.title}</h4>
              <ul className="space-y-3 text-sm">
                {t.footer.product.links.map((link, index) => (
                  <li key={index}><a href="#" className="hover:text-gray-900 transition-colors duration-300">{link}</a></li>
                ))}
              </ul>
            </div>
            <div className="fade-in animation-delay-400">
              <h4 className="font-semibold mb-4 text-gray-900">{t.footer.support.title}</h4>
              <ul className="space-y-3 text-sm">
                {t.footer.support.links.map((link, index) => (
                  <li key={index}><a href="#" className="hover:text-gray-900 transition-colors duration-300">{link}</a></li>
                ))}
              </ul>
            </div>
            <div className="fade-in animation-delay-600">
              <h4 className="font-semibold mb-4 text-gray-900">{t.footer.company.title}</h4>
              <ul className="space-y-3 text-sm">
                {t.footer.company.links.map((link, index) => (
                  <li key={index}><a href="#" className="hover:text-gray-900 transition-colors duration-300">{link}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-12 pt-8 text-center text-sm text-gray-500 fade-in animation-delay-800">
            <p>{t.footer.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}