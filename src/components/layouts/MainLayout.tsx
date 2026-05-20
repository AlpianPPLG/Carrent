import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Cari Mobil", path: "/vehicles" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-gray-950/75 border-b border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-black bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent tracking-wider">
                CARRENT
              </span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = router.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    className={`text-sm font-medium transition-colors hover:text-white ${
                      isActive ? "text-indigo-400" : "text-gray-400"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Dashboard
                </Link>
                <div className="h-4 w-px bg-gray-800 hidden sm:block"></div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-800 bg-gray-900">
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.email}`}
                      alt={user.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-gray-200">{user.fullName}</p>
                    <p className="text-[10px] text-indigo-400 uppercase tracking-wider font-bold">{user.role}</p>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      router.push("/");
                    }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Logout"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-950 border-t border-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <span className="text-xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent tracking-wider">
                CARRENT
              </span>
              <p className="mt-4 text-sm text-gray-400 max-w-sm leading-relaxed">
                Platform rental mobil Peer-to-Peer (P2P) terpercaya di Indonesia. Hubungkan penyewa dengan pemilik kendaraan lokal dengan proses mudah, cepat, dan aman.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">Tautan Cepat</h3>
              <ul className="mt-4 space-y-2">
                <li>
                  <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">Home</Link>
                </li>
                <li>
                  <Link href="/vehicles" className="text-sm text-gray-400 hover:text-white transition-colors">Cari Mobil</Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-200 uppercase tracking-wider">Hubungi Kami</h3>
              <p className="mt-4 text-sm text-gray-400">
                Email: support@carrent.com<br />
                Telepon: +62 21 555 1234
              </p>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-gray-900 text-center">
            <p className="text-xs text-gray-500">
              &copy; {new Date().getFullYear()} CARRENT Indonesia. Hak Cipta Dilindungi.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
