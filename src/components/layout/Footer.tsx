import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-black">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500">
                <Zap className="h-5 w-5 text-white" fill="white" />
              </div>
              <div>
                <span className="text-base font-bold text-white">SubStore</span>
                <span className="text-violet-400 text-xs font-medium ml-1">Nepal</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Nepal&apos;s most trusted source for premium streaming subscriptions at prices that actually make sense.
            </p>
            <div className="mt-4 flex gap-2">
              <span className="rounded-full bg-green-500/10 border border-green-500/20 px-3 py-1 text-xs font-medium text-green-400">
                eSewa
              </span>
              <span className="rounded-full bg-purple-500/10 border border-purple-500/20 px-3 py-1 text-xs font-medium text-purple-400">
                Khalti
              </span>
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs font-medium text-blue-400">
                Bank
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">Quick Links</h3>
            <div className="space-y-3">
              {[
                { href: '/products', label: 'All Plans' },
                { href: '/about', label: 'About Us' },
                { href: '/faq', label: 'FAQ' },
                { href: '/contact', label: 'Contact' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-sm text-gray-500 hover:text-violet-400 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">Platforms</h3>
            <div className="space-y-3">
              {['Netflix', 'Spotify', 'YouTube Premium', 'Amazon Prime', 'Disney+', 'HBO Max'].map((p) => (
                <Link
                  key={p}
                  href={`/products?platform=${encodeURIComponent(p)}`}
                  className="block text-sm text-gray-500 hover:text-violet-400 transition-colors"
                >
                  {p}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold text-white">Support</h3>
            <div className="space-y-3 text-sm text-gray-500">
              <p>support@substorenepal.com</p>
              <p>Kathmandu, Nepal</p>
              <p className="text-xs text-gray-600 mt-4">
                Delivery: 5-30 min after payment
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-600">
            &copy; {new Date().getFullYear()} SubStore Nepal. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/faq" className="text-xs text-gray-600 hover:text-gray-400">Terms</Link>
            <Link href="/faq" className="text-xs text-gray-600 hover:text-gray-400">Privacy</Link>
            <Link href="/faq" className="text-xs text-gray-600 hover:text-gray-400">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
