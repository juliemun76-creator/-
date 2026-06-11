import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Activity, 
  Bell, 
  MapPin, 
  Pill, 
  Send, 
  Battery, 
  UserCheck, 
  AlertTriangle, 
  Phone, 
  RefreshCw, 
  Footprints, 
  Sparkles, 
  ShieldAlert, 
  MessageSquare,
  ChevronRight,
  Plus
} from 'lucide-react';
import { ParentState, Medication, ActivityLog, AlertMessage } from '../types';
import MapSimulator from './MapSimulator';

interface ChildViewProps {
  parentState: ParentState;
  updateParentState: (updater: (prev: ParentState) => ParentState) => void;
  onSendNudge: (message: string) => void;
  alerts: AlertMessage[];
  onResolveAlert: (alertId: string) => void;
}

const CHIEF_NUDGES = [
  "엄마, 날씨가 쌀쌀하니까 외출할 때 따뜻하게 가디건 꼭 걸치고 나가세요! ❤️",
  "사랑하는 엄마, 점심 시간 지났는데 까먹지 말고 약 미리 꼭 챙겨먹어~",
  "오늘 평소보다 보행수가 적으시네요. 물 자주 드시면서 가볍게 스트레칭 해주세요!",
  "집에 반찬 새로 부쳤어요. 이따 저녁에 안부 전화 드릴게요. 사랑해요 엄마~"
];

