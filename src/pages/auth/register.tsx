import React, { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { RegisterForm } from "@/components/molecules/RegisterForm";

type UserType = "CUSTOMER" | "OWNER";

export default function RegisterPage() {
  const [userType, setUserType] = useState<UserType>("CUSTOMER");

  return (
    <>
      <Head>
        <title>Daftar - CARRENT</title>
        <meta name="description" content="Buat akun CARRENT baru" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-4">
              <h1 className="text-3xl font-bold text-blue-600">CARRENT</h1>
            </Link>
            <h2 className="text-2xl font-bold text-gray-900">
              Daftar Akun Baru
            </h2>
            <p className="text-gray-600 mt-2">
              Bergabunglah dengan ribuan pengguna CARRENT
            </p>
          </div>

          {/* User Type Selector */}
          <div className="mb-6 bg-white rounded-lg shadow-lg p-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Saya mendaftar sebagai:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setUserType("CUSTOMER")}
                className={`py-3 px-4 rounded-lg border-2 font-medium transition ${
                  userType === "CUSTOMER"
                    ? "border-blue-600 bg-blue-50 text-blue-600"
                    : "border-gray-300 text-gray-700 hover:border-gray-400"
                }`}
              >
                👤 Penyewa
              </button>
              <button
                onClick={() => setUserType("OWNER")}
                className={`py-3 px-4 rounded-lg border-2 font-medium transition ${
                  userType === "OWNER"
                    ? "border-blue-600 bg-blue-50 text-blue-600"
                    : "border-gray-300 text-gray-700 hover:border-gray-400"
                }`}
              >
                🚗 Pemilik
              </button>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <RegisterForm userType={userType} />
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <div className="text-sm text-indigo-900">
              {userType === "CUSTOMER" ? (
                <>
                  <p className="font-medium mb-2">Sebagai Penyewa:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Sewa mobil dari pemilik terpercaya</li>
                    <li>Dapatkan harga kompetitif</li>
                    <li>Proses booking mudah dan cepat</li>
                  </ul>
                </>
              ) : (
                <>
                  <p className="font-medium mb-2">Sebagai Pemilik:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Hasilkan income dari kendaraan Anda</li>
                    <li>Kelola armada dengan mudah</li>
                    <li>Sistem pembayaran aman dan terpercaya</li>
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Sudah punya akun?{" "}
              <Link
                href="/auth/login"
                className="text-blue-600 font-medium hover:underline"
              >
                Login di sini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
