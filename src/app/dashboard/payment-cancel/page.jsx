"use client";
import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="max-w-lg mx-auto my-16 bg-white p-8 rounded-2xl border border-orange-200 text-center shadow-sm">
      <XCircle className="w-14 h-14 text-red-600 mx-auto mb-3" />
      <h1 className="text-2xl font-extrabold text-[#1F140E] mb-2">Payment Cancelled</h1>
      <p className="text-sm text-gray-600 mb-6">
        Your subscription upgrade was cancelled. You can try again anytime from your dashboard.
      </p>
      <Link
        href="/dashboard/vendor"
        className="inline-block bg-[#F97316] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-orange-600 transition"
      >
        Back to Vendor Dashboard
      </Link>
    </div>
  );
}