export default function ChildView({ parentState, updateParentState, onSendNudge, alerts, onResolveAlert }: ChildViewProps) {
  const [customNudge, setCustomNudge] = useState<string>('');
  const [tempMedName, setTempMedName] = useState<string>('');
  const [tempMedTime, setTempMedTime] = useState<string>('오전 09:00');
  const [showAddMed, setShowAddMed] = useState<boolean>(false);
  const [dialingNumber, setDialingNumber] = useState<string | null>(null);

  // Trigger Nudge Message
  const handleSendNudgeClick = (msg: string) => {
    onSendNudge(msg);
  };

  const handleSendCustomNudge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNudge.trim()) return;
    onSendNudge(customNudge.trim());
    setCustomNudge('');
  };

  // Add Custom Medication schedule from Child interface to sync to Parent's phone
  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempMedName.trim()) return;

    updateParentState(prev => {
      const newMed: Medication = {
        id: Math.random().toString(),
        name: tempMedName.trim(),
        time: tempMedTime,
        taken: false
      };
      const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      const newLog = {
        id: Math.random().toString(),
        time: curTime,
        title: `신규 복용 추가: ${newMed.name}`,
        description: `자녀측에서 부모님의 스마트폰 약 주기에 신규 의료품 복용 스케줄(${newMed.time})을 추가 등록 동기화했습니다.`,
        type: 'system' as const
      };

      return {
        ...prev,
        medications: [...prev.medications, newMed],
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });

    setTempMedName('');
    setShowAddMed(false);
  };

  // Calculate stats dynamically
  const takenMedsCount = parentState.medications.filter(m => m.taken).length;
  const totalMedsCount = parentState.medications.length;
  const medComplianceRate = totalMedsCount > 0 ? Math.round((takenMedsCount / totalMedsCount) * 100) : 0;

  // Generate dynamic AI Analyst reports depending on live states
  const getAiSummary = () => {
    const isSos = parentState.status === 'sos';
    const isOut = !parentState.currentLocation.isSafe;
    const isMorningTaken = parentState.medications.find(m => m.id === 'morning')?.taken;

    if (isSos) {
      return {
        status: 'critical',
        text: '부모님의 SOS 비상 사이렌 가동이 포착되었습니다. 119 소방 지휘 센터에 즉시 신고하시거나 이웃집 대표 안심 파트너에게 통신을 부탁하세요. 부모님 심전도 긴급 상황일 수 있습니다.',
        advice: '즉시 긴급 전화를 발송하고 위치 트래킹 실시간 좌표를 지속 확인해 주십시오.'
      };
    }
    if (isOut) {
      return {
        status: 'warning',
        text: '부모님이 사전 등록된 500m 안심 지리 권역을 이탈하여 "한강 야외체육공원" 부근에 도달하셨습니다. 평상시 경로를 벗어난 외출에 해당합니다.',
        advice: '부모님 건강 상태가 양호하신지 안부 따뜻한 톡톡 메시지 또는 전화를 걸어 안정을 점검해 주옵소서.'
      };
    }
    if (medComplianceRate === 100) {
      return {
        status: 'perfect',
        text: '부모용 효도 연동 앱의 복약 미션이 완벽하게 완료되었습니다! 아침, 점심, 저녁 지정 시간 내에 투약 이력이 실시간 검증 완료되었습니다.',
        advice: '잘 챙기시는 부모님께 "어머니, 약 너무 성실히 복용해 주셔서 기쁘다"는 칭찬 전화를 건네 사랑을 깊이 보여드리세요.'
      };
    }
    if (parentState.stepCount > 2500) {
      return {
        status: 'healthy',
        text: '부모님의 오늘의 보행 활동량이 활성화되어 혈액 순환 상태가 원활한 것으로 분석됩니다. 보행 감지 센서가 정상 동작 중이며 스마트폰 터치 반응도 좋습니다.',
        advice: '수분 섭취를 충분히 유도하는 안부 가벼운 톡을 한 개 송신하는 것이 긍정적입니다.'
      };
    }
    
    return {
      status: 'normal',
      text: '부모님의 상태가 비교적 양호하고 평온합니다. 스마트폰 잠금 해제 및 안부 응답을 통한 터치 기동 이력이 최신 안심 구역 내에서 감지되었습니다.',
      advice: '규칙적인 혈압 관리를 위해 다음 영양제 복용 간격을 유념하도록 지도해 주십시오.'
    };
  };

  const aiInsight = getAiSummary();

  const handleSimulateCall = () => {
    setDialingNumber('010-4829-1928');
    setTimeout(() => {
      setDialingNumber(null);
    }, 4500);
  };

  return (
    <div className="flex flex-col h-full bg-natural-bg border-x border-nature-border text-natural-text-dark relative" id="child-view-root">
      
      {/* Top Header Mockup */}
      <div className="bg-white text-natural-text-rich px-4 py-2 border-b border-nature-border flex items-center justify-between z-10" id="child-mock-status-bar">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-nature-sage" />
          <div>
            <h1 className="text-sm font-bold tracking-tight">마음연결 보호자 정보전</h1>
            <span className="block text-[9px] text-natural-text-muted font-mono font-bold">실시간 자녀용 든든 동기화</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#E8F0E7] py-1 px-3 rounded-full border border-nature-border text-[9px] font-bold text-nature-sage gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
            </span>
            <span>연결됨</span>
          </div>
        </div>
      </div>

      {/* Main Container Scrolling Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" id="child-view-scroll-panel">
        
        {/* EMERGENCY POPUP OVERLAY */}
        <AnimatePresence>
          {parentState.status === 'sos' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-nature-warning-bg border-2 border-nature-warning-border rounded-[32px] p-5 text-center shadow-md relative"
              id="child-sos-alert-box"
            >
              <div className="animate-pulse absolute top-4 right-4 text-nature-warning-accent">
                <Bell className="w-5 h-5" />
              </div>
              <ShieldAlert className="w-12 h-12 mx-auto text-nature-warning-red mb-2 animate-bounce" />
              <h3 className="text-base font-bold text-nature-warning-red">🚨 부모님의 긴급 SOS 구조 신호 수신</h3>
              <p className="text-xs text-natural-text-dark leading-relaxed mt-2 bg-white/70 p-3 rounded-2xl border border-nature-warning-border">
                부모님이 단말기 버튼을 수동 조작하여 SOS 신호를 작동시켰습니다. <br />
                <span className="font-bold">최종 안부:</span> {parentState.lastActiveTime} <br />
                <span className="font-bold">부모님 좌표:</span> {parentState.currentLocation.name}
              </p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button
                  onClick={handleSimulateCall}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                  id="child-dial-sos-phone-call-btn"
                >
                  <Phone className="w-4 h-4 fill-white text-white" />
                  <span>전화 즉시 연결</span>
                </button>
                <button
                  onClick={() => {
                    updateParentState(prev => ({ ...prev, status: 'active', sosCountdown: null }));
                  }}
                  className="bg-nature-warning-red hover:bg-red-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl transition shadow-xs cursor-pointer"
                  id="child-resolv-sos-btn"
                >
                  안심 상태로 해제
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DIALING POPUP MOCKUP PANEL */}
        {dialingNumber && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center text-slate-800 text-xs animate-pulse flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Phone className="w-4 h-4 fill-emerald-600 animate-spin text-emerald-600" />
              <span className="font-bold">부모님 폰({dialingNumber})으로 통화 통신 연결 점검...</span>
            </span>
            <button onClick={() => setDialingNumber(null)} className="text-[10px] bg-emerald-700 font-bold px-2 py-0.5 rounded text-white">종료</button>
          </div>
        )}

        {/* 1. STATE EXECUTIVE OVERVIEW */}
        <div className="grid grid-cols-2 gap-3" id="child-top-summary-grid">
          {/* Active health state card */}
          <div className="bg-white border border-nature-border rounded-[24px] p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-natural-text-muted">부모님 실시간 동태</span>
              <div className={`w-2.5 h-2.5 rounded-full ${parentState.status === 'active' ? 'bg-emerald-600' : 'bg-amber-600 animate-pulse'}`} />
            </div>
            <div className="mt-3">
              <span className={`text-[15px] font-bold tracking-tight ${parentState.status === 'active' ? 'text-nature-text-rich' : 'text-amber-850'}`}>
                {parentState.status === 'active' ? '실시간 정상 기동' : '안심 주의 필요'}
              </span>
              <span className="block text-[10px] text-natural-text-muted mt-0.5">최종 터치: {parentState.lastActiveTime}</span>
            </div>
          </div>

          {/* Stepping walk card */}
          <div className="bg-white border border-nature-border rounded-[24px] p-4 flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-natural-text-muted">오늘의 총 보행수</span>
              <Footprints className="w-4.5 h-4.5 text-nature-sage" />
            </div>
            <div className="mt-3">
              <span className="text-[15px] font-bold tracking-tight text-nature-sage">
                {parentState.stepCount.toLocaleString()} 걸음
              </span>
              <span className="block text-[10px] text-natural-text-muted mt-0.5">달성 마일스톤: {Math.min(100, Math.round(parentState.stepCount / 50))}%</span>
            </div>
          </div>
        </div>

        {/* 2. DYNAMIC REAL-TIME AI CARE ANALYST TIP */}
        <div className="bg-[#E8F0E7] border border-nature-border rounded-[32px] p-5 relative overflow-hidden" id="child-ai-analyst-panel">
          <div className="absolute top-0 right-0 p-3 opacity-15 pointer-events-none">
            <Sparkles className="w-16 h-16 text-nature-sage" />
          </div>
          <div className="flex items-center gap-1.5 border-b border-nature-border-deep pb-2 mb-2.5">
            <Sparkles className="w-4 h-4 text-nature-sage animate-spin" />
            <h4 className="text-[11px] font-bold tracking-wider text-nature-sage uppercase">AI 안심 리포트 어드바이저</h4>
          </div>
          <p className="text-xs text-[#3E3D39] leading-relaxed font-bold">
            "{aiInsight.text}"
          </p>
          <div className="mt-3 bg-white p-3 rounded-2xl border border-nature-border text-[10px] text-natural-text-dark flex items-start gap-1.5 font-sans leading-relaxed shadow-xs">
            <span className="font-bold underline text-nature-sage shrink-0">권장 조치:</span>
            <span>{aiInsight.advice}</span>
          </div>
        </div>

        {/* 3. HARDWARE METRICS (BATTERY & LOCATION TRACE) */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="child-device-status-box">
          <h3 className="text-[11px] font-bold text-natural-text-muted mb-3 tracking-wider border-b border-nature-border pb-2 uppercase flex items-center justify-between">
            <span>부모님 스마트폰 정보</span>
            {parentState.batteryLevel < 30 ? (
              <span className="bg-nature-warning-bg text-nature-warning-red px-2 py-0.5 rounded text-[9px] font-bold">배터리 요충전</span>
            ) : (
              <span className="text-nature-sage font-bold text-[9px]">단말 연결 원활</span>
            )}
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-1">
            <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-natural-bg border border-nature-border">
              <Battery className={`w-5 h-5 shrink-0 ${parentState.batteryLevel < 30 ? 'text-nature-warning-red' : 'text-nature-sage'}`} />
              <div>
                <span className="block text-[9px] text-natural-text-muted">배터리 잔량</span>
                <span className="text-xs font-bold text-natural-text-rich">{parentState.batteryLevel}% 충전됨</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-natural-bg border border-nature-border">
              <MapPin className="w-5 h-5 text-nature-sage shrink-0" />
              <div>
                <span className="block text-[9px] text-natural-text-muted">마지막 좌표</span>
                <span className="text-xs font-bold text-natural-text-rich truncate block max-w-[80px]">{parentState.currentLocation.name.split(' (')[0]}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. REAL-TIME GEOGRAPHIC RADAR & MAP TRACKER */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="child-live-position-map-card">
          <div className="flex items-center justify-between pb-2 mb-3.5 border-b border-nature-border">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-5 h-5 text-nature-sage animate-bounce" />
              <h3 className="text-sm font-bold text-natural-text-rich">실시간 정밀 위치 안심 권역</h3>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              parentState.currentLocation.isSafe 
                ? 'bg-[#E8F0E7] text-nature-sage border-nature-border' 
                : 'bg-nature-warning-bg text-nature-warning-red border-nature-warning-border'
            }`}>
              {parentState.currentLocation.isSafe ? '안심생활 존 지정지' : '⚠️ 경고: 안심 구역 탈출'}
            </span>
          </div>

          <div className="h-[230px] rounded-2xl overflow-hidden border border-nature-border" id="child-map-simulator-wrapper">
            <MapSimulator currentLocation={parentState.currentLocation} interactive={false} />
          </div>

          <p className="text-[10px] text-natural-text-muted mt-2.5 italic leading-normal">
            * 부모님 단말기 GPS 수집을 통한 모의 위치 궤적 정밀 동기화 상황입니다.
          </p>
        </div>

        {/* 5. MEDICATION SCHEDULER & DISPENSING PROGRESS */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="child-medication-tracking-card">
          <div className="flex items-center justify-between pb-2 mb-3.5 border-b border-nature-border">
            <div className="flex items-center gap-1.5">
              <Pill className="w-5 h-5 text-nature-sage" />
              <h3 className="text-sm font-bold text-natural-text-rich">복약 이행 안심 통계</h3>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-natural-text-dark">
                {takenMedsCount}/{totalMedsCount} 필터
              </span>
              <span className="text-[10px] text-nature-sage ml-1.5 font-bold">({medComplianceRate}%)</span>
            </div>
          </div>

          {/* List medications in detail */}
          <div className="space-y-2 mb-4">
            {parentState.medications.map((med, idx) => (
              <div 
                key={med.id}
                className="flex items-center justify-between p-3 bg-natural-bg border border-nature-border rounded-xl text-xs"
                id={`child-view-med-item-${idx}`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${med.taken ? 'bg-emerald-600' : 'bg-[#DED9CF]'}`} />
                  <div>
                    <span className={`font-bold block ${med.taken ? 'text-natural-text-muted' : 'text-natural-text-rich'}`}>{med.name}</span>
                    <span className="text-[10px] text-natural-text-muted">섭취 시간간격: {med.time}</span>
                  </div>
                </div>
                <div>
                  {med.taken ? (
                    <span className="text-nature-sage font-bold bg-[#E8F0E7] px-2.5 py-0.5 rounded-full text-[9px] border border-nature-border">
                      ✅ {med.takenTime} 완료
                    </span>
                  ) : (
                    <span className="text-natural-text-muted font-bold bg-white px-2.5 py-0.5 rounded-full text-[9px] border border-nature-border">
                      ⏳ 대기 중
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Toggle schedule form creator */}
          {showAddMed ? (
            <motion.form 
              onSubmit={handleAddMedication}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="bg-natural-bg border border-nature-border rounded-2xl p-4.5 space-y-3 mt-3 shadow-inner"
              id="child-add-med-form"
            >
              <div>
                <label className="block text-[10px] font-bold text-natural-text-muted mb-1">약 또는 건강 영양식품명</label>
                <input 
                  type="text" 
                  value={tempMedName}
                  onChange={(e) => setTempMedName(e.target.value)}
                  placeholder="예: 혈당 보조제, 오메가3 영양제"
                  className="w-full text-xs p-2.5 rounded-xl bg-white border border-nature-border-deep text-natural-text-rich focus:outline-hidden focus:border-nature-sage"
                  required
                  id="child-input-new-med-name"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-natural-text-muted mb-1">복용 의무시간 대</label>
                  <select 
                    value={tempMedTime}
                    onChange={(e) => setTempMedTime(e.target.value)}
                    className="w-full text-xs p-2 rounded bg-white border border-nature-border text-natural-text-dark focus:outline-hidden cursor-pointer"
                    id="child-select-new-med-time"
                  >
                    <option value="오전 08:00">오전 08:00 (아침식후)</option>
                    <option value="오전 09:30">오전 09:30</option>
                    <option value="오후 13:00">오후 13:00 (점심식후)</option>
                    <option value="오후 15:30">오후 15:30 (간식타임)</option>
                    <option value="오후 19:00">오후 19:00 (저녁식후)</option>
                    <option value="오후 21:00">오후 21:00 (취침전)</option>
                  </select>
                </div>
                <div className="flex items-end gap-1.5 animate-none">
                  <button 
                    type="submit" 
                    className="flex-1 bg-nature-sage hover:bg-nature-sage/95 font-bold text-xs py-2 px-2 rounded-xl text-white cursor-pointer"
                    id="child-add-med-submit-btn"
                  >
                    추가등록
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowAddMed(false)}
                    className="px-2.5 bg-white text-natural-text-muted border border-nature-border hover:bg-natural-bg text-xs py-2 rounded-xl cursor-pointer"
                    id="child-add-med-cancel-btn"
                  >
                    취소
                  </button>
                </div>
              </div>
            </motion.form>
          ) : (
            <button
              onClick={() => setShowAddMed(true)}
              className="w-full border border-dashed border-nature-border-deep hover:border-nature-sage/80 text-[11px] text-natural-text-muted font-bold p-3 rounded-2xl flex items-center justify-center gap-1 hover:text-nature-sage transition cursor-pointer"
              id="child-open-add-med-btn"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>부모님 안심 원격 복용일정 추가추가</span>
            </button>
          )}
        </div>

        {/* 6. SEND LOVE NOTE TO PARENT */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="child-send-note-card">
          <div className="flex items-center gap-1.5 pb-2 mb-3.5 border-b border-nature-border">
            <MessageSquare className="w-5 h-5 text-nature-sage" />
            <h3 className="text-sm font-bold text-natural-text-rich">사랑과 격려의 편지 원격 송버</h3>
          </div>

          <p className="text-[10px] text-natural-text-muted mb-3 leading-relaxed">
            * 입력하신 엽서 편지는 부모님 폰 메인 배너의 하이라이트 카드로 대고대비 노출되어 어르신 기쁨을 더합니다.
          </p>

          <form onSubmit={handleSendCustomNudge} className="space-y-2">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={customNudge}
                onChange={(e) => setCustomNudge(e.target.value)}
                placeholder="어머니 건강하세요! 메시지를 전달해 보세요..."
                className="flex-1 bg-white border border-nature-border rounded-xl p-2.5 text-xs text-natural-text-rich focus:outline-hidden focus:border-nature-sage placeholder-natural-text-muted"
                id="child-custom-nudge-input"
              />
              <button 
                type="submit"
                className="bg-nature-sage hover:bg-nature-sage/95 font-bold text-white px-3.5 rounded-xl flex items-center justify-center transition cursor-pointer"
                id="child-send-custom-nudge-btn"
              >
                <Send className="w-4 h-4 text-white fill-white" />
              </button>
            </div>
          </form>

          {/* Quick presets list for convenience */}
          <div className="mt-4 border-t border-nature-border pt-3 space-y-1.5">
            <h4 className="text-[10px] font-bold text-natural-text-muted">자주 쓰는 정다운 템플릿:</h4>
            <div className="space-y-1.5">
              {CHIEF_NUDGES.map((ndg, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendNudgeClick(ndg)}
                  className="w-full text-left bg-natural-bg hover:bg-nature-tint text-[10px] sm:text-xs text-natural-text-dark p-2.5 rounded-xl border border-nature-border flex items-center justify-between group transition cursor-pointer"
                  id={`child-preset-nudge-btn-${idx}`}
                >
                  <span className="truncate pr-4 font-medium">“ {ndg} ”</span>
                  <ChevronRight className="w-3.5 h-3.5 text-natural-text-muted shrink-0 group-hover:text-nature-sage transition" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 7. DETAILED ACTIVITY DETECTING SENSOR AUDIT LOGS */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="child-logs-timeline-card">
          <div className="flex items-center justify-between pb-2 mb-3.5 border-b border-nature-border">
            <div className="flex items-center gap-1.5">
              <Activity className="w-5 h-5 text-nature-sage animate-pulse" />
              <h3 className="text-sm font-bold text-natural-text-rich">실시간 센서 기반 안심 활동 로그</h3>
            </div>
            <span className="text-[10px] text-natural-text-muted font-bold">라이브</span>
          </div>

          <div className="space-y-3.5 max-h-[250px] overflow-y-auto pr-1">
            {parentState.activityLogs.map((log) => (
              <div key={log.id} className="relative pl-4 border-l-2 border-nature-border-deep text-xs" id={`child-log-entry-${log.id}`}>
                {/* Visual marker dot */}
                <div className={`absolute -left-1.5 top-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                  log.type === 'sos' 
                    ? 'bg-rose-500 animate-pulse' 
                    : log.type === 'location' 
                      ? 'bg-emerald-500' 
                      : log.type === 'medication' 
                        ? 'bg-nature-sage' 
                        : 'bg-nature-border-deep'
                }`} />
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-bold text-natural-text-rich">{log.time} - {log.title}</span>
                  <span className={`text-[8px] px-1.5 py-0.2 rounded-full font-bold font-mono uppercase bg-natural-bg border border-nature-border text-natural-text-muted`}>
                    {log.type}
                  </span>
                </div>
                <p className="text-natural-text-muted text-[10px] leading-relaxed select-text font-medium">
                  {log.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
