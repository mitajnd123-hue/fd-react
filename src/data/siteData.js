// Site Configuration
export const siteConfig = {
  name: "Fitness Destination",
  tagline: "Transform Your Body, Transform Your Life",
  description: "Join Fitness Destination and achieve your fitness goals with expert trainers, state-of-the-art equipment, and a supportive community",
  logo: "💪",
  
  // Contact Information
  contact: {
    address: {
      street: "Gala Gymkhana Rd, near OBC bank",
      area: "Aaryan Gloria, South Bopal, Bopal",
      city: "Ahmedabad",
      state: "Gujarat",
      pincode: "380058",
      full: "Gala Gymkhana Rd, near OBC bank, Aaryan Gloria, South Bopal, Bopal, Ahmedabad, Gujarat 380058"
    },
    phone: "090810 99970",
    whatsapp: "919081099970",
    email: {
      info: "info@fitnessdestination.com",
      support: "support@fitnessdestination.com"
    },
    hours: {
      open: "6:00 AM",
      close: "10:30 PM",
      display: "Open Daily: 6:00 AM - 10:30 PM"
    }
  },

  // Social Media
  social: {
    facebook: "https://facebook.com/fitnessdestination",
    instagram: "https://instagram.com/fitnessdestination",
    twitter: "https://twitter.com/fitnessdestination",
    linkedin: "https://linkedin.com/company/fitnessdestination"
  },

  // Hero Stats
  stats: {
    members: 500,
    trainers: 50,
    classes: 100
  }
};

// Services Data
export const servicesData = [
  {
    id: 1,
    icon: '🏋️‍♂️',
    title: 'Personal Training',
    description: 'One-on-one sessions with certified trainers tailored to your goals',
    features: ['Customized workout plans', 'Progress tracking', 'Nutrition guidance']
  },
  {
    id: 2,
    icon: '🧘‍♀️',
    title: 'Group Classes',
    description: 'Join our energetic group sessions for motivation and community',
    features: ['Yoga & Pilates', 'HIIT & Cardio', 'Strength training']
  },
  {
    id: 3,
    icon: '🥗',
    title: 'Nutrition Plans',
    description: 'Expert dietary guidance to complement your fitness journey',
    features: ['Meal planning', 'Dietary consultation', 'Supplement advice']
  },
  {
    id: 4,
    icon: '💪',
    title: 'Strength Training',
    description: 'Build muscle and increase strength with our specialized programs',
    features: ['Free weights', 'Resistance machines', 'Functional training']
  },
  {
    id: 5,
    icon: '🏃',
    title: 'Cardio Programs',
    description: 'Improve endurance and burn calories with varied cardio options',
    features: ['Treadmills', 'Cycling', 'Rowing machines']
  },
  {
    id: 6,
    icon: '⚡',
    title: 'Recovery Zone',
    description: 'Rest and recover with our state-of-the-art recovery facilities',
    features: ['Sauna & Steam room', 'Massage therapy', 'Stretching area']
  }
];

// Classes Data
export const classesData = [
  {
    id: 1,
    name: 'Yoga Flow',
    instructor: 'Sarah Johnson',
    time: 'Mon, Wed, Fri - 7:00 AM',
    duration: '60 min',
    level: 'All Levels',
    spots: 15
  },
  {
    id: 2,
    name: 'HIIT Bootcamp',
    instructor: 'Mike Torres',
    time: 'Tue, Thu - 6:00 PM',
    duration: '45 min',
    level: 'Intermediate',
    spots: 20
  },
  {
    id: 3,
    name: 'Spin Class',
    instructor: 'Emma Davis',
    time: 'Mon, Wed, Fri - 6:30 PM',
    duration: '45 min',
    level: 'All Levels',
    spots: 25
  },
  {
    id: 4,
    name: 'Strength & Conditioning',
    instructor: 'David Kim',
    time: 'Tue, Thu, Sat - 8:00 AM',
    duration: '60 min',
    level: 'Advanced',
    spots: 12
  },
  {
    id: 5,
    name: 'Pilates',
    instructor: 'Lisa Anderson',
    time: 'Mon, Wed - 10:00 AM',
    duration: '55 min',
    level: 'Beginner',
    spots: 18
  },
  {
    id: 6,
    name: 'Zumba Dance',
    instructor: 'Maria Garcia',
    time: 'Fri, Sun - 5:00 PM',
    duration: '50 min',
    level: 'All Levels',
    spots: 30
  }
];

// Trainers Data
export const trainersData = [
  {
    id: 1,
    name: 'Sarah Johnson',
    specialty: 'Yoga & Flexibility',
    experience: '8 years',
    certifications: 'RYT-500, CPT',
    bio: 'Passionate about helping clients find balance through yoga and mindfulness.'
  },
  {
    id: 2,
    name: 'Mike Torres',
    specialty: 'HIIT & Strength',
    experience: '10 years',
    certifications: 'NASM-CPT, CSCS',
    bio: 'Former athlete specializing in high-intensity training and muscle building.'
  },
  {
    id: 3,
    name: 'Emma Davis',
    specialty: 'Cycling & Cardio',
    experience: '6 years',
    certifications: 'Spinning Certified, ACE',
    bio: 'Energy-driven instructor who makes every cardio session exciting.'
  },
  {
    id: 4,
    name: 'David Kim',
    specialty: 'Strength Training',
    experience: '12 years',
    certifications: 'ISSA-CPT, Nutrition',
    bio: 'Expert in functional strength training and body transformation.'
  }
];

