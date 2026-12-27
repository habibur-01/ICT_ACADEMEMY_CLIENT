import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShoppingCart, Trash2, X, ArrowRight, Loader2 } from 'lucide-react';
import { getPaymentMethods, quoteCheckout, submitCheckout } from '../services/lmsService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { FormInput, SelectField } from './ui';

export function CartDrawer() {
  const { items, isOpen, closeCart, removeFromCart, clearCart, cartError } =
    useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [quote, setQuote] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState (null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getPaymentMethods().then((methods) => {
      if (!active) return;
      setPaymentMethods(methods);
      setPaymentMethod((current) => methods.some((method) => method.code === current) ? current : methods[0]?.code || '');
    }).catch((err) => {
      if (active) setError(err.response?.data?.message || 'Could not load payment methods.');
    });
    return () => { active = false; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !items.length || !user) {
      setQuote(null);
      return;
    }
    let active = true;
    setCouponError('');
    setError(null);
    quoteCheckout(items.map((item) => Number(item.courseId)), couponCode || undefined)
      .then((result) => { if (active) setQuote(result); })
      .catch((err) => {
        if (!active) return;
        const msg = err.response?.data?.message || 'Could not calculate the cart total.';
        if (couponCode) {
          setCouponError(msg);
          setCouponCode('');
        } else {
          setQuote(null);
          setError(msg);
        }
      });
    return () => { active = false; };
  }, [isOpen, items, user, couponCode]);

  if (!isOpen) return null;

  const selectedMethod = paymentMethods.find((method) => method.code === paymentMethod);
  const handleCheckout = async () => {
    setError(null);
    if (!user || !profile) {
      closeCart();
      navigate('/login?from=/courses');
      return;
    }

    if (!quote) {
      setError('Please wait for the cart total to calculate.');
      return;
    }
    if (quote.total > 0 && !paymentRef.trim()) {
      setError('Enter the payment transaction ID.');
      return;
    }
    setSubmitting(true);
    try {
      await submitCheckout({
        course_ids: items.map((item) => Number(item.courseId)),
        method: quote.total === 0 ? 'free' : selectedMethod?.code,
        trx: quote.total === 0 ? undefined : paymentRef.trim(),
        ...(couponCode ? { coupon_code: couponCode } : {}),
      });
      await clearCart();
      setDone(true);
      setTimeout(() => {
        setDone(false);
        setPaymentRef('');
        closeCart();
        navigate('/student/courses');
      }, 1100);
    } catch (error) {
      setError(error.response?.data?.message || 'Could not submit payment. Please try again.');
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
                Payment Submitted
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Your enrollment will be active after admin approval.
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
              {cartError && <p className="mx-auto mt-3 max-w-xs text-xs font-medium text-red-600 dark:text-red-400">{cartError}</p>}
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
                {item.image ? <img src={item.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" /> : <div className={`h-16 w-20 shrink-0 rounded-lg ${item.gradientClass || 'bg-gradient-to-br from-blue-600 to-indigo-700'} flex items-end p-2`}><span className="text-[11px] font-bold text-white leading-tight">{item.track} ICT</span></div>}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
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
            {quote?.total > 0 && (
              <div className="space-y-3">
                <SelectField
                  label="Payment method"
                  labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  disabled={!paymentMethods.length}
                  placeholder={paymentMethods.length ? 'Select payment method' : 'No payment methods available'}
                  options={paymentMethods.map((method) => ({
                    value: method.code,
                    label: method.name,
                  }))}
                />
                {selectedMethod && <div className="rounded-lg bg-slate-50 dark:bg-[#141C3B] p-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    {selectedMethod.logo_url && <img src={selectedMethod.logo_url} alt={selectedMethod.name} className="h-8 w-8 object-contain" />}
                    <p className="font-semibold">{selectedMethod.name} · {selectedMethod.account_type}</p>
                  </div>
                  <p className="mt-2 font-mono text-sm font-bold">{selectedMethod.account_number}</p>
                  <p className="mt-1">{selectedMethod.instructions}</p>
                </div>}
              </div>
            )}
            {quote?.total > 0 && (
              <div>
                <FormInput
                  label="Payment transaction ID"
                  labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  maxLength={64}
                  placeholder="Enter transaction ID"
                  helperText="Enrollment stays pending until admin verifies your payment."
                />
              </div>
            )}

            {quote?.total > 0 && paymentMethods.length === 0 && <p className="text-xs text-red-600 dark:text-red-400">No payment methods are enabled. Please contact the administrator.</p>}
            <div className="space-y-2.5 text-sm">
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#141C3B] px-3 py-2 text-sm uppercase text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    setCouponError('');
                    setCouponCode(couponInput.trim().toUpperCase());
                  }}
                  disabled={!couponInput.trim()}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Apply
                </button>
                {couponCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setCouponCode('');
                      setCouponInput('');
                      setCouponError('');
                    }}
                    className="px-2 text-xs font-semibold text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>

              {couponError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {couponError}
                </p>
              )}

              {quote?.coupon_code && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <span>Coupon "{quote.coupon_code}" applied</span>
                  <span>-৳{Number(quote.discount_amount || 0).toLocaleString()}</span>
                </div>
              )}

              <div className="space-y-1 border-t border-slate-200 dark:border-slate-800 pt-2">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Previous Price</span>
                  <span
                    className={`tabular-nums ${
                      quote?.discount_amount > 0
                        ? 'text-slate-400 line-through'
                        : ''
                    }`}
                  >
                    ৳{(quote?.subtotal ?? items.reduce((sum, item) => sum + (Number(item.price) || 0), 0)).toLocaleString()}
                  </span>
                </div>

                {quote?.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span>Discount ({quote.coupon_code})</span>
                    <span className="tabular-nums">
                      -৳{quote.discount_amount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-1">
                  <span>Total Payable</span>
                  <span className="tabular-nums">
                    {(quote?.total ?? items.reduce((sum, item) => sum + (Number(item.price) || 0), 0)) === 0
                      ? 'Free'
                      : `৳${(quote?.total ?? items.reduce((sum, item) => sum + (Number(item.price) || 0), 0)).toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>

            {(error || cartError) && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{error || cartError}</p>
            )}

            <button
              onClick={handleCheckout}
              disabled={submitting || (!!user && (!quote || (quote.total > 0 && !selectedMethod)))}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting Payment…
                </>
              ) : user ? (
                <>
                  {quote?.total === 0 ? 'Enroll for Free' : 'Submit Payment'}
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
