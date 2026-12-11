import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Check, Shield, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

export default function PortalProfile() {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    organisation: '',
    jobTitle: '',
    billingAddress: {
      street: '',
      city: '',
      country: '',
    },
    notificationPrefs: {
      emailUpdates: true,
      orderAlerts: true,
    },
    role: 'customer',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/auth/profile', { signal: controller.signal })
      .then((res) => {
        const data = res.data || {};
        setProfile({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          organisation: data.organisation || '',
          jobTitle: data.jobTitle || '',
          billingAddress: {
            street: data.billingAddress?.street || '',
            city: data.billingAddress?.city || '',
            country: data.billingAddress?.country || '',
          },
          notificationPrefs: {
            emailUpdates: data.notificationPrefs?.emailUpdates ?? true,
            orderAlerts: data.notificationPrefs?.orderAlerts ?? true,
          },
          role: data.role || 'customer',
        });
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) {
      toast.error('Full name is required.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', {
        name: profile.name,
        phone: profile.phone,
        organisation: profile.organisation,
        jobTitle: profile.jobTitle,
        billingAddress: profile.billingAddress,
        notificationPrefs: profile.notificationPrefs,
      });
      updateUser(res.data);
      toast.success('Profile updated across your rOKIt account.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error('Please fill in your current and new password.');
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      await api.put('/auth/profile', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update password.');
    } finally {
      setSavingPwd(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-night flex items-center justify-center font-body text-paper">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Profile &amp; Account Settings — rOKIt</title>
        <meta name="description" content="Manage your rOKIt profile, organisation details, billing address, notifications, and password." />
      </Helmet>

      <div className="font-body text-paper py-16 px-gutter max-w-site mx-auto space-y-12">
        {/* Header */}
        <div className="border-b border-paper/15 pb-8">
          <Link
            to="/portal"
            className="action-link min-h-11 text-signal hover:text-paper mb-6"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to Client Portal
          </Link>
          <p className="section-label">rOKIt Identity · Federated Account</p>
          <h1 className="mt-4 font-display text-4xl md:text-5xl text-paper">
            Profile &amp; Settings.
          </h1>
          <p className="mt-3 max-w-[60ch] text-sm text-neutral leading-relaxed">
            Your rOKIt account works across rokitonline.com, client portal workflows, and connected rOKIt apps.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Primary Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-8 border border-paper/15 bg-surface p-6 md:p-8 space-y-8"
          >
            <div className="flex items-center justify-between border-b border-paper/15 pb-4">
              <div className="flex items-center gap-3">
                <UserIcon className="size-4 text-signal" aria-hidden="true" />
                <h2 className="font-display text-2xl text-paper">Account Details</h2>
              </div>
              <span className="border border-paper/20 px-2.5 py-1 text-[10px] uppercase text-signal">
                {profile.role}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <label className="form-field">
                <span>Full Name *</span>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                  placeholder="Your full name"
                />
              </label>

              <label className="form-field">
                <span>Email Address</span>
                <input
                  value={profile.email}
                  readOnly
                  className="opacity-65 cursor-not-allowed"
                />
              </label>

              <label className="form-field">
                <span>Organisation</span>
                <input
                  value={profile.organisation}
                  onChange={(e) => setProfile({ ...profile, organisation: e.target.value })}
                  placeholder="Company, NGO, or team"
                />
              </label>

              <label className="form-field">
                <span>Job Title / Role</span>
                <input
                  value={profile.jobTitle}
                  onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })}
                  placeholder="e.g. Marketing Director"
                />
              </label>

              <label className="form-field md:col-span-2">
                <span>Phone Number</span>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="+234..."
                />
              </label>
            </div>

            {/* Billing Address */}
            <div className="border-t border-paper/15 pt-6 space-y-5">
              <p className="section-label">Billing &amp; Delivery Address</p>
              <div className="grid gap-6 md:grid-cols-2">
                <label className="form-field md:col-span-2">
                  <span>Street Address</span>
                  <input
                    value={profile.billingAddress.street}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        billingAddress: { ...profile.billingAddress, street: e.target.value },
                      })
                    }
                    placeholder="Street, suite, or building"
                  />
                </label>

                <label className="form-field">
                  <span>City</span>
                  <input
                    value={profile.billingAddress.city}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        billingAddress: { ...profile.billingAddress, city: e.target.value },
                      })
                    }
                    placeholder="e.g. Lagos, Port Harcourt, London"
                  />
                </label>

                <label className="form-field">
                  <span>Country</span>
                  <input
                    value={profile.billingAddress.country}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        billingAddress: { ...profile.billingAddress, country: e.target.value },
                      })
                    }
                    placeholder="e.g. Nigeria, United Kingdom"
                  />
                </label>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="border-t border-paper/15 pt-6 space-y-4">
              <p className="section-label">Notification Preferences</p>
              <label className="flex items-start gap-3 text-sm text-paper/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.notificationPrefs.orderAlerts}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      notificationPrefs: {
                        ...profile.notificationPrefs,
                        orderAlerts: e.target.checked,
                      },
                    })
                  }
                  className="mt-1 size-4 accent-signal"
                />
                <span>
                  <strong className="block font-medium text-paper">Order &amp; Quote Alerts</strong>
                  <span className="text-xs text-neutral">Receive email updates when quotes are priced or order stages progress.</span>
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm text-paper/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.notificationPrefs.emailUpdates}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      notificationPrefs: {
                        ...profile.notificationPrefs,
                        emailUpdates: e.target.checked,
                      },
                    })
                  }
                  className="mt-1 size-4 accent-signal"
                />
                <span>
                  <strong className="block font-medium text-paper">rOKIt Ideas &amp; Studio Updates</strong>
                  <span className="text-xs text-neutral">Occasional notes on new tools, case studies, and frameworks.</span>
                </span>
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="action-link min-h-12 bg-signal px-8 font-semibold text-night hover:bg-paper disabled:opacity-50"
              >
                <Check className="size-4" aria-hidden="true" />
                {saving ? 'Saving changes…' : 'Save Profile'}
              </button>
            </div>
          </form>

          {/* Security / Password Card */}
          <form
            onSubmit={handleSavePassword}
            className="lg:col-span-4 border border-paper/15 bg-surface p-6 md:p-8 space-y-6 self-start"
          >
            <div className="flex items-center gap-3 border-b border-paper/15 pb-4">
              <Shield className="size-4 text-signal" aria-hidden="true" />
              <h2 className="font-display text-2xl text-paper">Security</h2>
            </div>

            <p className="text-xs leading-relaxed text-neutral">
              Update your password. Multi-factor email verification remains active for all sign-ins across rOKIt properties.
            </p>

            <label className="form-field">
              <span>Current Password</span>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </label>

            <label className="form-field">
              <span>New Password (min 8 chars)</span>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                autoComplete="new-password"
                placeholder="••••••••"
              />
            </label>

            <label className="form-field">
              <span>Confirm New Password</span>
              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                autoComplete="new-password"
                placeholder="••••••••"
              />
            </label>

            <button
              type="submit"
              disabled={savingPwd}
              className="action-link min-h-12 w-full border border-paper/30 px-6 text-paper hover:border-signal hover:text-signal disabled:opacity-50"
            >
              {savingPwd ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
