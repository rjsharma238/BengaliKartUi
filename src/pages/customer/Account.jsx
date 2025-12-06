import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { IN_STATES, PINCODE_REGEX } from '../../utils/constants';
import { validatePhone } from '../../utils/helpers';
import { User, ShoppingCart, Heart, MapPin, Wallet, LogOut, ChevronRight, Plus, Edit3, Trash2, Save } from 'lucide-react';

const SectionLink = ({ to, active, icon: Icon, label }) => (
  <Link
    to={to}
    className={`flex items-center justify-between p-4 rounded-lg transition-colors border ${active ? 'bg-blue-50 border-blue-200' : 'bg-white hover:bg-gray-50 border-gray-200'
      }`}
  >
    <div className="flex items-center gap-3">
      <Icon className={`h-5 w-5 ${active ? 'text-blue-600' : 'text-gray-500'}`} />
      <span className={`text-base font-medium ${active ? 'text-blue-700' : 'text-gray-800'}`}>{label}</span>
    </div>
    <ChevronRight className="h-4 w-4 text-gray-400" />
  </Link>
);

/* Profile form */
const ProfilePanel = ({ user, onSave, saving }) => {
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: user?.avatar || '',
  });

  useEffect(() => {
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
      avatar: user?.avatar || '',
    });
  }, [user?._id]);

  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Profile</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            value={form.name}
            onChange={e => update('name', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            value={form.phone}
            onChange={e => update('phone', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="10-15 digits"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
          <input
            value={form.avatar}
            onChange={e => update('avatar', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={() => onSave(form)}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg font-semibold"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

/* Addresses form */
const AddressesPanel = ({ user, onSave, saving }) => {
  const [list, setList] = useState(() => Array.isArray(user?.addresses) ? user.addresses : []);
  const [editingIndex, setEditingIndex] = useState(-1);
  const [draft, setDraft] = useState({
    label: '',
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    isDefault: false,
  });

  useEffect(() => {
    setList(Array.isArray(user?.addresses) ? user.addresses : []);
    setEditingIndex(-1);
  }, [user?._id]);

  const startAdd = () => {
    setDraft({
      label: '',
      fullName: user?.name || '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      phone: user?.phone || '',
      isDefault: list.length === 0,
    });
    setEditingIndex(list.length);
  };

  const startEdit = (i) => {
    setDraft({ ...(list[i] || {}) });
    setEditingIndex(i);
  };

  const remove = (i) => {
    const next = list.filter((_, idx) => idx !== i);
    // Ensure one default remains
    if (!next.some(a => a.isDefault) && next.length > 0) next[0].isDefault = true;
    setList(next);
  };

  const updateDraft = (k, v) => setDraft(prev => ({ ...prev, [k]: v }));

  const saveDraft = () => {
    // Basic validations
    const pin = String(draft.pincode || '').trim();
    const ph = String(draft.phone || '').trim();
    if (pin && !PINCODE_REGEX.test(pin)) {
      alert('Please enter a valid 6-digit PIN code');
      return;
    }
    if (ph && !validatePhone(ph)) {
      alert('Please enter a valid phone number');
      return;
    }
    if (draft.state && !IN_STATES.includes(draft.state)) {
      alert('Please select a valid state');
      return;
    }

    const next = [...list];
    // If marking default, unset others
    if (draft.isDefault) {
      for (const a of next) a.isDefault = false;
    }
    if (editingIndex >= 0 && editingIndex < next.length) {
      next[editingIndex] = { ...draft };
    } else {
      next.push({ ...draft });
    }
    setList(next);
    setEditingIndex(-1);
  };

  const persist = () => onSave({ addresses: list });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Addresses</h2>
        <button
          onClick={startAdd}
          className="inline-flex items-center gap-2 bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg"
        >
          <Plus className="h-4 w-4" /> Add Address
        </button>
      </div>

      <div className="space-y-4">
        {list.map((a, i) => (
          <div key={i} className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{a.label || 'Address'}</div>
                <div className="text-sm text-gray-700">{a.fullName}</div>
                <div className="text-sm text-gray-700">{a.addressLine1}</div>
                {a.addressLine2 ? <div className="text-sm text-gray-700">{a.addressLine2}</div> : null}
                <div className="text-sm text-gray-700">{a.city}, {a.state} {a.pincode}</div>
                <div className="text-sm text-gray-700">Phone: {a.phone}</div>
                {a.isDefault && <span className="inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded bg-green-100 text-green-700">Default</span>}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => startEdit(i)} className="p-2 rounded hover:bg-gray-100">
                  <Edit3 className="h-4 w-4 text-indigo-600" />
                </button>
                <button onClick={() => remove(i)} className="p-2 rounded hover:bg-gray-100">
                  <Trash2 className="h-4 w-4 text-red-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="text-gray-500">No addresses yet.</div>}
      </div>

      {editingIndex >= 0 && (
        <div className="mt-6 border rounded-lg p-4 bg-gray-50">
          <h3 className="font-semibold mb-3">{editingIndex < list.length ? 'Edit Address' : 'New Address'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input className="border rounded px-3 py-2" placeholder="Label (Home/Office)" value={draft.label} onChange={e => updateDraft('label', e.target.value)} />
            <input className="border rounded px-3 py-2" placeholder="Full Name" value={draft.fullName} onChange={e => updateDraft('fullName', e.target.value)} />
            <input className="border rounded px-3 py-2 md:col-span-2" placeholder="Address Line 1" value={draft.addressLine1} onChange={e => updateDraft('addressLine1', e.target.value)} />
            <input className="border rounded px-3 py-2 md:col-span-2" placeholder="Address Line 2" value={draft.addressLine2 || ''} onChange={e => updateDraft('addressLine2', e.target.value)} />
            <input className="border rounded px-3 py-2" placeholder="City" value={draft.city} onChange={e => updateDraft('city', e.target.value)} />
            <select className="border rounded px-3 py-2" value={draft.state} onChange={e => updateDraft('state', e.target.value)}>
              <option value="">Select State</option>
              {IN_STATES.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <input className="border rounded px-3 py-2" placeholder="PIN Code" value={draft.pincode} onChange={e => updateDraft('pincode', e.target.value)} />
            <input className="border rounded px-3 py-2" placeholder="Phone" value={draft.phone} onChange={e => updateDraft('phone', e.target.value)} />
            <label className="inline-flex items-center gap-2 mt-2">
              <input type="checkbox" checked={!!draft.isDefault} onChange={e => updateDraft('isDefault', e.target.checked)} />
              <span className="text-sm">Set as default</span>
            </label>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={saveDraft} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
              <Save className="h-4 w-4" /> Save Address
            </button>
            <button onClick={() => setEditingIndex(-1)} className="px-4 py-2 rounded-lg border">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6">
        <button
          onClick={persist}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-gray-800 hover:bg-black disabled:opacity-50 text-white px-5 py-2 rounded-lg font-semibold"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save All'}
        </button>
      </div>
    </div>
  );
};

/* Wallet/payment placeholder (no backend schema for cards yet) */
const WalletPanel = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-2">Payment & Wallet</h2>
      <p className="text-gray-600">
        Saved payment methods are not configured yet. You can proceed to checkout and use Razorpay for payments.
      </p>
      <div className="mt-4">
        <Link to="/my-orders" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold">
          View My Orders
        </Link>
      </div>
    </div>
  );
};

const AccountPage = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const contentRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const savingKey = useState(false);
  const [saving, setSaving] = savingKey;

  const path = location.pathname.toLowerCase();
  const section = useMemo(() => {
    if (path.includes('/account/addresses')) return 'addresses';
    if (path.includes('/account/wallet')) return 'wallet';
    if (path.includes('/account/profile')) return 'profile';
    // default section
    return 'root';
  }, [path]);

  const saveProfile = async (payload) => {
    setSaving(true);
    try {
      const res = await updateProfile(payload);
      if (!res?.success) {
        // no toast lib imported here; rely on UI feedback
      }
    } finally {
      setSaving(false);
    }
  };

  // On mobile, when a subsection is selected, scroll to the content automatically
  useEffect(() => {
    if (section !== 'root' && contentRef.current) {
      try {
        contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (_) {}
    }
  }, [section]);

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Menu */}
          <div className="space-y-3">
            <div className="bg-white rounded-lg shadow-sm p-6 flex items-center gap-4 border border-gray-200">
              <div className="w-14 h-14 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xl font-bold">
                {user?.name?.charAt(0).toUpperCase() || <User />}
              </div>
              <div>
                <p className="text-xs text-gray-500">Hello,</p>
                <h1 className="text-lg font-bold text-gray-900">{user?.name || 'BengaliKart User'}</h1>
              </div>
            </div>

            <div className="space-y-2">
              <SectionLink to="/account/profile" active={section === 'profile'} icon={User} label="My Profile" />
              <SectionLink to="/my-orders" active={false} icon={ShoppingCart} label="My Orders" />
              <SectionLink to="/wishlist" active={false} icon={Heart} label="My Wishlist" />
              <SectionLink to="/account/addresses" active={section === 'addresses'} icon={MapPin} label="My Addresses" />
              <SectionLink to="/account/wallet" active={section === 'wallet'} icon={Wallet} label="My Wallet" />
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-3 bg-white rounded-lg shadow-sm p-4 text-lg font-bold text-red-500 hover:bg-red-50 transition-colors border border-gray-200"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>

          {/* Right: Content */}
          <div className="lg:col-span-2 space-y-6" ref={contentRef}>
            {section === 'root' && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Account Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SectionLink to="/account/profile" active={false} icon={User} label="Update Profile" />
                  <SectionLink to="/account/addresses" active={false} icon={MapPin} label="Manage Addresses" />
                  <SectionLink to="/my-orders" active={false} icon={ShoppingCart} label="Track Orders" />
                  <SectionLink to="/wishlist" active={false} icon={Heart} label="View Wishlist" />
                </div>
              </div>
            )}
            {section === 'profile' && (
              <ProfilePanel user={user} onSave={saveProfile} saving={saving} />
            )}
            {section === 'addresses' && (
              <AddressesPanel user={user} onSave={saveProfile} saving={saving} />
            )}
            {section === 'wallet' && <WalletPanel />}
          </div>
        </div>

        {/* Help Section */}
        <div className="max-w-5xl mx-auto text-center mt-12 text-gray-500">
          <p className="font-semibold">Need Help?</p>
          <div className="mt-2 space-x-6">
            <Link to="/contact-us" className="hover:underline">Contact Us</Link>
            <Link to="/faq" className="hover:underline">FAQs</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;