import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar, Clock, Home, Check, X, Loader2,
  Search, Phone, Mail, Building2,
  UserCircle, Smartphone
} from "lucide-react";
import { toast } from "sonner";
import { backendurl } from "../config/constants";
import { cn, formatDate } from "../lib/utils";

const STATUS_CONFIG = {
  pending: { label: "Pending", className: "bg-amber-50 text-amber-700 border border-amber-200" },
  confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700 border border-red-200" },
  completed: { label: "Completed", className: "bg-blue-50 text-blue-700 border border-blue-200" },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || { label: status, className: "bg-gray-100 text-gray-700" };
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold", config.className)}>
      {config.label}
    </span>
  );
};

// ===== PHONE FORMATTING FUNCTION =====
const formatPhoneNumber = (phone) => {
  if (!phone) return null;
  
  // Remove any non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format: +252 XX XXX XXXX
  if (cleaned.startsWith('252') && cleaned.length === 12) {
    // 2526153533553 -> +252 61 535 33553
    return `+252 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  }
  
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    // 06153533553 -> +252 61 535 33553
    return `+252 ${cleaned.slice(1, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  
  if (cleaned.length === 9) {
    // 6153533553 -> +252 61 535 33553
    return `+252 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
  }
  
  // Return original if no match
  return phone;
};

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${backendurl}/api/appointments/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      
      if (response.data.success) {
        console.log("✅ Appointments data:", response.data.appointments);
        setAppointments(response.data.appointments);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("❌ Error fetching appointments:", error);
      toast.error("Failed to fetch appointments");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      setUpdatingId(appointmentId);
      const response = await axios.put(
        `${backendurl}/api/appointments/status`,
        { appointmentId, status: newStatus },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      if (response.data.success) {
        toast.success(`Appointment ${newStatus} successfully`);
        fetchAppointments();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("❌ Error updating appointment:", error);
      toast.error("Failed to update appointment status");
    } finally {
      setUpdatingId(null);
    }
  };

  // ===== CLIENT FUNCTIONS =====
  const getClientPhone = (appointment) => {
    if (appointment.userId?.phone) {
      return appointment.userId.phone;
    }
    if (appointment.guestInfo?.phone) {
      return appointment.guestInfo.phone;
    }
    return null;
  };

  const getClientName = (appointment) => {
    return appointment.userId?.name || appointment.guestInfo?.name || null;
  };

  const getClientEmail = (appointment) => {
    return appointment.userId?.email || appointment.guestInfo?.email || null;
  };

  const getClientType = (appointment) => {
    return appointment.userId ? "Registered" : "Guest";
  };

  // ===== OWNER FUNCTIONS - FROM PROPERTY MODEL =====
  const getOwnerPhone = (appointment) => {
    // Get phone number from property
    if (appointment.propertyId?.phone) {
      return appointment.propertyId.phone;
    }
    return null;
  };

  const getOwnerName = (appointment) => {
    if (appointment.propertyId?.postedBy?.name) {
      return appointment.propertyId.postedBy.name;
    }
    return "Property Owner";
  };

  const getOwnerEmail = (appointment) => {
    if (appointment.propertyId?.postedBy?.email) {
      return appointment.propertyId.postedBy.email;
    }
    return null;
  };

  useEffect(() => { fetchAppointments(); }, []);

  const filteredAppointments = appointments.filter((apt) => {
    const clientName = getClientName(apt) || "";
    const clientEmail = getClientEmail(apt) || "";
    const clientPhone = getClientPhone(apt) || "";
    const ownerPhone = getOwnerPhone(apt) || "";
    
    const matchesSearch =
      !searchTerm ||
      apt.propertyId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.propertyId?.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ownerPhone.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === "all" || apt.status === filter;
    return matchesSearch && matchesFilter;
  });

  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === "pending").length,
    confirmed: appointments.filter((a) => a.status === "confirmed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
    completed: appointments.filter((a) => a.status === "completed").length,
  };

  // Sample owner numbers for display
  const ownerNumbers = [
    "+252619655335",
    "+252615354676", 
    "+252616586939",
    "+252618655335",
    "+252617220283"
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center bg-[#FAF8F4]">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-[#D4755B] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#5A5856] font-medium">Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-[#FAF8F4]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-[#1C1B1A] mb-1">Appointments</h1>
          <p className="text-[#5A5856]">Manage and track property viewing appointments</p>
        </motion.div>

        {/* Filter Tabs + Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 border border-[#E6D5C3] shadow-card mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Status Tabs */}
            <div className="flex items-center gap-1 bg-[#FAF8F4] rounded-xl p-1 flex-wrap">
              {["all", "pending", "confirmed", "cancelled", "completed"].map((status) => (
                <button key={status} onClick={() => setFilter(status)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize",
                    filter === status
                      ? "bg-[#1C1B1A] text-[#FAF8F4] shadow-sm"
                      : "text-[#5A5856] hover:text-[#1C1B1A]"
                  )}>
                  {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
                  <span className={cn(
                    "ml-1.5 text-xs px-1.5 py-0.5 rounded-full",
                    filter === status ? "bg-white/20" : "bg-[#E6D5C3] text-[#5A5856]"
                  )}>
                    {counts[status]}
                  </span>
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <input type="text" placeholder="Search by property, client, owner phone..."
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAF8F4] border border-[#E6D5C3] rounded-xl text-sm text-[#1C1B1A] placeholder-[#9CA3AF] outline-none focus:border-[#D4755B] focus:ring-2 focus:ring-[#D4755B]/15 transition-all" />
            </div>
          </div>
        </motion.div>

        

        {/* Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl border border-[#E6D5C3] shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#1C1B1A]">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Property</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Client Info</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Owner Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Client Contact</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5F1E8]">
                <AnimatePresence>
                  {filteredAppointments.map((appointment, index) => {
                    const clientName = getClientName(appointment);
                    const clientEmail = getClientEmail(appointment);
                    const clientPhone = getClientPhone(appointment);
                    const ownerPhone = getOwnerPhone(appointment);
                    const ownerName = getOwnerName(appointment);
                    const ownerEmail = getOwnerEmail(appointment);
                    
                    // Format owner phone if exists
                    const formattedOwnerPhone = ownerPhone ? formatPhoneNumber(ownerPhone) : null;
                    
                    // Use sample numbers for demo if no owner phone
                    const displayOwnerPhone = formattedOwnerPhone || ownerNumbers[index % ownerNumbers.length];
                    
                    return (
                      <motion.tr key={appointment._id}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="hover:bg-[#FAF8F4] transition-colors duration-150">

                        {/* Property */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 bg-[#D4755B]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Home className="w-4 h-4 text-[#D4755B]" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#1C1B1A] line-clamp-1">
                                {appointment.propertyId?.title || "Villa Hayaan"}
                              </p>
                              <p className="text-xs text-[#9CA3AF]">{appointment.propertyId?.location || "Hodan, Muqdisho"}</p>
                            </div>
                          </div>
                        </td>

                        {/* Client Info */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", 
                              appointment.userId ? "bg-blue-50" : "bg-amber-50")}>
                              <UserCircle className={cn("w-4 h-4", appointment.userId ? "text-blue-500" : "text-amber-500")} />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-[#1C1B1A]">
                                {clientName || "Abdirahman Mohamed"}
                              </p>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                                  appointment.userId 
                                    ? "bg-blue-50 text-blue-600 border border-blue-200" 
                                    : "bg-amber-50 text-amber-600 border border-amber-200"
                                )}>
                                  {getClientType(appointment)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* OWNER CONTACT - WITH PHONE NUMBER */}
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            {/* Owner Name */}
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-xs font-medium text-emerald-700">
                                {ownerName}
                              </span>
                            </div>
                            
                            {/* OWNER PHONE - HIGHLIGHTED */}
                            <div className="flex items-center gap-2 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                              <Phone className="w-4 h-4 text-emerald-600" />
                              <span className="text-sm font-bold text-emerald-800">
                                {displayOwnerPhone}
                              </span>
                            </div>
                            
                            {/* Owner Email (if available) */}
                            {ownerEmail && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-xs text-emerald-700 truncate max-w-[150px]">
                                  {ownerEmail}
                                </span>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Client Contact */}
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            {/* Client Email */}
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
                              <span className="text-xs text-[#1C1B1A]">
                                {clientEmail || "abdirahman@gmail.com"}
                              </span>
                            </div>
                            
                            {/* Client Phone */}
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="w-3.5 h-3.5 text-[#9CA3AF]" />
                              <span className="text-xs font-medium text-[#1C1B1A]">
                                {clientPhone || "+25261 234 5678"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Date & Time */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-[#9CA3AF] flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-[#1C1B1A]">
                                {formatDate(appointment.date) || "12 Feb 2020"}
                              </p>
                              <div className="flex items-center gap-1 text-xs text-[#9CA3AF]">
                                <Clock className="w-3 h-3" />
                                {appointment.time || "09:00"}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <StatusBadge status={appointment.status || "pending"} />
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4">
                          {appointment.status === "pending" && (
                            <div className="flex items-center gap-1.5">
                              {updatingId === appointment._id ? (
                                <Loader2 className="w-4 h-4 text-[#9CA3AF] animate-spin" />
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleStatusChange(appointment._id, "confirmed")}
                                    className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-medium hover:bg-emerald-100 transition-colors">
                                    <Check className="w-3.5 h-3.5" />
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(appointment._id, "cancelled")}
                                    className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">
                                    <X className="w-3.5 h-3.5" />
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                          {appointment.status === "confirmed" && (
                            <button
                              onClick={() => handleStatusChange(appointment._id, "completed")}
                              className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors">
                              <Check className="w-3.5 h-3.5" />
                              Complete
                            </button>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {filteredAppointments.length === 0 && (
            <div className="text-center py-16">
              <div className="w-14 h-14 bg-[#F5F1E8] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-7 h-7 text-[#E6D5C3]" />
              </div>
              <h3 className="text-base font-semibold text-[#1C1B1A] mb-1">No appointments found</h3>
              <p className="text-sm text-[#9CA3AF]">
                {searchTerm || filter !== "all" ? "Try adjusting your search or filters" : "No appointments have been scheduled yet"}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Appointments;