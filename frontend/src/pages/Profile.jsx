import React from 'react';
import { User, Package, Settings, LogOut, CreditCard, MapPin, Bell } from 'lucide-react';

export default function Profile() {
  const menuItems = [
    { icon: <User size={20} />, label: 'Personal Information', active: true },
    { icon: <Package size={20} />, label: 'My Orders' },
    { icon: <CreditCard size={20} />, label: 'Payment Methods' },
    { icon: <MapPin size={20} />, label: 'Shipping Addresses' },
    { icon: <Bell size={20} />, label: 'Notifications' },
    { icon: <Settings size={20} />, label: 'Account Settings' },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8 min-h-[600px]">
      <div className="w-full md:w-64 flex-shrink-0">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6 flex flex-col items-center text-center">
          <img src="https://i.pravatar.cc/150?img=11" alt="User" className="w-24 h-24 rounded-full object-cover border-4 border-gray-50 mb-4 shadow-sm" />
          <h3 className="font-bold text-gray-800 text-lg">Sagar Sharma</h3>
          <p className="text-gray-500 text-sm mb-4">sagar.sharma@example.com</p>
          <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Verified Account
          </span>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {menuItems.map((item, idx) => (
              <li key={idx}>
                <button 
                  className={`w-full flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors ${
                    item.active 
                      ? 'bg-blue-50/50 text-primary border-l-4 border-primary' 
                      : 'text-gray-600 hover:bg-gray-50 border-l-4 border-transparent'
                  }`}
                >
                  <span className={item.active ? 'text-primary' : 'text-gray-400'}>{item.icon}</span>
                  {item.label}
                </button>
              </li>
            ))}
            <li>
              <button className="w-full flex items-center gap-3 px-6 py-4 text-sm font-medium text-red-500 hover:bg-red-50 border-l-4 border-transparent transition-colors">
                <LogOut size={20} />
                Sign Out
              </button>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-100">Personal Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">First Name</label>
            <input type="text" defaultValue="Sagar" className="w-full border border-gray-200 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Last Name</label>
            <input type="text" defaultValue="Sharma" className="w-full border border-gray-200 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
            <input type="email" defaultValue="sagar.sharma@example.com" className="w-full border border-gray-200 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Phone Number</label>
            <input type="tel" defaultValue="+1 (555) 123-4567" className="w-full border border-gray-200 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Date of Birth</label>
            <input type="date" defaultValue="1990-05-15" className="w-full border border-gray-200 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" />
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
          <button className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors shadow-sm">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
