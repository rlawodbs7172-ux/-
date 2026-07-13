import React from 'react';
// @ts-ignore
import workWalkTogetherLogo from '../assets/images/work_walk_together_logo_1783738447274.jpg';
import { 
  Users, 
  Clock, 
  PackageOpen, 
  Calendar, 
  AlertTriangle, 
  TrendingUp, 
  ChevronRight, 
  ShieldAlert, 
  Plus, 
  HelpCircle,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Client, TimelineEvent, InventoryItem, SmartNotification, SecurityLog, ServiceCategory } from '../types';

interface DashboardProps {
  clients: Client[];
  events: TimelineEvent[];
  inventory: InventoryItem[];
  notifications: SmartNotification[];
  securityLogs: SecurityLog[];
  onNavigate: (tab: string, arg?: string) => void;
  onMarkNotificationRead: (id: string) => void;
  currentUser: { name: string; role: string; email: string };
}

export default function Dashboard({
  clients,
  events,
  inventory,
  notifications,
  securityLogs,
  onNavigate,
  onMarkNotificationRead,
  currentUser
}: DashboardProps) {

  // Calculate high-level stats
  const totalClients = clients.length;
  const intensiveClients = clients.filter(c => c.status === '집중').length;
  const regularClients = clients.filter(c => c.status === '일반').length;
  
  // Support events count this month (e.g., July 2026)
  const currentMonthEvents = events.filter(e => {
    return e.date.startsWith('2026-07');
  });
  const totalSupportCount = currentMonthEvents.filter(e => e.type !== 'consultation').length;
  const totalConsultations = currentMonthEvents.filter(e => e.type === 'consultation').length;

  // Process data for category chart
  const categories: ServiceCategory[] = ['경제적 지원', '정서 지원', '주거 지원', '의료 지원', '교육/고용 지원', '기타'];
  const serviceData = categories.map(cat => {
    const count = events.filter(e => e.type === 'service' && e.category === cat).length;
    return { name: cat, count };
  });

  // Colors for chart categories
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280'];

  // Process inventory remaining qty for visual alert
  const lowStockItems = inventory.filter(item => item.currentQty <= item.totalQty * 0.4);

  // Unread notifications
  const unreadNotifications = notifications.filter(n => !n.read);

  // Recent system access log summary
  const recentLogs = securityLogs.slice(0, 4);

  return (
    <div className="space-y-6" id="care-dashboard">
      {/* Brand Intro Banner: Replicates the logo from the image */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 bg-white p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-100">
        <div className="xl:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[10px] font-bold tracking-wider uppercase font-mono">Work Walk Together Workspace</span>
              <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[10px] font-bold tracking-wider font-mono">v1.4</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 font-display mt-3">
              안녕하세요, <span className="text-blue-600">{currentUser.name}</span>님
            </h1>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">
              <strong>'워크투게더: 함께 일하고, 함께 협력하다'</strong> 사례관리 협업 전산망에 접속하였습니다.
              오늘도 현장 곳곳에서 따뜻한 연대와 돌봄의 발걸음을 이어가시는 귀하를 응원합니다.
            </p>
          </div>
          
          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-50 pt-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100/80 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-medium text-slate-600">접속 권한: <strong className="text-slate-800">{currentUser.role}</strong></span>
            </div>
            <div className="text-slate-400 text-xs font-mono">
              계정 ID: {currentUser.email}
            </div>
          </div>
        </div>

        {/* LOGO BOX: Shows the exact uploaded logo image, made smaller as requested */}
        <div className="xl:col-span-5 bg-slate-50/40 rounded-2xl border border-slate-100/80 p-4 flex flex-col items-center justify-center relative overflow-hidden select-none">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
          
          <div className="relative flex flex-col items-center justify-center w-full z-10 text-center">
            {/* The actual brand image file from the user prompt - scaled down nicely */}
            <div className="relative w-28 h-28 bg-white rounded-2xl border border-slate-150/80 shadow-md p-1.5 flex items-center justify-center overflow-hidden transition-transform hover:scale-105 duration-300">
              <img 
                src={workWalkTogetherLogo} 
                alt="Work Walk Together Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {/* Minimal compact caption */}
            <div className="mt-2.5">
              <p className="text-slate-800 text-xs font-bold tracking-widest font-display">워크투게더 (Work Walk Together)</p>
              <p className="text-[9px] text-slate-400 font-medium mt-0.5">함께 일하고, 함께 협력하다</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div 
          onClick={() => onNavigate('clients')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-blue-200 transition cursor-pointer flex items-center justify-between"
          id="stat-total-clients"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500">누적 사례 대상자</span>
            <p className="text-2xl font-bold text-slate-900 font-display">{totalClients} 명</p>
            <span className="text-[11px] text-slate-400">등록 완료 가구 및 단독세대</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users size={22} />
          </div>
        </div>

        {/* Metric 2 */}
        <div 
          onClick={() => onNavigate('clients', '집중')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-emerald-200 transition cursor-pointer flex items-center justify-between"
          id="stat-active-cases"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500">집중 관리 대상자</span>
            <p className="text-2xl font-bold text-red-500 font-display">{intensiveClients} 세대</p>
            <span className="text-[11px] text-red-500/75 font-medium">실시간 집중 모니터링 중</span>
          </div>
          <div className="p-3 bg-red-50 text-red-500 rounded-xl">
            <Clock size={22} />
          </div>
        </div>

        {/* Metric 3 */}
        <div 
          onClick={() => onNavigate('clients', '일반')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-amber-200 transition cursor-pointer flex items-center justify-between"
          id="stat-waiting-cases"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500">일반 대상자</span>
            <p className="text-2xl font-bold text-blue-600 font-display">{regularClients} 세대</p>
            <span className="text-[11px] text-slate-400">일반 관리 대상 세대</span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <HelpCircle size={22} />
          </div>
        </div>

        {/* Metric 4 */}
        <div 
          onClick={() => onNavigate('reports')}
          className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 hover:border-violet-200 transition cursor-pointer flex items-center justify-between"
          id="stat-monthly-support"
        >
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500">7월 지원 및 상담 실적</span>
            <p className="text-2xl font-bold text-violet-600 font-display">{totalSupportCount + totalConsultations} 건</p>
            <span className="text-[11px] text-slate-400">상담 {totalConsultations}건 | 물품·서비스 {totalSupportCount}건</span>
          </div>
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Live Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Charts & Statistics */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Chart Card */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-slate-800 font-display">서비스 대분류별 연계 현황</h3>
                <p className="text-xs text-slate-400">대상자들의 욕구 해결을 위해 연계된 맞춤형 자원 통계</p>
              </div>
              <button 
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                상세 통계 보기 <ChevronRight size={14} />
              </button>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#64748B', fontSize: 11 }} 
                    axisLine={false} 
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#64748B', fontSize: 11 }} 
                    axisLine={false} 
                    tickLine={false} 
                    allowDecimals={false}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', border: 'none', color: '#fff' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '12px', color: '#fff' }}
                    itemStyle={{ fontSize: '12px', color: '#38BDF8' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {serviceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-4 pt-4 border-t border-slate-50">
              {serviceData.map((item, index) => (
                <div key={item.name} className="text-center p-2 rounded-lg bg-slate-50">
                  <div className="w-2.5 h-2.5 rounded-full mx-auto mb-1" style={{ backgroundColor: COLORS[index] }} />
                  <p className="text-[10px] font-medium text-slate-500 truncate">{item.name}</p>
                  <p className="text-sm font-bold text-slate-800">{item.count}건</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions & Inventory Alert */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Quick Actions Panel */}
            <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-800 mb-1">현장 맞춤 퀵 가이드</h3>
                <p className="text-xs text-slate-400 mb-4">자주 쓰이는 현장 행정 기능으로 바로 진입합니다.</p>
              </div>
              <div className="space-y-2">
                <button 
                  onClick={() => onNavigate('clients', 'add')}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Plus size={16} /> 신규 대상자 등록 (Intake)
                </button>
                <button 
                  onClick={() => onNavigate('inventory')}
                  className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <PackageOpen size={16} /> 후원 물품 및 재고 연동
                </button>
              </div>
            </div>

            {/* Inventory Status Alert */}
            <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-bold text-slate-800">후원 물품 재고 긴급 감지</h3>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[10px] font-bold rounded-full">안전선 미달</span>
                </div>
                <p className="text-xs text-slate-400 mb-3">총 물품 재고율 40% 미만 위험 관리 목록</p>
              </div>
              
              <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                {lowStockItems.length > 0 ? (
                  lowStockItems.map(item => {
                    const ratio = Math.round((item.currentQty / item.totalQty) * 100);
                    return (
                      <div key={item.id} className="text-xs bg-slate-50 p-2 rounded-lg space-y-1">
                        <div className="flex items-center justify-between font-medium">
                          <span className="text-slate-700 truncate max-w-[120px]">{item.name}</span>
                          <span className="text-amber-600 font-bold">{item.currentQty} / {item.totalQty} {item.unit} ({ratio}%)</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full" 
                            style={{ width: `${ratio}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-center text-slate-400 py-4">
                    재고 안전선 미달 물품이 없습니다.
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Right 1 Column: Smart Alerts & Activity Logs */}
        <div className="space-y-6">
          
          {/* Smart Alerts Center */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-50 text-amber-500 rounded-lg">
                  <AlertTriangle size={18} />
                </div>
                <h3 className="font-bold text-slate-800">스마트 알림 및 리마인더</h3>
              </div>
              {unreadNotifications.length > 0 && (
                <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black rounded-full animate-bounce">
                  {unreadNotifications.length}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-400 mb-4">사례 재사정 기한 경과 및 중요 내부 일정을 보좌합니다.</p>

            <div className="space-y-3">
              {notifications.length > 0 ? (
                notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`p-3 rounded-xl border text-xs relative transition ${
                      notif.read 
                        ? 'bg-slate-50 border-slate-100 text-slate-500' 
                        : 'bg-blue-50/50 border-blue-100 text-slate-700 shadow-2xs'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        notif.type === 'assessment' ? 'bg-red-50 text-red-600 border border-red-100' :
                        notif.type === 'meeting' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                        notif.type === 'warning' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {notif.type === 'assessment' ? '재사정 기한' :
                         notif.type === 'meeting' ? '회의 일정' :
                         notif.type === 'warning' ? '재고 경고' : '안내'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{notif.date}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed font-medium">{notif.message}</p>
                    
                    {/* Action trigger button */}
                    <div className="mt-2.5 flex justify-between items-center">
                      {notif.targetId && (
                        <button 
                          onClick={() => {
                            if (notif.type === 'assessment') {
                              onNavigate('clients', notif.targetId);
                            } else if (notif.type === 'meeting') {
                              onNavigate('scheduler');
                            }
                          }}
                          className="text-[10px] text-blue-600 hover:underline font-semibold flex items-center gap-0.5"
                        >
                          해당 건 바로가기 <ChevronRight size={10} />
                        </button>
                      )}
                      
                      {!notif.read && (
                        <button 
                          onClick={() => onMarkNotificationRead(notif.id)}
                          className="text-[10px] text-slate-400 hover:text-slate-600 font-medium ml-auto flex items-center gap-0.5"
                        >
                          <CheckCircle2 size={12} /> 읽음 표시
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  현재 예정된 긴급 스마트 알림이 없습니다.
                </div>
              )}
            </div>
          </div>

          {/* Core Security & Logs Tracker (Satisfies NFR 4.1) */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-rose-50 text-rose-500 rounded-lg">
                  <ShieldAlert size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">개인정보 접근 실시간 로그</h3>
                </div>
              </div>
              <button 
                onClick={() => onNavigate('security')}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-700"
              >
                전체보기
              </button>
            </div>
            
            <p className="text-[11px] text-slate-400 mb-4">
              [보안지침 4.1항] 민감한 사회복지 정보의 조회 및 수정은 모두 블록체인형 감사 로그로 누적 추적됩니다.
            </p>

            <div className="space-y-3">
              {recentLogs.map(log => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-1 text-[11px]">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-semibold text-slate-700">{log.actor} ({log.role.slice(4)})</span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-semibold ${
                      log.status === '정상' ? 'bg-emerald-50 text-emerald-600' :
                      log.status === '경고' ? 'bg-amber-50 text-amber-600' :
                      'bg-rose-50 text-rose-600'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[10px]">
                    <span className="truncate max-w-[120px] font-medium text-slate-700">{log.action}: {log.target}</span>
                    <span className="text-[9px] font-mono">{log.timestamp.split(' ')[1]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
