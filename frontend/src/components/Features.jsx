import React, { useState } from 'react';
import { Truck, RotateCcw, ShieldCheck, HeadphonesIcon } from 'lucide-react';
import Modal from './Modal';

export default function Features() {
  const [activeModal, setActiveModal] = useState(null);

  const features = [
    {
      id: 'shipping',
      icon: <Truck size={24} className="text-primary" />,
      title: 'Free Shipping',
      desc: 'On orders over ₹50',
      details: 'Enjoy free standard shipping on all orders over ₹50 within the continental US. Orders are typically processed within 24 hours and delivered within 3-5 business days.'
    },
    {
      id: 'returns',
      icon: <RotateCcw size={24} className="text-primary" />,
      title: 'Easy Returns',
      desc: '30 days return policy',
      details: 'Not completely satisfied? Return your purchase within 30 days for a full refund. No questions asked. Return shipping is free for all members.'
    },
    {
      id: 'secure',
      icon: <ShieldCheck size={24} className="text-primary" />,
      title: 'Secure Payment',
      desc: '100% secure checkout',
      details: 'Your security is our priority. We use industry-standard 256-bit SSL encryption to ensure your payment information is kept strictly confidential and secure.'
    },
    {
      id: 'support',
      icon: <HeadphonesIcon size={24} className="text-primary" />,
      title: '24/7 Support',
      desc: 'Always here to help',
      details: 'Our dedicated customer support team is available 24/7 via live chat, email, or phone to assist you with any questions or concerns you might have.'
    }
  ];

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {features.map((feature) => (
          <div 
            key={feature.id}
            onClick={() => setActiveModal(feature)}
            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              {feature.icon}
            </div>
            <div>
              <h4 className="font-bold text-gray-800 text-sm">{feature.title}</h4>
              <p className="text-xs text-gray-500">{feature.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={!!activeModal} 
        onClose={() => setActiveModal(null)}
        title={activeModal?.title}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            {activeModal?.icon}
          </div>
          <p className="text-gray-600 leading-relaxed">
            {activeModal?.details}
          </p>
        </div>
      </Modal>
    </>
  );
}
