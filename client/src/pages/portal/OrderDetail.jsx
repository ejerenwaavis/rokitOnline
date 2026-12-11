import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, CheckCircle, Clock, AlertCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

function NegotiateModal({ order, userEmail, onClose, onNegotiated }) {
  const [form, setForm] = useState({ counterOffer: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.counterOffer || isNaN(form.counterOffer) || Number(form.counterOffer) <= 0) {
      toast.error('Please enter a valid counter-offer amount.');
      return;
    }
    if (!form.message.trim()) {
      toast.error('Please explain your counter-offer.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/orders/${order._id}/counter-offer`, {
        counterAmount: Number(form.counterOffer),
        message: form.message,
      });
      await api.post('/contact', {
        name: order.customer?.name || 'Customer',
        email: userEmail,
        phone: order.customer?.phone || '',
        subject: `Price Negotiation – Order #${order._id.slice(-6).toUpperCase()}`,
        message:
          `Order: #${order._id}\n` +
          `Service: ${order.serviceType}\n` +
          `Quoted Price: ₦${Number(order.quotedPrice).toLocaleString()}\n` +
          `Counter-Offer: ₦${Number(form.counterOffer).toLocaleString()}\n\n` +
          form.message,
      });
      onNegotiated(res.data);
      toast.success('Counter-offer sent! We will review and get back to you.');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={onClose}>
      <div className="w-full max-w-md border border-paper/20 bg-surface text-paper" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-paper/15 bg-night px-6 py-4">
          <div>
            <h2 className="font-display text-xl text-paper">Negotiate Price</h2>
            <p className="text-xs text-neutral mt-0.5">
              Order #{order._id.slice(-6).toUpperCase()} · {order.serviceType?.replace(/-/g, ' ')}
            </p>
          </div>
          <button onClick={onClose} className="text-neutral hover:text-signal"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <label className="form-field">
              <span>Your Email</span>
              <input value={userEmail} readOnly className="opacity-65 cursor-not-allowed" />
            </label>
            <label className="form-field">
              <span>Quoted Price</span>
              <input value={`₦${Number(order.quotedPrice).toLocaleString()}`} readOnly className="text-signal cursor-not-allowed" />
            </label>
          </div>

          <label className="form-field">
            <span>Your Counter-Offer (₦) *</span>
            <input
              type="number"
              value={form.counterOffer}
              onChange={(e) => setForm((p) => ({ ...p, counterOffer: e.target.value }))}
              placeholder="e.g. 15000"
              min="1"
              required
            />
          </label>

          <label className="form-field">
            <span>Reason / Explanation *</span>
            <textarea
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              rows={4}
              placeholder="Explain your counter-offer — budget constraints or scope clarifications…"
              required
            />
          </label>

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={submitting} className="action-link min-h-12 flex-1 bg-signal px-5 font-semibold text-night hover:bg-paper disabled:opacity-50">
              {submitting ? 'Sending…' : 'Send Counter-Offer'}
            </button>
            <button type="button" onClick={onClose} className="action-link min-h-12 border border-paper/25 px-5 text-paper hover:border-signal hover:text-signal">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const [negotiating, setNegotiating] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(`/orders/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.data && typeof res.data === 'object' && res.data._id) setOrder(res.data);
        else setError('Failed to load order. Please try again.');
      })
      .catch((err) => {
        if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError' || err.name === 'AbortError') return;
        const status = err.response?.status;
        if (status === 403) setError('You do not have permission to view this order.');
        else if (status === 404) setError('Order not found.');
        else setError('Failed to load order. Please try again.');
      });
    return () => controller.abort();
  }, [id]);

  const handleAcceptPrice = async () => {
    if (!window.confirm(`Accept quoted price of ₦${Number(order.quotedPrice).toLocaleString()}?`)) return;
    setAccepting(true);
    try {
      const res = await api.post(`/orders/${id}/accept-price`);
      setOrder(res.data);
      toast.success('Price accepted! Our team will proceed with your order.');
    } catch {
      toast.error('Failed to accept price. Please try again.');
    } finally {
      setAccepting(false);
    }
  };

  if (error) {
    return (
      <div className="py-24 px-gutter max-w-2xl mx-auto text-center text-paper">
        <AlertCircle className="mx-auto mb-4 text-signal" size={40} />
        <p className="text-neutral mb-6">{error}</p>
        <Link to="/portal" className="action-link min-h-12 bg-signal px-6 font-semibold text-night hover:bg-paper">
          Back to Client Portal
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <Helmet><title>Order #{order._id.slice(-6).toUpperCase()} — rOKIt</title></Helmet>
      <div className="font-body text-paper py-16 px-gutter max-w-4xl mx-auto space-y-10">
        <div className="border-b border-paper/15 pb-8">
          <Link to="/portal" className="action-link min-h-11 text-signal hover:text-paper mb-6">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to Client Portal
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="section-label">Job Order</p>
              <h1 className="mt-3 font-display text-4xl md:text-5xl text-paper">
                Order #{order._id.slice(-6).toUpperCase()}
              </h1>
              <p className="mt-2 text-sm capitalize text-neutral">{order.serviceType?.replace(/-/g, ' ')}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>
        </div>

        {/* Price Quote Banner */}
        {order.priceStatus === 'quoted' && (
          <div className="border border-signal/40 border-l-2 border-l-signal bg-surface p-6 flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="font-display text-2xl text-paper">Price Quote Ready</p>
              <p className="text-sm text-paper/80 mt-1">
                Quoted amount: <span className="text-signal font-semibold text-lg">₦{Number(order.quotedPrice).toLocaleString()}</span>
              </p>
              {order.adminNotes && <p className="text-xs text-neutral mt-2 italic">"{order.adminNotes}"</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleAcceptPrice} disabled={accepting} className="action-link min-h-12 bg-signal px-6 font-semibold text-night hover:bg-paper">
                {accepting ? 'Processing…' : 'Accept Price'}
              </button>
              <button onClick={() => setNegotiating(true)} className="action-link min-h-12 border border-paper/30 px-6 text-paper hover:border-signal hover:text-signal">
                Negotiate
              </button>
            </div>
          </div>
        )}

        {order.priceStatus === 'negotiating' && (
          <div className="border-l-2 border-signal bg-surface p-6">
            <p className="font-display text-xl text-paper">Counter-Offer Sent</p>
            <p className="text-sm text-neutral mt-1">
              Your counter-offer of <span className="text-paper">₦{Number(order.customerBudget).toLocaleString()}</span> has been received. Our team will review and respond.
            </p>
          </div>
        )}

        {order.priceStatus === 'accepted' && (
          <div className="border-l-2 border-rokit-green bg-surface p-5">
            <p className="text-sm text-paper">
              Price accepted — <span className="text-signal">₦{Number(order.totalAmount || order.quotedPrice).toLocaleString()}</span>. Our team is now processing your order.
            </p>
          </div>
        )}

        {/* Details */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="border border-paper/15 bg-surface p-6">
            <p className="text-xs uppercase text-neutral mb-2">Description</p>
            <p className="text-sm leading-relaxed text-paper/85 whitespace-pre-line">{order.description}</p>
          </div>
          <div className="border border-paper/15 bg-surface p-6 space-y-2.5 text-sm">
            {order.specs?.width && <p><span className="text-neutral text-xs uppercase mr-2">Size:</span> {order.specs.width}cm × {order.specs.height}cm</p>}
            {order.specs?.quantity && <p><span className="text-neutral text-xs uppercase mr-2">Qty:</span> {order.specs.quantity}</p>}
            {order.specs?.material && <p><span className="text-neutral text-xs uppercase mr-2">Material:</span> {order.specs.material}</p>}
            {order.depositAmount > 0 && <p><span className="text-neutral text-xs uppercase mr-2">Deposit:</span> ₦{Number(order.depositAmount).toLocaleString()}</p>}
            {order.totalAmount > 0 && <p><span className="text-neutral text-xs uppercase mr-2">Total:</span> ₦{Number(order.totalAmount).toLocaleString()}</p>}
            <p className="flex items-center gap-2">
              <span className="text-neutral text-xs uppercase">Payment:</span>
              <StatusBadge status={order.paymentStatus} />
            </p>
          </div>
        </div>

        {/* Timeline */}
        {order.timeline?.length > 0 && (
          <div className="border border-paper/15 bg-surface p-6 md:p-8">
            <h2 className="font-display text-2xl text-paper mb-6">Order Timeline</h2>
            <div className="relative border-l border-paper/20 pl-6 space-y-6">
              {order.timeline.map((entry, i) => {
                const isLast = i === order.timeline.length - 1;
                const TimeIcon = isLast ? CheckCircle : Clock;
                return (
                  <div key={i} className="relative">
                    <div className={`absolute -left-[1.85rem] top-0.5 size-5 flex items-center justify-center ${isLast ? 'bg-signal text-night' : 'bg-night border border-paper/25 text-neutral'}`}>
                      <TimeIcon size={12} />
                    </div>
                    <p className="text-sm capitalize text-paper">{entry.status?.replace(/-/g, ' ')}</p>
                    {entry.note && <p className="text-xs text-neutral mt-1">{entry.note}</p>}
                    <p className="text-[11px] text-neutral/70 mt-1">{new Date(entry.date).toLocaleString('en-NG')}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {negotiating && (
        <NegotiateModal
          order={order}
          userEmail={user?.email || order.customer?.email || ''}
          onClose={() => setNegotiating(false)}
          onNegotiated={(updated) => setOrder(updated)}
        />
      )}
    </>
  );
}
