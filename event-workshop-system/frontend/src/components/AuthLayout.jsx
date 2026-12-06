const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    {/* Brand panel */}
    <aside className="auth-panel hidden lg:flex flex-col justify-between p-12 text-white">
      <div className="flex items-center gap-2.5">
        <span className="grid place-items-center w-9 h-9 rounded-md bg-white text-blue-800 font-display font-bold text-xl">
          W
        </span>
        <span className="font-display text-xl font-semibold">Workshop Hub</span>
      </div>

      <div className="max-w-md">
        <h1 className="text-[44px] leading-[1.05] font-bold">
          Learn from people who do the work.
        </h1>
        <p className="mt-5 text-blue-100 text-[16px] leading-7">
          Find a workshop, reserve your seat, and pay securely. Your
          confirmation arrives by email as soon as the payment clears.
        </p>
      </div>

      <p className="text-sm text-blue-200">Seats are held once payment is confirmed.</p>
    </aside>

    {/* Form */}
    <main className="flex items-center justify-center px-5 py-10 bg-gray-50">
      <div className="w-full max-w-sm">
        <div className="lg:hidden flex items-center gap-2.5 mb-8">
          <span className="grid place-items-center w-8 h-8 rounded-md bg-blue-800 text-white font-display font-bold">
            W
          </span>
          <span className="font-display text-lg font-semibold text-gray-900">Workshop Hub</span>
        </div>

        <h2 className="text-[28px] font-bold text-gray-900">{title}</h2>
        <p className="text-gray-500 mt-1.5 mb-7">{subtitle}</p>

        {children}

        <div className="mt-7 pt-5 border-t border-gray-200 text-sm text-gray-500">
          {footer}
        </div>
      </div>
    </main>
  </div>
);

export default AuthLayout;
