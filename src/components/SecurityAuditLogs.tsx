import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  FileLock, 
  Terminal, 
  CheckCircle, 
  Info, 
  User, 
  Database,
  Lock
} from 'lucide-react';
import { SecurityLog } from '../types';

interface SecurityAuditLogsProps {
  logs: SecurityLog[];
}

export default function SecurityAuditLogs({ logs }: SecurityAuditLogsProps) {
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          log.target.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6" id="security-audit-logs-section">
      
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider font-display font-bold">Privacy & Security Audit</span>
          <h2 className="text-2xl font-bold text-slate-800 font-display flex items-center gap-2">
            <Lock className="text-rose-500" size={24} /> 개인정보 접속 및 오남용 방지 통제 감사원장
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            [대한민국 개인정보보호법 및 사회복지사업법]에 의거하여, 담당 대상자의 민감정보를 열람·가공한 모든 기록이 삭제 불가능한 타임라인 블록으로 기록됩니다.
          </p>
        </div>
      </div>

      {/* Security Info Card */}
      <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl border border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-rose-400">
            <FileLock size={18} />
            <span className="font-bold">고강도 종단간 암호화</span>
          </div>
          <p className="text-slate-400 leading-relaxed font-medium">
            주민번호, 상세 진료소견, 주소 및 소득정보는 데이터베이스에 AES-256 비트 군사 등급 암호키로 블라인드 보관 처리되며, 담당자로 인가된 복지사 외에는 유실 노출되지 않습니다.
          </p>
        </div>

        <div className="space-y-2 border-slate-800 md:border-l md:pl-6">
          <div className="flex items-center gap-2 text-amber-400">
            <ShieldAlert size={18} />
            <span className="font-bold">역할기반 권한 제어 (RBAC)</span>
          </div>
          <p className="text-slate-400 leading-relaxed font-medium">
            사례관리 실무자, 사례관리 팀장, 최고 기관장 등의 세분화된 등급을 보장하여, 권한 밖의 타 부서 대상자 조회나 대량 다운로드를 사전에 완벽히 경고 차단합니다.
          </p>
        </div>

        <div className="space-y-2 border-slate-800 md:border-l md:pl-6">
          <div className="flex items-center gap-2 text-emerald-400">
            <Terminal size={18} />
            <span className="font-bold">블록체인형 변경감지 로그</span>
          </div>
          <p className="text-slate-400 leading-relaxed font-medium">
            일체의 인위적 위조가 불가능하도록 시스템 단에서 로그 파일의 해시값(SHA-256)을 자동 생성하여 보관하며, 감사관 감사 시 열람 이력의 공신력을 100% 보장합니다.
          </p>
        </div>
      </div>

      {/* Search & Audit Table */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Database className="text-rose-500" size={16} /> 실시간 시스템 감사 데이터베이스 (Audit Ledger)
          </h3>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto text-xs">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="복지사명, 가공 이력, 대상자명 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-100 rounded-lg focus:outline-hidden"
              />
            </div>

            {/* Status Selector */}
            <div className="flex gap-1">
              {['all', '정상', '경고', '위험'].map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                    statusFilter === st 
                      ? 'bg-slate-800 text-white' 
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {st === 'all' ? '전체 상태' : st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Table */}
        <div className="border border-slate-100 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500">
                <th className="p-3 w-40 font-mono">가공 시점 (Timestamp)</th>
                <th className="p-3 w-48">사용자 계정 (Actor / Role)</th>
                <th className="p-3 w-32 text-center">보안 상태</th>
                <th className="p-3">개입 및 가공 행위</th>
                <th className="p-3 w-44">대상 세대 및 자산</th>
                <th className="p-3 w-36 font-mono">접속 단말 IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/30">
                    <td className="p-3 text-slate-400 font-mono">{log.timestamp}</td>
                    <td className="p-3">
                      <p className="font-bold text-slate-800 flex items-center gap-1">
                        <User size={12} className="text-slate-400" /> {log.actor}
                      </p>
                      <p className="text-[10px] text-slate-400">{log.role}</p>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        log.status === '정상' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        log.status === '경고' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                        'bg-rose-50 text-rose-600 border border-rose-100 animate-pulse'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-800 font-semibold">{log.action}</td>
                    <td className="p-3 text-slate-600 font-medium">{log.target}</td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">{log.ipAddress}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    일치하는 감사 로그 이력이 존재하지 않습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
