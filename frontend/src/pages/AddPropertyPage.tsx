import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { userListingsAPI } from '../services/api';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import { MapPin, DollarSign, Phone, Home, Building2, BedDouble, Bath, Maximize, Link as LinkIcon } from 'lucide-react';

// ── Constants ─────────────────────────────────────────────────────────────────

// ✅ Degmooyinka Muqdisho (14 Districts)
const MOGADISHU_DISTRICTS = [
  'Hamar Weyne',
  'Hamar Jajab',
  'Warta Nabada',
  'Dharkenley',
  'Karaan',
  'Yaaqshiid',
  'Hodan',
  'Howlwadaag',
  'Waberi',
  'Bondhere',
  'Shangaani',
  'Cabdicasiis',
  'Dayniile',
  'Kahda'
];

const PROPERTY_TYPES = ['House', 'Apartment', 'Office', 'Villa', 'Land', 'Shop'];
const AVAILABILITY_OPTIONS = ['rent', 'buy'];
const AMENITIES_LIST = [
  'Parking', 'Swimming Pool', 'Gym', 'Security', 'Power Backup',
  'Lift', 'Garden', 'Club House', 'CCTV', 'Intercom',
  'Rain Water Harvesting', 'Gated Community', 'Children Play Area',
  'Jogging Track', 'Basketball Court', 'Generator', 'Water Tank',
  ' Mosque Nearby', 'Market Nearby', 'School Nearby'
];

// ── Types ─────────────────────────────────────────────────────────────────────

interface FormState {
  title: string;
  type: string;
  availability: string;
  district: string;
  street: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  description: string;
  phone: string;
  googleMapLink: string;
}

// ── Component ─────────────────────────────────────────────────────────────────

const AddPropertyPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, token } = useAuth();

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Fadlan gal si aad guri u gasho');
      navigate('/signin', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const [form, setForm] = useState<FormState>({
    title: '',
    type: 'House',
    availability: 'rent',
    district: '',
    street: '',
    price: '',
    beds: '',
    baths: '',
    sqft: '',
    description: '',
    phone: '',
    googleMapLink: '',
  });

  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Handlers ──────────────────────────────────────────────

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 4 - images.length;
    if (remaining <= 0) {
      toast.error('Maximum 4 images allowed');
      return;
    }
    const allowed = files.slice(0, remaining);
    const newImages = [...images, ...allowed];
    setImages(newImages);
    const newPreviews = allowed.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...newPreviews]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (images.length === 0) {
      toast.error('Fadlan soo geli ugu yaraan hal sawir');
      return;
    }

    if (!form.district) {
      toast.error('Fadlan dooro degmo');
      return;
    }

    // Combine district and street into full address
    const fullAddress = `${form.street}, ${form.district}, Muqdisho, Somalia`;

    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('type', form.type);
    fd.append('availability', form.availability);
    fd.append('location', fullAddress);
    fd.append('district', form.district);
    fd.append('price', form.price);
    fd.append('beds', form.beds);
    fd.append('baths', form.baths);
    fd.append('sqft', form.sqft);
    fd.append('description', form.description);
    fd.append('phone', form.phone);
    fd.append('googleMapLink', form.googleMapLink);
    fd.append('amenities', JSON.stringify(amenities));
    images.forEach((img) => fd.append('images', img));

    setSubmitting(true);
    try {
      await userListingsAPI.create(fd);
      setSubmitted(true);
      toast.success('Guriga waa la diray! waa la ansixin doonaa 24 saac gudahood.');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to submit listing. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Format phone as user types
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    // Remove non-digits
    value = value.replace(/\D/g, '');
    
    // Format as +252 XX XXX XXXX
    if (value.length > 0) {
      if (value.startsWith('252')) {
        value = '+' + value;
      } else if (!value.startsWith('+')) {
        value = '+252' + value;
      }
    }
    
    setForm((prev) => ({ ...prev, phone: value }));
  };

  // ── Loading / not-auth guard ───────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4]">
        <div className="w-12 h-12 border-4 border-[#D4755B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Success screen ─────────────────────────────────────────

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="font-fraunces text-3xl font-bold text-[#221410] mb-3">Guriga waa la diray!</h2>
          <p className="font-manrope text-[#6B7280] mb-8">
            Guri-gaaga waa la eegayaa. Kooxdayadu way ansixin doonaan 24-48 saac gudahood.
            Email baa laguu soo diri doonaa marka la ansixiyo.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/my-listings"
              className="bg-[#D4755B] text-white font-manrope font-semibold px-6 py-3 rounded-lg hover:bg-[#B86851] transition-colors"
            >
              Arag Guryahayga
            </Link>
            <Link
              to="/properties"
              className="border border-[#D4755B] text-[#D4755B] font-manrope font-semibold px-6 py-3 rounded-lg hover:bg-[#D4755B] hover:text-white transition-colors"
            >
              Baadh Guryo
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <h1 className="font-fraunces text-4xl font-bold text-[#221410] mb-2">
            Guri Gel (List Property)
          </h1>
          <p className="font-manrope text-[#6B7280]">
            Buuxi macluumaadka hoose. Guri-gaaga waa la eegayaa ka hor intaan la soo bandhigin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* ── Basic info ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410]">Macluumaadka Guud</h2>

            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                Cinwaanka Guriga <span className="text-red-500">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="tusaale: Villa qurux badan, Karaan"
                className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Nooca Guriga <span className="text-red-500">*</span>
                </label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B] bg-white"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Nooca <span className="text-red-500">*</span>
                </label>
                <select
                  name="availability"
                  value={form.availability}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B] bg-white"
                >
                  <option value="rent">Kiro (For Rent)</option>
                  {/* <option value="buy">Iib (For Sale)</option> */}
                </select>
              </div>
            </div>
          </section>

          {/* ── Location ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#D4755B]" />
              Goobta (Location)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Degmo <span className="text-red-500">*</span>
                </label>
                <select
                  name="district"
                  value={form.district}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B] bg-white"
                >
                  <option value="">Dooro Degmo</option>
                  {MOGADISHU_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Waddada / Xaafada <span className="text-red-500">*</span>
                </label>
                <input
                  name="street"
                  value={form.street}
                  onChange={handleChange}
                  required
                  placeholder="tusaale: Wadada KM4, Karaan"
                  className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                />
              </div>
            </div>
          </section>

          {/* ── Price & specs ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#D4755B]" />
              Qiimaha iyo Qiyaasta
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Qiimaha (USD) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="price"
                    type="number"
                    value={form.price}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="tusaale: 500"
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Bedrooms <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <BedDouble className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="beds"
                    type="number"
                    value={form.beds}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="tusaale: 3"
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Bathrooms <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Bath className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="baths"
                    type="number"
                    value={form.baths}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="tusaale: 2"
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Square Feet <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Maximize className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="sqft"
                    type="number"
                    value={form.sqft}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="tusaale: 1200"
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ── Description & contact ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6 space-y-5">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410]">Sharaxaad iyo Xiriir</h2>

            <div>
              <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                Sharaxaad <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={4}
                placeholder="Ku sharax guriga — waxyaabaha uu leeyahay, meesha uu ku yaal, iwm."
                className="w-full border border-[#E6E0DA] rounded-lg px-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handlePhoneChange}
                    required
                    placeholder="+252 61 9655335"
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-manrope text-sm font-medium text-[#374151] mb-1">
                  Google Maps Link <span className="text-[#6B7280] font-normal">(ikhtiyaar)</span>
                </label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                  <input
                    name="googleMapLink"
                    value={form.googleMapLink}
                    onChange={handleChange}
                    placeholder="https://maps.google.com/..."
                    className="w-full border border-[#E6E0DA] rounded-lg pl-10 pr-4 py-2.5 font-manrope text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-[#D4755B]/40 focus:border-[#D4755B]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ── Amenities ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] mb-4">
              Waxyaabaha uu leeyahay (Amenities)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const checked = amenities.includes(amenity);
                return (
                  <label
                    key={amenity}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors select-none ${
                      checked
                        ? 'border-[#D4755B] bg-[#D4755B]/5 text-[#D4755B]'
                        : 'border-[#E6E0DA] text-[#374151] hover:border-[#D4755B]/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity)}
                    />
                    <span
                      className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                        checked ? 'bg-[#D4755B] border-[#D4755B]' : 'border-[#D4CEC8]'
                      }`}
                    >
                      {checked && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    <span className="font-manrope text-sm">{amenity}</span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* ── Images ── */}
          <section className="bg-white border border-[#E6E0DA] rounded-2xl p-6">
            <h2 className="font-fraunces text-xl font-semibold text-[#221410] mb-1">
              Sawirrada <span className="text-red-500">*</span>
            </h2>
            <p className="font-manrope text-sm text-[#6B7280] mb-4">
              Soo geli ugu badnaan 4 sawir (JPG, PNG). Sawirka koowaad wuxuu noqon doonaa cover-ka.
            </p>

            {/* Previews */}
            {previews.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {previews.map((src, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden aspect-square border border-[#E6E0DA]">
                    <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-[#D4755B] text-white font-manrope text-xs px-2 py-0.5 rounded">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Upload button */}
            {images.length < 4 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 border-2 border-dashed border-[#D4755B]/40 rounded-lg px-6 py-4 text-[#D4755B] font-manrope text-sm hover:border-[#D4755B] hover:bg-[#D4755B]/5 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Sawirrada ({images.length}/4)
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={handleImageChange}
            />
          </section>

          {/* ── Approval notice ── */}
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-manrope text-sm text-amber-800">
              Guri-gaaga waa la eegayaa ka hor intaan la soo bandhigin. Tani waxay ka caawinaysaa in
              platform-ku ahaado mid ammaan ah oo la isku halleyn karo. Email baa laguu soo diri doonaa
              marka la ansixiyo.
            </p>
          </div>

          {/* ── Submit ── */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#D4755B] text-white font-manrope font-semibold text-base py-3.5 rounded-xl hover:bg-[#B86851] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Soo gudbin...
              </span>
            ) : (
              'Soo Gudbi (Submit)'
            )}
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default AddPropertyPage;