'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  { q: 'How does SubStore Nepal work?', a: 'We offer shared and individual streaming subscriptions at discounted prices. After purchasing, you receive login credentials or a gift code to access the service. Delivery is typically within 5-30 minutes after payment confirmation.' },
  { q: 'What payment methods do you accept?', a: 'We accept eSewa, Khalti, and direct bank transfers. All payments are processed securely through official payment gateways.' },
  { q: 'Is this legal?', a: 'Yes! We purchase legitimate subscriptions and offer shared access or gift codes. This is similar to sharing a family plan with friends, which is allowed by most streaming services.' },
  { q: 'How quickly will I receive my credentials?', a: 'For eSewa and Khalti payments, credentials are typically delivered within 5-30 minutes. Bank transfers may take up to 24 hours as they require manual verification.' },
  { q: 'What if my credentials stop working?', a: 'Contact our support team immediately. We guarantee replacement credentials within 24 hours for any valid subscription period.' },
  { q: 'Can I get a refund?', a: 'We offer refunds within 24 hours of purchase if we are unable to provide working credentials. Once credentials are delivered and confirmed working, refunds are not available.' },
  { q: 'Do you offer customer support?', a: 'Yes! Our support team is available via email and our contact form. We typically respond within a few hours during business hours.' },
];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">Frequently Asked Questions</h1>
          <p className="mt-2 text-gray-500">Everything you need to know about SubStore Nepal</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between px-6 py-5 text-left"
              >
                <span className="font-medium text-white pr-4">{faq.q}</span>
                <ChevronDown className={cn('h-5 w-5 text-gray-500 transition-transform flex-shrink-0', open === i && 'rotate-180 text-violet-400')} />
              </button>
              {open === i && (
                <div className="border-t border-white/5 px-6 py-5">
                  <p className="text-sm text-gray-400 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
