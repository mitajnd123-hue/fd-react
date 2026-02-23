// API Service - Simulated API calls with localStorage
// Replace with real API endpoints when backend is ready

const API_BASE_URL = 'https://api.fitnessdestination.com'; // Replace with real API URL
const STORAGE_PREFIX = 'fitness_destination_';

// Simulate API delay
const delay = (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms));

// Local Storage Helper
const storage = {
  get: (key) => {
    try {
      const data = localStorage.getItem(STORAGE_PREFIX + key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },
  remove: (key) => {
    localStorage.removeItem(STORAGE_PREFIX + key);
  }
};

// Contact Form Submission
export const submitContactForm = async (formData) => {
  await delay(1500);
  
  // Store submissions locally (for demo)
  const submissions = storage.get('contact_submissions') || [];
  const newSubmission = {
    ...formData,
    id: Date.now(),
    timestamp: new Date().toISOString(),
    status: 'new'
  };
  
  submissions.push(newSubmission);
  storage.set('contact_submissions', submissions);
  
  // In production, replace with:
  // const response = await fetch(`${API_BASE_URL}/contact`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(formData)
  // });
  // return response.json();
  
  return { success: true, message: 'Thank you! We will contact you soon.' };
};

// Class Booking
export const bookClass = async (classId, userId) => {
  await delay(1000);
  
  const bookings = storage.get('class_bookings') || [];
  const newBooking = {
    id: Date.now(),
    classId,
    userId,
    timestamp: new Date().toISOString(),
    status: 'confirmed'
  };
  
  bookings.push(newBooking);
  storage.set('class_bookings', bookings);
  
  return { success: true, booking: newBooking };
};

// Get User Bookings
export const getUserBookings = async (userId) => {
  await delay(500);
  
  const bookings = storage.get('class_bookings') || [];
  return bookings.filter(b => b.userId === userId);
};

// Membership Sign Up
export const signUpMembership = async (membershipData) => {
  await delay(1500);
  
  const members = storage.get('members') || [];
  const newMember = {
    ...membershipData,
    id: Date.now(),
    joinDate: new Date().toISOString(),
    status: 'active'
  };
  
  members.push(newMember);
  storage.set('members', members);
  
  return { success: true, member: newMember, message: 'Welcome to Fitness Destination!' };
};

// Newsletter Subscription
export const subscribeNewsletter = async (email) => {
  await delay(800);
  
  const subscribers = storage.get('newsletter_subscribers') || [];
  
  if (subscribers.includes(email)) {
    return { success: false, message: 'Email already subscribed!' };
  }
  
  subscribers.push(email);
  storage.set('newsletter_subscribers', subscribers);
  
  return { success: true, message: 'Subscribed successfully!' };
};

// Trainer Schedule Availability
export const getTrainerSchedule = async (trainerId) => {
  await delay(500);
  
  // Mock schedule data
  return {
    trainerId,
    availability: [
      { day: 'Monday', slots: ['6:00 AM', '10:00 AM', '4:00 PM'] },
      { day: 'Tuesday', slots: ['7:00 AM', '2:00 PM', '6:00 PM'] },
      { day: 'Wednesday', slots: ['6:00 AM', '10:00 AM', '4:00 PM'] },
      { day: 'Thursday', slots: ['7:00 AM', '2:00 PM', '6:00 PM'] },
      { day: 'Friday', slots: ['6:00 AM', '12:00 PM', '5:00 PM'] },
      { day: 'Saturday', slots: ['8:00 AM', '11:00 AM', '3:00 PM'] }
    ]
  };
};

// Book Personal Training Session
export const bookTrainingSession = async (sessionData) => {
  await delay(1000);
  
  const sessions = storage.get('training_sessions') || [];
  const newSession = {
    ...sessionData,
    id: Date.now(),
    timestamp: new Date().toISOString(),
    status: 'confirmed'
  };
  
  sessions.push(newSession);
  storage.set('training_sessions', sessions);
  
  return { success: true, session: newSession };
};

// BMI Calculator - Save Results
export const saveBMIResult = async (bmiData) => {
  await delay(300);
  
  const results = storage.get('bmi_history') || [];
  const newResult = {
    ...bmiData,
    id: Date.now(),
    timestamp: new Date().toISOString()
  };
  
  results.push(newResult);
  storage.set('bmi_history', results);
  
  return { success: true, result: newResult };
};

// Get Classes with Availability
export const getClassesAvailability = async () => {
  await delay(500);
  
  // This would fetch from backend with real-time availability
  const bookings = storage.get('class_bookings') || [];
  
  return {
    classes: [], // Will be populated from siteData
    bookings: bookings.length
  };
};

// Error Handler
export const handleAPIError = (error) => {
  console.error('API Error:', error);
  return {
    success: false,
    message: 'Something went wrong. Please try again later.'
  };
};

// Export configuration
export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
};
