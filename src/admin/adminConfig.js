// Admin Configuration
// This file can be used to dynamically update site content without code changes

export const adminConfig = {
  // Feature Toggles
  features: {
    enableBMICalculator: true,
    enableWhatsApp: true,
    enableNewsletter: true,
    enableOnlineBooking: true,
    enablePaymentGateway: false, // Set true when payment is integrated
    enableMemberPortal: false,   // Set true when member login is ready
    enableBlog: false,
    enableLiveChat: false
  },

  // Maintenance Mode
  maintenance: {
    enabled: false,
    message: 'We are currently performing maintenance. We\'ll be back soon!'
  },

  // Promotional Banners
  banners: {
    enabled: true,
    messages: [
      {
        id: 1,
        text: '🎉 New Year Special: Get 20% off on Premium membership!',
        active: true,
        link: '#pricing'
      },
      {
        id: 2,
        text: '💪 Refer a friend and get 1 month free!',
        active: false,
        link: '#contact'
      }
    ]
  },

  // Business Hours Override (for holidays, special events)
  specialHours: [
    {
      date: '2026-12-25',
      hours: 'Closed',
      reason: 'Christmas Holiday'
    },
    {
      date: '2026-01-01',
      hours: 'Closed',
      reason: 'New Year Holiday'
    }
  ],

  // Pricing Discounts (can be changed seasonally)
  activeDiscounts: {
    basic: 0,      // 0% discount
    premium: 10,   // 10% discount
    elite: 15      // 15% discount
  },

  // Class Capacity Limits (for COVID restrictions or events)
  classLimits: {
    default: 30,
    yoga: 15,
    hiit: 20,
    spinning: 25
  },

  // Contact Notifications
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    whatsappNotifications: true,
    notificationEmail: 'admin@fitnessdestination.com'
  },

  // Social Media (can be updated without code changes)
  socialMedia: {
    facebook: {
      url: 'https://facebook.com/fitnessdestination',
      enabled: true
    },
    instagram: {
      url: 'https://instagram.com/fitnessdestination',
      enabled: true
    },
    youtube: {
      url: 'https://youtube.com/fitnessdestination',
      enabled: false
    },
    tiktok: {
      url: 'https://tiktok.com/@fitnessdestination',
      enabled: false
    }
  },

  // Theme Customization
  theme: {
    primaryColor: '#ff6b35',
    secondaryColor: '#f7931e',
    darkBg: '#0a0a0a',
    lightBg: '#1a1a1a'
  },

  // SEO Settings
  seo: {
    metaTitle: 'Fitness Destination - Best Gym in Ahmedabad | Transform Your Life',
    metaDescription: 'Join Fitness Destination gym in South Bopal, Ahmedabad. Expert trainers, modern equipment, group classes. Open 6AM-10:30PM daily. Call 090810 99970',
    keywords: 'gym ahmedabad, fitness center bopal, personal training, yoga classes, HIIT workout, south bopal gym'
  },

  // Analytics
  analytics: {
    googleAnalyticsId: 'G-XXXXXXXXXX',
    facebookPixelId: '',
    enabled: false
  },

  // Payment Gateway Settings
  payment: {
    provider: 'razorpay', // or 'stripe'
    currency: 'INR',
    testMode: true,
    razorpayKey: 'rzp_test_xxxxxxxxxx',
    acceptedMethods: ['card', 'upi', 'netbanking', 'wallet']
  },

  // API Endpoints (for when backend is ready)
  api: {
    development: 'http://localhost:3000/api',
    production: 'https://api.fitnessdestination.com',
    timeout: 5000
  },

  // Email Templates
  emailTemplates: {
    welcome: {
      subject: 'Welcome to Fitness Destination!',
      enabled: true
    },
    classBooking: {
      subject: 'Class Booking Confirmation',
      enabled: true
    },
    membershipRenewal: {
      subject: 'Time to Renew Your Membership',
      enabled: true
    }
  }
};

// Helper function to check if feature is enabled
export const isFeatureEnabled = (featureName) => {
  return adminConfig.features[featureName] || false;
};

// Helper function to get active discount
export const getDiscount = (planName) => {
  return adminConfig.activeDiscounts[planName.toLowerCase()] || 0;
};

// Helper function to apply discount to price
export const getDiscountedPrice = (price, planName) => {
  const discount = getDiscount(planName);
  return discount > 0 ? price * (1 - discount / 100) : price;
};

export default adminConfig;
