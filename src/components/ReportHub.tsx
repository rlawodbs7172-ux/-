import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Calendar, 
  CheckCircle, 
  Sparkles, 
  FileCheck, 
  UserCheck, 
  Layers, 
  Copy,
  FileText
} from 'lucide-react';
import { Client, TimelineEvent, ServiceCategory } from '../types';

interface ReportHubProps {
  clients: Client[];
  events: TimelineEvent[];
}

export default function ReportHub({ clients, events }: ReportHubProps) {
  
  // Filtering options
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-07-31');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [reportType, setReportType] = useState<'individual' | 'aggregate'>('aggregate');

  // Copy/Export feedback state
  const [isCopied, setIsCopied] = useState(false);
  const [isExported, setIsExported] = useState(false);

  // Filter events within range
  const filteredEvents = events.filter(e => {
    const eventTime = new Date(e.date).getTime();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const matchesRange = eventTime >= start && eventTime <= end;

    const matchesCategory = categoryFilter === 'all' || 
                             (e.type === 'service' && e.category === categoryFilter) ||
                             (e.type === 'item' && categoryFilter === '경제적 지원'); // items fall under economic generally
    
    return matchesRange && matchesCategory;
  });

  // Calculate high-level aggregates
  const consultationsCount = filteredEvents.filter(e => e.type === 'consultation').length;
  const servicesCount = filteredEvents.filter(e => e.type === 'service').length;
  const itemsCount = filteredEvents.filter(e => e.type === 'item').length;
  
  // Unique clients assisted
  const assistedClientIds = Array.from(new Set(filteredEvents.map(e => e.clientId)));
  const clientsAssistedCount = assistedClientIds.length;

  // Render CSV copy contents
  const generateCSVData = () => {
    let csv = "구분\t지급/개입일자\t대상자 ID\t구분\t명칭 및 상세 내용\t연계처/후원처\t수량/카테고리\n";
    filteredEvents.forEach((e, idx) => {
      const client = clients.find(c => c.id === e.clientId);
      const clientName = client ? client.name : 'Unknown';
      const typeLabel = e.type === 'consultation' ? '상담' : e.type === 'service' ? '연계' : '물품';
      const origin = e.provider || e.sponsor || '-';
      const spec = e.category || (e.quantity ? `${e.quantity}개` : '-');
      csv += `${idx + 1}\t${e.date}\t${clientName}(${e.clientId})\t${typeLabel}\t${e.title}\t${origin}\t${spec}\n`;
    });
    return csv;
  };

  const handleCopyClipboard = () => {
    const csvText = generateCSVData();
    navigator.clipboard.writeText(csvText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleTriggerExcelDownload = () => {
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(generateCSVData());
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `WorkWalkTogether_실적보고서_${startDate}_to_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsExported(true);
    setTimeout(() => setIsExported(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="reports-hub-section">
      
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider font-display font-bold">Standard Automated reporting</span>
          <h2 className="text-2xl font-bold text-slate-800 font-display">사례관리 실적 및 자원배분 보고서 생성기</h2>
          <p className="text-xs text-slate-400 mt-0.5">조사 대상 기간 및 서비스 유형을 기반으로 관공서 제출용 대외 공문식 보고서를 실시간으로 추출합니다.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopyClipboard}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            {isCopied ? <CheckCircle size={14} className="text-emerald-500" /> : <Copy size={14} />} 
            {isCopied ? '복사 완료' : 'CSV 클립보드 복사'}
          </button>
          
          <button
            onClick={handleTriggerExcelDownload}
            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs"
          >
            {isExported ? <CheckCircle size={14} /> : <Download size={14} />}
            {isExported ? '엑셀 추출 완료' : '통계 엑셀(CSV) 다운로드'}
          </button>
        </div>
      </div>

      {/* Grid Filter Options */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs">
        <h3 className="font-bold text-slate-800 text-sm mb-4">보고서 추출 필터 및 조건</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-medium">
          <div>
            <label className="block text-slate-500 mb-1">조회 시작일</label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">조회 종료일</label>
            <div className="relative">
              <Calendar size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">자원 대분류 필터</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 p-2 rounded-xl"
            >
              <option value="all">전체 자원 및 상담</option>
              <option value="경제적 지원">경제적 지원</option>
              <option value="정서 지원">정서 지원</option>
              <option value="주거 지원">주거 지원</option>
              <option value="의료 지원">의료 지원</option>
              <option value="교육/고용 지원">교육/고용 지원</option>
              <option value="기타">기타</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">출력 양식 선택</label>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 gap-1">
              <button
                onClick={() => setReportType('aggregate')}
                className={`flex-1 py-1 rounded-lg text-center font-bold text-[11px] transition ${
                  reportType === 'aggregate' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-400'
                }`}
              >
                집계표 (통계)
              </button>
              <button
                onClick={() => setReportType('individual')}
                className={`flex-1 py-1 rounded-lg text-center font-bold text-[11px] transition ${
                  reportType === 'individual' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-400'
                }`}
              >
                개별 개입록
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Report Sheet Preview */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-4xl mx-auto space-y-6" id="printable-report">
        
        {/* Document Header */}
        <div className="text-center space-y-2 border-b-2 border-double border-slate-300 pb-6 relative">
          <h1 className="text-2xl font-black text-slate-800 tracking-widest font-display">
            통합 사례관리 서비스 및 물품 연계 실적 보고서
          </h1>
          <p className="text-xs text-slate-500 font-medium font-mono">
            추출 기간: {startDate} ~ {endDate} | 출력 기준일: {new Date().toISOString().split('T')[0]}
          </p>
          <span className="absolute top-2 right-2 px-2 py-1 border border-indigo-200 text-indigo-600 font-bold text-[10px] rounded-sm transform rotate-6 uppercase">
            워크투게더 전산인증본
          </span>
        </div>

        {/* Aggregate Performance Matrix */}
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <span className="text-[10px] text-slate-400 font-semibold block mb-1">지원 연계 총 세대수</span>
            <p className="text-lg font-bold text-slate-800">{clientsAssistedCount} 세대</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <span className="text-[10px] text-slate-400 font-semibold block mb-1">정기/안부 상담 실적</span>
            <p className="text-lg font-bold text-blue-600">{consultationsCount} 건</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <span className="text-[10px] text-slate-400 font-semibold block mb-1">민관 자원 연계 실적</span>
            <p className="text-lg font-bold text-emerald-600">{servicesCount} 건</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
            <span className="text-[10px] text-slate-400 font-semibold block mb-1">후원물품 무상배분</span>
            <p className="text-lg font-bold text-indigo-600">{itemsCount} 건</p>
          </div>
        </div>

        {/* Raw List Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500">
                <th className="p-3 text-center w-12">순번</th>
                <th className="p-3 w-24">지급/개입일자</th>
                <th className="p-3 w-32">대상자 명(코드)</th>
                <th className="p-3 w-16 text-center">구분</th>
                <th className="p-3">연계 세부 내역 및 사업명</th>
                <th className="p-3 w-36">연계처 / 기부 후원처</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((e, idx) => {
                  const client = clients.find(c => c.id === e.clientId);
                  const clientName = client ? client.name : 'Unknown';
                  return (
                    <tr key={e.id} className="hover:bg-slate-50/50">
                      <td className="p-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                      <td className="p-3 text-slate-500 font-mono">{e.date}</td>
                      <td className="p-3">
                        <span className="font-bold text-slate-800">{clientName}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">({e.clientId})</span>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          e.type === 'consultation' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                          e.type === 'service' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          'bg-indigo-50 text-indigo-600 border border-indigo-100'
                        }`}>
                          {e.type === 'consultation' ? '상담' : e.type === 'service' ? '연계' : '물품'}
                        </span>
                      </td>
                      <td className="p-3 leading-normal">
                        <p className="font-semibold text-slate-800">{e.title}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[280px]">{e.details}</p>
                      </td>
                      <td className="p-3 text-slate-600 font-medium">
                        {e.provider || e.sponsor || '자체 서비스'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    선택된 기간 및 분류 조건과 일치하는 개입 실적이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Official stamps / Seal signatures footer (Realistic Korean Welfare agency touch!) */}
        <div className="pt-12 border-t border-slate-200 flex flex-col items-center justify-center space-y-6">
          <p className="text-xs font-bold text-slate-600">위와 같이 2026년도 통합 사례관리 자원 제공 실적을 공식 보고합니다.</p>
          
          <div className="flex justify-between w-full max-w-md text-xs font-bold text-slate-700">
            <div className="text-center space-y-4">
              <span>작성자 (사례실무관)</span>
              <p className="pt-2 text-slate-500">이 선 아 (인)</p>
            </div>
            <div className="text-center space-y-4 relative">
              <span>확인자 (사례관리 팀장)</span>
              <p className="pt-2 text-slate-500">김 지 현 (인)</p>
              {/* Seal mockup */}
              <div className="absolute -right-4 bottom-0 w-8 h-8 rounded-full border-2 border-red-500 flex items-center justify-center text-red-500 text-[8px] font-bold tracking-tighter uppercase transform rotate-12">
                검인
              </div>
            </div>
            <div className="text-center space-y-4 relative">
              <span>결재권자 (기관장)</span>
              <p className="pt-2 text-slate-500">박 영 우 (직인생략)</p>
            </div>
          </div>

          <div className="text-center font-bold text-sm tracking-widest text-slate-800 pt-6">
            사단법인 서울케어종합사회복지관
          </div>
        </div>

      </div>

    </div>
  );
}
