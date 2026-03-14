export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-dark">
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-4 py-8">
        <div className="w-full space-y-4 bg-card rounded-2xl p-6 shadow-card">{children}</div>
      </main>
    </div>
  );
}

