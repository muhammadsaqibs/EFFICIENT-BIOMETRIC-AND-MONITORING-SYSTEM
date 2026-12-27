import React, { useState, useEffect } from "react";
import { useAuth } from "../../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { monitoringService, resolveFileUrl } from "../../../services/api";
import { connectSocket, disconnectSocket, socket } from "../../../services/socket";
import {
  Image as ImageIcon,
  Download,
  Trash2,
  Filter,
  Calendar,
  Clock,
  AlertTriangle,
  Loader,
} from "lucide-react";

const SuspiciousFaces = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [suspiciousFaces, setSuspiciousFaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState("");
  const [searchUserId, setSearchUserId] = useState("");
  const [page, setPage] = useState(0);
  const limit = 12;

  // Redirect if not admin
  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const fetchSuspiciousFaces = async (nextPage = 0) => {
    try {
      setLoading(true);
      const response = await monitoringService.getSuspiciousFaces({
        limit,
        offset: nextPage * limit,
        userId: searchUserId || undefined,
        dateFrom: filterDate || undefined,
      });
      setSuspiciousFaces(response.data.faces || []);
      setPage(nextPage);
    } catch (error) {
      console.error("Error fetching suspicious faces:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuspiciousFaces(0);
    connectSocket();
    socket.on('suspiciousFaces:new', (face) => {
      setSuspiciousFaces((prev) => [face, ...prev].slice(0, limit));
    });
    return () => {
      socket.off('suspiciousFaces:new');
      disconnectSocket();
    };
  }, [filterDate, searchUserId]);

  // Filter faces based on search criteria
  const filteredFaces = suspiciousFaces.filter(face => {
    const matchesUserId = !searchUserId || (face.userId || "").toString().includes(searchUserId);
    const detectionTime = face.detectionTime || face.timestamp || "";
    const matchesDate = !filterDate || detectionTime.startsWith(filterDate);
    return matchesUserId && matchesDate;
  });

  const handleDownload = (face) => {
    const link = document.createElement("a");
    link.href = resolveFileUrl(face.imageUrl);
    link.download = `suspicious-face-${face.id}.jpg`;
    link.click();
  };

  const handleDelete = async (faceId) => {
    await monitoringService.deleteSuspiciousFace(faceId);
    setSuspiciousFaces(suspiciousFaces.filter(f => f.id !== faceId));
  };

  const handleBulkDelete = () => {
    setSuspiciousFaces([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent mb-2">
              Suspicious Faces Report
            </h1>
            <p className="text-slate-400">Security threat detection - Unauthorized faces caught during verification</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="px-3 py-2 text-xs border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => navigate("/")}
              className="px-3 py-2 text-xs border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
            >
              Home
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Filter Section */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-blue-400" />
            <h2 className="text-lg font-bold">Filters</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(-1)}
              className="px-3 py-2 text-xs border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => navigate("/")}
              className="px-3 py-2 text-xs border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
            >
              Home
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Date Filter */}
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                <Calendar size={16} className="inline mr-2" />
                Filter by Date
              </label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* User ID Filter */}
            <div>
              <label className="block text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                Search User ID
              </label>
              <input
                type="text"
                placeholder="Enter user ID to search..."
                value={searchUserId}
                onChange={(e) => setSearchUserId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filter Info */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Showing <span className="font-bold text-white">{filteredFaces.length}</span> of{" "}
              <span className="font-bold text-white">{suspiciousFaces.length}</span> records
            </p>
            {suspiciousFaces.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="text-sm px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 rounded-lg transition-all flex items-center gap-2"
              >
                <Trash2 size={16} />
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Alert */}
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 mb-8 flex items-start gap-3">
          <AlertTriangle className="text-orange-400 flex-shrink-0 mt-1" size={24} />
          <div>
            <p className="font-bold text-orange-400">Security Alert</p>
            <p className="text-sm text-orange-300 mt-1">
              {filteredFaces.length} unauthorized face detection(s) recorded. Review these images and take appropriate action.
            </p>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader size={48} className="text-blue-400 animate-spin mb-4" />
            <p className="text-slate-400">Loading suspicious faces...</p>
          </div>
        ) : filteredFaces.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
            <ImageIcon size={48} className="text-slate-400 mx-auto mb-4 opacity-50" />
            <p className="text-slate-400 text-lg font-medium">No suspicious faces found</p>
            <p className="text-slate-500 text-sm mt-2">All face verifications passed security checks ✓</p>
          </div>
        ) : (
          // Faces Grid
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFaces.map((face) => (
                <div
                  key={face.id}
                  className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all group"
                >
                {/* Image Container */}
                <div className="relative aspect-video bg-slate-950 overflow-hidden">
                  <img
                    src={resolveFileUrl(face.imageUrl)}
                    alt="Suspicious face"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />

                  {/* Threat Badge */}
                  <div className="absolute top-3 right-3 bg-red-500/20 border border-red-500/50 px-3 py-1 rounded-full text-xs font-bold text-red-400 flex items-center gap-1">
                    <AlertTriangle size={14} />
                    THREAT
                  </div>

                  {/* Confidence Score */}
                  <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur px-3 py-1 rounded-lg text-xs font-semibold">
                    <span className="text-slate-300">Confidence: </span>
                    <span className={face.confidenceScore > 50 ? "text-red-400" : "text-orange-400"}>
                      {Math.round(face.confidenceScore)}%
                    </span>
                  </div>
                </div>

                {/* Info Section */}
                <div className="p-4 space-y-3">
                  {/* User ID */}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">User ID</p>
                    <p className="text-sm font-semibold text-white">{face.userId}</p>
                  </div>

                  {/* Timestamp */}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1">
                      <Clock size={12} />
                      Detection Time
                    </p>
                    <p className="text-sm text-slate-300">
                      {new Date(face.detectionTime || face.timestamp).toLocaleString()}
                    </p>
                  </div>

                  {/* Attempt Number */}
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-2 text-center">
                    <p className="text-xs text-slate-400">Failed Attempt</p>
                    <p className="text-lg font-bold text-blue-400">{face.attemptNumber || 1} of 3</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleDownload(face)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 rounded-lg transition-all text-sm font-medium"
                    >
                      <Download size={14} />
                      Download
                    </button>
                    <button
                      onClick={() => handleDelete(face.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 rounded-lg transition-all text-sm font-medium"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-6">
              <p className="text-sm text-slate-400">Page {page + 1}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchSuspiciousFaces(Math.max(page - 1, 0))}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchSuspiciousFaces(page + 1)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SuspiciousFaces;
