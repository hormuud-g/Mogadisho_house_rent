import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import PropTypes from "prop-types";
import {
  Check, X, Building2, MapPin, BedDouble, Bath,
  Maximize, User, Mail, Clock, RefreshCw, Search,
} from "lucide-react";
import { toast } from "sonner";
import { backendurl } from "../config/constants";
import { cn, formatPrice, formatDate } from "../lib/utils";

// ===== EMAIL FUNCTIONS DIRECTLY IN THIS FILE =====
// No need to import from external file - everything is here!

// ── Email Configuration ───────────────────────────────────────────────────
const sendEmail = async (to, subject, html) => {
  try {
    // This will call your backend API endpoint
    const response = await axios.post(`${backendurl}/api/send-email`, {
      to,
      subject,
      html
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    return { success: true, data: response.data };
  } catch (error) {
    console.error("Email error:", error);
    return { success: false, error: error.message };
  }
};

// ── Approval Email Template ───────────────────────────────────────────────
const sendApprovalEmail = async (userEmail, userName, propertyTitle) => {
  const subject = "✅ Property Approved - Guri Kaaga Waa La Ansixiyay";
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
      <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        
        <!-- Header with Somali flag colors -->
        <div style="background: linear-gradient(135deg, #6B8E4C 0%, #418FDE 50%, #FFFFFF 100%); padding: 30px 20px; text-align: center;">
          <h1 style="color: #221410; margin: 0; font-size: 28px;">🇸🇴 Kirada Guryaha</h1>
          <p style="color: #221410; margin: 5px 0 0;">Real Estate Somalia</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 30px;">
          <h2 style="color: #221410; margin-top: 0;">Hello ${userName}! 👋</h2>
          
          <div style="background-color: #D4755B; height: 4px; width: 60px; margin: 20px 0;"></div>
          
          <p style="color: #4B5563; font-size: 16px; line-height: 1.6;">
            Good news! Your property has been reviewed and <strong style="color: #D4755B;">approved</strong>.
          </p>
          
          <!-- Property Card -->
          <div style="background-color: #f9f9f9; border-left: 4px solid #D4755B; padding: 20px; margin: 25px 0; border-radius: 0 8px 8px 0;">
            <p style="margin: 0; color: #221410; font-size: 18px; font-weight: bold;">"${propertyTitle}"</p>
            <p style="margin: 10px 0 0; color: #6B7280;">✓ Approved and now live on our platform</p>
          </div>
          
          <!-- Somali Translation -->
          <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin: 25px 0;">
            <p style="margin: 0; color: #92400E; font-size: 15px;">
              🇸🇴 <strong>Af-Soomaali:</strong> "Guri kaaga "${propertyTitle}" waa la ansixiyay. Hadda wuu ka muuqdaa website-keena."
            </p>
          </div>
          
          <!-- CTA Button -->
          <div style="text-align: center; margin: 35px 0 25px;">
            <a href="https://kiradaguryaha.com/properties" 
               style="background-color: #D4755B; color: white; padding: 14px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; font-size: 16px; display: inline-block;">
              View Your Property →
            </a>
          </div>
          
          <!-- Footer -->
          <div style="border-top: 1px solid #E6E0DA; padding-top: 25px; text-align: center;">
            <p style="color: #6B7280; font-size: 13px; margin: 0;">
              Kirada Guryaha - Helping Somalis find their dream home 🏠
            </p>
            <p style="color: #9CA3AF; font-size: 12px; margin: 10px 0 0;">
              Mogadishu, Somalia | © 2024 All rights reserved
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return await sendEmail(userEmail, subject, html);
};

// ── Rejection Email Template ─────────────────────────────────────────────
const sendRejectionEmail = async (userEmail, userName, propertyTitle, reason) => {
  const subject = "❌ Property Update - Guri Kaaga";
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
      <div style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="background-color: #DC2626; padding: 30px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Kirada Guryaha</h1>
          <p style="color: white; margin: 5px 0 0;">Real Estate Somalia</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 30px;">
          <h2 style="color: #221410; margin-top: 0;">Hello ${userName},</h2>
          
          <p style="color: #4B5563; font-size: 16px; line-height: 1.6;">
            Thank you for submitting your property to Kirada Guryaha. After review, we regret to inform you that:
          </p>
          
          <!-- Property Info -->
          <div style="background-color: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 8px;">
            <p style="margin: 0 0 10px 0; color: #221410; font-weight: bold;">Property: "${propertyTitle}"</p>
            <p style="margin: 0; color: #6B7280;">Could not be approved at this time.</p>
          </div>
          
          <!-- Reason Card -->
          <div style="background-color: #FEF2F2; border: 1px solid #FECACA; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #991B1B; margin: 0 0 10px 0; font-weight: bold;">📝 Reason for rejection:</p>
            <p style="color: #4B5563; margin: 0; background-color: white; padding: 15px; border-radius: 6px; border-left: 4px solid #DC2626;">
              "${reason}"
            </p>
          </div>
          
          <!-- Somali Translation -->
          <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #92400E;">
              🇸🇴 <strong>Af-Soomaali:</strong> "Guri kaaga waa la diiday sababta: ${reason}. Fadlan sax oo dib u soo gudbi."
            </p>
          </div>
          
          <!-- Next Steps -->
          <div style="margin: 30px 0;">
            <p style="color: #221410; font-weight: bold; margin-bottom: 10px;">Next steps:</p>
            <ul style="color: #4B5563; padding-left: 20px;">
              <li style="margin-bottom: 8px;">✏️ Make the suggested changes</li>
              <li style="margin-bottom: 8px;">📤 Resubmit your property</li>
              <li style="margin-bottom: 8px;">⏱️ We'll review it within 24 hours</li>
            </ul>
          </div>
          
          <!-- CTA Button -->
          <div style="text-align: center; margin: 35px 0;">
            <a href="https://kiradaguryaha.com/dashboard" 
               style="background-color: #D4755B; color: white; padding: 14px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;">
              Go to Dashboard →
            </a>
          </div>
          
          <!-- Footer -->
          <div style="border-top: 1px solid #E6E0DA; padding-top: 25px; text-align: center;">
            <p style="color: #6B7280; font-size: 13px; margin: 0;">
              Need help? Reply to this email or contact support@kiradaguryaha.com
            </p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return await sendEmail(userEmail, subject, html);
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function authHeader() {
  return { Authorization: `Bearer ${localStorage.getItem("token")}` };
}

// ── Reject Modal ──────────────────────────────────────────────────────────────

const RejectModal = ({ listing, onClose, onConfirm, loading }) => {
  const [reason, setReason] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }
    onConfirm(reason.trim());
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          className="absolute inset-0 bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative bg-white rounded-2xl border border-[#E6E0DA] shadow-2xl w-full max-w-md p-6 z-10"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <X className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-[#221410] text-base leading-tight">Reject Listing</h3>
                <p className="text-xs text-[#6B7280] mt-0.5 leading-snug max-w-[240px] truncate">
                  {listing.title}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-[#9CA3AF] hover:text-[#374151] transition-colors p-1 rounded-lg hover:bg-[#F3F4F6]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-1.5">
                Rejection Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                placeholder="e.g. Missing price details, unclear photographs, prohibited content..."
                className="w-full border border-[#E6E0DA] rounded-lg px-3 py-2.5 text-sm text-[#221410] focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400 resize-none"
                autoFocus
              />
              <p className="text-xs text-[#9CA3AF] mt-1">
                This reason will be emailed to the listing owner.
              </p>
            </div>

            <div className="flex gap-3 justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-[#374151] border border-[#E6E0DA] rounded-lg hover:bg-[#F9F9F9] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !reason.trim()}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading && (
                  <motion.span
                    className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.75, ease: "linear" }}
                  />
                )}
                Reject Listing
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

RejectModal.propTypes = {
  listing: PropTypes.shape({ title: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};

// ── Listing Card ──────────────────────────────────────────────────────────────

const ListingCard = ({ listing, onApprove, onReject, actionLoading }) => {
  const [imgExpanded, setImgExpanded] = useState(false);
  const cover = listing.image?.[0] ?? null;
  const submitter = listing.postedBy;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="bg-white border border-[#E6D5C3] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Thumbnail */}
        <button
          type="button"
          onClick={() => setImgExpanded((v) => !v)}
          className="sm:w-52 sm:flex-shrink-0 h-44 sm:h-auto bg-[#F5F1E8] relative group cursor-zoom-in"
          aria-label="Expand image"
        >
          {cover ? (
            <img
              src={cover}
              alt={listing.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 className="w-10 h-10 text-[#E6D5C3]" />
            </div>
          )}
          {listing.image?.length > 1 && (
            <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-md font-medium">
              +{listing.image.length - 1} more
            </span>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col gap-3">
          {/* Title + type */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-semibold text-[#221410] text-base leading-snug flex-1">
              {listing.title}
            </h3>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="bg-[#F3EDE8] text-[#D4755B] text-xs font-semibold px-2.5 py-1 rounded-full">
                {listing.type}
              </span>
              <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1 rounded-full">
                Under Review
              </span>
            </div>
          </div>

          {/* Location */}
          <p className="text-sm text-[#6B7280] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#D4755B]" />
            <span className="line-clamp-1">{listing.location}</span>
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#374151]">
            <span className="font-semibold text-[#D4755B] text-base">{formatPrice(listing.price)}</span>
            <span className="flex items-center gap-1 text-xs text-[#6B7280]">
              <BedDouble className="w-3.5 h-3.5" /> {listing.beds} bed
            </span>
            <span className="flex items-center gap-1 text-xs text-[#6B7280]">
              <Bath className="w-3.5 h-3.5" /> {listing.baths} bath
            </span>
            <span className="flex items-center gap-1 text-xs text-[#6B7280]">
              <Maximize className="w-3.5 h-3.5" /> {listing.sqft?.toLocaleString()} sqft
            </span>
            <span className="text-xs text-[#9CA3AF] bg-[#F3F4F6] px-2 py-0.5 rounded-full">
              {listing.availability}
            </span>
          </div>

          {/* Description excerpt */}
          {listing.description && (
            <p className="text-xs text-[#6B7280] line-clamp-2 leading-relaxed">
              {listing.description}
            </p>
          )}

          {/* Submitted by */}
          <div className="flex flex-wrap gap-3 items-center py-2 border-t border-[#F3EDE8]">
            <div className="flex items-center gap-1.5 text-xs text-[#374151]">
              <User className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span className="font-medium">{submitter?.name ?? "Unknown User"}</span>
            </div>
            {submitter?.email && (
              <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span>{submitter.email}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF] ml-auto">
              <Clock className="w-3.5 h-3.5" />
              <span>Submitted {formatDate(listing.createdAt)}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => onApprove(listing)}
              disabled={!!actionLoading}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors",
                actionLoading === `approve-${listing._id}` && "opacity-70 cursor-not-allowed"
              )}
            >
              {actionLoading === `approve-${listing._id}` ? (
                <motion.span
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.75, ease: "linear" }}
                />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Approve
            </button>
            <button
              onClick={() => onReject(listing)}
              disabled={!!actionLoading}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors",
                actionLoading === `reject-${listing._id}` && "opacity-70 cursor-not-allowed"
              )}
            >
              {actionLoading === `reject-${listing._id}` ? (
                <motion.span
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.75, ease: "linear" }}
                />
              ) : (
                <X className="w-4 h-4" />
              )}
              Reject
            </button>
          </div>
        </div>
      </div>

      {/* Expanded image strip */}
      <AnimatePresence>
        {imgExpanded && listing.image?.length > 1 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-[#F5F1E8] overflow-hidden"
          >
            <div className="flex gap-2 p-3 overflow-x-auto">
              {listing.image.map((src, idx) => (
                <img
                  key={idx}
                  src={src}
                  alt={`Image ${idx + 1}`}
                  className="h-24 w-36 object-cover rounded-lg flex-shrink-0 border border-[#E6D5C3]"
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

ListingCard.propTypes = {
  listing: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string,
    location: PropTypes.string,
    price: PropTypes.number,
    image: PropTypes.arrayOf(PropTypes.string),
    beds: PropTypes.number,
    baths: PropTypes.number,
    sqft: PropTypes.number,
    type: PropTypes.string,
    availability: PropTypes.string,
    description: PropTypes.string,
    createdAt: PropTypes.string,
    postedBy: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string,
    }),
  }).isRequired,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  actionLoading: PropTypes.string,
};

ListingCard.defaultProps = {
  actionLoading: null,
};

// ── Main Page ─────────────────────────────────────────────────────────────────

const PendingListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${backendurl}/api/admin/properties/pending`, {
        headers: authHeader(),
      });
      const data = res.data.listings ?? res.data.properties ?? res.data ?? [];
      setListings(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch pending listings.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  // ===== UPDATED: handleApprove with email =====
  const handleApprove = async (listing) => {
    const id = listing._id;
    setActionLoading(`approve-${id}`);
    
    try {
      // 1. Approve via API
      await axios.put(`${backendurl}/api/admin/properties/${id}/approve`, {}, {
        headers: authHeader(),
      });

      // 2. Send approval email if user has email
      if (listing.postedBy?.email) {
        const emailResult = await sendApprovalEmail(
          listing.postedBy.email,
          listing.postedBy.name || 'User',
          listing.title || 'Your Property'
        );

        if (emailResult.success) {
          toast.success("✅ Property approved & email sent to owner!");
        } else {
          toast.warning("⚠️ Property approved but email failed to send");
        }
      } else {
        toast.success("✅ Property approved (no email address found)");
      }

      // 3. Remove from list
      setListings((prev) => prev.filter((l) => l._id !== id));
      
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to approve listing.";
      toast.error(msg);
    } finally {
      setActionLoading(null);
    }
  };

  // ===== UPDATED: handleRejectConfirm with email =====
  const handleRejectConfirm = async (reason) => {
    if (!rejectTarget) return;
    const id = rejectTarget._id;
    setActionLoading(`reject-${id}`);
    
    try {
      // 1. Reject via API
      await axios.put(`${backendurl}/api/admin/properties/${id}/reject`, { reason }, {
        headers: authHeader(),
      });

      // 2. Send rejection email if user has email
      if (rejectTarget.postedBy?.email) {
        const emailResult = await sendRejectionEmail(
          rejectTarget.postedBy.email,
          rejectTarget.postedBy.name || 'User',
          rejectTarget.title || 'Your Property',
          reason
        );

        if (emailResult.success) {
          toast.success("❌ Property rejected & email sent to owner!");
        } else {
          toast.warning("⚠️ Property rejected but email failed to send");
        }
      } else {
        toast.success("❌ Property rejected (no email address found)");
      }

      // 3. Remove from list
      setListings((prev) => prev.filter((l) => l._id !== id));
      
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reject listing.";
      toast.error(msg);
    } finally {
      setActionLoading(null);
      setRejectTarget(null);
    }
  };

  // Filter by search query
  const filtered = listings.filter((l) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.title?.toLowerCase().includes(q) ||
      l.location?.toLowerCase().includes(q) ||
      l.postedBy?.name?.toLowerCase().includes(q) ||
      l.postedBy?.email?.toLowerCase().includes(q)
    );
  });

  // Loading skeleton
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="h-8 w-56 bg-[#E6E0DA] rounded animate-pulse mb-8" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white border border-[#E6D5C3] rounded-2xl overflow-hidden h-44 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#221410]">Review Queue</h1>
            {listings.length > 0 && (
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-200">
                {listings.length} pending
              </span>
            )}
          </div>
          <p className="text-sm text-[#6B7280] mt-1">
            Approve or reject user-submitted property listings.
          </p>
        </div>
        <button
          onClick={fetchPending}
          disabled={loading}
          className="flex items-center gap-2 text-sm font-medium text-[#6B7280] border border-[#E6E0DA] px-4 py-2 rounded-xl hover:bg-[#F9F9F9] transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Search */}
      {listings.length > 0 && (
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, location or submitter..."
            className="w-full pl-10 pr-4 py-2.5 border border-[#E6E0DA] rounded-xl text-sm text-[#221410] bg-white focus:outline-none focus:ring-2 focus:ring-[#D4755B]/30 focus:border-[#D4755B]"
          />
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            {searchQuery ? (
              <Search className="w-8 h-8 text-emerald-500" />
            ) : (
              <Check className="w-8 h-8 text-emerald-500" />
            )}
          </div>
          <h3 className="font-semibold text-[#221410] text-lg mb-1">
            {searchQuery ? "No results found" : "All clear!"}
          </h3>
          <p className="text-sm text-[#6B7280]">
            {searchQuery
              ? `No listings match "${searchQuery}". Try a different search.`
              : "No listings are waiting for review right now."}
          </p>
        </div>
      )}

      {/* Listing cards */}
      <AnimatePresence>
        <div className="space-y-5">
          {filtered.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              onApprove={handleApprove}
              onReject={setRejectTarget}
              actionLoading={actionLoading}
            />
          ))}
        </div>
      </AnimatePresence>

      {/* Reject Modal */}
      {rejectTarget && (
        <RejectModal
          listing={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
          loading={actionLoading === `reject-${rejectTarget._id}`}
        />
      )}
    </div>
  );
};

export default PendingListings;