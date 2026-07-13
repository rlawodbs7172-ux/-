import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  UserPlus, 
  MapPin, 
  Phone, 
  Calendar, 
  Grid, 
  User, 
  Sparkles, 
  Building2, 
  FileText, 
  TrendingUp, 
  ChevronRight, 
  AlertTriangle,
  Upload,
  Camera,
  X,
  History,
  Check,
  CheckCircle2,
  Trash2,
  Lock,
  Edit2
} from 'lucide-react';
import { Client, TimelineEvent, InventoryItem, CaseStatus, ServiceCategory, EventType } from '../types';

interface ClientManagementProps {
  clients: Client[];
  events: TimelineEvent[];
  inventory: InventoryItem[];
  currentUser: { name: string; role: string; email: string };
  selectedClientId: string | null;
  initialStatusFilter?: string;
  onSelectClient: (id: string | null) => void;
  onAddClient: (client: Omit<Client, 'id' | 'registrationDate' | 'lastAssessmentDate'>) => void;
  onUpdateClient: (client: Client) => void;
  onUpdateClientStatus: (id: string, status: CaseStatus) => void;
  onRenewAssessment: (id: string) => void;
  onAddTimelineEvent: (clientId: string, event: Omit<TimelineEvent, 'id' | 'clientId'>) => void;
  onUpdateTimelineEvent: (event: TimelineEvent) => void;
  onDeleteClient: (id: string) => void;
}

