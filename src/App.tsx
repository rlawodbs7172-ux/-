import React, { useState, useEffect } from 'react';
// @ts-ignore
import workWalkTogetherLogo from './assets/images/work_walk_together_logo_1783738447274.jpg';
import { 
  Users, 
  Package, 
  Calendar, 
  FileSpreadsheet, 
  ShieldAlert, 
  LayoutDashboard, 
  Lock, 
  Bell, 
  LogOut,
  ChevronDown,
  User,
  Heart,
  HelpCircle,
  Menu,
  X,
  Edit2,
  Check
} from 'lucide-react';
import { Client, TimelineEvent, InventoryItem, Meeting, SecurityLog, SmartNotification, CaseStatus } from './types';
import { 
  initialClients, 
  initialEvents, 
  initialInventory, 
  initialMeetings, 
  initialNotifications, 
  initialSecurityLogs 
} from './mockData';

// Import Tab Components
import Dashboard from './components/Dashboard';
import ClientManagement from './components/ClientManagement';
import InventoryManagement from './components/InventoryManagement';
import MeetingScheduler from './components/MeetingScheduler';
import ReportHub from './components/ReportHub';
import SecurityAuditLogs from './components/SecurityAuditLogs';

export default function App() {
  
  // 1. Core Persistent States (read from localStorage or default to mock data)
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('care_clients');
    return saved ? JSON.parse(saved) : initialClients;
  });

  const [events, setEvents] = useState<TimelineEvent[]>(() => {
    const saved = localStorage.getItem('care_events');
    return saved ? JSON.parse(saved) : initialEvents;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('care_inventory');
    return saved ? JSON.parse(saved) : initialInventory;
  });

  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('care_meetings');
    return saved ? JSON.parse(saved) : initialMeetings;
  });

  const [notifications, setNotifications] = useState<SmartNotification[]>(() => {
    const saved = localStorage.getItem('care_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>(() => {
    const saved = localStorage.getItem('care_security_logs');
    return saved ? JSON.parse(saved) : initialSecurityLogs;
  });

  // 2. Navigation & UI States
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientStatusFilter, setClientStatusFilter] = useState<string>('all');
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 3. User Authentication Mock State with Role-Switcher (For 4.1 Security Requirements)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('care_current_user');
    return saved ? JSON.parse(saved) : {
      name: '이선아',
      role: '사례관리자' as '사례관리자' | '사례관리 팀장' | '기관 관리자',
      email: 'rlawodbs7172@gmail.com'
    };
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  // Save changes to localStorage on any state changes
  useEffect(() => {
    localStorage.setItem('care_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('care_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('care_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('care_meetings', JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    localStorage.setItem('care_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('care_security_logs', JSON.stringify(securityLogs));
  }, [securityLogs]);

  useEffect(() => {
    localStorage.setItem('care_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  // 4. Shared Security Audit Trigger
  const triggerAuditLog = (action: string, target: string, status: '정상' | '경고' | '위험' = '정상') => {
    const newLog: SecurityLog = {
      id: `L-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: currentUser.name,
      role: currentUser.role,
      action,
      target,
      ipAddress: '192.168.10.154', // mock intranet IP
      status
    };
    setSecurityLogs(prev => [newLog, ...prev]);
  };

  // Helper: Create a smart alert
  const triggerSmartAlert = (type: 'assessment' | 'meeting' | 'warning' | 'info', message: string, targetId?: string) => {
    const newAlert: SmartNotification = {
      id: `N-${Date.now()}`,
      type,
      message,
      date: new Date().toISOString().split('T')[0],
      read: false,
      targetId
    };
    setNotifications(prev => [newAlert, ...prev]);
  };

  // 5. State Action Reducers / Modifiers (Passed to sub-components)
  
  // Navigation Handler
  const handleNavigate = (tab: string, argument?: string) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    if (tab === 'clients') {
      if (argument === '집중' || argument === '일반' || argument === '서비스' || argument === '종결') {
        setClientStatusFilter(argument);
        setSelectedClientId(null);
      } else if (argument === 'all') {
        setClientStatusFilter('all');
        setSelectedClientId(null);
      } else if (argument === 'add') {
        setSelectedClientId('add');
        setClientStatusFilter('all');
      } else if (argument) {
        setSelectedClientId(argument);
        setClientStatusFilter('all');
        // Log reading detailed profile
        const targetClient = clients.find(c => c.id === argument);
        if (targetClient) {
          triggerAuditLog('대상자 상세 정보 열람', `${targetClient.name} (${targetClient.id})`);
        }
      } else {
        setSelectedClientId(null);
        setClientStatusFilter('all');
      }
    }
  };

  const handleSelectClient = (id: string | null) => {
    setSelectedClientId(id);
    if (id && id !== 'add') {
      const client = clients.find(c => c.id === id);
      if (client) {
        triggerAuditLog('대상자 상세 정보 열람', `${client.name} (${client.id})`);
      }
    }
  };

  // Client modification
  const handleAddClient = (clientInput: Omit<Client, 'id' | 'registrationDate' | 'lastAssessmentDate'>) => {
    const newId = `C-${1000 + clients.length + 1}`;
    const today = new Date().toISOString().split('T')[0];
    const newClientObj: Client = {
      ...clientInput,
      id: newId,
      registrationDate: today,
      lastAssessmentDate: today,
    };

    setClients(prev => [...prev, newClientObj]);
    triggerAuditLog('신규 대상자 등록 (Intake)', `${newClientObj.name} (${newId})`);
    
    // Auto-create initial intake consultation event
    const firstEvent: TimelineEvent = {
      id: `E-${Date.now()}`,
      clientId: newId,
      type: 'consultation',
      date: today,
      title: '초기 면담 (Intake) 완료',
      details: `인테이크 접수 완료. 핵심 욕구: ${newClientObj.primaryNeeds}`,
      manager: currentUser.name + ' 사회복지사'
    };
    setEvents(prev => [...prev, firstEvent]);
  };

  const handleUpdateClientStatus = (id: string, status: CaseStatus) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    const client = clients.find(c => c.id === id);
    if (client) {
      triggerAuditLog('사례 상태 변경', `${client.name} (${id}) -> 상태: ${status}`);
    }
  };

  const handleRenewAssessment = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setClients(prev => prev.map(c => c.id === id ? { ...c, lastAssessmentDate: today } : c));
    const client = clients.find(c => c.id === id);
    if (client) {
      triggerAuditLog('사례 정기 재사정 완료 갱신', `${client.name} (${id})`);
      // Also clear any overdue notification for this client
      setNotifications(prev => prev.map(n => n.targetId === id && n.type === 'assessment' ? { ...n, read: true } : n));
    }
  };

  const handleDeleteClient = (id: string) => {
    const client = clients.find(c => c.id === id);
    if (client) {
      setClients(prev => prev.filter(c => c.id !== id));
      setEvents(prev => prev.filter(e => e.clientId !== id));
      triggerAuditLog('관리자 권한: 대상자 완전 삭제', `${client.name} (${id})`, '위험');
      setSelectedClientId(null);
    }
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
    triggerAuditLog('대상자 정보 수정', `${updatedClient.name} (${updatedClient.id})`);
  };

  const handleUpdateTimelineEvent = (updatedEvent: TimelineEvent) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
    const targetClient = clients.find(c => c.id === updatedEvent.clientId);
    const clientName = targetClient ? targetClient.name : updatedEvent.clientId;
    triggerAuditLog('사례통합 개입 기록 수정', `${clientName} (${updatedEvent.clientId}) - ${updatedEvent.title}`);
  };

  // Timeline & Inventory Interlocked actions (IMPORTANT!)
  const handleAddTimelineEvent = (clientId: string, eventInput: Omit<TimelineEvent, 'id' | 'clientId'>) => {
    const newId = `E-${Date.now()}`;
    const newEvent: TimelineEvent = {
      ...eventInput,
      id: newId,
      clientId,
    };

    setEvents(prev => [...prev, newEvent]);
    const targetClient = clients.find(c => c.id === clientId);
    const clientName = targetClient ? targetClient.name : clientId;

    // Log the specific action
    if (eventInput.type === 'consultation') {
      triggerAuditLog('상담 기록지 추가 기술', `${clientName} (${clientId}) - ${eventInput.title}`);
    } else if (eventInput.type === 'service') {
      triggerAuditLog('종합자원 연계 연동', `${clientName} (${clientId}) - ${eventInput.title}`);
    } else if (eventInput.type === 'item') {
      triggerAuditLog('후원 물품 직접 지급', `${clientName} (${clientId}) - ${eventInput.title}`);
      
      // Real-time inventory deduction! (3.3)
      if (eventInput.quantity) {
        // Find which inventory item matches the name (fuzzy match)
        const matchedInvItem = inventory.find(i => eventInput.title?.includes(i.name));
        if (matchedInvItem) {
          setInventory(prev => prev.map(i => {
            if (i.id === matchedInvItem.id) {
              const updatedQty = Math.max(0, i.currentQty - (eventInput.quantity || 0));
              
              // Low stock trigger alert
              if (updatedQty <= i.totalQty * 0.4) {
                triggerSmartAlert('warning', `[${i.name}]의 보유량이 안전 수량(40% 미만) 이하로 떨어졌습니다. 현재: ${updatedQty}${i.unit}`, i.id);
              }

              return {
                ...i,
                currentQty: updatedQty
              };
            }
            return i;
          }));
        }
      }
    }
  };

  // Inventory modifications
  const handleAddInventoryItem = (itemInput: Omit<InventoryItem, 'id'>) => {
    const newId = `I-${100 + inventory.length + 1}`;
    const newItem: InventoryItem = {
      ...itemInput,
      id: newId
    };
    setInventory(prev => [...prev, newItem]);
    triggerAuditLog('신규 후원 자산 물류코드 생성', `${newItem.name} (초기: ${newItem.totalQty}${newItem.unit})`);
  };

  const handleRestockInventoryItem = (id: string, qty: number) => {
    setInventory(prev => prev.map(i => i.id === id ? { 
      ...i, 
      currentQty: i.currentQty + qty,
      totalQty: i.totalQty + qty
    } : i));
    const item = inventory.find(i => i.id === id);
    if (item) {
      triggerAuditLog('보유 자산 추가 입고 처리', `${item.name} +${qty}${item.unit}`);
    }
  };

  // Meeting modifications
  const handleAddMeeting = (meetingInput: Omit<Meeting, 'id' | 'status'>) => {
    const newId = `M-${3000 + meetings.length + 1}`;
    const newMeetingObj: Meeting = {
      ...meetingInput,
      id: newId,
      status: 'upcoming'
    };
    setMeetings(prev => [...prev, newMeetingObj]);
    triggerAuditLog('신규 사례 판정 회의 예약 소집', `${newMeetingObj.title} (${newMeetingObj.date})`);
    
    // Also push a Smart Notification alert
    triggerSmartAlert('meeting', `[일정 안내] '${newMeetingObj.title}' 사례 판정위원 회의가 조율되었습니다. 일자: ${newMeetingObj.date}`, newId);
  };

  const handleCompleteMeeting = (id: string, notes: string) => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, notes, status: 'completed' } : m));
    const meeting = meetings.find(m => m.id === id);
    if (meeting) {
      triggerAuditLog('사례회의록 폐쇄 및 의결 서명 완료', `${meeting.title}`);
    }
  };

  // Smart notifications read marker
  const handleMarkNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Total unread alerts count
  const unreadAlertsCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex font-sans" id="care-note-root">
      
      {/* 1. Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex w-64 bg-slate-900 text-slate-100 flex-col border-r border-slate-800 shrink-0">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex flex-col gap-1.5 bg-slate-950">
          <div className="flex items-center gap-2">
            {/* Real Logo Image instead of SVG - compact as requested */}
            <div className="w-8 h-8 rounded-lg bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden shadow-xs border border-slate-800">
              <img 
                src={workWalkTogetherLogo} 
                alt="Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-[8px] text-blue-400 font-bold block uppercase tracking-wider font-mono">Work Walk Together</span>
              <span className="text-sm font-extrabold tracking-tight font-display text-white">워크투게더</span>
            </div>
          </div>
          <div className="text-[9px] text-slate-500 font-medium border-t border-slate-800/40 pt-1 flex items-center justify-between">
            <span>🚶 함께 일하고</span>
            <span className="text-slate-700">|</span>
            <span>🤝 함께 협력하다</span>
          </div>
        </div>

        {/* Sidebar Tabs */}
        <nav className="flex-1 py-6 space-y-1">
          <div className="px-6 mb-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold">메인 메뉴</div>
          
          <button 
            onClick={() => handleNavigate('dashboard')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard size={16} /> <span>종합 대시보드</span>
          </button>

          <button 
            onClick={() => handleNavigate('clients')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'clients' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <Users size={16} /> <span>대상자 통합 관리</span>
          </button>

          <button 
            onClick={() => handleNavigate('inventory')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'inventory' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <Package size={16} /> <span>후원물품 관리</span>
          </button>

          <button 
            onClick={() => handleNavigate('scheduler')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'scheduler' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <Calendar size={16} /> <span>사례회의 일정관리</span>
          </button>

          <button 
            onClick={() => handleNavigate('reports')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'reports' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet size={16} /> <span>보고서 생성기</span>
          </button>

          <button 
            onClick={() => handleNavigate('security')}
            className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'security' 
                ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' 
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
            }`}
          >
            <ShieldAlert size={16} /> <span>개인정보 감사로그</span>
          </button>
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm text-slate-200 shrink-0">
              {currentUser.name[0] || '임'}
            </div>
            <div className="flex-1 min-w-0">
              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onBlur={() => {
                      if (tempName.trim()) {
                        setCurrentUser(prev => ({ ...prev, name: tempName.trim() }));
                        triggerAuditLog('담당자 이름 변경', `${currentUser.name} -> ${tempName.trim()}`, '정상');
                      }
                      setIsEditingName(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (tempName.trim()) {
                          setCurrentUser(prev => ({ ...prev, name: tempName.trim() }));
                          triggerAuditLog('담당자 이름 변경', `${currentUser.name} -> ${tempName.trim()}`, '정상');
                        }
                        setIsEditingName(false);
                      } else if (e.key === 'Escape') {
                        setIsEditingName(false);
                      }
                    }}
                    className="bg-slate-800 text-slate-100 text-xs px-2 py-1 rounded border border-slate-700 w-full focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    autoFocus
                  />
                  <button 
                    onClick={() => {
                      if (tempName.trim()) {
                        setCurrentUser(prev => ({ ...prev, name: tempName.trim() }));
                        triggerAuditLog('담당자 이름 변경', `${currentUser.name} -> ${tempName.trim()}`, '정상');
                      }
                      setIsEditingName(false);
                    }}
                    className="p-1 bg-blue-600 hover:bg-blue-700 text-white rounded shrink-0"
                  >
                    <Check size={12} />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                    <span className="truncate">{currentUser.name}</span>
                    <button 
                      onClick={() => {
                        setTempName(currentUser.name);
                        setIsEditingName(true);
                      }}
                      className="p-1 text-slate-500 hover:text-slate-200 transition"
                      title="이름 변경"
                    >
                      <Edit2 size={11} />
                    </button>
                  </div>
                  <div className="text-xs text-slate-500 truncate">{currentUser.role}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Workspace Layout Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Main Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shadow-xs sticky top-0 z-30">
          
          {/* Mobile Menu Trigger & Logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="w-6 h-6 rounded bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden border border-slate-200">
              <img 
                src={workWalkTogetherLogo} 
                alt="Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-extrabold text-sm text-slate-800 font-display">워크투게더</span>
          </div>

          {/* Header Left: Search Placeholder */}
          <div className="hidden md:flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <span className="absolute left-3 top-2 text-slate-400 text-sm">🔍</span>
              <input 
                type="text" 
                placeholder="대상자 성함, 연락처 검색..." 
                onClick={() => handleNavigate('clients')}
                readOnly
                className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-slate-100 border-none text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer hover:bg-slate-200/50 transition-all"
              />
            </div>
          </div>

          {/* Header Right: Indicators, Notifications, Role Switcher */}
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Status indicator */}
            <div className="hidden sm:flex items-center space-x-2 text-xs font-medium text-slate-500 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>데이터 암호화 활성화</span>
            </div>

            {/* Quick Role Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-xs">
              <span className="text-[10px] text-slate-500 pl-1.5 font-bold">권한등급:</span>
              <select
                value={currentUser.role}
                onChange={(e) => {
                  const newRole = e.target.value as any;
                  setCurrentUser(prev => ({ ...prev, role: newRole }));
                  triggerAuditLog('보안 권한 변경', `사례관리자 -> ${newRole}`, '경고');
                }}
                className="bg-transparent font-bold text-slate-800 outline-hidden pr-1.5 cursor-pointer"
              >
                <option value="사례관리자">사례관리자 (복지사)</option>
                <option value="사례관리 팀장">사례관리 팀장 (승인)</option>
                <option value="기관 관리자">기관장 / 최고 감사인</option>
              </select>
            </div>

            {/* Notification bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotificationPanelOpen(!isNotificationPanelOpen)}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition relative"
              >
                <Bell size={18} />
                {unreadAlertsCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Notification Overlay */}
              {isNotificationPanelOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 text-slate-800 z-50 text-xs space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="font-bold text-slate-800">미해결 알림 리마인더 ({unreadAlertsCount})</span>
                    <button onClick={() => setIsNotificationPanelOpen(false)} className="text-slate-400 hover:text-slate-600">
                      닫기
                    </button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {notifications.filter(n => !n.read).length > 0 ? (
                      notifications.filter(n => !n.read).map(n => (
                        <div key={n.id} className="p-2.5 bg-blue-50/50 rounded-xl space-y-1">
                          <p className="font-bold text-slate-800 text-[11px] leading-relaxed">{n.message}</p>
                          <div className="flex justify-between items-center text-[9px] text-slate-400">
                            <span>일정: {n.date}</span>
                            <button 
                              onClick={() => handleMarkNotificationRead(n.id)}
                              className="text-blue-600 hover:underline font-bold"
                            >
                              읽음처리
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-slate-400">새로운 긴급 알림이 없습니다.</div>
                    )}
                  </div>
                </div>
              )}
            </div>

          </div>

        </header>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-slate-900 border-b border-slate-800 py-3 px-4 space-y-1 font-semibold text-xs text-slate-400 z-30">
            <button 
              onClick={() => handleNavigate('dashboard')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'dashboard' ? 'bg-slate-800 text-white' : ''}`}
            >
              <LayoutDashboard size={14} /> 종합대시보드
            </button>
            <button 
              onClick={() => handleNavigate('clients')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'clients' ? 'bg-slate-800 text-white' : ''}`}
            >
              <Users size={14} /> 대상자 통합 관리
            </button>
            <button 
              onClick={() => handleNavigate('inventory')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'inventory' ? 'bg-slate-800 text-white' : ''}`}
            >
              <Package size={14} /> 후원물품 및 재고
            </button>
            <button 
              onClick={() => handleNavigate('scheduler')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'scheduler' ? 'bg-slate-800 text-white' : ''}`}
            >
              <Calendar size={14} /> 사례회의 일정관리
            </button>
            <button 
              onClick={() => handleNavigate('reports')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'reports' ? 'bg-slate-800 text-white' : ''}`}
            >
              <FileSpreadsheet size={14} /> 보고서 생성기
            </button>
            <button 
              onClick={() => handleNavigate('security')}
              className={`w-full py-2.5 px-3 rounded-lg text-left flex items-center gap-2 ${activeTab === 'security' ? 'bg-slate-800 text-white' : ''}`}
            >
              <ShieldAlert size={14} /> 개인정보 감사로그
            </button>
          </div>
        )}

        {/* Content Workspace */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          
          {activeTab === 'dashboard' && (
            <Dashboard 
              clients={clients}
              events={events}
              inventory={inventory}
              notifications={notifications}
              securityLogs={securityLogs}
              onNavigate={handleNavigate}
              onMarkNotificationRead={handleMarkNotificationRead}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'clients' && (
            <ClientManagement 
              clients={clients}
              events={events}
              inventory={inventory}
              currentUser={currentUser}
              selectedClientId={selectedClientId}
              initialStatusFilter={clientStatusFilter}
              onSelectClient={handleSelectClient}
              onAddClient={handleAddClient}
              onUpdateClient={handleUpdateClient}
              onUpdateClientStatus={handleUpdateClientStatus}
              onRenewAssessment={handleRenewAssessment}
              onAddTimelineEvent={handleAddTimelineEvent}
              onUpdateTimelineEvent={handleUpdateTimelineEvent}
              onDeleteClient={handleDeleteClient}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryManagement 
              inventory={inventory}
              events={events}
              clients={clients}
              onAddInventoryItem={handleAddInventoryItem}
              onRestockInventoryItem={handleRestockInventoryItem}
            />
          )}

          {activeTab === 'scheduler' && (
            <MeetingScheduler 
              meetings={meetings}
              clients={clients}
              onAddMeeting={handleAddMeeting}
              onCompleteMeeting={handleCompleteMeeting}
            />
          )}

          {activeTab === 'reports' && (
            <ReportHub 
              clients={clients}
              events={events}
            />
          )}

          {activeTab === 'security' && (
            <SecurityAuditLogs 
              logs={securityLogs}
            />
          )}

        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-4 text-center text-slate-400 text-[10px] sm:text-[11px] font-medium tracking-wide">
          워크투게더 (Work Walk Together) © 2026. 본 시스템은 사회복지사 및 통합사례관리 위원들의 협동 관리를 위한 행정지원 솔루션입니다.
        </footer>

      </div>

    </div>
  );
}
