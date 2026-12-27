import React, { useEffect, useState } from 'react';
import { Terminal, Search, Filter, Clock, AlertCircle, CheckCircle, Info, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { monitoringService } from '../../../services/api';
import { connectSocket, disconnectSocket, socket } from '../../../services/socket';

const LiveLogs = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(0);
  const limit = 20;
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const fetchLogs = async (nextPage = 0) => {
    const response = await monitoringService.getLogs({ limit, offset: nextPage * limit });
    setLogs(response.data.logs || []);
    setPage(nextPage);
  };

  useEffect(() => {
    fetchLogs(0);
    connectSocket();
    socket.on('logs:new', (log) => {
      setLogs((prev) => [log, ...prev].slice(0, limit));
    });
    return () => {
      socket.off('logs:new');
      disconnectSocket();
    };
  }, []);

  const filteredLogs = logs.filter(log => 
    (log.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.message || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log._id || '').toString().includes(searchTerm)
  );

  const getStatusIcon = (status) => {
    switch(status) {
      case 'INFO': return <Info size={16} />;
      case 'ALERT': return <AlertCircle size={16} />;
      case 'THREAT': return <AlertCircle size={16} />;
      default: return <Info size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'INFO': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'ALERT': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'THREAT': return 'bg-red-500/10 text-red-400 border-red-500/30';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white overflow-hidden flex">

      {/* ============= SIDEBAR ============= */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col transition-all duration-300 fixed h-full z-40 lg:relative`}>
        
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-3 w-full">
            <div className="p-2 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl">
              <Terminal className="text-white" size={24} />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold truncate">FaceShield</h2>
                <p className="text-xs text-slate-400 truncate">Event Logs</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-2">
          {[
            { icon: Terminal, label: "System Logs", path: "/admin/logs", active: true },
            { icon: AlertCircle, label: "Alerts", path: "/admin", active: false },
            { icon: CheckCircle, label: "Audit Trail", path: "/admin", active: false },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                item.active
                  ? "bg-purple-600/20 border border-purple-500/30 text-purple-400"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ============= MAIN CONTENT ============= */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Bar */}
        <div className="h-20 border-b border-white/10 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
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
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Terminal size={24} className="text-purple-400" />
                System Event Logs
              </h1>
            </div>
          </div>

          <button className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center">
              <Terminal size={16} />
            </div>
            <span className="text-sm font-medium">{user?.username || "Admin"}</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-1">Real-Time Event Stream</h2>
                <p className="text-slate-400">Comprehensive audit trail of all biometric activities and system events</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-white/10 rounded-lg border border-white/10 transition-all">
                  <Filter size={20} />
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-3.5 text-slate-500" size={20} />
              <input
                type="text"
                placeholder="Search by user, action, or event ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Logs Container */}
            <div className="space-y-3">
              {filteredLogs.length > 0 ? (
                filteredLogs.map((log) => (
                  <div
                    key={log._id || log.id}
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-white/20 hover:bg-white/[0.08] transition-all group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      
                      {/* Left Content */}
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        {/* ID Badge */}
                        <div className="flex-shrink-0 px-3 py-1 bg-slate-800/50 rounded-lg">
                          <span className="font-mono text-xs text-slate-400 font-semibold">#{(log._id || '').toString().slice(-6)}</span>
                        </div>

                        {/* Event Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-white mb-1 truncate">{log.message}</h3>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-slate-400 bg-slate-800/50 px-2 py-1 rounded">User: {log.username || 'System'}</span>
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <Clock size={12} />
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap ${getStatusColor(log.level)}`}>
                        {getStatusIcon(log.level)}
                        {log.level}
                      </div>

                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400 text-sm">No logs found matching your search</p>
                </div>
              )}
            </div>

            {/* Pagination Info */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <p className="text-sm text-slate-400">Showing {filteredLogs.length} events</p>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchLogs(Math.max(page - 1, 0))}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchLogs(page + 1)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-all"
                >
                  Next
                </button>
              </div>
            </div>

          </div>
        </div>

      </main>

    </div>
  );
};

export default LiveLogs;
