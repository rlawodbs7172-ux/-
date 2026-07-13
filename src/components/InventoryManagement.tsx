import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  History, 
  Search, 
  Building, 
  ChevronRight,
  User,
  Heart,
  TrendingUp,
  Award,
  CheckCircle,
  FileCheck
} from 'lucide-react';
import { 
  BarChart as ReChartsBarChart, 
  Bar as ReChartsBar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  Legend
} from 'recharts';
import { InventoryItem, TimelineEvent, Client } from '../types';

interface InventoryManagementProps {
  inventory: InventoryItem[];
  events: TimelineEvent[];
  clients: Client[];
  onAddInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  onRestockInventoryItem: (id: string, qty: number) => void;
}

export default function InventoryManagement({
  inventory,
  events,
  clients,
  onAddInventoryItem,
  onRestockInventoryItem
}: InventoryManagementProps) {

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals / Input states
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);

  const [newItem, setNewItem] = useState({
    name: '',
    currentQty: 20,
    totalQty: 20,
    unit: '개',
    sponsor: '',
  });

  // Selected item for detailed distribution analysis
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    inventory.length > 0 ? inventory[0].id : null
  );

  // If the selected item no longer exists or isn't set, default to first item
  const selectedItem = inventory.find(item => item.id === selectedItemId) || inventory[0] || null;

  // Search filter
  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sponsor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.sponsor) return;
    onAddInventoryItem({
      name: newItem.name,
      currentQty: newItem.currentQty,
      totalQty: newItem.totalQty,
      unit: newItem.unit,
      sponsor: newItem.sponsor
    });
    // Set selected to newly added item
    setSelectedItemId(newItem.name); // Will be mapped when parent updates
    // Reset
    setNewItem({
      name: '',
      currentQty: 20,
      totalQty: 20,
      unit: '개',
      sponsor: '',
    });
    setIsAddItemOpen(false);
  };

  // 1. Get distributions specifically for the selected item
  const selectedItemDistributions = events.filter(e => 
    e.type === 'item' && 
    (e.itemId === selectedItem?.id || (selectedItem && e.title.includes(selectedItem.name)))
  );

  // 2. Group by manager: "사례관리사 별로 누구에게 몇개씩 나갔는지"
  interface ManagerDistribution {
    managerName: string;
    distributions: {
      clientName: string;
      quantity: number;
      date: string;
      title: string;
    }[];
    totalQty: number;
  }

  const managerGroupedMap: { [key: string]: ManagerDistribution } = {};

  selectedItemDistributions.forEach(dist => {
    const managerName = dist.manager || '이선아 사회복지사'; // fallback to 이선아 as default manager
    const targetClient = clients.find(c => c.id === dist.clientId);
    const clientName = targetClient ? targetClient.name : '비지정 대상자';
    const quantity = dist.quantity || 1;

    if (!managerGroupedMap[managerName]) {
      managerGroupedMap[managerName] = {
        managerName,
        distributions: [],
        totalQty: 0
      };
    }

    managerGroupedMap[managerName].distributions.push({
      clientName,
      quantity,
      date: dist.date,
      title: dist.title
    });
    managerGroupedMap[managerName].totalQty += quantity;
  });

  const caseworkerDistributions = Object.values(managerGroupedMap);

  // 3. Stacked bar chart data: "대상자별 물품 지급 수량 분포"
  // For each client, calculate the sum of each item distributed to them
  const clientItemChartData = clients.map(client => {
    const clientDists = events.filter(e => e.type === 'item' && e.clientId === client.id);
    const dataPoint: { [key: string]: any } = { name: client.name };
    
    // Initialize all inventory items to 0
    inventory.forEach(item => {
      dataPoint[item.name] = 0;
    });

    // Sum quantities
    clientDists.forEach(dist => {
      const item = inventory.find(i => i.id === dist.itemId || dist.title.includes(i.name));
      if (item) {
        dataPoint[item.name] += (dist.quantity || 1);
      }
    });

    return dataPoint;
  }).filter(dp => {
    // Only show clients who have received at least one item to keep the chart clean & focused
    return Object.keys(dp).some(key => key !== 'name' && dp[key] > 0);
  });

  // Recharts theme colors
  const itemColors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

  return (
    <div className="space-y-6" id="inventory-management-section">
      
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider font-display font-medium">Resource Distribution Hub</span>
          <h2 className="text-2xl font-bold text-slate-800 font-display">후원 물품 수급 및 배분 원장</h2>
          <p className="text-xs text-slate-400 mt-0.5">지역사회의 협력으로 수급된 후원 물품을 실시간으로 확인하고 일괄 매칭합니다.</p>
        </div>
        <div>
          <button
            onClick={() => setIsAddItemOpen(true)}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
          >
            <Plus size={16} /> 신규 물품군 코드 등록
          </button>
        </div>
      </div>

      {/* Grid Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Inventory List (span 6/12) */}
        <div className="lg:col-span-6 space-y-4">
          
          {/* List Header with Search */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Package className="text-indigo-500" size={16} /> 기관 보유 후원자산 실물 잔량 목록
              </h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
                <input 
                  type="text" 
                  placeholder="물품명, 기부 후원처 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs focus:outline-hidden focus:border-indigo-400 focus:bg-white transition"
                />
              </div>
            </div>

            <p className="text-xs text-slate-400">
              💡 분석을 원하는 <b>후원 물품 카드를 클릭</b>하시면 우측에 사례관리사별 배분 기록 및 대상자별 시각화 그래프가 자동 생성됩니다.
            </p>

            {/* Inventory Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredInventory.map(item => {
                const ratio = Math.round((item.currentQty / item.totalQty) * 100);
                const isLow = ratio <= 40;
                const isSelected = selectedItem?.id === item.id;
                
                return (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedItemId(item.id)}
                    className={`p-4 rounded-xl border transition flex flex-col justify-between h-44 cursor-pointer relative overflow-hidden ${
                      isSelected 
                        ? 'ring-2 ring-indigo-600 border-indigo-600 bg-indigo-50/10' 
                        : isLow 
                          ? 'border-amber-100 bg-amber-50/20 hover:border-amber-200' 
                          : 'border-slate-100 bg-white hover:border-slate-200'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 right-0 w-3 h-3 bg-indigo-600 rounded-bl-lg" />
                    )}
                    
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-800 text-xs sm:text-sm truncate block max-w-[150px]">
                          {item.name}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                          isLow ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isLow ? '보유량 적음' : '보유량 양호'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        <Building size={10} className="inline mr-1" />기증처: {item.sponsor}
                      </p>
                    </div>

                    <div className="space-y-2 mt-4">
                      <div className="flex justify-between items-end text-xs font-mono">
                        <span className="text-slate-400">현재 보유량</span>
                        <span className="text-slate-800 font-bold text-sm">
                          {item.currentQty} <span className="text-xs text-slate-500 font-sans">{item.unit}</span> / {item.totalQty} {item.unit}
                        </span>
                      </div>
                      
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            isLow ? 'bg-amber-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${Math.min(ratio, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 font-semibold font-mono">
                        <span>보유율 {ratio}%</span>
                        <span>코드: {item.id}</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredInventory.length === 0 && (
                <div className="col-span-2 text-center py-10 text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-100">
                  조회된 물품이 없습니다.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Distribution Analytics & Breakdown (span 6/12) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Selected Item Breakdown Panel */}
          {selectedItem ? (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-5">
              
              <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    선택 물품 배분 통계
                  </span>
                  <h3 className="font-bold text-slate-800 text-base mt-1 flex items-center gap-1.5">
                    {selectedItem.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">기증처: {selectedItem.sponsor}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-semibold">총 배분량 / 최초 수입량</p>
                  <p className="text-lg font-extrabold text-indigo-600 font-mono mt-0.5">
                    {selectedItem.totalQty - selectedItem.currentQty} <span className="text-xs text-slate-500 font-sans font-medium">{selectedItem.unit}</span> / {selectedItem.totalQty} {selectedItem.unit}
                  </p>
                </div>
              </div>

              {/* 1. Caseworker Stats: "사례관리사 별로 누구에게 몇개씩 나갔는지" */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <User size={13} className="text-indigo-500" /> 사례관리사별 상세 배분 내역
                </h4>

                {caseworkerDistributions.length > 0 ? (
                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {caseworkerDistributions.map((cwd, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-100/80 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-700 text-xs flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                            {cwd.managerName}
                          </span>
                          <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-md font-bold">
                            총 지급량: {cwd.totalQty} {selectedItem.unit}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                          {cwd.distributions.map((d, dIdx) => (
                            <div key={dIdx} className="bg-white px-2 py-1.5 rounded-lg border border-slate-100 flex justify-between items-center text-[11px]">
                              <span className="text-slate-600 font-medium">{d.clientName} 대상자</span>
                              <span className="font-bold text-slate-800">{d.quantity}{selectedItem.unit}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 rounded-xl text-slate-400 text-xs border border-dashed border-slate-100">
                    해당 물품의 불출/지급 기록이 현재 없습니다.
                  </div>
                )}
              </div>

              {/* 2. Target clients' distributions of this specific item */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <TrendingUp size={13} className="text-indigo-500" /> 대상자별 {selectedItem.name} 지급 실적
                </h4>
                
                {selectedItemDistributions.length > 0 ? (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <ResponsiveContainer width="100%" height={160}>
                      <ReChartsBarChart 
                        data={clients.map(c => {
                          const qty = selectedItemDistributions
                            .filter(dist => dist.clientId === c.id)
                            .reduce((sum, dist) => sum + (dist.quantity || 1), 0);
                          return { name: c.name, 수량: qty };
                        }).filter(dp => dp.수량 > 0)} 
                        margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
                        <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                        <ReChartsBar dataKey="수량" fill="#6366F1" radius={[4, 4, 0, 0]} maxBarSize={30}>
                          {clients.map((c, index) => (
                            <Cell key={`cell-${index}`} fill="#4F46E5" />
                          ))}
                        </ReChartsBar>
                      </ReChartsBarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-6 bg-slate-50 rounded-xl text-slate-400 text-xs border border-dashed border-slate-100">
                    지급 데이터가 부족하여 차트가 활성화되지 않았습니다.
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs text-center py-12 text-slate-400 text-xs">
              선택된 물품 분석 정보가 없습니다. 물품을 등록해주세요.
            </div>
          )}

          {/* Stacked Chart for All Items: "대상자 별로 어느 물품이 몇개 나갔는지" */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Award className="text-indigo-500" size={16} /> 대상자별 전체 후원물품 수령 분포도
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">각 대상자 세대에 어떠한 종류의 물품들이 누적 배분되었는지 나타냅니다.</p>
            </div>

            {clientItemChartData.length > 0 ? (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <ResponsiveContainer width="100%" height={240}>
                  <ReChartsBarChart data={clientItemChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} allowDecimals={false} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                    {inventory.map((item, idx) => (
                      <ReChartsBar 
                        key={item.id} 
                        dataKey={item.name} 
                        stackId="a" 
                        fill={itemColors[idx % itemColors.length]} 
                        radius={idx === inventory.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]} 
                      />
                    ))}
                  </ReChartsBarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-100">
                물품 배분 실적이 없어 시각화 분포도가 준비되지 않았습니다.
              </div>
            )}
          </div>

          {/* Realtime distribution log (Timeline) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-3">
              <History className="text-indigo-500" size={16} /> 최근 후원물품 실시간 불출 이력
            </h3>

            <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
              {events.filter(e => e.type === 'item').length > 0 ? (
                events
                  .filter(e => e.type === 'item')
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map(dist => {
                    const targetClient = clients.find(c => c.id === dist.clientId);
                    return (
                      <div key={dist.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 text-xs">
                        <div className="flex justify-between items-center font-semibold">
                          <span className="text-indigo-600">{targetClient ? targetClient.name : '비지정 대상자'}</span>
                          <span className="text-slate-400 text-[10px] font-mono">{dist.date}</span>
                        </div>
                        <p className="font-medium text-slate-700 text-[11px]">{dist.title}</p>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100/70">
                          <span>기증처: {dist.sponsor}</span>
                          <span className="font-mono text-slate-400">담당: {dist.manager || '이선아'}</span>
                        </div>
                      </div>
                    );
                  })
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs">
                  최근 지급된 후원 물품 내역이 없습니다.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* MODAL: ADD NEW ITEM */}
      {isAddItemOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Package className="text-indigo-600" size={18} />
                <h3 className="font-bold text-slate-800 font-display">신규 후원물품 고유 분류코드 생성</h3>
              </div>
              <button onClick={() => setIsAddItemOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <Plus size={18} className="rotate-45" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-medium mb-1">물품 분류명 *</label>
                <input 
                  type="text" 
                  required
                  value={newItem.name}
                  onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="예: 영유아 분유 800g"
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">초기 입고수량 *</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    value={newItem.currentQty}
                    onChange={(e) => setNewItem(prev => ({ 
                      ...prev, 
                      currentQty: parseInt(e.target.value) || 0,
                      totalQty: parseInt(e.target.value) || 0
                    }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">수량 기본단위 (예: 채, 포대, 개) *</label>
                  <input 
                    type="text" 
                    required
                    value={newItem.unit}
                    onChange={(e) => setNewItem(prev => ({ ...prev, unit: e.target.value }))}
                    placeholder="포대, 박스 등"
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">후원인 / 기증 기관 *</label>
                <input 
                  type="text" 
                  required
                  value={newItem.sponsor}
                  onChange={(e) => setNewItem(prev => ({ ...prev, sponsor: e.target.value }))}
                  placeholder="예: 서울사회공동모금회, 롯데푸드 마트"
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsAddItemOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  기금 물품 코드 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
