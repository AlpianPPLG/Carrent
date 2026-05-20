import React from "react";
import Head from "next/head";
import Link from "next/link";
import { LoginForm } from "@/components/molecules/LoginForm";

export default function LoginPage() {
  return (
    <>
      <Head>
        <title>Login - CARRENT</title>
        <meta name="description" content="Login ke akun CARRENT Anda" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-4">
              <h1 className="text-3xl font-bold text-blue-600">CARRENT</h1>
            </Link>
            <h2 className="text-2xl font-bold text-gray-900">Login</h2>
            <p className="text-gray-600 mt-2">
              Masuk ke akun Anda untuk melanjutkan
            </p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
            <LoginForm />

            {/* Social Login (Optional) */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">atau</span>
              </div>
            </div>

            {/* Demo Credentials */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
              <p className="font-medium text-gray-900 mb-2">
                Demo Credentials:
              </p>
              <div className="space-y-1 text-gray-700">
                <p>
                  <strong>Customer:</strong> customer@carrent.com / password
                </p>
                <p>
                  <strong>Owner:</strong> fleetowner@carrent.com / password
                </p>
                <p>
                  <strong>Admin:</strong> admin@carrent.com / password
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Dengan login, Anda menerima{" "}
              <Link href="/terms" className="text-blue-600 hover:underline">
                Syarat & Ketentuan
              </Link>{" "}
              kami
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
