
import { Phone } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <>
            <footer className="bg-gray-900 text-gray-300 py-12">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                        {/* Brand */}
                        <div className="space-y-3">
                            <Link to="/" className="text-2xl font-bold text-white">
                                ICT<span className="text-[#ff5a55]">Academy</span>
                            </Link>

                            <p className="text-sm leading-7">
                                নবম-দশম ও HSC ICT এর সেরা অনলাইন প্রস্তুতি।
                            </p>

                            <p className="text-sm text-gray-500">
                                © ২০২৬ ICT Academy · সর্বস্বত্ব সংরক্ষিত।
                            </p>
                        </div>

                        {/* Quick Links */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold text-white">
                                লিংক
                            </h3>

                            <div className="flex flex-col gap-2 text-sm">
                                <Link to="/courses" className="hover:text-[#ff5a55] transition">
                                    সব কোর্স
                                </Link>
                                <Link to="/register" className="hover:text-[#ff5a55] transition">
                                    রেজিস্ট্রেশন
                                </Link>
                                <Link to="/login" className="hover:text-[#ff5a55] transition">
                                    লগইন
                                </Link>
                                <Link to="/refund-policy" className="hover:text-[#ff5a55] transition">
                                    রিফান্ড পলিসি
                                </Link>
                                <Link to="/privacy-policy" className="hover:text-[#ff5a55] transition">
                                    প্রাইভেসি পলিসি
                                </Link>
                            </div>
                        </div>

                        {/* Contact */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-semibold text-white">
                                যোগাযোগ
                            </h3>

                            <div className="flex flex-col gap-3 text-sm">
                                <a href="tel:017XXXXXXXX" className="hover:text-[#ff5a55] transition">
                                    📞 ০১৭XX-XXXXXX
                                </a>

                                <a href="mailto:help@ictacademy.com" className="hover:text-[#ff5a55] transition">
                                    ✉️ help@ictacademy.com
                                </a>

                                <p>🕘 সকাল ৯টা – রাত ১০টা</p>
                            </div>
                        </div>

                    </div>
                </div>
            </footer>

            {/* Floating Helpline Button */}
            <a
                href="tel:017XXXXXXXX"
                className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-ok px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-ok/80 transition"
            >
                <Phone size={16}  fill="currentColor"/> হেল্পলাইন
            </a>
        </>
    );
}
