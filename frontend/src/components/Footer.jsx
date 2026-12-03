import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, MessageCircle, Camera, Video, MapPin, Phone, Mail, Send, CreditCard } from 'lucide-react';
import { useStore } from '../context/useStore';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import logoIcon from '../assets/logo/logo_icon.webp';

export default function Footer() {
  const { cms } = useStore();
  const whatsappHref = buildWhatsAppUrl(
    cms?.whatsappNumber || '919876543210',
    'Hi Shyvora Support! I have a question about my order.'
  );

  return (
    <footer className="bg-[#0b1120] text-gray-300 pt-20 pb-10 mt-20 relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[300px] bg-blue-600/10 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10">
        
        {/* Newsletter Section */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 pb-16 border-b border-white/10 mb-16">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white mb-3">Join the Shyvora Elite</h2>
            <p className="text-gray-400">Subscribe to our newsletter for exclusive deals, early access to new tech, and curated collections.</p>
          </div>
          <form onSubmit={(e) => e.preventDefault()} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 sm:w-80">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                required
              />
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl transition-colors flex items-center justify-center gap-2">
              Subscribe <Send size={18} />
            </button>
          </form>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6 bg-white/5 p-3 rounded-xl w-fit border border-white/10">
              <img src={logoIcon} alt="Shyvora Icon" className="h-10 w-auto" />
              <p className="text-gray-300 font-bold text-lg">Shyvora Technologies</p>
            </div>
            <p className="text-gray-400 mb-8 leading-relaxed max-w-sm">
              Express Pay &amp; Go shopping with zero account sign-up needed. Track every order directly via WhatsApp updates.
            </p>
            
            {/* Socials */}
            <div className="flex gap-4">
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all transform hover:-translate-y-1" title="WhatsApp Support"><MessageCircle size={18} /></a>
              <a href="#globe" onClick={(e) => e.preventDefault()} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all transform hover:-translate-y-1"><Globe size={18} /></a>
              <a href="#camera" onClick={(e) => e.preventDefault()} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-pink-600 hover:text-white hover:border-pink-600 transition-all transform hover:-translate-y-1"><Camera size={18} /></a>
              <a href="#video" onClick={(e) => e.preventDefault()} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-red-600 hover:text-white hover:border-red-600 transition-all transform hover:-translate-y-1"><Video size={18} /></a>
            </div>
          </div>

          {/* Links Col 1 */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">Shop</h3>
            <ul className="space-y-4">
              <li><Link to="/products" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span> All Departments</Link></li>
              <li><Link to="/products/electronics" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span> Electronics</Link></li>
              <li><Link to="/products/fashion" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span> Fashion &amp; Apparel</Link></li>
              <li><Link to="/products/home" className="text-gray-400 hover:text-blue-400 transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></span> Home &amp; Kitchen</Link></li>
              <li><Link to="/products?q=deals" className="text-orange-400 hover:text-orange-300 transition-colors flex items-center gap-2 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Hot Deals %</Link></li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">Support</h3>
            <ul className="space-y-4">
              <li><Link to="/track" className="text-gray-400 hover:text-emerald-400 transition-colors">Track Order</Link></li>
              <li><a href={whatsappHref} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-emerald-400 transition-colors">Track via WhatsApp</a></li>
              <li><Link to="/cart" className="text-gray-400 hover:text-blue-400 transition-colors">Pay &amp; Go Cart</Link></li>
              <li><Link to="/wishlist" className="text-gray-400 hover:text-blue-400 transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/admin" className="text-gray-400 hover:text-sky-400 transition-colors">Admin CMS Portal</Link></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h3 className="text-white font-bold text-lg mb-6 uppercase tracking-wider">Contact Us</h3>
            <ul className="space-y-5">
              <li className="flex items-start gap-4 text-gray-400">
                <MapPin className="text-blue-500 mt-1 flex-shrink-0" size={20} />
                <span>123 Innovation Drive,<br />Tech Park, Bengaluru,<br />KA 560001, India</span>
              </li>
              <li className="flex items-center gap-4 text-gray-400">
                <Phone className="text-blue-500 flex-shrink-0" size={20} />
                <span>+{cms?.whatsappNumber || '919876543210'}</span>
              </li>
              <li className="flex items-center gap-4 text-gray-400">
                <Mail className="text-blue-500 flex-shrink-0" size={20} />
                <span>support@shyvora.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-gray-500 text-sm">&copy; {new Date().getFullYear()} Shyvora Technologies. All rights reserved.</p>
          
          {/* Payment Methods */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-8 bg-white/10 rounded flex items-center justify-center text-xs font-bold text-white">UPI</div>
            <div className="w-12 h-8 bg-white/10 rounded flex items-center justify-center text-xs font-bold text-white">VISA</div>
            <div className="w-12 h-8 bg-white/10 rounded flex items-center justify-center text-xs font-bold text-white">MC</div>
            <div className="w-12 h-8 bg-white/10 rounded flex items-center justify-center"><CreditCard size={20} className="text-white"/></div>
          </div>
          
          <div className="flex gap-6 text-sm text-gray-500">
            <Link to="/track" className="hover:text-white transition-colors">Order Tracking</Link>
            <Link to="/admin" className="hover:text-white transition-colors">CMS Portal</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
