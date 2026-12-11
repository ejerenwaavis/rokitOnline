import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const serviceTypes = [
  { value: 'large-format', label: 'Large Format Prints' },
  { value: 'graphic-design', label: 'Graphic Design' },
  { value: 'branding', label: 'Branding' },
  { value: 'web-design', label: 'Web Design' },
  { value: 'idea-creation', label: 'Idea Creation' },
  { value: 'roll-up-banners', label: 'Roll-Up Banners' },
  { value: 'other', label: 'Other' },
];

function PaymentStep({ onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    const { error } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });
    if (error) {
      toast.error(error.message || 'Payment failed.');
      setPaying(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-6 bg-paper p-6 text-night">
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || paying}
        className="action-link min-h-12 w-full bg-signal px-6 font-semibold text-night hover:bg-night hover:text-paper disabled:opacity-50"
      >
        {paying ? 'Processing…' : 'Pay Deposit & Confirm Order'}
      </button>
    </form>
  );
}

export default function NewOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    serviceType: searchParams.get('serviceType') || '',
    description: searchParams.get('project') ? `Project / Product: ${searchParams.get('project')}` : '',
    specs: { width: '', height: '', quantity: '', material: '' },
    depositAmount: '',
    totalAmount: '',
  });
  const [files, setFiles] = useState([]);
  const [clientSecret, setClientSecret] = useState(null);
  const [, setOrderId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSpec = (e) => setForm((prev) => ({ ...prev, specs: { ...prev.specs, [e.target.name]: e.target.value } }));

  const handleNext = () => {
    if (step === 1 && !form.serviceType) { toast.error('Please select a service type.'); return; }
    if (step === 2 && !form.description) { toast.error('Please describe your project.'); return; }
    setStep((s) => s + 1);
  };

  const handleSubmitOrder = async () => {
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('serviceType', form.serviceType);
      data.append('description', form.description);
      data.append('specs', JSON.stringify(form.specs));
      if (form.depositAmount) data.append('depositAmount', form.depositAmount);
      if (form.totalAmount) data.append('totalAmount', form.totalAmount);
      files.forEach((f) => data.append('files', f));

      const res = await api.post('/orders', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setOrderId(res.data.order._id);
      if (res.data.clientSecret) {
        setClientSecret(res.data.clientSecret);
        setStep(3);
      } else {
        toast.success('Order placed successfully!');
        navigate('/portal');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = () => {
    toast.success('Payment confirmed! Your order is now active.');
    navigate('/portal');
  };

  const steps = ['Service Type', 'Project Details', 'Review & Pay'];

  return (
    <>
      <Helmet><title>New Job Order — rOKIt</title></Helmet>
      <div className="font-body text-paper py-16 px-gutter max-w-3xl mx-auto space-y-10">
        <div className="border-b border-paper/15 pb-8">
          <Link to="/portal" className="action-link min-h-11 text-signal hover:text-paper mb-6">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to Client Portal
          </Link>
          <p className="section-label">Direct Production Order</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl text-paper">New Job Order.</h1>
          <p className="mt-3 text-sm text-neutral leading-relaxed">
            Provide your production specifications and reference files to initiate a direct job order.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 border border-paper/15 bg-surface">
          {steps.map((label, i) => {
            const active = step === i + 1;
            const done = step > i + 1;
            return (
              <div
                key={label}
                className={`px-4 py-4 border-r last:border-r-0 border-paper/15 ${
                  active ? 'border-b-2 border-b-signal bg-night' : ''
                }`}
              >
                <span className={`text-xs uppercase ${active || done ? 'text-signal' : 'text-neutral'}`}>
                  0{i + 1}
                </span>
                <p className={`mt-1 text-xs uppercase tracking-wider ${active ? 'text-paper' : 'text-neutral'}`}>
                  {label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="border border-paper/15 bg-surface p-6 md:p-8 space-y-6">
            <label className="form-field">
              <span>Service Type *</span>
              <select
                name="serviceType"
                value={form.serviceType}
                onChange={handleChange}
                className="min-h-12 w-full border border-paper/25 bg-night px-3.5 py-3 text-xs text-paper focus:border-signal focus:outline-none"
              >
                <option value="">Select a service…</option>
                {serviceTypes.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleNext}
              className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper"
            >
              Continue <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="border border-paper/15 bg-surface p-6 md:p-8 space-y-6">
            <label className="form-field">
              <span>Project Description *</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe what you need produced in detail…"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="form-field">
                <span>Width (cm)</span>
                <input name="width" value={form.specs.width} onChange={handleSpec} placeholder="e.g. 300" />
              </label>
              <label className="form-field">
                <span>Height (cm)</span>
                <input name="height" value={form.specs.height} onChange={handleSpec} placeholder="e.g. 200" />
              </label>
              <label className="form-field">
                <span>Quantity</span>
                <input name="quantity" value={form.specs.quantity} onChange={handleSpec} placeholder="e.g. 10" />
              </label>
              <label className="form-field">
                <span>Material</span>
                <input name="material" value={form.specs.material} onChange={handleSpec} placeholder="e.g. Vinyl, Canvas, 350gsm" />
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase text-neutral block">Reference Files (optional)</span>
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                onChange={(e) => setFiles(Array.from(e.target.files || []))}
                className="block w-full border border-dashed border-paper/25 p-4 text-xs text-neutral file:mr-4 file:border-0 file:bg-signal file:px-4 file:py-2 file:text-xs file:font-semibold file:text-night"
              />
              <p className="text-xs text-neutral">Upload logos, artwork, or PDF briefs (max 10 MB each).</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="form-field">
                <span>Deposit Amount (₦)</span>
                <input name="depositAmount" value={form.depositAmount} onChange={handleChange} placeholder="Leave blank if unknown" />
              </label>
              <label className="form-field">
                <span>Estimated Total (₦)</span>
                <input name="totalAmount" value={form.totalAmount} onChange={handleChange} placeholder="Leave blank if unknown" />
              </label>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="action-link min-h-12 border border-paper/30 px-6 text-paper hover:border-signal hover:text-signal"
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper"
              >
                Review Order <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3a: Review */}
        {step === 3 && !clientSecret && (
          <div className="border border-paper/15 bg-surface p-6 md:p-8 space-y-6">
            <div className="border-l-2 border-signal pl-5 space-y-3">
              <h2 className="font-display text-2xl text-paper">Order Summary</h2>
              <div className="text-sm space-y-2 text-paper/80">
                <p><span className="text-neutral uppercase text-xs mr-2">Service:</span> {serviceTypes.find((s) => s.value === form.serviceType)?.label}</p>
                <p><span className="text-neutral uppercase text-xs mr-2">Description:</span> {form.description}</p>
                {form.specs.width && <p><span className="text-neutral uppercase text-xs mr-2">Dimensions:</span> {form.specs.width}cm × {form.specs.height}cm</p>}
                {form.specs.quantity && <p><span className="text-neutral uppercase text-xs mr-2">Quantity:</span> {form.specs.quantity}</p>}
                {form.specs.material && <p><span className="text-neutral uppercase text-xs mr-2">Material:</span> {form.specs.material}</p>}
                {form.depositAmount && <p><span className="text-neutral uppercase text-xs mr-2">Deposit:</span> ₦{Number(form.depositAmount).toLocaleString()}</p>}
                {form.totalAmount && <p><span className="text-neutral uppercase text-xs mr-2">Estimated Total:</span> ₦{Number(form.totalAmount).toLocaleString()}</p>}
                {files.length > 0 && <p><span className="text-neutral uppercase text-xs mr-2">Files:</span> {files.map((f) => f.name).join(', ')}</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="action-link min-h-12 border border-paper/30 px-6 text-paper hover:border-signal hover:text-signal"
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </button>
              <button
                type="button"
                onClick={handleSubmitOrder}
                disabled={submitting}
                className="action-link min-h-12 bg-signal px-7 font-semibold text-night hover:bg-paper disabled:opacity-50"
              >
                {submitting ? 'Submitting…' : form.depositAmount ? 'Submit & Pay Deposit' : 'Submit Order'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3b: Stripe Payment */}
        {step === 3 && clientSecret && (
          <div className="border border-paper/15 bg-surface p-6 md:p-8 space-y-5">
            <h2 className="font-display text-2xl text-paper">Pay Deposit</h2>
            <p className="text-sm text-neutral">Complete the payment below to confirm your production order.</p>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <PaymentStep clientSecret={clientSecret} onSuccess={handlePaymentSuccess} />
            </Elements>
          </div>
        )}
      </div>
    </>
  );
}
