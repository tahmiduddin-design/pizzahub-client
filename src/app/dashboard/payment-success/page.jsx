"use client";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <div className="max-w-lg mx-auto my-16 bg-white p-8 rounded-2xl border border-orange-200 text-center shadow-sm">
      <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-3" />
      <h1 className="text-2xl font-extrabold text-[#1F140E] mb-2">Payment Successful!</h1>
      <p className="text-sm text-gray-600 mb-6">
        Your Stripe checkout completed. Your Premium subscription is activated once the webhook confirms payment.
      </p>
      <Link
        href="/dashboard/vendor"
        className="inline-block bg-[#D92B2B] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-red-700 transition"
      >
        Go to Vendor Dashboard
      </Link>
    </div>
  );
}