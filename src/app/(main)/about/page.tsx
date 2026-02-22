import { Shield, Users, Clock, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">About SubStore Nepal</h1>
          <p className="mt-3 text-lg text-gray-400">
            Nepal&apos;s trusted destination for affordable premium streaming subscriptions.
          </p>
        </div>

        <div className="text-gray-400 leading-relaxed space-y-4 mb-16">
          <p>
            SubStore Nepal was founded with a simple mission: make premium streaming services accessible
            and affordable for everyone in Nepal. We understand that international pricing doesn&apos;t
            always align with local purchasing power, which is why we offer group and shared plans at
            significantly lower costs.
          </p>
          <p>
            We work with verified partners and suppliers to ensure that every subscription we sell is
            legitimate and reliable. Our team is dedicated to providing excellent customer support and
            ensuring a smooth experience from purchase to delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[
            { icon: Shield, title: 'Trusted & Secure', desc: 'All credentials are encrypted and securely stored. We never share your information.', color: 'text-green-400', bg: 'bg-green-400/10' },
            { icon: Users, title: '5000+ Happy Customers', desc: 'Join thousands of satisfied customers across Nepal who trust SubStore.', color: 'text-blue-400', bg: 'bg-blue-400/10' },
            { icon: Clock, title: 'Instant Delivery', desc: 'Get your subscription credentials within minutes after payment.', color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
            { icon: Award, title: 'Best Prices', desc: 'We offer the most competitive prices for premium subscriptions in Nepal.', color: 'text-fuchsia-400', bg: 'bg-fuchsia-400/10' },
          ].map((item) => (
            <div key={item.title} className="flex gap-4 rounded-2xl border border-white/5 bg-white/[0.02] p-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bg} flex-shrink-0`}>
                <item.icon className={`h-6 w-6 ${item.color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
