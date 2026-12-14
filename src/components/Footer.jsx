import Link from "next/link";
import { Pizza, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1F140E] text-[#FFF8F0] pt-12 pb-6 mt-16">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-orange-900/50">
        <div>
          <div className="flex items-center gap-2 text-2xl font-extrabold text-[#F97316] mb-3">
            <Pizza className="w-7 h-7" />
            <span>PizzaHub</span>
          </div>
          <p className="text-sm text-orange-100/80">
            Freshly baked pizzas from local restaurants delivered hot and fast right to your doorstep.
          </p>
        </div>

        <div>
          <h3 className="font-bold text-lg mb-3 text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm text-orange-100/80">
            <li><Link href="/" className="hover:text-[#F97316]">Home</Link></li>
            <li><Link href="/menu" className="hover:text-[#F97316]">Browse Menu</Link></li>
            <li><Link href="/signin" className="hover:text-[#F97316]">Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-[#F97316]">Sign Up</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-lg mb-3 text-white">Contact Us</h3>
          <ul className="space-y-2 text-sm text-orange-100/80">
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#F97316]" /> Dhaka, Bangladesh</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#F97316]" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#F97316]" /> support@pizzahub.com</li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-lg mb-3 text-white">Follow Us</h3>
          <div className="flex items-center gap-4 text-sm">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded bg-orange-950 hover:bg-[#D92B2B] transition">
              Facebook
            </a>
            <a href="https://x.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded bg-orange-950 hover:bg-[#D92B2B] transition">
              X
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded bg-orange-950 hover:bg-[#D92B2B] transition">
              Instagram
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 text-center text-xs text-orange-100/60">
        © {new Date().getFullYear()} PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}