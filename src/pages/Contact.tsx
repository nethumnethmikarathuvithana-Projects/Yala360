// ─── Contact Page & Inquiry Form ──────────────────────────────────────────────
// This page provides visitors with contact information for the concierge team 
// and a submission form for inquiries or bespoke tour requests.

import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact: React.FC = () => {
  return (
    <div className="pt-32 pb-24 px-6 lg:px-24 bg-beige min-h-screen">
      <div className="max-w-6xl mx-auto space-y-24">
        {/* Header section with welcoming text */}
        <header className="text-center space-y-4">
          <h1 className="text-6xl serif">Connect With Us</h1>
          <p className="text-gray-500 font-light italic max-w-2xl mx-auto">
            Whether you're planning a bespoke private tour or seeking assistance with your reservation, our luxury concierge team is at your service.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Left Column: Contact Details and FAQ */}
          <div className="space-y-12">
            
            {/* Direct Contact Methods */}
            <div className="space-y-8">
              <h2 className="text-3xl serif">Get in Touch</h2>
              <div className="space-y-6">
                {/* Email Info Card */}
                <div className="flex items-center space-x-6 group">
                  <div className="w-12 h-12 bg-white flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all shadow-sm">
                    <Mail size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Email Us</p>
                    <p className="serif text-lg">concierge@yala360.com</p>
                  </div>
                </div>
                {/* Phone Info Card */}
                <div className="flex items-center space-x-6 group">
                  <div className="w-12 h-12 bg-white flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all shadow-sm">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Call Us</p>
                    <p className="serif text-lg">+94 (0) 77 123 4567</p>
                  </div>
                </div>
                {/* Physical Address Info Card */}
                <div className="flex items-center space-x-6 group">
                  <div className="w-12 h-12 bg-white flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all shadow-sm">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Park HQ</p>
                    <p className="serif text-lg">Main Entrance, Tissamaharama, Sri Lanka</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Accordion FAQ Section */}
            <div className="space-y-8">
              <h2 className="text-3xl serif">Frequently Asked</h2>
              <div className="space-y-4">
                {/* Using the native <details> and <summary> for simple accessible accordions */}
                <details className="group bg-white p-6 border border-gray-100 cursor-pointer">
                  <summary className="font-bold serif flex justify-between items-center list-none">
                    Best time for sightings?
                    <span className="text-gold group-open:rotate-180 transition-transform">+</span>
                  </summary>
                  <p className="mt-4 text-sm text-gray-500 font-light leading-relaxed">Early mornings (6:00 AM) are statistically the best for leopard and sloth bear activity.</p>
                </details>
                <details className="group bg-white p-6 border border-gray-100 cursor-pointer">
                  <summary className="font-bold serif flex justify-between items-center list-none">
                    What is the "Crowd-Aware" feature?
                    <span className="text-gold group-open:rotate-180 transition-transform">+</span>
                  </summary>
                  <p className="mt-4 text-sm text-gray-500 font-light leading-relaxed">It's our live tracking system that shows how many jeeps are booked for each time slot, helping you choose quieter periods.</p>
                </details>
              </div>
            </div>
          </div>

          {/* Right Column: Inquiry Submission Form */}
          <div className="bg-white p-12 shadow-2xl border-t-4 border-gold space-y-8">
            <h2 className="text-3xl serif">Send a Message</h2>
            <form className="space-y-6">
              {/* Row 1: Basic user identification */}
              <div className="grid grid-cols-2 gap-6">
                <input type="text" placeholder="Full Name" className="p-4 border border-beige bg-beige/10 focus:border-gold outline-none w-full" />
                <input type="email" placeholder="Email Address" className="p-4 border border-beige bg-beige/10 focus:border-gold outline-none w-full" />
              </div>
              {/* Row 2: Message context */}
              <input type="text" placeholder="Subject" className="p-4 border border-beige bg-beige/10 focus:border-gold outline-none w-full" />
              {/* Row 3: Full message text */}
              <textarea placeholder="Your Message" rows={6} className="p-4 border border-beige bg-beige/10 focus:border-gold outline-none w-full resize-none"></textarea>
              {/* Action Button */}
              <button className="w-full py-4 bg-gold text-white uppercase tracking-widest text-xs font-bold hover:bg-black transition-all flex items-center justify-center space-x-3">
                <Send size={16} />
                <span>Send Inquery</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
