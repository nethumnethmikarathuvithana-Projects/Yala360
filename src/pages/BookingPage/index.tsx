/**
 * ─── YALA360 Multi-Step Booking Engine ───────────────────────────────────────
 * This component manages the entire end-to-end booking flow:
 * 1. Safari Type Selection
 * 2. Date & Crowd-Density Analysis
 * 3. Visitor Data Entry
 * 4. Jeep & Personnel Selection
 * 5. Stripe Payment Processing
 * 6. Final Confirmation & QR Code
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Calendar, 
  Users, 
  Truck, 
  CreditCard, 
  CheckCircle, 
  ChevronRight, 
  ChevronLeft,
  Clock,
  MapPin,
  Star,
  Info,
  Download,
  Share2,
  AlertCircle,
  Mail,
  Phone,
  Globe,
  User,
  MessageSquare,
  X,
  Bell
} from 'lucide-react';
import { format, addDays, isAfter, setHours, setMinutes, startOfToday } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { cn } from './types';
import { SAFARI_TYPES, DRIVERS, GUIDES } from './constants';
import type { BookingDetails, SafariType, Driver, TimeSlot } from './types';

// Human-readable labels for each step in the progress bar
const STEPS = [
  'Safari Type',
  'Date & Crowd',
  'Visitor Details',
  'Jeep & Driver',
  'Review & Pay',
  'Confirmation'
];

// Initialize Stripe with the publishable key from environment variables
const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder');

/**
 * Common Notification UI: Shows error or success messages at the top of the screen.
 * Automatically dismisses itself after 5 seconds.
 */
