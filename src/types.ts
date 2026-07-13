export type CaseStatus = '집중' | '일반' | '서비스' | '종결';

export type ServiceCategory = '경제적 지원' | '정서 지원' | '주거 지원' | '의료 지원' | '교육/고용 지원' | '기타';

export interface Client {
  id: string;
  name: string;
  caseNumber?: string; // 사례번호
  birthdate: string;
  phone: string;
  address: string;
  householdType: string; // 가구 유형 (1인 가구, 부부 세대, 성인 자녀-부모 세대, 아동과 함께 거주하는 세대, 한부모(모) 가정, 한부모(부) 가정, 조손가정, 기타)
  householdTypeCustom?: string; // 기타 가구 유형 수기 작성 내용
  economicType?: string; // 경제 유형 (수급, 차상위, 국가유공자, 기타저소득, 일반)
  economicSubTypes?: string[]; // 수급 세부 선택: 생계, 주거, 의료, 교육
  medicalType?: string; // 의료 선택 시 1종, 2종 (선택)
  hasDisability?: boolean; // 장애 여부
  disabilityType?: string; // 장애 유형 (무슨 장애인지)
  disabilitySeverity?: '경증' | '중증' | ''; // 장애 정도 (경증, 중증)
  primaryNeeds: string;
  status: CaseStatus;
  manager: string;
  registrationDate: string;
  lastAssessmentDate: string; // 최근 사례 재사정일
}

export type EventType = 'consultation' | 'service' | 'item';

export interface TimelineEvent {
  id: string;
  clientId: string;
  type: EventType;
  date: string;
  title: string;
  details: string;
  // Specific properties based on type
  category?: ServiceCategory;
  provider?: string;
  manager?: string;
  itemId?: string;
  quantity?: number;
  sponsor?: string;
  photoUrl?: string; // For item handovers or receipts
}

export interface InventoryItem {
  id: string;
  name: string;
  currentQty: number;
  totalQty: number;
  unit: string;
  sponsor: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  agenda: string;
  attendees: string[];
  notes?: string;
  status: 'upcoming' | 'completed';
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  actor: string;
  role: '사례관리자' | '사례관리 팀장' | '기관 관리자';
  action: string;
  target: string;
  ipAddress: string;
  status: '정상' | '경고' | '위험';
}

export interface SmartNotification {
  id: string;
  type: 'assessment' | 'meeting' | 'warning' | 'info';
  message: string;
  date: string;
  read: boolean;
  targetId?: string; // Client ID or Meeting ID
}
