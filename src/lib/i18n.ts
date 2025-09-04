export type Language = 'en' | 'zh'

export interface Translations {
  // Hero Section
  hero: {
    badge: string
    title: string
    subtitle: string
    description: string
    getStarted: string
    viewDemo: string
  }
  // Proof Section
  proof: {
    title: string
    subtitle: string
    efficiency: string
    clickRate: string
    platforms: string
    monitoring: string
    efficiencyDesc: string
    clickRateDesc: string
    platformsDesc: string
    monitoringDesc: string
  }
  // Value Chain Section
  valueChain: {
    title: string
    subtitle: string
    smartIdeas: {
      title: string
      description: string
      features: string[]
    }
    contentGeneration: {
      title: string
      description: string
      features: string[]
    }
    platformAdaptation: {
      title: string
      description: string
      features: string[]
    }
    dataInsights: {
      title: string
      description: string
      features: string[]
    }
  }
  // Features Section
  features: {
    title: string
    subtitle: string
    mobileFirst: {
      title: string
      sharePageTitle: string
      sharePageDesc: string
      appJumpTitle: string
      appJumpDesc: string
      utmTitle: string
      utmDesc: string
      cardTitle: string
      cardDesc: string
    }
  }
  // Social Proof
  socialProof: {
    title: string
    subtitle: string
    testimonials: {
      content: string
      name: string
      role: string
    }[]
  }
  // Final CTA
  finalCta: {
    title: string
    subtitle: string
    primaryButton: string
    secondaryButton: string
  }
  // Footer
  footer: {
    description: string
    product: {
      title: string
      links: string[]
    }
    support: {
      title: string
      links: string[]
    }
    company: {
      title: string
      links: string[]
    }
    copyright: string
  }
}

