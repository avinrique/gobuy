import Providers from '@/components/Providers';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <div className="relative flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[150px]" />
        <div className="relative">{children}</div>
      </div>
    </Providers>
  );
}
