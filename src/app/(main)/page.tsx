import Link from 'next/link';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import ProductCard from '@/components/products/ProductCard';
import { Shield, Zap, HeadphonesIcon, CreditCard, ChevronRight, Star, TrendingUp, Play } from 'lucide-react';

async function getFeaturedProducts() {
  await connectDB();
  return Product.find({ isActive: true, isFeatured: true }).limit(6).lean();
}

const platforms = [
  { name: 'Netflix', color: 'from-red-600 to-red-900', icon: '🎬', tag: '4K Ultra HD' },
  { name: 'Spotify', color: 'from-green-500 to-green-800', icon: '🎵', tag: 'Premium' },
  { name: 'YouTube', color: 'from-red-500 to-orange-700', icon: '▶️', tag: 'Ad-Free' },
  { name: 'Prime', color: 'from-cyan-500 to-blue-700', icon: '📦', tag: 'Video + More' },
  { name: 'Disney+', color: 'from-blue-500 to-indigo-800', icon: '✨', tag: 'Magic' },
  { name: 'HBO', color: 'from-purple-500 to-purple-900', icon: '🎭', tag: 'Originals' },
];

const stats = [
  { value: '5,000+', label: 'Happy Customers' },
  { value: '50,000+', label: 'Orders Delivered' },
  { value: '99.9%', label: 'Uptime' },
  { value: '24/7', label: 'Support' },
];

export default async function HomePage() {
  const products = await getFeaturedProducts();

  return (
    <div className="bg-[#0a0a0a] text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 -left-20 w-72 h-72 bg-violet-600/20 rounded-full blur-[120px]" />
          <div className="absolute top-1/3 right-0 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-1.5 mb-8">
              <span className="flex h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-medium text-gray-300">Trusted by 5,000+ customers in Nepal</span>
            </div>

            <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block text-white">Stream Everything.</span>
              <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                Pay Less.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400 leading-relaxed">
              Netflix, Spotify, YouTube Premium, Amazon Prime &mdash; all your favourite subscriptions
              at prices that make sense for Nepal. Instant delivery via eSewa & Khalti.
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-4 text-sm font-semibold text-white shadow-2xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:from-violet-500 hover:to-fuchsia-500 transition-all"
              >
                <Play className="h-4 w-4" fill="white" />
                Browse Plans
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-8 py-4 text-sm font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all"
              >
                How It Works
              </Link>
            </div>

            {/* Platform icons row */}
            <div className="mt-16 flex flex-wrap items-center justify-center gap-3">
              {platforms.map((p) => (
                <div
                  key={p.name}
                  className={`flex items-center gap-2 rounded-2xl bg-gradient-to-r ${p.color} px-4 py-2.5 shadow-lg`}
                >
                  <span className="text-lg">{p.icon}</span>
                  <span className="text-xs font-semibold text-white">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold text-white sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {products.length > 0 && (
        <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-violet-400" />
                <span className="text-sm font-semibold text-violet-400 uppercase tracking-wider">Popular</span>
              </div>
              <h2 className="text-3xl font-bold text-white sm:text-4xl">Trending Plans</h2>
              <p className="mt-2 text-gray-500">Most loved subscriptions by our customers</p>
            </div>
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={String(product._id)} product={JSON.parse(JSON.stringify(product))} />
            ))}
          </div>

          <div className="mt-10 text-center sm:hidden">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-6 py-3 text-sm font-medium text-gray-300 hover:bg-white/10"
            >
              View All Products <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="relative border-y border-white/5 bg-white/[0.02] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">How It Works</h2>
            <p className="mt-3 text-gray-500">Get started in under 5 minutes</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Pick Your Plan',
                desc: 'Choose from Netflix, Spotify, YouTube Premium, and more. Select the duration that works for you.',
                gradient: 'from-violet-500 to-violet-700',
              },
              {
                step: '02',
                title: 'Pay Your Way',
                desc: 'Pay instantly with eSewa or Khalti. Bank transfer also available for larger orders.',
                gradient: 'from-fuchsia-500 to-fuchsia-700',
              },
              {
                step: '03',
                title: 'Start Streaming',
                desc: 'Get your credentials delivered to your email and dashboard within minutes. Start watching immediately.',
                gradient: 'from-pink-500 to-pink-700',
              },
            ].map((item) => (
              <div key={item.step} className="relative group">
                <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-8 hover:bg-white/[0.04] hover:border-white/10 transition-all h-full">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} mb-5`}>
                    <span className="text-sm font-bold text-white">{item.step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Why SubStore?</h2>
          <p className="mt-3 text-gray-500">Built specifically for Nepal</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Zap,
              title: 'Instant Delivery',
              desc: 'Credentials delivered within 5 minutes of payment. No waiting around.',
              color: 'text-yellow-400',
              bg: 'bg-yellow-400/10',
            },
            {
              icon: Shield,
              title: 'Encrypted & Safe',
              desc: 'AES-256 encryption for all stored credentials. Bank-level security.',
              color: 'text-green-400',
              bg: 'bg-green-400/10',
            },
            {
              icon: CreditCard,
              title: 'Nepal Payments',
              desc: 'Pay with eSewa, Khalti, or bank transfer. No international card needed.',
              color: 'text-blue-400',
              bg: 'bg-blue-400/10',
            },
            {
              icon: HeadphonesIcon,
              title: 'Quick Support',
              desc: 'Get help fast. Replacement guarantee if credentials stop working.',
              color: 'text-fuchsia-400',
              bg: 'bg-fuchsia-400/10',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 hover:bg-white/[0.04] hover:border-white/10 transition-all"
            >
              <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.bg} mb-4`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <h3 className="font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-white/5 bg-white/[0.02] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">What Customers Say</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: 'Aarav S.',
                location: 'Kathmandu',
                text: 'Got my Netflix credentials in literally 3 minutes after paying via eSewa. Been using it for 6 months now, zero issues.',
                rating: 5,
              },
              {
                name: 'Priya M.',
                location: 'Pokhara',
                text: 'Finally a legit place to get Spotify Premium in Nepal without needing an international card. The prices are unbeatable.',
                rating: 5,
              },
              {
                name: 'Rohan K.',
                location: 'Lalitpur',
                text: 'YouTube Premium from SubStore saved me from ads. Their support team is super responsive on WhatsApp too.',
                rating: 5,
              },
            ].map((review) => (
              <div
                key={review.name}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-6"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400" fill="currentColor" />
                  ))}
                </div>
                <p className="text-sm text-gray-300 leading-relaxed mb-4">&ldquo;{review.text}&rdquo;</p>
                <div>
                  <p className="text-sm font-medium text-white">{review.name}</p>
                  <p className="text-xs text-gray-500">{review.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/20 rounded-full blur-[150px]" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Ready to Start Streaming?</h2>
          <p className="mt-4 text-lg text-gray-400">
            Join thousands of Nepali users enjoying premium content at fraction of the cost.
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-10 py-4 text-sm font-semibold text-white shadow-2xl shadow-violet-500/25 hover:shadow-violet-500/40 transition-all"
          >
            Get Started Now <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
