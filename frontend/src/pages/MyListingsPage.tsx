import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { userListingsAPI } from '../services/api';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { MapPin, DollarSign, BedDouble, Bath, Maximize, Home, Building2, Tag } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Listing {
  _id: string;
  title: string;
  location: string;
  price: number;
  image: string[];
  beds: number;
  baths: number;
  sqft: number;
  type: string;
  availability: string;
  status: 'pending' | 'active' | 'rejected' | 'expired';
  rejectionReason?: string;
  expiresAt?: string;
  createdAt: string;
}

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  pending: {
    label: 'Under Review / La Eegayaa',
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    dot: 'bg-amber-400',
  },
  active: {
    label: 'Live / Shaacaya',
    bg: 'bg-green-100',
    text: 'text-green-800',
    dot: 'bg-green-500',
  },
  rejected: {
    label: 'Rejected / Diiday',
    bg: 'bg-red-100',
    text: 'text-red-800',
    dot: 'bg-red-500',
  },
  expired: {
    label: 'Expired / Dhacay',
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    dot: 'bg-gray-400',
  },
} as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

// ✅ Format price to USD
function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function daysUntilExpiry(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// Extract district from full address
function extractDistrict(location: string): string {
  const districts = ['Hamar Weyne', 'Hamar Jajab', 'Warta Nabada', 'Dharkenley', 'Karaan', 'Yaaqshiid', 'Hodan', 'Howlwadaag', 'Waberi', 'Bondhere', 'Shangaani', 'Cabdicasiis', 'Dayniile', 'Kahda'];
  
  for (const district of districts) {
    if (location.includes(district)) {
      return district;
    }
  }
  return 'Muqdisho';
}

// ── Component ─────────────────────────────────────────────────────────────────

const MyListingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();

  const [listings, setListings] = useState<Listing[]>([]);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Auth guard ──────────────────────────────────────────────

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast.error('Fadlan gal si aad u aragto guryahaaga');
      navigate('/signin', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // ── Fetch listings ──────────────────────────────────────────

  const fetchListings = useCallback(async () => {
    setFetchLoading(true);
    try {
      const res = await userListingsAPI.getMyListings();
      setListings(res.data.properties ?? res.data ?? []);
    } catch {
      toast.error('Failed to load your listings. Please try again.');
    } finally {
      setFetchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchListings();
  }, [isAuthenticated, fetchListings]);

  // ── Delete ──────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userListingsAPI.delete(deleteTarget._id);
      setListings((prev) => prev.filter((l) => l._id !== deleteTarget._id));
      toast.success('Listing deleted successfully.');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to delete listing.';
      toast.error(msg);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // ── Loading / auth ──────────────────────────────────────────

  if (isLoading || fetchLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 py-16">
          <div className="h-8 w-48 bg-[#E6E0DA] rounded animate-pulse mb-10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white border border-[#E6E0DA] rounded-2xl overflow-hidden">
                <div className="h-44 bg-[#E6E0DA] animate-pulse" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-[#E6E0DA] rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-[#E6E0DA] rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Empty state ─────────────────────────────────────────────

  if (!fetchLoading && listings.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 bg-[#F3EDE8] rounded-full flex items-center justify-center mx-auto mb-6">
            <Home className="w-10 h-10 text-[#D4755B]" />
          </div>
          <h2 className="font-fraunces text-3xl font-bold text-[#221410] mb-3">Guri ma jiro</h2>
          <p className="font-manrope text-[#6B7280] mb-8">
            Weligaa ma gelin guri. Hadda geli gurigaaga oo gaarsiin kumanaan iibsade ah.
          </p>
          <Link
            to="/add-property"
            className="inline-block bg-[#D4755B] text-white font-manrope font-semibold px-8 py-3 rounded-xl hover:bg-[#B86851] transition-colors"
          >
            + Geli Guri
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Main view ───────────────────────────────────────────────

  const counts = {
    all: listings.length,
    active: listings.filter((l) => l.status === 'active').length,
    pending: listings.filter((l) => l.status === 'pending').length,
    rejected: listings.filter((l) => l.status === 'rejected').length,
    expired: listings.filter((l) => l.status === 'expired').length,
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-fraunces text-4xl font-bold text-[#221410]">Guryahayga</h1>
            <p className="font-manrope text-[#6B7280] mt-1">
              {counts.all} {counts.all === 1 ? 'guri' : 'guryood'}
            </p>
          </div>
          <Link
            to="/add-property"
            className="inline-flex items-center gap-2 bg-[#D4755B] text-white font-manrope font-semibold px-5 py-2.5 rounded-xl hover:bg-[#B86851] transition-colors self-start sm:self-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Geli Guri
          </Link>
        </div>

        {/* ── Stats bar ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {(['active', 'pending', 'rejected', 'expired'] as const).map((status) => {
            const cfg = STATUS_CONFIG[status];
            return (
              <div key={status} className="bg-white border border-[#E6E0DA] rounded-xl p-4">
                <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-manrope font-medium ${cfg.bg} ${cfg.text} mb-2`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                  {cfg.label}
                </div>
                <p className="font-fraunces text-2xl font-bold text-[#221410]">{counts[status]}</p>
              </div>
            );
          })}
        </div>

        {/* ── Listing cards ── */}
        <div className="space-y-4">
          {listings.map((listing) => {
            const cfg = STATUS_CONFIG[listing.status] ?? STATUS_CONFIG.pending;
            const coverImage = listing.image?.[0] ?? null;
            const expiresIn = listing.status === 'active' && listing.expiresAt
              ? daysUntilExpiry(listing.expiresAt)
              : null;
            const district = extractDistrict(listing.location);

            return (
              <div
                key={listing._id}
                className="bg-white border border-[#E6E0DA] rounded-2xl overflow-hidden flex flex-col sm:flex-row"
              >
                {/* Thumbnail */}
                <div className="sm:w-48 sm:flex-shrink-0 h-44 sm:h-auto bg-[#F3EDE8] relative">
                  {coverImage ? (
                    <img
                      src={coverImage}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Building2 className="w-10 h-10 text-[#D4CEC8]" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                  <div>
                    {/* Title row */}
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                      <h3 className="font-fraunces text-lg font-semibold text-[#221410] leading-snug">
                        {listing.title}
                      </h3>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-manrope font-semibold ${cfg.bg} ${cfg.text} flex-shrink-0`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>

                    {/* Meta - Location */}
                    <p className="font-manrope text-sm text-[#6B7280] mb-2 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D4755B]" />
                      <span className="truncate">{district}, Muqdisho</span>
                    </p>

                    {/* Price and specs */}
                    <div className="flex flex-wrap items-center gap-3 font-manrope text-sm text-[#374151]">
                      <span className="font-bold text-[#D4755B]">{formatPrice(listing.price)}</span>
                      <span className="text-[#E6E0DA]">|</span>
                      <span className="flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-[#D4755B]" /> {listing.beds}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="w-3.5 h-3.5 text-[#D4755B]" /> {listing.baths}
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize className="w-3.5 h-3.5 text-[#D4755B]" /> {listing.sqft.toLocaleString()} sqft
                      </span>
                      <span className="text-[#E6E0DA]">|</span>
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-[#D4755B]" /> {listing.type}
                      </span>
                      <span className="px-2 py-0.5 bg-[#FAF8F4] text-xs rounded-full">
                        {listing.availability === 'rent' ? 'Kiro' : 'Iib'}
                      </span>
                    </div>
                  </div>

                  {/* Rejection reason */}
                  {listing.status === 'rejected' && listing.rejectionReason && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                      <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-manrope text-xs font-semibold text-red-700 mb-0.5">Sababta Diidmada</p>
                        <p className="font-manrope text-xs text-red-600">{listing.rejectionReason}</p>
                      </div>
                    </div>
                  )}

                  {/* Expiry warning */}
                  {expiresIn !== null && expiresIn <= 7 && (
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      <svg className="w-4 h-4 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="font-manrope text-xs text-amber-700">
                        {expiresIn === 0
                          ? 'Maanta dhacaysa'
                          : `${expiresIn} maalmood ka dib dhacaysa`}
                      </p>
                    </div>
                  )}

                  {/* Footer: date + actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#F3EDE8]">
                    <p className="font-manrope text-xs text-[#9CA3AF]">
                      La geliyay {formatDate(listing.createdAt)}
                      {listing.status === 'active' && listing.expiresAt && (
                        <> · Dhacayo {formatDate(listing.expiresAt)}</>
                      )}
                    </p>

                    <div className="flex items-center gap-2">
                      {/* View live listing (active only) */}
                      {listing.status === 'active' && (
                        <Link
                          to={`/property/${listing._id}`}
                          className="font-manrope text-xs font-medium text-[#D4755B] hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Dawo
                        </Link>
                      )}

                      {/* Edit */}
                      <Link
                        to={`/edit-property/${listing._id}`}
                        className="flex items-center gap-1.5 font-manrope text-xs font-semibold text-[#374151] border border-[#E6E0DA] px-3 py-1.5 rounded-lg hover:border-[#D4755B] hover:text-[#D4755B] transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Wax ka beddel
                      </Link>

                      {/* Delete */}
                      <button
                        onClick={() => setDeleteTarget(listing)}
                        className="flex items-center gap-1.5 font-manrope text-xs font-semibold text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Tirtir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Delete confirmation dialog ── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open: boolean) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ma tirtiraysaa gurigan?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong className="text-[#221410]">{deleteTarget?.title}</strong> waa la tirtiri doonaa si joogto ah. Tani waa laga noqon karin.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Joogi</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? 'Tirtirayaa...' : 'Haa, tirtir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default MyListingsPage;