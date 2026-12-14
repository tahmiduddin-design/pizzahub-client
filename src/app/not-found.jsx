import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto my-20 bg-white p-8 rounded-2xl border border-orange-200 text-center shadow-sm">
      <p className="text-5xl font-black text-[#D92B2B] mb-2">404</p>
      <h1 className="text-2xl font-bold text-[#1F140E] mb-2">Page Not Found</h1>
      <p className="text-sm text-gray-600 mb-6">
        The pizza slice or page you are looking for does not exist.
      </p>
      <Link
        href="/"
        className="inline-block bg-[#D92B2B] text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-red-700 transition"
      >
        Back to Home
      </Link>
    </div>
  );
}