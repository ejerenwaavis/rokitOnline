import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const designTypes = [
  { value: 'logo', label: 'Logo Design' },
  { value: 'flyer', label: 'Flyer / Poster' },
  { value: 'banner', label: 'Banner' },
  { value: 'brochure', label: 'Brochure' },
  { value: 'social-media', label: 'Social Media Design' },
  { value: 'business-card', label: 'Business Card' },
  { value: 'packaging', label: 'Packaging Design' },
  { value: 'other', label: 'Other' },
];

export default function NewDesign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ designType: '', brief: '', colorPrefs: '', deadline: '' });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.designType || !form.brief) {
      toast.error('Please select a design type and provide a brief.');
      return;
    }
    setSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) data.append(k, v); });
      files.forEach((f) => data.append('referenceFiles', f));
      await api.post('/designs', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Design brief submitted!');
      navigate('/portal');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet><title>Submit Design Brief — rOKIt</title></Helmet>
      <div className="font-body text-paper py-16 px-gutter max-w-3xl mx-auto space-y-10">
        <div className="border-b border-paper/15 pb-8">
          <Link to="/portal" className="action-link min-h-11 text-signal hover:text-paper mb-6">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to Client Portal
          </Link>
          <p className="section-label">Creative Brief</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl text-paper">Submit Design Brief.</h1>
          <p className="mt-3 text-sm text-neutral leading-relaxed">
            Share your direction, brand context, and target deadline so our design team can begin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 border border-paper/15 bg-surface p-6 md:p-8">
          <label className="form-field">
            <span>Design Type *</span>
            <select
              name="designType"
              value={form.designType}
              onChange={handleChange}
              required
              className="min-h-12 w-full border border-paper/25 bg-night px-3.5 py-3 text-xs text-paper focus:border-signal focus:outline-none"
            >
              <option value="">Select design type…</option>
              {designTypes.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Design Brief *</span>
            <textarea
              name="brief"
              value={form.brief}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Describe what you need — include your brand name, target audience, key messages, and preferences…"
            />
          </label>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="form-field">
              <span>Colour Preferences</span>
              <input
                name="colorPrefs"
                value={form.colorPrefs}
                onChange={handleChange}
                placeholder="e.g. Deep night & signal orange"
              />
            </label>

            <label className="form-field">
              <span>Target Deadline</span>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
              />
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
            <p className="text-xs text-neutral">Upload logos, inspiration images, or PDF briefs.</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="action-link min-h-12 bg-signal px-8 font-semibold text-night hover:bg-paper disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit Design Brief'} <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </>
  );
}
