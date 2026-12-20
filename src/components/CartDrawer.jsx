import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShoppingCart, Trash2, X, ArrowRight, Loader2 } from 'lucide-react';
import { getCourseById } from '../data/catalog';
import { enrollStudentInCourse } from '../services/lmsService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export function CartDrawer() {
  const { items, isOpen, closeCart, removeFromCart, clearCart, totalPrice, totalOriginalPrice } =
    useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [paymentRef, setPaymentRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState < string | null > (null);
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const savings = Math.max(0, totalOriginalPrice - totalPrice);

  const handleCheckout = async () => {
    setError(null);
    if (!user || !profile) {
      closeCart();
      navigate('/login?from=/courses');
      return;
    }

    setSubmitting(true);
    try {
      for (const item of items) {
        const course = getCourseById(item.courseId);
        if (course) {
          await enrollStudentInCourse(user.uid, course, paymentRef);
        }
      }
      clearCart();
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setPaymentRef('');
        closeCart();
        navigate('/student/courses');
      }, 1100);
    } catch {
      setError('Could not complete enrollment right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white dark:bg-[#0E142D] border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-[#EE3B2B]" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Enrollment Cart ({items.length})
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {done ? (
            <div className="py-16 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-3" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Enrollment Submitted
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Redirecting to your student courses…
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingCart className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Your enrollment cart is empty
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Add any SSC, HSC, or Admission ICT batch to enroll.
              </p>
              <button
                onClick={() => {
                  closeCart();
                  navigate('/courses');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2 text-sm font-semibold text-white transition-colors"
              >
                Browse Courses
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.courseId}
                className="flex gap-3.5 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/70 dark:bg-[#141C3B]"
              >
                <div
                  className={`h-16 w-20 shrink-0 rounded-lg ${item.gradientClass} flex items-end p-2`}
                >
                  <span className="text-[11px] font-bold text-white leading-tight">
                    {item.track} ICT
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.track} Track
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {item.price === 0 ? 'Free' : `৳${item.price.toLocaleString()}`}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.courseId)}
                      aria-label={`Remove ${item.title}`}
                      className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !done && (
          <div className="border-t border-slate-200 dark:border-slate-800 p-6 space-y-4 bg-white dark:bg-[#0E142D]">
            {totalPrice > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Payment Reference / bKash TxID (optional)
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  maxLength={64}
                  placeholder="e.g. TXN-9A48K2"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141C3B] px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#EE3B2B]/40"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Paid batches start as pending verification; free courses activate instantly.
                </p>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              {savings > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>25% Batch Discount</span>
                  <span className="tabular-nums">-৳{savings.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-1">
                <span>Total Payable</span>
                <span className="tabular-nums">
                  {totalPrice === 0 ? 'Free' : `৳${totalPrice.toLocaleString()}`}
                </span>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
            )}

            <button
              onClick={handleCheckout}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming Enrollment…
                </>
              ) : user ? (
                <>
                  Confirm Enrollment
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Sign In to Enroll
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