// Pricing Plans
export const pricingPlans = [
  {
    id: 1,
    name: 'Basic',
    price: 29,
    period: 'month',
    features: [
      'Access to gym equipment',
      'Locker room access',
      'Free Wi-Fi',
      '2 guest passes per month',
      'Basic fitness assessment'
    ],
    popular: false
  },
  {
    id: 2,
    name: 'Premium',
    price: 59,
    period: 'month',
    features: [
      'Everything in Basic',
      'Unlimited group classes',
      '2 personal training sessions',
      'Nutrition consultation',
      'Sauna & steam room',
      '5 guest passes per month'
    ],
    popular: true
  },
  {
    id: 3,
    name: 'Elite',
    price: 99,
    period: 'month',
    features: [
      'Everything in Premium',
      'Unlimited personal training',
      'Custom meal plans',
      'Priority class booking',
      'Massage therapy (2/month)',
      'Unlimited guest passes',
      'Priority support'
    ],
    popular: false
  }
];

// Testimonials Data
export const testimonialsData = [
  {
    id: 1,
    name: 'Jennifer Adams',
    role: 'Marketing Manager',
    text: 'Fitness Destination completely transformed my life! I lost 30 pounds in 4 months and gained so much confidence. The trainers are incredibly supportive and knowledgeable.',
    rating: 5
  },
  {
    id: 2,
    name: 'Robert Chen',
    role: 'Software Engineer',
    text: 'Best gym I\'ve ever joined! The equipment is top-notch, classes are diverse, and the community is amazing. I look forward to every workout now.',
    rating: 5
  },
  {
    id: 3,
    name: 'Maria Rodriguez',
    role: 'Teacher',
    text: 'The personal training sessions helped me recover from an injury and get stronger than ever. The attention to form and safety is outstanding.',
    rating: 5
  },
  {
    id: 4,
    name: 'James Wilson',
    role: 'Business Owner',
    text: 'The extended hours fit perfectly with my busy schedule. The facility is always clean, and the staff is friendly and helpful.',
    rating: 5
  }
];

// FAQ Data
export const faqData = [
  {
    id: 1,
    question: 'What are your membership options?',
    answer: 'We offer three membership tiers: Basic ($29/month), Premium ($59/month), and Elite ($99/month). Each plan comes with different benefits and features to suit your fitness goals and budget.'
  },
  {
    id: 2,
    question: 'Do you offer personal training sessions?',
    answer: 'Yes! Premium members get 2 personal training sessions per month, while Elite members enjoy unlimited personal training. Basic members can purchase sessions separately.'
  },
  {
    id: 3,
    question: 'What are your operating hours?',
    answer: 'We are open daily from 6:00 AM to 10:30 PM. Our facility is accessible to all members during these hours. Our staff is available throughout operating hours for assistance and classes.'
  },
  {
    id: 4,
    question: 'Is there a trial period?',
    answer: 'Absolutely! We offer a 7-day free trial for all new members. You can experience our facilities, classes, and equipment before committing to a membership.'
  },
  {
    id: 5,
    question: 'Do I need to book classes in advance?',
    answer: 'For popular classes, we recommend booking in advance through our app or website. However, walk-ins are welcome based on availability.'
  },
  {
    id: 6,
    question: 'What equipment do you have?',
    answer: 'We have state-of-the-art equipment including free weights, resistance machines, cardio machines (treadmills, bikes, rowing machines), functional training areas, and more.'
  },
  {
    id: 7,
    question: 'Can I freeze my membership?',
    answer: 'Yes, you can freeze your membership for up to 3 months per year for medical reasons or extended travel. Contact our support team for assistance.'
  },
  {
    id: 8,
    question: 'Do you provide nutrition guidance?',
    answer: 'Yes! Premium and Elite members receive nutrition consultations and custom meal plans. Our certified nutritionists are here to help you achieve your goals.'
  }
];

// About Features
export const aboutFeatures = [
  {
    id: 1,
    icon: '🏋️',
    title: 'Modern Equipment',
    description: 'Latest fitness machines and free weights'
  },
  {
    id: 2,
    icon: '👥',
    title: 'Expert Trainers',
    description: 'Certified professionals to guide you'
  },
  {
    id: 3,
    icon: '⏰',
    title: 'Extended Hours',
    description: 'Open daily 6AM - 10:30PM'
  }
];

// Navigation Menu
export const navMenuItems = [
  { id: 1, label: 'Home', link: 'home' },
  { id: 2, label: 'About', link: 'about' },
  { id: 3, label: 'Services', link: 'services' },
  { id: 4, label: 'Classes', link: 'classes' },
  { id: 5, label: 'Trainers', link: 'trainers' },
  { id: 6, label: 'Pricing', link: 'pricing' },
  { id: 7, label: 'FAQ', link: 'faq' },
  { id: 8, label: 'Contact', link: 'contact' }
];

// Footer Links
export const footerLinks = {
  quickLinks: [
    { id: 1, label: 'Home', link: 'home' },
    { id: 2, label: 'About Us', link: 'about' },
    { id: 3, label: 'Services', link: 'services' },
    { id: 4, label: 'Classes', link: 'classes' },
    { id: 5, label: 'Membership', link: 'pricing' }
  ],
  services: [
    { id: 1, label: 'Personal Training', link: 'services' },
    { id: 2, label: 'Group Classes', link: 'services' },
    { id: 3, label: 'Nutrition Plans', link: 'services' },
    { id: 4, label: 'Strength Training', link: 'services' },
    { id: 5, label: 'Recovery Zone', link: 'services' }
  ]
};
