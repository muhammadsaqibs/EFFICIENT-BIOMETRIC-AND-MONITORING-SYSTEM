import React, { useEffect, useState } from 'react';
import { Users, AlertTriangle, CheckCircle, Database, Bell, Shield, Menu, X, LogOut, Settings, BarChart3, TrendingUp, Clock, Activity } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { monitoringService } from '../../../services/api';
import { connectSocket, disconnectSocket, socket } from '../../../services/socket';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [statsData, setStatsData] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);

  const refreshStats = async () => {
    const response = await monitoringService.getLiveStats();
    const stats = response.data.statistics;
    setStatsData(stats);
    setSystemStatus(stats.systemStatus || null);
  };

  const refreshIncidents = async () => {
    const response = await monitoringService.getIncidents({ limit: 10, offset: 0 });
    setIncidents(response.data.incidents || []);
  };

  useEffect(() => {
    refreshStats();
    refreshIncidents();

    connectSocket();
    
    // Initialize admin socket room
    socket.emit('admin:init');

    // Real-time updates
    socket.on('incidents:new', (incident) => {
      setIncidents((prev) => [incident, ...prev].slice(0, 10));
      refreshStats();
    });
    
    socket.on('alerts:new', (alert) => {
      console.log('🔴 New alert received:', alert);
      refreshStats();
    });
    
    socket.on('suspiciousFaces:new', (face) => {
      console.log('👤 New suspicious face:', face);
      refreshStats();
    });
    
    socket.on('logs:new', (log) => {
      console.log('📝 New log:', log);
    });

    // Auto-refresh stats every 10 seconds for consistency
    const statsInterval = setInterval(refreshStats, 10000);

    return () => {
      socket.off('incidents:new');
      socket.off('alerts:new');
      socket.off('suspiciousFaces:new');
      socket.off('logs:new');
      clearInterval(statsInterval);
      disconnectSocket();
    };
  }, []);

  const stats = [
    { label: 'Total Users', value: statsData?.totalUsers ?? '—', change: 'live', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Active Sessions', value: statsData?.activeSessions ?? '—', change: 'live', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Security Alerts', value: statsData?.securityAlerts ?? '—', change: 'live', icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'DB Health', value: `${statsData?.dbHealth ?? '—'}%`, change: 'live', icon: Database, color: 'text-purple-400', bg: 'bg-purple-500/10' }
  ];

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white overflow-hidden flex">

      {/* ============= SIDEBAR ============= */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col transition-all duration-300 fixed h-full z-40 lg:relative`}>
        
        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <div className="flex items-center gap-3 w-full">
            <div className="p-2 bg-gradient-to-br from-red-600 to-red-700 rounded-xl">
              <Shield className="text-white" size={24} />
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold truncate">FaceShield</h2>
                <p className="text-xs text-slate-400 truncate">Admin Center</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 space-y-2">
          {[
            { icon: BarChart3, label: "Dashboard", path: "/admin", active: true },
            { icon: AlertTriangle, label: "Suspicious Faces", path: "/admin/suspicious-faces", active: false },
            { icon: Activity, label: "Live Logs", path: "/admin/logs", active: false },
            { icon: Users, label: "Users", path: "/admin", active: false },
            { icon: Settings, label: "System Config", path: "/admin", active: false },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => item.path !== "#" && navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                item.active
                  ? "bg-red-600/20 border border-red-500/30 text-red-400"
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
              <h1 className="text-xl font-bold">Command Center</h1>
              <p className="text-sm text-slate-400">Real-time system monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button className="relative p-3 hover:bg-white/10 rounded-lg transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {/* User Menu */}
            <button className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center">
                <Shield size={16} />
              </div>
              <span className="text-sm font-medium">{user?.username || "Admin"}</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-6 space-y-6">

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div key={idx} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all hover:bg-white/[0.08] group">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl ${stat.bg}`}>
                        <Icon className={`${stat.color}`} size={24} />
                      </div>
                      <div className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <TrendingUp size={14} />
                        {stat.change}
                      </div>
                    </div>
                    <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                );
              })}
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Incidents Table */}
              <div className="lg:col-span-2">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
                  
                  {/* Header */}
                  <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold">Incident Reports</h2>
                      <p className="text-sm text-slate-400 mt-1">Real-time security events</p>
                    </div>
                    <button
                      onClick={() => navigate("/admin/logs")}
                      className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors"
                    >
                      View All
                    </button>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-white/5 border-b border-white/10 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="p-4">Time</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Detail</th>
                          <th className="p-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {incidents.map((incident) => (
                          <tr key={incident._id || incident.id} className="hover:bg-white/5 transition-colors">
                            <td className="p-4 font-mono text-slate-400">{new Date(incident.timestamp || incident.time).toLocaleTimeString()}</td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                incident.status === 'THREAT' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                incident.status === 'WARNING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              }`}>
                                {incident.status}
                              </span>
                            </td>
                            <td className="p-4 text-slate-300">{incident.detail}</td>
                            <td className="p-4 text-slate-400">{incident.action || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Sidebar */}
              <div className="flex flex-col gap-6">

                {/* System Status */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                    <Activity size={16} className="text-cyan-400" />
                    System Status
                  </h3>

                  <div className="space-y-4">
                    {[
                      { label: "API Server", status: systemStatus?.api || "online", uptime: `${systemStatus?.uptimeSeconds ?? 0}s` },
                      { label: "Database", status: systemStatus?.database || "offline", uptime: `${statsData?.dbHealth ?? 0}%` },
                      { label: "Face Engine", status: systemStatus?.pythonEngine || "unknown", uptime: "—" },
                      { label: "Cache Service", status: "online", uptime: "—" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between pb-4 border-b border-white/5 last:pb-0 last:border-0">
                        <div>
                          <p className="text-sm text-slate-300">{item.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5">Uptime: {item.uptime}</p>
                        </div>
                        <div className={`w-3 h-3 rounded-full ${item.status === 'online' ? 'bg-emerald-400' : item.status === 'offline' ? 'bg-red-400' : 'bg-amber-400'} animate-pulse`}></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col flex-1">
                  <h3 className="text-sm font-bold text-slate-300 mb-4">Quick Actions</h3>
                  
                  <div className="space-y-2 flex-1">
                    {[
                      "Generate Report",
                      "Export Logs",
                      "Update Policies",
                      "Backup Database",
                    ].map((action, idx) => (
                      <button
                        key={idx}
                        className="w-full px-4 py-3 bg-blue-600/10 border border-blue-500/30 rounded-lg text-sm font-medium text-blue-400 hover:bg-blue-600/20 hover:border-blue-500/50 transition-all text-left"
                      >
                        {action}
                      </button>
                    ))}
                  </div>

                  {/* Alert Banner */}
                  <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg text-sm text-amber-400">
                    <p className="font-semibold mb-1">⚠️ Alert</p>
                    <p className="text-xs text-amber-300">3 failed login attempts detected from unknown IP</p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>

      </main>

    </div>
  );
};

export default AdminDashboard;