function Notification({ message, type = 'error', onClose }: { message: string, type?: 'error' | 'success', onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -50, x: '-50%' }}
      animate={{ opacity: 1, y: 20, x: '-50%' }}
      exit={{ opacity: 0, y: -50, x: '-50%' }}
      className={cn(
        "fixed top-0 left-1/2 z-[200] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl min-w-[320px]",
        type === 'error' ? "bg-rose-600 text-white" : "bg-emerald-600 text-white"
      )}
    >
      {type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
      <p className="text-sm font-medium flex-1">{message}</p>
      <button onClick={onClose} className="hover:opacity-70 transition-opacity">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

export default function App() {
  // ─── STATE MANAGEMENT ──────────────────────────────────────────────────
  // currentStep: tracks which part of the 1–6 step flow the user is seeing
  const [currentStep, setCurrentStep] = useState(1);
  
  // confirmationData: holds the final booking ID and data returned from the server after payment
  const [confirmationData, setConfirmationData] = useState<any>(null);
  
  // booking: central object holding all user choices (dates, visitors, drivers, etc.)
  const [booking, setBooking] = useState<Partial<BookingDetails>>({
    visitors: {
      fullName: '',
      email: '',
      phone: '',
      country: '',
      count: 1,
      specialRequests: ''
    },
    selectedDrivers: [],
    selectedGuides: [],
    paymentMethod: 'online'
  });

  // Navigation: Move between steps while ensuring we stay within 1-6 bounds
  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  // ─── STEP ROUTING ─────────────────────────────────────────────────────────
  // Determines which sub-component to render based on the currentStep state
  const renderStep = () => {
    switch (currentStep) {
      case 1: return <Step1SafariType booking={booking} setBooking={setBooking} onNext={nextStep} />;
      case 2: return <Step2DateCrowd booking={booking} setBooking={setBooking} onNext={nextStep} onPrev={prevStep} />;
      case 3: return <Step3VisitorDetails booking={booking} setBooking={setBooking} onNext={nextStep} onPrev={prevStep} />;
      case 4: return <Step4JeepDriver booking={booking} setBooking={setBooking} onNext={nextStep} onPrev={prevStep} />;
      case 5: return (
        // The Stripe Elements wrapper is required for Step 5 to access payment hooks
        <Elements stripe={stripePromise}>
          <Step5ReviewPayment booking={booking} setBooking={setBooking} onNext={nextStep} onPrev={prevStep} setConfirmationData={setConfirmationData} />
        </Elements>
      );
      case 6: return <Step6Confirmation booking={booking} confirmationData={confirmationData} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-beige pb-20 pt-24">
      <main className="max-w-5xl mx-auto px-4 mt-8">
        
        {/* ─── PROGRESS BAR ────────────────────────────────────────────────── */}
        <div className="mb-12 overflow-x-auto pb-4">
          <div className="flex justify-between min-w-[600px]">
            {STEPS.map((step, index) => {
              const stepNum = index + 1;
              const isActive = currentStep === stepNum;
              const isCompleted = currentStep > stepNum;
              
              return (
                <div key={step} className="flex flex-col items-center flex-1 relative">
                  {/* Circle Indicator */}
                  <div 
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 z-10 bg-white",
                      isActive ? "border-gold bg-gold text-white shadow-lg scale-110" : 
                      isCompleted ? "border-dark bg-dark text-white" : 
                      "border-gold/30 text-gold/50"
                    )}
                  >
                    {/* Show a Checkmark if the step is finished, otherwise show the number */}
                    {isCompleted ? <CheckCircle className="w-6 h-6" /> : stepNum}
                  </div>
                  {/* Step Label */}
                  <span className={cn(
                    "mt-2 text-xs font-medium uppercase tracking-tighter text-center",
                    isActive ? "text-dark" : "text-gold/50"
                  )}>
                    {step}
                  </span>
                  {/* Connecting Line between step circles */}
                  {index < STEPS.length - 1 && (
                    <div className={cn(
                      "absolute top-5 left-[50%] w-full h-[2px] -z-0",
                      isCompleted ? "bg-dark" : "bg-gold/20"
                    )} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── ACTIVE STEP CONTENT ────────────────────────────────────────── */}
        {/* AnimatePresence allows for smooth fade/slide transitions when switching steps */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Step Components ---

function Step1SafariType({ booking, setBooking, onNext }: any) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-dark">Choose Your Adventure</h2>
        <p className="text-dark/70">Select the safari experience that best suits your wildlife goals.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {SAFARI_TYPES.map((type) => (
          <motion.div
            key={type.id}
            whileHover={{ y: -5 }}
            onClick={() => setBooking({ ...booking, safariType: type.id })}
            className={cn(
              "glass-card rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 group",
              booking.safariType === type.id ? "ring-2 ring-gold shadow-2xl" : "hover:shadow-xl"
            )}
          >
            <div className="h-48 overflow-hidden relative">
              <img 
                src={type.image} 
                alt={type.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-widest opacity-80">
                  <Clock className="w-3 h-3" />
                  {type.timeRange}
                </div>
                <h3 className="text-xl font-serif">{type.title}</h3>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <p className="text-sm text-dark/80 leading-relaxed flex-1">
                  {type.description}
                </p>
                <div className="text-right ml-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60">From</p>
                  <p className="text-xl font-serif text-dark">${type.price}</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Highlights</p>
                <ul className="space-y-1">
                  {type.highlights.map(h => (
                    <li key={h} className="text-xs flex items-center gap-2 text-dark/70">
                      <div className="w-1 h-1 rounded-full bg-gold" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center pt-8">
        <button 
          onClick={onNext}
          disabled={!booking.safariType}
          className="btn-primary flex items-center gap-2"
        >
          Continue to Date Selection
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function Step2DateCrowd({ booking, setBooking, onNext, onPrev }: any) {
  const [selectedDate, setSelectedDate] = useState(booking.date || addDays(new Date(), 1));
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const safariType = SAFARI_TYPES.find(t => t.id === booking.safariType);

  useEffect(() => {
    const fetchAvailability = async () => {
      setLoading(true);
      setError(null);
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const response = await fetch(`/api/availability?date=${dateStr}&safariType=${booking.safariType}`);
        const data = await response.json();
        if (data.error) {
          setError(data.error);
          setTimeSlots([]);
        } else if (!data.available) {
          setError(data.reason);
          setTimeSlots([]);
        } else {
          setTimeSlots(data.segments.map((s: any, i: number) => ({
            id: `${booking.safariType}-${i}`,
            ...s
          })));
        }
      } catch (err) {
        setError("Failed to fetch availability data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [selectedDate, booking.safariType]);

  const availableDates = useMemo(() => {
    const dates = [];
    const now = new Date('2026-03-08T19:28:38-07:00');
    // We'll show next 14 days
    for (let i = 0; i < 14; i++) {
      dates.push(addDays(now, i));
    }
    return dates;
  }, []);

  const getDensityLevel = (count: number) => {
    if (count < 20) return { label: 'Low', color: 'bg-emerald-500', text: 'text-emerald-700' };
    if (count < 50) return { label: 'Moderate', color: 'bg-amber-500', text: 'text-amber-700' };
    return { label: 'High', color: 'bg-rose-500', text: 'text-rose-700' };
  };

  const handleContinue = () => {
    setBooking({ ...booking, date: selectedDate });
    onNext();
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 text-gold text-[10px] font-bold uppercase tracking-widest mb-2">
          Selected: {safariType?.title}
        </div>
        <h2 className="text-3xl font-serif text-dark">Select Date & Time</h2>
        <p className="text-dark/70">Plan your visit based on real-time park congestion levels.</p>
      </div>

      {/* Date Selector */}
      <div className="space-y-4">
        <label className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Available Dates
        </label>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {availableDates.map((date) => {
            const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            return (
              <div
                key={date.toString()}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "min-w-[100px] p-4 rounded-2xl glass-card cursor-pointer transition-all text-center border-2",
                  isSelected ? "border-gold bg-gold/10" : "border-transparent hover:border-gold/30"
                )}
              >
                <p className="text-[10px] uppercase tracking-widest opacity-60">{format(date, 'EEE')}</p>
                <p className="text-2xl font-serif">{format(date, 'd')}</p>
                <p className="text-[10px] uppercase tracking-widest font-bold">{format(date, 'MMM')}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Slot Density */}
      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <label className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Time Slot & Jeep Density
          </label>
          <div className="flex gap-4 text-[10px] font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Low</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" /> Moderate</span>
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-rose-500" /> High</span>
          </div>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-10 text-dark/60">Loading availability...</div>
          ) : error ? (
            <div className="glass-card p-8 text-center space-y-4 border-rose-500/30">
              <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
              <p className="text-rose-500 font-medium">{error}</p>
              <p className="text-xs text-dark/60">Please try selecting a different date or safari type.</p>
            </div>
          ) : (
            timeSlots.map((slot) => {
              const current = getDensityLevel(slot.currentDensity);
              const expected = getDensityLevel(slot.expectedDensity);

              return (
                <div
                  key={slot.id}
                  className="glass-card p-6 rounded-2xl border-transparent flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gold/20 text-dark">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-serif text-lg">{slot.timeRange}</h4>
                      <p className="text-xs text-dark/60">2-hour segment tracking</p>
                    </div>
                  </div>

                  <div className="flex flex-1 gap-8 md:justify-end">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60">Current Density</p>
                      <div className="flex items-center gap-2">
                        <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold text-white", current.color)}>
                          {current.label}
                        </div>
                        <span className="text-sm font-medium">{slot.currentDensity} Jeeps</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60">Expected Density</p>
                      <div className="flex items-center gap-2">
                        <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold text-white", expected.color)}>
                          {expected.label}
                        </div>
                        <span className="text-sm font-medium">{slot.expectedDensity} Jeeps</span>
                        <div className="group relative">
                          <Info className="w-3 h-3 text-gold/60 cursor-help" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-dark text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                            Expected crowd based on past 3 days and current bookings.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex justify-between pt-8">
        <button onClick={onPrev} className="btn-secondary flex items-center gap-2">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <button 
          onClick={handleContinue}
          className="btn-primary flex items-center gap-2"
        >
          Continue to Details
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function Step3VisitorDetails({ booking, setBooking, onNext, onPrev }: any) {
  const [formData, setFormData] = useState(booking.visitors);
  const [errors, setErrors] = useState<any>({});
  const [notification, setNotification] = useState<string | null>(null);

  // Auto-fill feature: Load from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('yala360_visitor_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData((prev: any) => ({
          ...prev,
          ...parsed,
          // Don't overwrite count if it's already set in booking
          count: booking.visitors.count > 1 ? booking.visitors.count : (parsed.count || 1)
        }));
      } catch (e) {
        console.error('Failed to parse saved visitor data', e);
      }
    }
  }, []);

  // Auto-fill feature: Save to localStorage when typing
  useEffect(() => {
    const dataToSave = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      count: formData.count
    };
    localStorage.setItem('yala360_visitor_data', JSON.stringify(dataToSave));
  }, [formData]);

  const validate = () => {
    const newErrors: any = {};
    if (!formData.fullName) newErrors.fullName = 'Full name is required';
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Valid email is required';
    if (!formData.phone) newErrors.phone = 'Phone number is required';
    if (!formData.country) newErrors.country = 'Country is required';
    if (formData.count < 1) newErrors.count = 'At least 1 visitor is required';
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      setNotification('Please correct the highlighted fields before continuing.');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (validate()) {
      setBooking({ ...booking, visitors: formData });
      onNext();
    }
  };

  return (
    <div className="space-y-10">
      <AnimatePresence>
        {notification && (
          <Notification 
            message={notification} 
            onClose={() => setNotification(null)} 
          />
        )}
      </AnimatePresence>

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-dark">Visitor Information</h2>
        <p className="text-dark/70">Please provide your details to personalize your safari experience.</p>
      </div>

      <form 
        onSubmit={(e) => { e.preventDefault(); handleContinue(); }}
        className="glass-card p-8 rounded-3xl space-y-8"
      >
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label 
              htmlFor="fullName"
              className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2"
            >
              <User className="w-3 h-3" />
              Full Name
            </label>
            <div className="relative">
              <input 
                id="fullName"
                name="name"
                type="text" 
                autoComplete="name"
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className={cn(
                  "w-full bg-white border border-gold/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-gold outline-none transition-all",
                  errors.fullName && "border-rose-500 ring-1 ring-rose-500"
                )}
                placeholder="John Doe"
              />
              {errors.fullName && <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
            {errors.fullName && <p className="text-rose-500 text-[10px] font-bold">{errors.fullName}</p>}
          </div>

          <div className="space-y-2">
            <label 
              htmlFor="email"
              className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2"
            >
              <Mail className="w-3 h-3" />
              Email Address
            </label>
            <div className="relative">
              <input 
                id="email"
                name="email"
                type="email" 
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className={cn(
                  "w-full bg-white border border-gold/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-gold outline-none transition-all",
                  errors.email && "border-rose-500 ring-1 ring-rose-500"
                )}
                placeholder="john@example.com"
              />
              {errors.email && <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
            {errors.email && <p className="text-rose-500 text-[10px] font-bold">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <label 
              htmlFor="phone"
              className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2"
            >
              <Phone className="w-3 h-3" />
              Phone Number
            </label>
            <div className="relative">
              <input 
                id="phone"
                name="phone"
                type="tel" 
                autoComplete="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className={cn(
                  "w-full bg-white border border-gold/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-gold outline-none transition-all",
                  errors.phone && "border-rose-500 ring-1 ring-rose-500"
                )}
                placeholder="+1 234 567 890"
              />
              {errors.phone && <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
            {errors.phone && <p className="text-rose-500 text-[10px] font-bold">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <label 
              htmlFor="country"
              className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2"
            >
              <Globe className="w-3 h-3" />
              Country
            </label>
            <div className="relative">
              <input 
                id="country"
                name="country"
                type="text" 
                autoComplete="country-name"
                value={formData.country}
                onChange={(e) => setFormData({...formData, country: e.target.value})}
                className={cn(
                  "w-full bg-white border border-gold/30 rounded-xl px-4 py-3 focus:ring-2 focus:ring-gold outline-none transition-all",
                  errors.country && "border-rose-500 ring-1 ring-rose-500"
                )}
                placeholder="United Kingdom"
              />
              {errors.country && <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
            {errors.country && <p className="text-rose-500 text-[10px] font-bold">{errors.country}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
              <Users className="w-3 h-3" />
              Number of Visitors
            </label>
            <div className="flex items-center gap-6 bg-gold/5 p-2 rounded-2xl border border-gold/20 w-fit">
              <button 
                type="button"
                onClick={() => setFormData({...formData, count: Math.max(1, formData.count - 1)})}
                className="w-10 h-10 rounded-xl bg-white border border-gold/30 flex items-center justify-center hover:bg-gold hover:text-white transition-all shadow-sm"
              >-</button>
              <span className="text-2xl font-serif w-8 text-center">{formData.count}</span>
              <button 
                type="button"
                onClick={() => setFormData({...formData, count: formData.count + 1})}
                className="w-10 h-10 rounded-xl bg-white border border-gold/30 flex items-center justify-center hover:bg-gold hover:text-white transition-all shadow-sm"
              >+</button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label 
            htmlFor="specialRequests"
            className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2"
          >
            <MessageSquare className="w-3 h-3" />
            Special Requests (Optional)
          </label>
          <textarea 
            id="specialRequests"
            name="specialRequests"
            value={formData.specialRequests}
            onChange={(e) => setFormData({...formData, specialRequests: e.target.value})}
            className="w-full bg-white border border-gold/30 rounded-xl px-4 py-4 focus:ring-2 focus:ring-gold outline-none min-h-[120px] transition-all"
            placeholder="Any allergies, specific wildlife interests, or accessibility needs..."
          />
        </div>
      </form>

      <div className="flex justify-between pt-8">
        <button onClick={onPrev} className="btn-secondary flex items-center gap-2">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <button 
          type="submit"
          formNoValidate
          onClick={(e) => {
            e.preventDefault();
            handleContinue();
          }}
          className="btn-primary flex items-center gap-2"
        >
          Continue to Jeep Selection
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function Step4JeepDriver({ booking, setBooking, onNext, onPrev }: any) {
  const [selectedDrivers, setSelectedDrivers] = useState<string[]>(booking.selectedDrivers || []);
  const [selectedGuides, setSelectedGuides] = useState<string[]>(booking.selectedGuides || []);
  const [showProfile, setShowProfile] = useState<any>(null);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [guides, setGuides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const recommendedJeeps = Math.ceil(booking.visitors.count / 6);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const dateStr = format(booking.date, 'yyyy-MM-dd');
        const safariType = SAFARI_TYPES.find(t => t.id === booking.safariType);
        const [start, end] = safariType?.timeRange.split(' – ') || ['05:30 AM', '11:30 AM'];
        
        const [driversRes, guidesRes] = await Promise.all([
          fetch(`/api/drivers?date=${dateStr}&startTime=${start}&endTime=${end}&visitorsCount=${booking.visitors.count}`),
          fetch(`/api/guides`)
        ]);
        
        const driversData = await driversRes.json();
        const guidesData = await guidesRes.json();
        
        setDrivers(driversData);
        setGuides(guidesData);
      } catch (err) {
        console.error("Failed to fetch drivers/guides", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [booking.date, booking.safariType, booking.visitors.count]);

  const handleRecommend = () => {
    const topDrivers = drivers.slice(0, recommendedJeeps).map(d => d.id);
    setSelectedDrivers(topDrivers);
  };

  const toggleDriver = (id: string) => {
    if (selectedDrivers.includes(id)) {
      setSelectedDrivers(selectedDrivers.filter(d => d !== id));
    } else if (selectedDrivers.length < recommendedJeeps) {
      setSelectedDrivers([...selectedDrivers, id]);
    }
  };

  const toggleGuide = (id: string) => {
    if (selectedGuides.includes(id)) {
      setSelectedGuides(selectedGuides.filter(g => g !== id));
    } else {
      setSelectedGuides([...selectedGuides, id]);
    }
  };

  const handleContinue = () => {
    setBooking({ ...booking, selectedDrivers, selectedGuides });
    onNext();
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-dark">Jeep & Driver Selection</h2>
        <p className="text-dark/70">Based on your group size, we recommend {recommendedJeeps} jeep{recommendedJeeps > 1 ? 's' : ''}.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center justify-between glass-card p-6 rounded-2xl bg-gold/5 border-gold/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center text-white">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-serif text-lg">Smart Recommendation</h4>
            <p className="text-xs text-dark/60">Max 6 passengers per vehicle for comfort.</p>
          </div>
        </div>
        <button 
          onClick={handleRecommend}
          className="text-sm font-bold uppercase tracking-widest text-gold border-b border-gold hover:opacity-70 transition-opacity"
        >
          Recommend the Best Jeep & Driver for Me
        </button>
      </div>

      {/* Drivers Section */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
            <Truck className="w-4 h-4" />
            Select {recommendedJeeps} Driver{recommendedJeeps > 1 ? 's' : ''} ({selectedDrivers.length}/{recommendedJeeps})
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-2 text-center py-10 text-dark/60">Finding available drivers...</div>
          ) : drivers.length === 0 ? (
            <div className="col-span-2 glass-card p-8 text-center border-rose-500/30">
              <p className="text-rose-500 font-medium">No drivers available for this slot.</p>
            </div>
          ) : (
            drivers.map((driver) => (
              <div 
                key={driver.id}
                className={cn(
                  "glass-card p-6 rounded-2xl transition-all border-2 relative",
                  selectedDrivers.includes(driver.id) ? "border-gold bg-gold/5" : "border-transparent hover:border-gold/30"
                )}
              >
                <div className="flex gap-4">
                  <div className="relative">
                    <img src={driver.image} alt={driver.name} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute -bottom-2 -right-2 bg-gold text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star className="w-2 h-2 fill-current" />
                      {driver.rating}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-serif text-lg">{driver.name}</h4>
                      <button 
                        onClick={() => setShowProfile({ type: 'driver', data: driver })}
                        className="text-[10px] font-bold uppercase tracking-widest text-gold/60 hover:text-gold"
                      >View Profile</button>
                    </div>
                    <p className="text-xs text-dark/60">{driver.experienceYears} Years Experience • {driver.safariCount}+ Safaris</p>
                    <p className="text-xs font-medium text-dark">{driver.vehicleType} (Cap: {driver.capacity})</p>
                    <div className="flex flex-wrap gap-1 pt-2">
                      {driver.languages.split(', ').map((s: string) => (
                        <span key={s} className="text-[9px] bg-gold/20 px-2 py-0.5 rounded text-dark">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => toggleDriver(driver.id)}
                  className={cn(
                    "w-full mt-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
                    selectedDrivers.includes(driver.id) 
                      ? "bg-dark text-white" 
                      : "bg-gold/20 text-dark hover:bg-gold/40"
                  )}
                >
                  {selectedDrivers.includes(driver.id) ? 'Selected' : 'Select Driver'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Guides Section */}
      <div className="space-y-6">
        <label className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
          <Users className="w-4 h-4" />
          Optional Professional Guides
        </label>
        <div className="grid md:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-2 text-center py-10 text-dark/60">Loading guides...</div>
          ) : (
            guides.map((guide) => (
              <div 
                key={guide.id}
                className={cn(
                  "glass-card p-6 rounded-2xl transition-all border-2 relative",
                  selectedGuides.includes(guide.id) ? "border-gold bg-gold/5" : "border-transparent hover:border-gold/30"
                )}
              >
                <div className="flex gap-4">
                  <div className="relative">
                    <img src={guide.image} alt={guide.name} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute -bottom-2 -right-2 bg-gold text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Star className="w-2 h-2 fill-current" />
                      {guide.rating}
                    </div>
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-serif text-lg">{guide.name}</h4>
                      <button 
                        onClick={() => setShowProfile({ type: 'guide', data: guide })}
                        className="text-[10px] font-bold uppercase tracking-widest text-gold/60 hover:text-gold"
                      >View Profile</button>
                    </div>
                    <p className="text-xs text-dark/60">{guide.experienceYears} Years Experience</p>
                    <p className="text-xs font-medium text-dark">{guide.languages}</p>
                    <div className="flex flex-wrap gap-1 pt-2">
                      <span className="text-[9px] bg-gold/20 px-2 py-0.5 rounded text-dark">{guide.specialty}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => toggleGuide(guide.id)}
                  className={cn(
                    "w-full mt-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
                    selectedGuides.includes(guide.id) 
                      ? "bg-dark text-white" 
                      : "bg-gold/20 text-dark hover:bg-gold/40"
                  )}
                >
                  {selectedGuides.includes(guide.id) ? 'Selected' : 'Select Guide'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex justify-between pt-8">
        <button onClick={onPrev} className="btn-secondary flex items-center gap-2">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
        <button 
          onClick={handleContinue}
          disabled={selectedDrivers.length < recommendedJeeps}
          className="btn-primary flex items-center gap-2"
        >
          Review & Payment
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Modal */}
      <AnimatePresence>
        {showProfile && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProfile(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card w-full max-w-lg rounded-3xl overflow-hidden relative z-10"
            >
              <div className="h-40 bg-dark relative">
                <img src={showProfile.data.image} alt="" className="w-24 h-24 rounded-2xl absolute -bottom-12 left-8 border-4 border-white shadow-xl" referrerPolicy="no-referrer" />
              </div>
              <div className="p-8 pt-16 space-y-6">
                <div>
                  <h3 className="text-2xl font-serif">{showProfile.data.name}</h3>
                  <p className="text-gold font-bold text-xs uppercase tracking-widest">
                    {showProfile.type === 'driver' ? 'Expert Safari Driver' : 'Professional Safari Guide'}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-gold/10 rounded-xl">
                    <p className="text-lg font-serif">{showProfile.data.rating}</p>
                    <p className="text-[10px] uppercase tracking-widest opacity-60">Rating</p>
                  </div>
                  <div className="p-3 bg-gold/10 rounded-xl">
                    <p className="text-lg font-serif">{showProfile.data.experienceYears}y</p>
                    <p className="text-[10px] uppercase tracking-widest opacity-60">Exp</p>
                  </div>
                  <div className="p-3 bg-gold/10 rounded-xl">
                    <p className="text-lg font-serif">
                      {showProfile.type === 'driver' ? showProfile.data.safariCount : showProfile.data.languages.split(',').length}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest opacity-60">
                      {showProfile.type === 'driver' ? 'Safaris' : 'Languages'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h5 className="text-xs font-bold uppercase tracking-widest text-gold">
                    {showProfile.type === 'driver' ? 'Vehicle Details' : 'About Guide'}
                  </h5>
                  {showProfile.type === 'driver' ? (
                    <div className="flex items-center gap-4 p-4 border border-gold/30 rounded-2xl">
                      <Truck className="w-8 h-8 text-dark" />
                      <div>
                        <p className="font-serif">{showProfile.data.vehicleType}</p>
                        <p className="text-xs text-dark/60">Capacity: {showProfile.data.capacity} Passengers</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 border border-gold/30 rounded-2xl">
                      <p className="text-sm text-dark/80 leading-relaxed italic">
                        "{showProfile.data.bio}"
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {showProfile.data.languages.split(', ').map((l: string) => (
                          <span key={l} className="text-[10px] bg-dark/10 text-dark px-2 py-1 rounded-full font-medium">
                            {l}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setShowProfile(null)}
                  className="w-full btn-primary"
                >Close Profile</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Step5ReviewPayment({ booking, setBooking, onNext, onPrev, setConfirmationData }: any) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const safariType = SAFARI_TYPES.find(t => t.id === booking.safariType);

  const totalPrice = ((safariType?.price || 85) * booking.visitors.count) + (booking.selectedDrivers.length * 80) + (booking.selectedGuides.length > 0 ? 40 : 0);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);

    try {
      let paymentIntentId = null;

      if (booking.paymentMethod === 'online') {
        if (!stripe || !elements) {
          throw new Error("Stripe has not loaded yet.");
        }

        const cardElement = elements.getElement(CardElement);
        if (!cardElement) {
          throw new Error("Card element not found.");
        }

        // 1. Create Payment Intent
        const intentRes = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: totalPrice })
        });
        const { clientSecret, error: intentError } = await intentRes.json();
        
        if (intentError) throw new Error(intentError);

        // 2. Confirm Payment
        const { paymentIntent, error: stripeError } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement as any,
            billing_details: {
              name: booking.visitors.fullName,
              email: booking.visitors.email,
              phone: booking.visitors.phone,
            },
          },
        });

        if (stripeError) {
          throw new Error(stripeError.message);
        }

        if (paymentIntent?.status === 'succeeded') {
          paymentIntentId = paymentIntent.id;
        } else {
          throw new Error("Payment failed to succeed.");
        }
      }

      // 3. Create Booking
      const dateStr = format(booking.date, 'yyyy-MM-dd');
      const [start, end] = safariType?.timeRange.split(' – ') || ['05:30 AM', '11:30 AM'];

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorDetails: booking.visitors,
          safariDetails: {
            type: booking.safariType,
            date: dateStr,
            startTime: start,
            endTime: end
          },
          driverId: booking.selectedDrivers[0],
          guideId: booking.selectedGuides[0],
          paymentType: booking.paymentMethod,
          paymentIntentId
        })
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setConfirmationData(data);
        onNext();
      }
    } catch (err: any) {
      setError(err.message || "Failed to process booking. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-serif text-dark">Review & Payment</h2>
        <p className="text-dark/70">Confirm your booking details and choose a payment method.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-600 px-6 py-4 rounded-2xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          <div className="glass-card p-8 rounded-3xl space-y-8">
            <div className="flex justify-between items-start border-b border-gold/20 pb-6">
              <div>
                <h3 className="text-2xl font-serif">{safariType?.title}</h3>
                <p className="text-gold font-bold text-xs uppercase tracking-widest flex items-center gap-2 mt-1">
                  <Calendar className="w-3 h-3" />
                  {format(booking.date, 'MMMM d, yyyy')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-widest text-gold/60">Status</p>
                <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest">Available</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-gold">Visitor Details</h5>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{booking.visitors.fullName}</p>
                  <p className="text-xs text-dark/60">{booking.visitors.email}</p>
                  <p className="text-xs text-dark/60">{booking.visitors.count} Visitors</p>
                </div>
              </div>
              <div className="space-y-4">
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-gold">Safari Crew</h5>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{booking.selectedDrivers.length} Jeep{booking.selectedDrivers.length > 1 ? 's' : ''} with Drivers</p>
                  <p className="text-xs text-dark/60">Driver IDs: {booking.selectedDrivers.join(', ')}</p>
                  {booking.selectedGuides.length > 0 && (
                    <p className="text-xs text-dark/60">Guide IDs: {booking.selectedGuides.join(', ')}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-gold/10 rounded-2xl flex items-center gap-4">
              <AlertCircle className="w-5 h-5 text-gold" />
              <p className="text-xs text-dark/80">
                Estimated Jeep Density: <span className="font-bold text-dark">Moderate (35 Jeeps)</span>. 
                We recommend arriving 15 minutes early at the park entrance.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold uppercase tracking-widest text-gold">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-4">
              <div 
                onClick={() => setBooking({...booking, paymentMethod: 'online'})}
                className={cn(
                  "glass-card p-6 rounded-2xl cursor-pointer transition-all border-2 flex flex-col items-center gap-3",
                  booking.paymentMethod === 'online' ? "border-gold bg-gold/5" : "border-transparent hover:border-gold/30"
                )}
              >
                <CreditCard className="w-8 h-8 text-dark" />
                <div className="text-center">
                  <p className="font-serif">Online Payment</p>
                  <p className="text-[10px] text-dark/60">Secure Credit/Debit Card</p>
                </div>
              </div>
              <div 
                onClick={() => setBooking({...booking, paymentMethod: 'onsite'})}
                className={cn(
                  "glass-card p-6 rounded-2xl cursor-pointer transition-all border-2 flex flex-col items-center gap-3",
                  booking.paymentMethod === 'onsite' ? "border-gold bg-gold/5" : "border-transparent hover:border-gold/30"
                )}
              >
                <MapPin className="w-8 h-8 text-dark" />
                <div className="text-center">
                  <p className="font-serif">On-Site Payment</p>
                  <p className="text-[10px] text-dark/60">Pay at Park Entrance</p>
                </div>
              </div>
            </div>
          </div>

          {booking.paymentMethod === 'online' && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="glass-card p-8 rounded-3xl space-y-6 border-gold/30"
            >
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-5 h-5 text-gold" />
                <h4 className="font-serif text-lg">Card Details</h4>
              </div>
              <div className="p-4 bg-white border border-gold/30 rounded-xl">
                <CardElement 
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#1a2e1a',
                        '::placeholder': { color: '#aab7c4' },
                        fontFamily: 'Inter, sans-serif',
                      },
                      invalid: { color: '#e11d48' },
                    },
                  }}
                />
              </div>
              <div className="flex items-center gap-2 text-[10px] text-dark/60">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                Secured by Stripe. Your card information never touches our servers.
              </div>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl sticky top-32">
            <h4 className="text-lg font-serif mb-6">Price Summary</h4>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-dark/60">{safariType?.title} x {booking.visitors.count}</span>
                <span className="font-medium">${(safariType?.price || 85) * booking.visitors.count}.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark/60">{booking.selectedDrivers.length} Jeep Rental</span>
                <span className="font-medium">${booking.selectedDrivers.length * 80}.00</span>
              </div>
              {booking.selectedGuides.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-dark/60">Pro Guide Service</span>
                  <span className="font-medium">$40.00</span>
                </div>
              )}
              <div className="border-t border-gold/20 pt-4 flex justify-between items-end">
                <span className="text-lg font-serif">Total</span>
                <span className="text-2xl font-serif text-gold">
                  ${totalPrice}.00
                </span>
              </div>
            </div>
            <button 
              onClick={handlePayment}
              disabled={isProcessing || (booking.paymentMethod === 'online' && !stripe)}
              className="w-full btn-primary mt-8 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {booking.paymentMethod === 'online' ? 'Pay Now' : 'Confirm Booking'}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
            <p className="text-[10px] text-center text-dark/40 mt-4">
              By clicking confirm, you agree to our terms of service and cancellation policy.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-start pt-8">
        <button onClick={onPrev} className="btn-secondary flex items-center gap-2">
          <ChevronLeft className="w-5 h-5" />
          Back
        </button>
      </div>
    </div>
  );
}

function Step6Confirmation({ booking, confirmationData }: any) {
  if (!confirmationData) return null;

  const { bookingId, qrCodeImage, driverDetails, safariDetails } = confirmationData;
  const safariType = SAFARI_TYPES.find(t => t.id === booking.safariType);

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto"
        >
          <CheckCircle className="w-12 h-12" />
        </motion.div>
        <div className="space-y-2">
          <h2 className="text-4xl font-serif text-dark">Booking Confirmed!</h2>
          <p className="text-dark/70">Your luxury safari adventure is ready. We've sent the details to your email.</p>
        </div>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden shadow-2xl">
        <div className="bg-dark p-8 text-gold flex justify-between items-center">
          <div>
            <p className="text-[10px] uppercase tracking-widest opacity-60">Booking ID</p>
            <h3 className="text-2xl font-serif tracking-widest">{bookingId}</h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest opacity-60">Date</p>
            <p className="font-serif">{format(booking.date, 'MMMM d, yyyy')}</p>
          </div>
        </div>

        <div className="p-8 grid md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="space-y-4">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-gold">Safari Details</h5>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-4 h-4 text-gold/60" />
                  <span>{safariType?.title} ({safariDetails.startTime} - {safariDetails.endTime})</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Users className="w-4 h-4 text-gold/60" />
                  <span>{booking.visitors.count} Visitors ({safariDetails.totalJeeps} Jeeps)</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="w-4 h-4 text-gold/60" />
                  <span>Yala National Park, Entrance Gate 1</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="text-[10px] font-bold uppercase tracking-widest text-gold">Primary Driver</h5>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <img src={driverDetails.image} alt="" className="w-10 h-10 rounded-full object-cover" referrerPolicy="no-referrer" />
                  <div>
                    <p className="text-sm font-medium">{driverDetails.name}</p>
                    <p className="text-[10px] text-dark/60">{driverDetails.vehicleType}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center space-y-6 bg-gold/5 rounded-3xl p-8 border border-gold/20">
            <div className="bg-white p-4 rounded-2xl shadow-lg">
              <img src={qrCodeImage} alt="Booking QR Code" className="w-40 h-40" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-dark">Digital Boarding Pass</p>
              <p className="text-[10px] text-dark/60">Show this QR code to your driver at the meeting point for check-in.</p>
            </div>
          </div>
        </div>

        <div className="bg-gold/10 p-6 border-t border-gold/20 flex flex-wrap gap-4 justify-center">
          <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-dark hover:opacity-70">
            <Download className="w-4 h-4" />
            Download QR
          </button>
          <div className="w-[1px] h-4 bg-gold/40" />
          <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-dark hover:opacity-70">
            <Download className="w-4 h-4" />
            Receipt PDF
          </button>
          <div className="w-[1px] h-4 bg-gold/40" />
          <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-dark hover:opacity-70">
            <Share2 className="w-4 h-4" />
            Share via Email
          </button>
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={() => window.location.reload()}
          className="btn-secondary"
        >
          Book Another Safari
        </button>
      </div>
    </div>
  );
}