export default function ClientManagement({
  clients,
  events,
  inventory,
  currentUser,
  selectedClientId,
  initialStatusFilter,
  onSelectClient,
  onAddClient,
  onUpdateClient,
  onUpdateClientStatus,
  onRenewAssessment,
  onAddTimelineEvent,
  onUpdateTimelineEvent,
  onDeleteClient
}: ClientManagementProps) {
  
  // Tab states for search/filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (initialStatusFilter) {
      setStatusFilter(initialStatusFilter);
    }
  }, [initialStatusFilter]);
  
  // Add Client Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClientData, setNewClientData] = useState({
    name: '',
    caseNumber: '',
    birthdate: '',
    phone: '',
    address: '',
    householdType: '1인 가구',
    householdTypeCustom: '',
    economicType: '일반',
    economicSubTypes: [] as string[],
    medicalType: '',
    hasDisability: false,
    disabilityType: '',
    disabilitySeverity: '' as '경증' | '중증' | '',
    primaryNeeds: '',
    manager: currentUser.name + ' 사회복지사',
    status: '일반' as CaseStatus
  });

  // Client Details Edit State
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [editedClientInfo, setEditedClientInfo] = useState<Client | null>(null);

  // New Record Form Tab (Inside Client Detail)
  const [activeRecordTab, setActiveRecordTab] = useState<'consultation' | 'service' | 'item'>('consultation');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  
  // Forms state
  const [consultationForm, setConsultationForm] = useState({
    date: new Date().toISOString().split('T')[0],
    title: '',
    details: '',
  });

  const [serviceForm, setServiceForm] = useState({
    date: new Date().toISOString().split('T')[0],
    title: '',
    category: '경제적 지원' as ServiceCategory,
    provider: '',
    details: '',
  });

  const [itemForm, setItemForm] = useState({
    date: new Date().toISOString().split('T')[0],
    itemId: '',
    quantity: 1,
    sponsor: '',
    details: '',
    photoUrl: ''
  });

  // Upload/Camera Simulation state
  const [dragActive, setDragActive] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll or open forms from Dashboard deep links
  useEffect(() => {
    if (selectedClientId === 'add') {
      onSelectClient(null);
      setIsAddModalOpen(true);
    }
  }, [selectedClientId]);

  // Selected Client
  const selectedClient = clients.find(c => c.id === selectedClientId) || null;

  // Selected Client's Timeline
  const clientEvents = events
    .filter(e => e.clientId === selectedClientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Filter clients
  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.phone.includes(searchQuery) ||
                          (c.caseNumber && c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          c.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // 3.2 Duplication category check inside service form
  const isDuplicateServiceCategory = selectedClientId && serviceForm.category && (() => {
    // Check if client is currently receiving a service in this category in the last 6 months
    const activeServiceInCat = events.find(e => 
      e.clientId === selectedClientId && 
      e.type === 'service' && 
      e.category === serviceForm.category &&
      new Date(e.date).getTime() > new Date('2026-01-01').getTime() // recent 2026
    );
    return activeServiceInCat ? activeServiceInCat : null;
  })();

  // Handle Drag & Drop for File Upload
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processUploadedFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setUploadedImage(e.target.result as string);
          setItemForm(prev => ({ ...prev, photoUrl: e.target?.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const triggerMockCamera = () => {
    // Generate a beautiful mock delivery verification photo
    const mockPhotos = [
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', // package on bed
      'https://images.unsplash.com/photo-1594913785162-e6785368a1f7?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', // grocery package
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', // clean home delivery
      'https://images.unsplash.com/photo-1473186578172-c141e6798cf4?w=400&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'  // blanket gift
    ];
    const randomPhoto = mockPhotos[Math.floor(Math.random() * mockPhotos.length)];
    setUploadedImage(randomPhoto);
    setItemForm(prev => ({ ...prev, photoUrl: randomPhoto }));
  };

  // Submit Client Handler
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientData.name || !newClientData.phone) return;
    onAddClient(newClientData);
    // Reset
    setNewClientData({
      name: '',
      caseNumber: '',
      birthdate: '',
      phone: '',
      address: '',
      householdType: '1인 가구',
      householdTypeCustom: '',
      economicType: '일반',
      economicSubTypes: [],
      medicalType: '',
      hasDisability: false,
      disabilityType: '',
      disabilitySeverity: '',
      primaryNeeds: '',
      manager: currentUser.name + ' 사회복지사',
      status: '일반'
    });
    setIsAddModalOpen(false);
  };

  // Submit Consultation Record
  const handleSubmitConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !consultationForm.title || !consultationForm.details) return;
    
    if (editingEventId) {
      onUpdateTimelineEvent({
        id: editingEventId,
        clientId: selectedClientId,
        type: 'consultation',
        date: consultationForm.date,
        title: consultationForm.title,
        details: consultationForm.details,
        manager: currentUser.name + ' 사회복지사'
      });
      setEditingEventId(null);
    } else {
      onAddTimelineEvent(selectedClientId, {
        type: 'consultation',
        date: consultationForm.date,
        title: consultationForm.title,
        details: consultationForm.details,
        manager: currentUser.name + ' 사회복지사'
      });
    }

    // Reset
    setConsultationForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      details: '',
    });
  };

  // Submit Service Connection Record
  const handleSubmitService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !serviceForm.title || !serviceForm.provider) return;

    if (editingEventId) {
      onUpdateTimelineEvent({
        id: editingEventId,
        clientId: selectedClientId,
        type: 'service',
        date: serviceForm.date,
        title: serviceForm.title,
        category: serviceForm.category,
        provider: serviceForm.provider,
        details: serviceForm.details,
        manager: currentUser.name + ' 사회복지사'
      });
      setEditingEventId(null);
    } else {
      onAddTimelineEvent(selectedClientId, {
        type: 'service',
        date: serviceForm.date,
        title: serviceForm.title,
        category: serviceForm.category,
        provider: serviceForm.provider,
        details: serviceForm.details,
        manager: currentUser.name + ' 사회복지사'
      });
    }

    // Reset
    setServiceForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      category: '경제적 지원',
      provider: '',
      details: '',
    });
  };

  // Submit Item Distribution Record
  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !itemForm.itemId || !itemForm.quantity) return;

    const chosenItem = inventory.find(item => item.id === itemForm.itemId);
    if (!chosenItem) return;

    if (editingEventId) {
      onUpdateTimelineEvent({
        id: editingEventId,
        clientId: selectedClientId,
        type: 'item',
        date: itemForm.date,
        title: `후원 물품 지급: ${chosenItem.name} ${itemForm.quantity}${chosenItem.unit}`,
        details: itemForm.details || `${chosenItem.name} ${itemForm.quantity}${chosenItem.unit}을 직접 방문하여 안전을 확인하며 지급 완료하였습니다.`,
        itemId: itemForm.itemId,
        quantity: itemForm.quantity,
        manager: currentUser.name + ' 사회복지사',
        sponsor: itemForm.sponsor || chosenItem.sponsor,
        photoUrl: itemForm.photoUrl || undefined
      });
      setEditingEventId(null);
    } else {
      // Check inventory overflow for new items only
      if (chosenItem.currentQty < itemForm.quantity) {
        alert(`배분 실패: 해당 물품의 재고가 부족합니다. (현재 재고: ${chosenItem.currentQty} ${chosenItem.unit})`);
        return;
      }

      onAddTimelineEvent(selectedClientId, {
        type: 'item',
        date: itemForm.date,
        title: `후원 물품 지급: ${chosenItem.name} ${itemForm.quantity}${chosenItem.unit}`,
        details: itemForm.details || `${chosenItem.name} ${itemForm.quantity}${chosenItem.unit}을 직접 방문하여 안전을 확인하며 지급 완료하였습니다.`,
        itemId: itemForm.itemId,
        quantity: itemForm.quantity,
        manager: currentUser.name + ' 사회복지사',
        sponsor: itemForm.sponsor || chosenItem.sponsor,
        photoUrl: itemForm.photoUrl || undefined
      });
    }

    // Reset Form
    setItemForm({
      date: new Date().toISOString().split('T')[0],
      itemId: '',
      quantity: 1,
      sponsor: '',
      details: '',
      photoUrl: ''
    });
    setUploadedImage(null);
  };

  // Event Edit Helpers
  const handleSelectEventToEdit = (event: TimelineEvent) => {
    setEditingEventId(event.id);
    setActiveRecordTab(event.type);
    
    if (event.type === 'consultation') {
      setConsultationForm({
        date: event.date,
        title: event.title || '',
        details: event.details || ''
      });
    } else if (event.type === 'service') {
      setServiceForm({
        date: event.date,
        title: event.title || '',
        category: (event.category || '기타') as ServiceCategory,
        provider: event.provider || '',
        details: event.details || ''
      });
    } else if (event.type === 'item') {
      setItemForm({
        date: event.date,
        itemId: event.itemId || '',
        quantity: event.quantity || 1,
        sponsor: event.sponsor || '',
        details: event.details || '',
        photoUrl: event.photoUrl || ''
      });
      if (event.photoUrl) {
        setUploadedImage(event.photoUrl);
      } else {
        setUploadedImage(null);
      }
    }
    
    // Smooth scroll to the form card
    setTimeout(() => {
      document.getElementById('record-hub-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const handleCancelEventEdit = () => {
    setEditingEventId(null);
    setConsultationForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      details: '',
    });
    setServiceForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      category: '경제적 지원',
      provider: '',
      details: '',
    });
    setItemForm({
      date: new Date().toISOString().split('T')[0],
      itemId: '',
      quantity: 1,
      sponsor: '',
      details: '',
      photoUrl: ''
    });
    setUploadedImage(null);
  };

  // Setup Edit form
  const handleStartEdit = () => {
    if (selectedClient) {
      setEditedClientInfo({ ...selectedClient });
      setIsEditingClient(true);
    }
  };

  const handleSaveEdit = () => {
    if (editedClientInfo) {
      // Typically we'd update full client info
      // In our basic reducer in App.tsx, let's just make sure it edits client in state
      // For now, let's update in local state and push the security log
      onRenewAssessment(editedClientInfo.id); // Triggers re-render or status save
      setIsEditingClient(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="clients-management-section">
      
      {/* LEFT COLUMN: CLIENT DIRECTORY LIST (span 4/12 if selected to let info grow, else 7/12) */}
      <div className={`${selectedClient ? 'lg:col-span-4' : 'lg:col-span-7'} bg-white rounded-2xl border border-slate-100 shadow-xs flex flex-col h-[calc(100vh-180px)] min-h-[500px] transition-all duration-300`}>
        {/* Directory Header */}
        <div className="p-4 border-b border-slate-50 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-800 font-display">사례 대상자 통합 디렉토리</h2>
              <p className="text-xs text-slate-400">총 {filteredClients.length} 명의 프로필이 조회되었습니다</p>
            </div>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition"
              title="대상자 신규 등록 (Intake)"
              id="add-client-btn"
            >
              <Plus size={18} />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="이름, 연락처, 주소 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs focus:outline-hidden focus:border-blue-400 focus:bg-white transition"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {['all', '집중', '일반', '서비스', '종결'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
                  statusFilter === status 
                    ? 'bg-slate-800 text-white' 
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {status === 'all' ? '전체' : status}
              </button>
            ))}
          </div>
        </div>

        {/* Directory List Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50 p-2 space-y-1">
          {filteredClients.length > 0 ? (
            filteredClients.map(client => {
              const isSelected = client.id === selectedClientId;
              return (
                <div
                  key={client.id}
                  onClick={() => onSelectClient(client.id)}
                  className={`p-3 rounded-xl cursor-pointer transition flex flex-col gap-1.5 ${
                    isSelected 
                      ? 'bg-blue-50/70 border border-blue-100 shadow-2xs' 
                      : 'hover:bg-slate-50/50 border border-transparent'
                  }`}
                  id={`client-card-${client.id}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 font-display text-sm">{client.name}</span>
                      <span className="text-[10px] text-slate-400 font-medium">({client.birthdate.slice(2, 4)}년생)</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      client.status === '집중' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                      client.status === '일반' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                      client.status === '서비스' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                      'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}>
                      {client.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 truncate"><MapPin size={10} className="inline mr-1" />{client.address}</p>
                  
                  <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-dashed border-slate-100">
                    <span>욕구: {client.primaryNeeds.slice(0, 24)}...</span>
                    <span className="font-mono text-slate-500">{client.id}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 text-slate-400 text-xs">
              검색 조건과 일치하는 대상자가 없습니다.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: CLIENT DETAIL & TIMELINE & ADD LOG HUB (span 8/12 if selected to grow, else 5/12) */}
      <div className={`${selectedClient ? 'lg:col-span-8' : 'lg:col-span-5'} space-y-6 h-[calc(100vh-180px)] overflow-y-auto pr-1 transition-all duration-300`}>
        
        {selectedClient ? (
          <div className="space-y-6" id="client-detail-pane">
            
            {/* 1. Basic Client Information Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs relative" id="basic-info-card">
              
              {isEditingClient && editedClientInfo ? (
                // EDIT MODE FORM
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    onUpdateClient(editedClientInfo);
                    setIsEditingClient(false);
                    setEditedClientInfo(null);
                  }}
                  className="space-y-4 text-xs"
                  id="client-edit-form"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <Edit2 size={14} className="text-blue-500" /> 대상자 정보 수정
                    </h3>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingClient(false);
                          setEditedClientInfo(null);
                        }}
                        className="py-1 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                        id="btn-edit-cancel"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        className="py-1 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition shadow-xs"
                        id="btn-edit-save"
                      >
                        저장 완료
                      </button>
                    </div>
                  </div>

                  {/* Primary Personal Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">성함 *</label>
                      <input 
                        type="text" 
                        required
                        value={editedClientInfo.name}
                        onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, name: e.target.value } : null)}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                        id="edit-client-name"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">사례번호</label>
                      <input 
                        type="text" 
                        value={editedClientInfo.caseNumber || ''}
                        onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, caseNumber: e.target.value } : null)}
                        placeholder="예: 2026-0001"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400 font-mono"
                        id="edit-client-casenumber"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">생년월일 *</label>
                      <input 
                        type="date" 
                        required
                        value={editedClientInfo.birthdate}
                        onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, birthdate: e.target.value } : null)}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                        id="edit-client-birthdate"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">연락처 *</label>
                      <input 
                        type="text" 
                        required
                        value={editedClientInfo.phone}
                        onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, phone: e.target.value } : null)}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                        id="edit-client-phone"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">주소 *</label>
                    <input 
                      type="text" 
                      required
                      value={editedClientInfo.address}
                      onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, address: e.target.value } : null)}
                      className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                      id="edit-client-address"
                    />
                  </div>

                  {/* Household Type Select */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">가구 유형 *</label>
                      <select 
                        value={['1인 가구', '부부 세대', '성인 자녀-부모 세대', '아동과 함께 거주하는 세대', '한부모(모) 가정', '한부모(부) 가정', '조손가정', '기타'].includes(editedClientInfo.householdType) ? editedClientInfo.householdType : '기타'}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditedClientInfo(prev => {
                            if (!prev) return null;
                            return { 
                              ...prev, 
                              householdType: val,
                              householdTypeCustom: val === '기타' ? (prev.householdTypeCustom || '') : ''
                            };
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400 font-semibold text-slate-800"
                        id="edit-client-householdtype"
                      >
                        <option value="1인 가구">1인 가구</option>
                        <option value="부부 세대">부부 세대</option>
                        <option value="성인 자녀-부모 세대">성인 자녀-부모 세대</option>
                        <option value="아동과 함께 거주하는 세대">아동과 함께 거주하는 세대</option>
                        <option value="한부모(모) 가정">한부모(모) 가정</option>
                        <option value="한부모(부) 가정">한부모(부) 가정</option>
                        <option value="조손가정">조손가정</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>
                    {editedClientInfo.householdType === '기타' && (
                      <div>
                        <label className="block text-slate-500 font-medium mb-1">기타 가구 유형 직접 입력 *</label>
                        <input 
                          type="text" 
                          required
                          value={editedClientInfo.householdTypeCustom || ''}
                          onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, householdTypeCustom: e.target.value } : null)}
                          placeholder="예: 조부모 및 다가구 동거"
                          className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                          id="edit-client-householdtype-custom"
                        />
                      </div>
                    )}
                  </div>

                  {/* Economic Type Section */}
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-600 font-semibold mb-1">경제 유형</label>
                        <select
                          value={editedClientInfo.economicType || '일반'}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditedClientInfo(prev => {
                              if (!prev) return null;
                              return {
                                ...prev,
                                economicType: val,
                                economicSubTypes: val === '수급' ? (prev.economicSubTypes || []) : [],
                                medicalType: val === '수급' ? prev.medicalType : ''
                              };
                            });
                          }}
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg font-semibold text-slate-800"
                          id="edit-client-economictype"
                        >
                          <option value="수급">수급</option>
                          <option value="차상위">차상위</option>
                          <option value="국가유공자">국가유공자</option>
                          <option value="기타저소득">기타저소득</option>
                          <option value="일반">일반</option>
                        </select>
                      </div>
                    </div>

                    {/* Conditional sub-fields for '수급' */}
                    {editedClientInfo.economicType === '수급' && (
                      <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2">
                        <span className="block text-slate-500 font-semibold">수급 세부 유형 (중복 선택 가능)</span>
                        <div className="flex flex-wrap gap-4 pt-1">
                          {['생계', '주거', '의료', '교육'].map(sub => {
                            const isChecked = (editedClientInfo.economicSubTypes || []).includes(sub);
                            return (
                              <label key={sub} className="flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                                <input 
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setEditedClientInfo(prev => {
                                      if (!prev) return null;
                                      const current = prev.economicSubTypes || [];
                                      let updated;
                                      if (checked) {
                                        updated = [...current, sub];
                                      } else {
                                        updated = current.filter(t => t !== sub);
                                      }
                                      const medicalType = updated.includes('의료') ? prev.medicalType : '';
                                      return {
                                        ...prev,
                                        economicSubTypes: updated,
                                        medicalType
                                      };
                                    });
                                  }}
                                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                {sub}
                              </label>
                            );
                          })}
                        </div>

                        {/* Medical type selection if '의료' is selected */}
                        {(editedClientInfo.economicSubTypes || []).includes('의료') && (
                          <div className="pt-2 border-t border-slate-50 flex items-center gap-3">
                            <span className="text-slate-500 font-medium">의료급여 종류 (선택사항):</span>
                            <div className="flex gap-3">
                              {['1종', '2종'].map(med => (
                                <label key={med} className="flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                                  <input 
                                    type="radio"
                                    name="medicalTypeRadio"
                                    checked={editedClientInfo.medicalType === med}
                                    onChange={() => setEditedClientInfo(prev => prev ? { ...prev, medicalType: med } : null)}
                                    className="border-slate-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  {med}
                                </label>
                              ))}
                              {editedClientInfo.medicalType && (
                                <button
                                  type="button"
                                  onClick={() => setEditedClientInfo(prev => prev ? { ...prev, medicalType: '' } : null)}
                                  className="text-[10px] text-rose-500 font-bold hover:underline"
                                >
                                  선택 해제
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Disability Section */}
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5">
                    <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={!!editedClientInfo.hasDisability}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setEditedClientInfo(prev => prev ? { 
                            ...prev, 
                            hasDisability: checked,
                            disabilityType: checked ? (prev.disabilityType || '') : '',
                            disabilitySeverity: checked ? (prev.disabilitySeverity || '') : ''
                          } : null);
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        id="edit-client-hasdisability"
                      />
                      <span>장애 여부 (등록장애 또는 판정장애 상태가 있음)</span>
                    </label>

                    {editedClientInfo.hasDisability && (
                      <div className="bg-white p-3 rounded-lg border border-slate-100 grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-500 font-medium mb-1">무슨 장애인지 (장애 유형) *</label>
                          <input 
                            type="text"
                            required
                            value={editedClientInfo.disabilityType || ''}
                            onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, disabilityType: e.target.value } : null)}
                            placeholder="예: 지체장애, 시각장애, 지적장애"
                            className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white"
                            id="edit-client-disabilitytype"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-500 font-medium mb-1">장애 정도 *</label>
                          <div className="flex gap-4 pt-2">
                            {['경증', '중증'].map(sev => (
                              <label key={sev} className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                                <input 
                                  type="radio"
                                  name="disabilitySeverityRadio"
                                  checked={editedClientInfo.disabilitySeverity === sev}
                                  onChange={() => setEditedClientInfo(prev => prev ? { ...prev, disabilitySeverity: sev as '경증' | '중증' } : null)}
                                  className="border-slate-300 text-blue-600 focus:ring-blue-500"
                                />
                                {sev}
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary Needs */}
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">핵심 욕구 및 상담 주석 *</label>
                    <textarea 
                      rows={3}
                      required
                      value={editedClientInfo.primaryNeeds}
                      onChange={(e) => setEditedClientInfo(prev => prev ? { ...prev, primaryNeeds: e.target.value } : null)}
                      className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white focus:outline-hidden focus:border-blue-400"
                      id="edit-client-primaryneeds"
                    />
                  </div>
                </form>
              ) : (
                // VIEW MODE LAYOUT
                <>
                  {/* Card Header & Status Selector */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg font-display">
                        {selectedClient.name.slice(0, 2)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h1 className="text-xl font-bold text-slate-800 font-display">{selectedClient.name}</h1>
                          <span className="text-xs text-slate-400 font-mono">ID: {selectedClient.id}</span>
                          {selectedClient.caseNumber && (
                            <span className="text-xs bg-slate-100 text-slate-700 font-mono font-bold px-2 py-0.5 rounded border border-slate-200">
                              사례번호: {selectedClient.caseNumber}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">담당: {selectedClient.manager} | 등록일: {selectedClient.registrationDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button 
                        onClick={() => {
                          setEditedClientInfo({ ...selectedClient });
                          setIsEditingClient(true);
                        }}
                        className="py-1.5 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-lg border border-slate-200 text-xs transition flex items-center gap-1 cursor-pointer shadow-2xs"
                        id="btn-trigger-edit"
                      >
                        <Edit2 size={12} /> 정보 수정
                      </button>

                      <select 
                        value={selectedClient.status}
                        onChange={(e) => onUpdateClientStatus(selectedClient.id, e.target.value as CaseStatus)}
                        className="text-xs font-bold border border-slate-200 bg-white p-1.5 rounded-lg text-slate-700 outline-hidden"
                      >
                        <option value="집중">집중</option>
                        <option value="일반">일반</option>
                        <option value="서비스">서비스</option>
                        <option value="종결">종결</option>
                      </select>

                      {currentUser.role !== '사례관리자' && (
                        <button 
                          onClick={() => {
                            if (confirm('이 대상자의 모든 기록을 영구 삭제하시겠습니까?')) {
                              onDeleteClient(selectedClient.id);
                            }
                          }}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded-lg transition"
                          title="관리자 전용: 대상자 정보 완전삭제"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Client Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                    <div className="space-y-3">
                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">생년월일 / 연락처</span>
                        <p className="text-slate-800 font-medium">
                          <Calendar size={12} className="inline mr-1 text-slate-400" /> {selectedClient.birthdate} 
                          <span className="mx-2 text-slate-300">|</span> 
                          <Phone size={12} className="inline mr-1 text-slate-400" /> {selectedClient.phone}
                        </p>
                      </div>
                      
                      {/* Household Type View */}
                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">가구 유형</span>
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full font-bold inline-block border border-blue-100">
                          {selectedClient.householdType === '기타' 
                            ? `기타 (${selectedClient.householdTypeCustom || '기타 가구'})` 
                            : selectedClient.householdType}
                        </span>
                      </div>

                      {/* Economic Type View */}
                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">경제 유형</span>
                        {selectedClient.economicType ? (
                          <div className="space-y-1">
                            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full font-bold inline-block border border-emerald-100">
                              {selectedClient.economicType}
                            </span>
                            {selectedClient.economicType === '수급' && selectedClient.economicSubTypes && selectedClient.economicSubTypes.length > 0 && (
                              <div className="text-[10px] text-slate-500 pl-1 font-semibold flex items-center gap-1">
                                <span>↳ 세부수급: {selectedClient.economicSubTypes.join(', ')}</span>
                                {selectedClient.economicSubTypes.includes('의료') && selectedClient.medicalType && (
                                  <span className="bg-indigo-50 text-indigo-600 px-1 py-0.2 rounded font-mono font-bold">
                                    {selectedClient.medicalType}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic font-medium">정보 미등록 (일반 기본값)</span>
                        )}
                      </div>

                      {/* Disability Status View */}
                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5">장애 등록 상태</span>
                        {selectedClient.hasDisability ? (
                          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full font-bold inline-block border border-amber-100">
                            장애 있음: {selectedClient.disabilityType || '유형 미정'} ({selectedClient.disabilitySeverity || '정도 미정'})
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-full font-medium inline-block border border-slate-100">
                            장애 없음 (비등록 가구원)
                          </span>
                        )}
                      </div>

                      <div>
                        <span className="text-slate-400 font-semibold block mb-0.5 font-display">주소</span>
                        <p className="text-slate-800 font-medium leading-relaxed">
                          <MapPin size={12} className="inline mr-1 text-slate-400" /> {selectedClient.address}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600 font-bold block mb-0.5">핵심 욕구 및 상담 주석 (Needs)</span>
                        <span className="text-[10px] text-blue-600 font-black">집중 모니터링</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed font-medium">
                        {selectedClient.primaryNeeds}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Re-assessment Box (3.4) */}
              <div className="mt-5 p-3.5 bg-rose-50/50 border border-rose-100 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="text-rose-500" size={16} />
                  <div>
                    <p className="font-semibold text-rose-800">정기 사례 재사정 주기 점검</p>
                    <p className="text-slate-500 text-[11px]">최근 재사정일: <span className="font-bold text-rose-700">{selectedClient.lastAssessmentDate}</span> (주기: 12개월)</p>
                  </div>
                </div>
                <button 
                  onClick={() => onRenewAssessment(selectedClient.id)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
                >
                  <History size={12} /> 지금 재사정 완료 갱신
                </button>
              </div>

            </div>

            {/* 2. Add New Case Record Hub (Consultation / Service / Item) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs relative" id="record-hub-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800 font-display">
                  {editingEventId ? '사례 개입 기록 수정 중 ✏️' : '현장 실시간 기록 등록 허브'}
                </h3>
                {editingEventId && (
                  <button
                    type="button"
                    onClick={handleCancelEventEdit}
                    className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold text-[11px] rounded-lg transition"
                  >
                    수정 취소
                  </button>
                )}
              </div>
              
              {/* Record Hub Tabs */}
              <div className="flex border-b border-slate-100 mb-4 text-xs font-semibold">
                <button
                  onClick={() => setActiveRecordTab('consultation')}
                  className={`flex-1 pb-2 border-b-2 transition ${
                    activeRecordTab === 'consultation' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  상담 기록지 작성
                </button>
                <button
                  onClick={() => setActiveRecordTab('service')}
                  className={`flex-1 pb-2 border-b-2 transition ${
                    activeRecordTab === 'service' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  외부 연계 사업 등록
                </button>
                <button
                  onClick={() => setActiveRecordTab('item')}
                  className={`flex-1 pb-2 border-b-2 transition ${
                    activeRecordTab === 'item' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  후원 물품 배분 처리
                </button>
              </div>

              {/* Record Form Bodies */}
              {activeRecordTab === 'consultation' && (
                <form onSubmit={handleSubmitConsultation} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">상담 일자</label>
                      <input 
                        type="date" 
                        value={consultationForm.date}
                        onChange={(e) => setConsultationForm(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">상담 대분류</label>
                      <input 
                        type="text" 
                        value={consultationForm.title}
                        onChange={(e) => setConsultationForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="예: 정기 유선 안부 상담, 긴급 내방 면담"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">상담 상세 내용 및 실무자 소견</label>
                    <textarea 
                      rows={3}
                      value={consultationForm.details}
                      onChange={(e) => setConsultationForm(prev => ({ ...prev, details: e.target.value }))}
                      placeholder="상담 과정 및 주요 욕구, 차기 개입 계획 등을 자세히 명기하세요..."
                      className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl focus:bg-white"
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    className={`w-full py-2 font-bold rounded-xl transition ${
                      editingEventId ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {editingEventId ? '상담 기록 수정 완료 ✏️' : '상담 기록 저장 및 서명 완료'}
                  </button>
                </form>
              )}

              {activeRecordTab === 'service' && (
                <form onSubmit={handleSubmitService} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">연계 개시일</label>
                      <input 
                        type="date" 
                        value={serviceForm.date}
                        onChange={(e) => setServiceForm(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">연계 사업 구분 (카테고리)</label>
                      <select 
                        value={serviceForm.category}
                        onChange={(e) => setServiceForm(prev => ({ ...prev, category: e.target.value as ServiceCategory }))}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                      >
                        <option value="경제적 지원">경제적 지원</option>
                        <option value="정서 지원">정서 지원</option>
                        <option value="주거 지원">주거 지원</option>
                        <option value="의료 지원">의료 지원</option>
                        <option value="교육/고용 지원">교육/고용 지원</option>
                        <option value="기타">기타</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">사업명 (연계 프로젝트)</label>
                      <input 
                        type="text" 
                        value={serviceForm.title}
                        onChange={(e) => setServiceForm(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="예: 긴급 생계 지원금 연계"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                        required
                      />
                    </div>
                  </div>

                  {/* 3.2 Duplication Check Indicator */}
                  {isDuplicateServiceCategory && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 font-medium flex items-start gap-2">
                      <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-[11px]">⚠️ 중복 연계 감지 (Duplication Check Alert)</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          본 대상자는 이미 <span className="font-bold text-amber-700">{isDuplicateServiceCategory.date}</span>에 <span className="font-bold text-amber-700">{isDuplicateServiceCategory.provider}</span>를 통해 [{isDuplicateServiceCategory.category}] 분야 서비스를 제공받고 있습니다. 중복 및 중첩 수혜 가능성이 있는지 확인하세요.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">제공 및 협조 기관</label>
                      <input 
                        type="text" 
                        value={serviceForm.provider}
                        onChange={(e) => setServiceForm(prev => ({ ...prev, provider: e.target.value }))}
                        placeholder="예: 강남구 희망복지단, 푸드마켓"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">비고 및 조율 주석</label>
                      <input 
                        type="text" 
                        value={serviceForm.details}
                        onChange={(e) => setServiceForm(prev => ({ ...prev, details: e.target.value }))}
                        placeholder="연계 세부 내용 입력..."
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className={`w-full py-2 font-bold rounded-xl transition ${
                      editingEventId ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {editingEventId ? '연계 사업 기록 수정 완료 ✏️' : '중복 검사 및 신규 연계 등록 완료'}
                  </button>
                </form>
              )}

              {activeRecordTab === 'item' && (
                <form onSubmit={handleSubmitItem} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">지급 일자</label>
                      <input 
                        type="date" 
                        value={itemForm.date}
                        onChange={(e) => setItemForm(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">지급 물품 (보유 재고 연동)</label>
                      <select 
                        value={itemForm.itemId}
                        onChange={(e) => {
                          const item = inventory.find(i => i.id === e.target.value);
                          setItemForm(prev => ({ 
                            ...prev, 
                            itemId: e.target.value,
                            sponsor: item ? item.sponsor : ''
                          }));
                        }}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl font-medium"
                        required
                      >
                        <option value="">-- 물품 선택 --</option>
                        {inventory.map(item => (
                          <option key={item.id} value={item.id}>
                            {item.name} (잔고: {item.currentQty}{item.unit})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">지급 수량</label>
                      <input 
                        type="number" 
                        min={1}
                        value={itemForm.quantity}
                        onChange={(e) => setItemForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">후원처 (출처)</label>
                      <input 
                        type="text" 
                        value={itemForm.sponsor}
                        onChange={(e) => setItemForm(prev => ({ ...prev, sponsor: e.target.value }))}
                        placeholder="자동 입력됨"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl text-slate-500 bg-slate-100/50"
                        readOnly
                      />
                    </div>
                  </div>

                  {/* Drag-and-Drop and Camera Upload simulation */}
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">전달 인증 사진 또는 증빙 영수증 (Usability File Upload & Camera)</label>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                      
                      {/* Upload Area */}
                      <div 
                        className={`md:col-span-8 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                          dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'
                        }`}
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={20} className="mx-auto text-slate-400 mb-1" />
                        <p className="font-semibold text-slate-700 text-[11px]">인증샷 파일을 드래그해 놓거나 클릭하여 업로드</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">JPG, PNG 파일 최대 5MB 지원</p>
                        <input 
                          type="file" 
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept="image/*"
                          className="hidden" 
                        />
                      </div>

                      {/* Web Camera Simulation trigger */}
                      <div className="md:col-span-4 flex flex-col gap-2">
                        <button 
                          type="button"
                          onClick={triggerMockCamera}
                          className="py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition"
                        >
                          <Camera size={14} /> 태블릿 카메라 촬영
                        </button>
                        
                        {uploadedImage ? (
                          <div className="relative border border-slate-100 rounded-lg overflow-hidden h-12 w-full bg-slate-50 flex items-center p-1">
                            <img src={uploadedImage} alt="Preview" className="h-10 w-14 object-cover rounded" />
                            <span className="text-[9px] text-slate-500 ml-2 font-mono truncate max-w-[100px]">인증샷_첨부완료.png</span>
                            <button 
                              type="button" 
                              onClick={() => { setUploadedImage(null); setItemForm(prev => ({ ...prev, photoUrl: '' })); }}
                              className="absolute right-1 text-slate-400 hover:text-slate-600"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <div className="h-12 border border-slate-100 rounded-lg border-dashed bg-slate-50 flex items-center justify-center text-[10px] text-slate-400">
                            미첨부 (현장 즉시 배분)
                          </div>
                        )}
                      </div>

                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 font-medium mb-1">배분 비고 (예: 전달 주소 변경, 요구 피드백 등)</label>
                    <input 
                      type="text" 
                      value={itemForm.details}
                      onChange={(e) => setItemForm(prev => ({ ...prev, details: e.target.value }))}
                      placeholder="특이사항이 있을 시 적어주세요..."
                      className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
                    />
                  </div>

                  <button 
                    type="submit"
                    className={`w-full py-2 font-bold rounded-xl transition shadow-xs ${
                      editingEventId ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {editingEventId ? '물품 배분 기록 수정 완료 ✏️' : '실시간 재고 소각 및 물품 지원 등록'}
                  </button>
                </form>
              )}

            </div>

            {/* 3. Comprehensive Timeline */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <History className="text-slate-500" size={18} />
                  <h3 className="font-bold text-slate-800 font-display">사례 통합 개입 실적 타임라인 (Chronological Timeline)</h3>
                </div>
                <span className="text-xs text-slate-400">최신순 정렬</span>
              </div>

              <div className="relative border-l-2 border-slate-100 pl-6 ml-3 space-y-6">
                {clientEvents.length > 0 ? (
                  clientEvents.map(event => {
                    return (
                      <div key={event.id} className="relative" id={`timeline-event-${event.id}`}>
                        
                        {/* Timeline Bullet Accent Icon */}
                        <span className={`absolute -left-[35px] top-1.5 p-1 rounded-full border-2 border-white text-white ${
                          event.type === 'consultation' ? 'bg-blue-500' :
                          event.type === 'service' ? 'bg-emerald-500' :
                          'bg-indigo-500'
                        }`}>
                          <span className="w-2.5 h-2.5 block text-center leading-none text-[8px] font-bold">
                            {event.type === 'consultation' ? '상' :
                             event.type === 'service' ? '연' : '물'}
                          </span>
                        </span>

                        {/* Timeline Event Content Card */}
                        <div 
                          onClick={() => handleSelectEventToEdit(event)}
                          className="bg-slate-50/50 hover:bg-blue-50/40 hover:border-blue-200 p-4 rounded-xl border border-slate-100 space-y-2 cursor-pointer transition-all duration-200 group relative"
                          title="클릭하여 이 개입 실적 기록을 수정합니다"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-slate-800 text-xs sm:text-sm group-hover:text-blue-700 transition-colors">{event.title}</h4>
                              <span className={`px-2 py-0.2 rounded text-[9px] font-bold ${
                                event.type === 'consultation' ? 'bg-blue-50 text-blue-600' :
                                event.type === 'service' ? 'bg-emerald-50 text-emerald-600' :
                                'bg-indigo-50 text-indigo-600'
                              }`}>
                                {event.type === 'consultation' ? '전문 상담' :
                                 event.type === 'service' ? `서비스 연계: ${event.category}` :
                                 '물품 지원 실적'}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{event.date}</span>
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed font-medium">
                            {event.details}
                          </p>

                          {/* Extra info for non-consultations */}
                          {event.type === 'service' && (
                            <div className="flex gap-4 text-[10px] text-slate-500 pt-2 border-t border-slate-100 font-medium">
                              <span><Building2 size={10} className="inline mr-1" />제공처: {event.provider}</span>
                              {event.manager && <span><User size={10} className="inline mr-1" />담당자: {event.manager}</span>}
                            </div>
                          )}

                          {event.type === 'item' && (
                            <div className="space-y-2 pt-2 border-t border-slate-100">
                              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                                <span>후원처: {event.sponsor}</span>
                                {event.quantity && <span>지급량: {event.quantity}개</span>}
                              </div>
                              {event.photoUrl && (
                                <div className="mt-2 rounded-lg overflow-hidden border border-slate-100 max-w-[200px]">
                                  <img src={event.photoUrl} alt="지급 실사" className="w-full h-24 object-cover hover:scale-105 transition duration-300" referrerPolicy="no-referrer" />
                                </div>
                              )}
                            </div>
                          )}

                          <div className="text-[9px] text-slate-400 font-mono flex justify-between items-center pt-2 border-t border-slate-100/40">
                            <span className="text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                              ✏️ 클릭하여 기록 내용 수정하기
                            </span>
                            <span>고유코드: {event.id}</span>
                          </div>

                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 text-slate-400 text-xs pl-0">
                    등록된 상담 및 지원 개입 이력이 존재하지 않습니다.
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-16 text-center text-slate-400 flex flex-col items-center justify-center space-y-4 h-[calc(100vh-180px)]">
            <UserPlus size={48} className="text-slate-300" />
            <div>
              <p className="font-bold text-slate-700">디렉토리에서 대상자를 선택하세요</p>
              <p className="text-xs mt-1 text-slate-400">또는 상단 플러스 버튼을 클릭하여 신규 Intake 정보 카드를 등록하세요.</p>
            </div>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="mt-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
            >
              <UserPlus size={14} /> 신규 대상자 추가 (Intake)
            </button>
          </div>
        )}

      </div>

      {/* INTAKE / CLIENT CREATION MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <UserPlus className="text-blue-600" size={20} />
                <h3 className="font-bold text-slate-800 font-display">신규 사례 대상자 인테이크 (Intake) 등록</h3>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="mt-4 space-y-4 text-xs" id="intake-form">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">성함 *</label>
                  <input 
                    type="text" 
                    required
                    value={newClientData.name}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="홍길동"
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                    id="add-client-name"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">사례번호</label>
                  <input 
                    type="text" 
                    value={newClientData.caseNumber}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, caseNumber: e.target.value }))}
                    placeholder="예: 2026-0005"
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white font-mono"
                    id="add-client-casenumber"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">생년월일 *</label>
                  <input 
                    type="date" 
                    required
                    value={newClientData.birthdate}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, birthdate: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                    id="add-client-birthdate"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">연락처 *</label>
                  <input 
                    type="text" 
                    required
                    value={newClientData.phone}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="010-0000-0000"
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                    id="add-client-phone"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">가구 유형 *</label>
                  <select 
                    value={newClientData.householdType}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, householdType: e.target.value, householdTypeCustom: e.target.value === '기타' ? '' : prev.householdTypeCustom }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white text-slate-800 font-medium"
                    id="add-client-householdtype"
                  >
                    <option value="1인 가구">1인 가구</option>
                    <option value="부부 세대">부부 세대</option>
                    <option value="성인 자녀-부모 세대">성인 자녀-부모 세대</option>
                    <option value="아동과 함께 거주하는 세대">아동과 함께 거주하는 세대</option>
                    <option value="한부모(모) 가정">한부모(모) 가정</option>
                    <option value="한부모(부) 가정">한부모(부) 가정</option>
                    <option value="조손가정">조손가정</option>
                    <option value="기타">기타 (직접 작성)</option>
                  </select>
                </div>
                {newClientData.householdType === '기타' && (
                  <div>
                    <label className="block text-slate-500 font-medium mb-1">기타 가구 유형 설명 *</label>
                    <input 
                      type="text" 
                      required
                      value={newClientData.householdTypeCustom}
                      onChange={(e) => setNewClientData(prev => ({ ...prev, householdTypeCustom: e.target.value }))}
                      placeholder="예: 조부모 및 성인 자녀"
                      className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                      id="add-client-householdtype-custom"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">대상자 구분 *</label>
                  <select 
                    value={newClientData.status}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, status: e.target.value as CaseStatus }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white font-semibold text-slate-800"
                    id="add-client-status"
                  >
                    <option value="집중">집중 (집중관리)</option>
                    <option value="일반">일반 (일반관리)</option>
                    <option value="서비스">서비스 (서비스연계)</option>
                    <option value="종결">종결</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1 font-display font-semibold">경제 유형 *</label>
                  <select 
                    value={newClientData.economicType}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, economicType: e.target.value, economicSubTypes: [], medicalType: '' }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white font-semibold text-slate-800"
                    id="add-client-economictype"
                  >
                    <option value="수급">수급</option>
                    <option value="차상위">차상위</option>
                    <option value="국가유공자">국가유공자</option>
                    <option value="기타저소득">기타저소득</option>
                    <option value="일반">일반</option>
                  </select>
                </div>
              </div>

              {/* Conditional sub-types for '수급' in Intake */}
              {newClientData.economicType === '수급' && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
                  <span className="block text-slate-500 font-semibold">수급 세부 유형 (중복 선택)</span>
                  <div className="flex gap-4">
                    {['생계', '주거', '의료', '교육'].map(sub => {
                      const isChecked = newClientData.economicSubTypes.includes(sub);
                      return (
                        <label key={sub} className="flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setNewClientData(prev => {
                                let updated = prev.economicSubTypes;
                                if (checked) {
                                  updated = [...updated, sub];
                                } else {
                                  updated = updated.filter(t => t !== sub);
                                }
                                return {
                                  ...prev,
                                  economicSubTypes: updated,
                                  medicalType: updated.includes('의료') ? prev.medicalType : ''
                                };
                              });
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          {sub}
                        </label>
                      );
                    })}
                  </div>

                  {newClientData.economicSubTypes.includes('의료') && (
                    <div className="pt-2 border-t border-slate-200/60 flex items-center gap-3">
                      <span className="text-slate-500 font-medium">의료급여 종류 (선택사항):</span>
                      <div className="flex gap-3">
                        {['1종', '2종'].map(med => (
                          <label key={med} className="flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                            <input 
                              type="radio"
                              name="intakeMedicalType"
                              checked={newClientData.medicalType === med}
                              onChange={() => setNewClientData(prev => ({ ...prev, medicalType: med }))}
                              className="border-slate-300 text-blue-600"
                            />
                            {med}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Disability registration in Intake */}
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={newClientData.hasDisability}
                    onChange={(e) => setNewClientData(prev => ({ ...prev, hasDisability: e.target.checked, disabilityType: '', disabilitySeverity: '' }))}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    id="add-client-hasdisability"
                  />
                  <span>장애 여부 (등록장애 상태가 있음)</span>
                </label>

                {newClientData.hasDisability && (
                  <div className="bg-white p-2.5 rounded-lg border border-slate-100 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">장애 유형 *</label>
                      <input 
                        type="text"
                        required
                        value={newClientData.disabilityType}
                        onChange={(e) => setNewClientData(prev => ({ ...prev, disabilityType: e.target.value }))}
                        placeholder="예: 지체장애, 지적장애"
                        className="w-full bg-slate-50 border border-slate-100 p-2 rounded-lg"
                        id="add-client-disabilitytype"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-medium mb-1">장애 정도 *</label>
                      <div className="flex gap-4 pt-1.5">
                        {['경증', '중증'].map(sev => (
                          <label key={sev} className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                            <input 
                              type="radio"
                              name="intakeDisabilitySeverity"
                              checked={newClientData.disabilitySeverity === sev}
                              onChange={() => setNewClientData(prev => ({ ...prev, disabilitySeverity: sev as '경증' | '중증' }))}
                              className="border-slate-300 text-blue-600"
                            />
                            {sev}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1 font-display">주소 *</label>
                <input 
                  type="text" 
                  required
                  value={newClientData.address}
                  onChange={(e) => setNewClientData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="서울특별시 강남구 역삼로..."
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                  id="add-client-address"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">초기 내방 핵심 상담 내용 및 가구 욕구 (Primary Needs) *</label>
                <textarea 
                  rows={3}
                  required
                  value={newClientData.primaryNeeds}
                  onChange={(e) => setNewClientData(prev => ({ ...prev, primaryNeeds: e.target.value }))}
                  placeholder="대상자가 호소하는 당면 문제 및 사회복지사 초기 주석을 기록하세요..."
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                  id="add-client-primaryneeds"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                  id="btn-intake-cancel"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-xs"
                  id="btn-intake-submit"
                >
                  사례 접수 완료 및 대기등록
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