export const translations: Record<Language, Translations> = {
  en: {
    hero: {
      badge: '🚀 AI-Powered Content Marketing Platform',
      title: 'Castra',
      subtitle: 'AI Content Pipeline Platform - From Ideas to Distribution, From Data to Insights',
      description: 'One-stop solution for social media content generation, platform adaptation, intelligent distribution and data analysis. Boost your content marketing efficiency by 10x',
      getStarted: 'Get Started',
      viewDemo: 'View Demo'
    },
    proof: {
      title: 'Proven Results',
      subtitle: 'Helping hundreds of companies improve content marketing effectiveness',
      efficiency: '10x',
      clickRate: '85%',
      platforms: '3+',
      monitoring: '24/7',
      efficiencyDesc: 'Content Production Efficiency Boost',
      clickRateDesc: 'Average Click Rate Improvement',
      platformsDesc: 'Major Platforms Supported',
      monitoringDesc: 'Real-time Data Monitoring'
    },
    valueChain: {
      title: 'Complete Content Marketing Value Chain',
      subtitle: 'From ideas to conversion, every step is AI-powered',
      smartIdeas: {
        title: 'Smart Ideas',
        description: 'AI analyzes trending topics and generates creative inspiration',
        features: ['• URL/Text Import', '• Auto Extract Key Points', '• Idea Library Management']
      },
      contentGeneration: {
        title: 'Content Generation',
        description: 'Multi-version copy + multi-size images generated with one click',
        features: ['• LLM Multi-version Copy', '• AI Image Generation', '• Asset Library Management']
      },
      platformAdaptation: {
        title: 'Platform Adaptation',
        description: 'Auto-adapt to platform rules and best practices',
        features: ['• Twitter/X Optimization', '• Pinterest Adaptation', '• Reddit Rule Checking']
      },
      dataInsights: {
        title: 'Data Insights',
        description: 'Dual-layer metrics system for precise ROI tracking',
        features: ['• Referral Data Analysis', '• On-site Behavior Tracking', '• Conversion Funnel Optimization']
      }
    },
    features: {
      title: 'Core Features',
      subtitle: 'Designed for modern content marketing teams',
      mobileFirst: {
        title: 'Mobile-First Distribution Experience',
        sharePageTitle: 'Share Page Assistant',
        sharePageDesc: 'One-click copy text, save images, get short links',
        appJumpTitle: 'Direct App Jump',
        appJumpDesc: 'Jump directly to target platform app to complete publishing',
        utmTitle: 'Auto UTM Tagging',
        utmDesc: 'Auto-generate tracking parameters for precise attribution',
        cardTitle: 'Mobile Optimized',
        cardDesc: 'Optimized workflow for mobile devices, making content distribution more efficient'
      }
    },
    socialProof: {
      title: 'User Reviews',
      subtitle: 'See what other users say',
      testimonials: [
        {
          content: 'Castra boosted our content marketing efficiency by 10x, and data tracking is more precise.',
          name: 'Li Ming',
          role: 'Marketing Director'
        },
        {
          content: 'AI-generated content quality is high, platform adaptation saves a lot of time.',
          name: 'Wang Xiaohong',
          role: 'Content Operations'
        },
        {
          content: 'Data analysis features are powerful, helping us optimize content strategy.',
          name: 'Zhang San',
          role: 'Data Analyst'
        }
      ]
    },
    finalCta: {
      title: 'Ready to Start Your Content Marketing Journey?',
      subtitle: 'Join hundreds of companies and experience the AI-powered content marketing platform',
      primaryButton: 'Start Free Trial',
      secondaryButton: 'View Product Demo'
    },
    footer: {
      description: 'AI Content Pipeline Platform, making content marketing smarter and more efficient.',
      product: {
        title: 'Product',
        links: ['Project Management', 'Idea Library', 'Content Generation', 'Data Analytics']
      },
      support: {
        title: 'Support',
        links: ['Help Center', 'API Documentation', 'Contact Us', 'Status Page']
      },
      company: {
        title: 'Company',
        links: ['About Us', 'Blog', 'Privacy Policy', 'Terms of Service']
      },
      copyright: '© 2024 Castra. All rights reserved.'
    }
  },
  zh: {
    hero: {
      badge: '🚀 AI驱动的内容营销平台',
      title: 'Castra',
      subtitle: 'AI内容流水线中台 - 从创意到分发，从数据到洞察',
      description: '一站式解决社交媒体内容生成、平台适配、智能分发和数据分析，让您的内容营销效率提升10倍',
      getStarted: '立即开始',
      viewDemo: '查看演示'
    },
    proof: {
      title: '数据说话',
      subtitle: '已帮助数百家企业提升内容营销效果',
      efficiency: '10x',
      clickRate: '85%',
      platforms: '3+',
      monitoring: '24/7',
      efficiencyDesc: '内容生产效率提升',
      clickRateDesc: '平均点击率提升',
      platformsDesc: '主流平台支持',
      monitoringDesc: '实时数据监控'
    },
    valueChain: {
      title: '完整的内容营销价值链',
      subtitle: '从创意到转化，每个环节都有AI加持',
      smartIdeas: {
        title: '智能创意',
        description: 'AI分析热点话题，生成创意灵感',
        features: ['• URL/文本导入', '• 自动提取要点', '• 创意库管理']
      },
      contentGeneration: {
        title: '内容生成',
        description: '多版本文案+多尺寸图像一键生成',
        features: ['• LLM多版本文案', '• AI图像生成', '• 素材库管理']
      },
      platformAdaptation: {
        title: '平台适配',
        description: '自动适配各平台规则和最佳实践',
        features: ['• Twitter/X优化', '• Pinterest适配', '• Reddit规则检查']
      },
      dataInsights: {
        title: '数据洞察',
        description: '双层指标体系，精准追踪ROI',
        features: ['• 回流数据分析', '• 站内行为追踪', '• 转化漏斗优化']
      }
    },
    features: {
      title: '核心功能特性',
      subtitle: '专为现代内容营销团队设计',
      mobileFirst: {
        title: '移动端优先的分发体验',
        sharePageTitle: 'Share Page发布助手',
        sharePageDesc: '一键复制文案、保存图片、获取短链',
        appJumpTitle: '平台App直跳',
        appJumpDesc: '直接跳转到目标平台App完成发布',
        utmTitle: 'UTM自动标记',
        utmDesc: '自动生成追踪参数，精准归因',
        cardTitle: '移动端优化',
        cardDesc: '专为移动设备优化的操作流程，让内容分发更高效'
      }
    },
    socialProof: {
      title: '用户好评',
      subtitle: '看看其他用户怎么说',
      testimonials: [
        {
          content: 'Castra让我们的内容营销效率提升了10倍，数据追踪也更加精准。',
          name: '李明',
          role: '营销总监'
        },
        {
          content: 'AI生成的内容质量很高，平台适配功能节省了大量时间。',
          name: '王小红',
          role: '内容运营'
        },
        {
          content: '数据分析功能很强大，帮助我们优化了内容策略。',
          name: '张三',
          role: '数据分析师'
        }
      ]
    },
    finalCta: {
      title: '准备开始您的内容营销之旅？',
      subtitle: '加入数百家企业，体验AI驱动的内容营销平台',
      primaryButton: '免费开始使用',
      secondaryButton: '查看产品演示'
    },
    footer: {
      description: 'AI内容流水线中台，让内容营销更智能、更高效。',
      product: {
        title: '产品',
        links: ['项目管理', '创意库', '内容生成', '数据分析']
      },
      support: {
        title: '支持',
        links: ['帮助中心', 'API文档', '联系我们', '状态页面']
      },
      company: {
        title: '公司',
        links: ['关于我们', '博客', '隐私政策', '服务条款']
      },
      copyright: '© 2024 Castra. 保留所有权利。'
    }
  }
}

export function getTranslations(lang: Language): Translations {
  return translations[lang] || translations.en
}

export function detectLanguage(): Language {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('language')
    if (stored && (stored === 'en' || stored === 'zh')) {
      return stored as Language
    }
    
    const browserLang = navigator.language.toLowerCase()
    if (browserLang.startsWith('zh')) {
      return 'zh'
    }
  }
  return 'en' // Default to English
}

export function setLanguage(lang: Language) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', lang)
  }
}