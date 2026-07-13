import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Plus, 
  ChevronRight, 
  CheckCircle, 
  AlertCircle,
  X,
  FileSpreadsheet,
  Layers,
  FileCheck2,
  BookmarkCheck
} from 'lucide-react';
import { Meeting, Client } from '../types';

interface MeetingSchedulerProps {
  meetings: Meeting[];
  clients: Client[];
  onAddMeeting: (meeting: Omit<Meeting, 'id' | 'status'>) => void;
  onCompleteMeeting: (id: string, notes: string) => void;
}

export default function MeetingScheduler({
  meetings,
  clients,
  onAddMeeting,
  onCompleteMeeting
}: MeetingSchedulerProps) {
  
  const [isAddMeetingOpen, setIsAddMeetingOpen] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  
  // New Meeting Form State
  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    location: '지정 세미나실',
    agenda: '',
    attendees: [] as string[],
    newAttendee: ''
  });

  // Resolve meeting notes state
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Handle adding attendee to state list
  const addAttendee = () => {
    if (newMeeting.newAttendee.trim()) {
      setNewMeeting(prev => ({
        ...prev,
        attendees: [...prev.attendees, prev.newAttendee.trim()],
        newAttendee: ''
      }));
    }
  };

  const removeAttendee = (index: number) => {
    setNewMeeting(prev => ({
      ...prev,
      attendees: prev.attendees.filter((_, i) => i !== index)
    }));
  };

  const handleSubmitMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeeting.title || !newMeeting.date || newMeeting.attendees.length === 0) {
      alert('회의 제목, 일자 및 1인 이상의 참석자를 입력해 주세요.');
      return;
    }
    onAddMeeting({
      title: newMeeting.title,
      date: newMeeting.date,
      time: newMeeting.time,
      location: newMeeting.location,
      agenda: newMeeting.agenda,
      attendees: newMeeting.attendees
    });
    // Reset
    setNewMeeting({
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '14:00',
      location: '지정 세미나실',
      agenda: '',
      attendees: [],
      newAttendee: ''
    });
    setIsAddMeetingOpen(false);
  };

  const handleResolveMeeting = (id: string) => {
    if (!resolutionNotes.trim()) {
      alert('사례판정의 최종 의결 및 결정사항 회의록을 입력해 주세요.');
      return;
    }
    onCompleteMeeting(id, resolutionNotes);
    setResolutionNotes('');
    setSelectedMeetingId(null);
  };

  const selectedMeeting = meetings.find(m => m.id === selectedMeetingId) || null;

  // Clients requiring assessment alerts (last assessment > 12 months ago, in 2025 or earlier)
  const overdueAssessments = clients.filter(c => {
    const year = parseInt(c.lastAssessmentDate.split('-')[0]);
    return year <= 2025 && c.status !== '종결';
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="meeting-scheduler-section">
      
      {/* LEFT COLUMN: UPCOMING MEETINGS & AD-HOC ACTIONS (span 7/12) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Title Header */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider font-display">Scheduler & Meetings</span>
            <h2 className="text-2xl font-bold text-slate-800 font-display">정기 사례회의 및 다자간 회의록</h2>
            <p className="text-xs text-slate-400 mt-0.5">통합사례관리 전문 판정 회의와 부서 간 회동 일정을 조율하고 회의록을 공식 보관합니다.</p>
          </div>
          <button
            onClick={() => setIsAddMeetingOpen(true)}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-xs self-start sm:self-auto"
          >
            <Plus size={16} /> 신규 사례회의 주선
          </button>
        </div>

        {/* Meetings List */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <CalendarIcon className="text-indigo-500" size={16} /> 예정된 통합 사례 개입 회의록
          </h3>

          <div className="space-y-4">
            {meetings.map(meeting => {
              const isSelected = meeting.id === selectedMeetingId;
              return (
                <div 
                  key={meeting.id}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    isSelected 
                      ? 'border-indigo-400 bg-indigo-50/20' 
                      : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                  onClick={() => setSelectedMeetingId(meeting.id)}
                  id={`meeting-card-${meeting.id}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-slate-800 text-sm">{meeting.title}</h4>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          meeting.status === 'completed' 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100 animate-pulse'
                        }`}>
                          {meeting.status === 'completed' ? '종결/의결완료' : '개최 예정'}
                        </span>
                      </div>
                      
                      <div className="flex gap-4 text-[11px] text-slate-400 pt-1">
                        <span className="font-mono"><Clock size={11} className="inline mr-1" />{meeting.date} {meeting.time}</span>
                        <span><MapPin size={11} className="inline mr-1" />{meeting.location}</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-400 mt-1" />
                  </div>

                  <p className="text-xs text-slate-600 mt-3 font-medium leading-relaxed bg-white/65 p-2 rounded-lg border border-slate-100">
                    <span className="font-bold text-slate-700">의제:</span> {meeting.agenda}
                  </p>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-3 pt-2 border-t border-slate-100/70">
                    <span className="truncate max-w-[200px]"><Users size={10} className="inline mr-1" />{meeting.attendees.join(', ')}</span>
                    <span className="font-mono">코드: {meeting.id}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: SELECTED MEETING REVIEWS & ALERTS (span 5/12) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Selected Meeting Action Details */}
        {selectedMeeting ? (
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-50 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">사례회의 회록 및 자문 보고</h3>
              <button onClick={() => setSelectedMeetingId(null)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-bold block mb-1">회의 기본 정보</span>
                <p className="font-semibold text-slate-800">{selectedMeeting.title}</p>
                <p className="text-slate-500 font-medium font-mono mt-0.5">{selectedMeeting.date} {selectedMeeting.time} | {selectedMeeting.location}</p>
              </div>

              <div>
                <span className="text-slate-400 font-bold block mb-1">참석 전문위원 및 간사</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedMeeting.attendees.map(att => (
                    <span key={att} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold">
                      {att}
                    </span>
                  ))}
                </div>
              </div>

              {selectedMeeting.status === 'upcoming' ? (
                <div className="bg-indigo-50/50 p-4 border border-indigo-100 rounded-xl space-y-3">
                  <span className="text-indigo-800 font-bold block">회의록 결과 보고 및 서명 처리</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    본 회의에서 의결된 최종 판정 결과 및 대상자 지원 한도 결정액 등 회의 실효록을 명기하여 사례회의를 종결 처리합니다.
                  </p>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">최종 결정사항 및 자문 소견 *</label>
                    <textarea 
                      rows={4}
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="예: 신규 이지은 세대의 우울증 지수를 감안하여 정서 심리 매칭을 최종 승인함. 연 50만원 지원 및 겨울이불 지급 한도 초과 증설 동의..."
                      className="w-full bg-white border border-slate-200 p-2 rounded-lg"
                      required
                    />
                  </div>
                  <button 
                    onClick={() => handleResolveMeeting(selectedMeeting.id)}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-xs shadow-xs"
                  >
                    의결 완료 및 회의 종결서 생성
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50/50 p-4 border border-emerald-100 rounded-xl space-y-2">
                  <span className="text-emerald-800 font-bold block flex items-center gap-1">
                    <BookmarkCheck size={16} /> 사례회의록 공식 의결 전문
                  </span>
                  <div className="text-slate-700 leading-relaxed bg-white p-3 rounded-lg border border-slate-100 font-medium">
                    {selectedMeeting.notes}
                  </div>
                  <p className="text-[10px] text-slate-400 text-right">
                    의결 시점: {selectedMeeting.date} (회의 폐쇄 완료)
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-8 text-center text-slate-400 text-xs">
            좌측 목록에서 회의 일정을 선택하면 상세 회의록 기록 및 의결 보고를 작성할 수 있습니다.
          </div>
        )}

        {/* Overdue Re-assessment Alerts Panel (3.4) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="text-rose-500" size={18} />
            <h3 className="font-bold text-slate-800 text-sm">사례 재사정(Re-assessment) 도래 안내</h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            복지 사각지대 및 고착화 방지를 위해 매 12개월마다 대상자의 가구 소득 변화와 지지 체계를 전면 재평가해야 합니다.
          </p>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {overdueAssessments.length > 0 ? (
              overdueAssessments.map(c => (
                <div key={c.id} className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{c.name}</span>
                    <span className="text-slate-400 text-[10px] block font-mono">ID: {c.id} | 최종일: {c.lastAssessmentDate}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-black rounded-sm text-[9px]">
                    12개월 경과
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-slate-400 text-[11px]">
                모든 집중 사례 관리 세대의 재평가 주기가 정상 범주에 있습니다.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* MODAL: ADD CASE MEETING */}
      {isAddMeetingOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarIcon className="text-indigo-600" size={18} />
                <h3 className="font-bold text-slate-800 font-display">신규 통합 사례회의 개최 예약</h3>
              </div>
              <button onClick={() => setIsAddMeetingOpen(false)} className="text-slate-400 hover:text-slate-600">
                <Plus size={18} className="rotate-45" />
              </button>
            </div>

            <form onSubmit={handleSubmitMeeting} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-medium mb-1">회의 안건 / 제목 *</label>
                <input 
                  type="text" 
                  required
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="예: 7월 3차 긴급 솔루션 위원회 개최"
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-medium mb-1">일자 *</label>
                  <input 
                    type="date" 
                    required
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-medium mb-1">개최 시각 *</label>
                  <input 
                    type="time" 
                    required
                    value={newMeeting.time}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">장소 *</label>
                <input 
                  type="text" 
                  required
                  value={newMeeting.location}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">주요 의제 개요 및 대상 세대 간략 명시</label>
                <textarea 
                  rows={3}
                  value={newMeeting.agenda}
                  onChange={(e) => setNewMeeting(prev => ({ ...prev, agenda: e.target.value }))}
                  placeholder="회의에서 주로 해결하고자 하는 갈등 및 다자간 자원 동원 목적..."
                  className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl focus:bg-white"
                />
              </div>

              {/* Attendance Management */}
              <div>
                <label className="block text-slate-500 font-medium mb-1">참석 자문 및 실무위원 목록 * (1명 이상)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newMeeting.newAttendee}
                    onChange={(e) => setNewMeeting(prev => ({ ...prev, newAttendee: e.target.value }))}
                    placeholder="참석자 이름 및 직함 (예: 최선희 동장, 김영태 자문교수)"
                    className="flex-1 bg-slate-50 border border-slate-100 p-2 rounded-xl"
                  />
                  <button 
                    type="button"
                    onClick={addAttendee}
                    className="py-2 px-4 bg-indigo-50 text-indigo-600 rounded-xl font-bold"
                  >
                    추가
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100 min-h-[50px]">
                  {newMeeting.attendees.length > 0 ? (
                    newMeeting.attendees.map((att, i) => (
                      <span key={i} className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-md font-semibold flex items-center gap-1 text-[10px]">
                        {att}
                        <button type="button" onClick={() => removeAttendee(i)} className="text-indigo-400 hover:text-indigo-600 font-bold">
                          <X size={10} />
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-[10px] self-center">추가된 참석자가 없습니다.</span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsAddMeetingOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  취소
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs"
                >
                  사례 회의 소집 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
