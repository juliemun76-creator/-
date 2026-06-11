import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Pill, 
  MapPin, 
  AlertTriangle, 
  Clock, 
  MessageCircle, 
  Smartphone, 
  ShieldAlert, 
  User, 
  Check, 
  Battery, 
  Footprints 
} from 'lucide-react';
import { ParentState, Medication, LocationInfo } from '../types';
import MapSimulator from './MapSimulator';

interface ParentViewProps {
  parentState: ParentState;
  updateParentState: (updater: (prev: ParentState) => ParentState) => void;
  onSendReply: (replyText: string) => void;
}

const QUICK_REPLIES = [
  "응, 밥 잘 먹었다. 걱정하지 마라. ❤️",
  "약 시간 맞춰셔 꼭 먹으마! 고맙다.",
  "지금 친구랑 산책 갈 준비 중이란다. ☀️",
  "사랑한다 내 새끼, 오늘도 힘내라!"
];

export default function ParentView({ parentState, updateParentState, onSendReply }: ParentViewProps) {
  const [selectedQuickReply, setSelectedQuickReply] = useState<string>('');
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [internalCountdown, setInternalCountdown] = useState<number | null>(null);

  // Handler for Activity Button - simulating Parent tapping "I am safe and active"
  const handleVerifyActive = () => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    updateParentState(prev => {
      const newLog = {
        id: Math.random().toString(),
        time: curTime,
        title: '안부 전송 버튼 터치',
        description: '부모님이 스마트폰 화면에서 직접 "안부 전송" 버튼을 터치하여 안전을 보장했습니다.',
        type: 'phone' as const
      };
      return {
        ...prev,
        status: 'active',
        lastActiveTime: curTime,
        stepCount: prev.stepCount + Math.floor(Math.random() * 80) + 40,
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  // Handler for Medication Checkbox Toggles
  const handleMedicationToggle = (medId: string) => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    updateParentState(prev => {
      const targetMed = prev.medications.find(m => m.id === medId);
      if (!targetMed) return prev;

      const updatedMeds = prev.medications.map(m => {
        if (m.id === medId) {
          return {
            ...m,
            taken: !m.taken,
            takenTime: !m.taken ? curTime : undefined
          };
        }
        return m;
      });

      const wasTaken = !targetMed.taken;
      const logTitle = wasTaken ? `${targetMed.name} 복용 완료` : `${targetMed.name} 복용 취소`;
      const logDesc = wasTaken 
        ? `부모님이 직접 ${targetMed.name}약 복용 체크를 완료하셨습니다 (${curTime}).`
        : `부모님이 ${targetMed.name} 복용 표기를 해제하셨습니다.`;

      const newLog = {
        id: Math.random().toString(),
        time: curTime,
        title: logTitle,
        description: logDesc,
        type: 'medication' as const
      };

      return {
        ...prev,
        status: 'active',
        lastActiveTime: curTime,
        medications: updatedMeds,
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  // Handler for Location Shifts to showcase geofence and trace path updates
  const handleLocationChange = (newLoc: LocationInfo) => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    updateParentState(prev => {
      const newLog = {
        id: Math.random().toString(),
        time: curTime,
        title: `위치 이동: ${newLoc.name}`,
        description: `${newLoc.name} 지역으로의 이동 활동이 감지되었습니다. ${newLoc.isSafe ? '안심구역 내부' : '안심 생활 권역 이탈 상태!'}`,
        type: 'location' as const
      };

      return {
        ...prev,
        status: 'active',
        lastActiveTime: curTime,
        currentLocation: newLoc,
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  // Triggering the 5-second countdown for safety gate verification
  const handleSOSPress = () => {
    if (parentState.status === 'sos') {
      // If already fully in SOS state, allow clearing it
      handleCancelSOS();
      return;
    }
    
    // Start count
    setInternalCountdown(5);
    updateParentState(prev => ({
      ...prev,
      sosCountdown: 5
    }));
  };

  // Cancel counting gate or clear SOS
  const handleCancelSOS = () => {
    setInternalCountdown(null);
    setSosActive(false);
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    
    updateParentState(prev => {
      const isCurrentlySOS = prev.status === 'sos' || prev.sosCountdown !== null;
      let logs = prev.activityLogs;

      if (isCurrentlySOS) {
        logs = [{
          id: Math.random().toString(),
          time: curTime,
          title: '비상 호출(SOS) 해제 완료',
          description: '부모님이 단말기 조작 혹은 자녀의 확인 전화를 통해 SOS 비상 작동을 정상 해제하셨습니다.',
          type: 'system' as const
        }, ...logs];
      }

      return {
        ...prev,
        status: 'active',
        lastActiveTime: curTime,
        sosCountdown: null,
        activityLogs: logs
      };
    });
  };

  // Countdown timer logic
  useEffect(() => {
    if (internalCountdown === null) return;

    if (internalCountdown > 0) {
      const timer = setTimeout(() => {
        setInternalCountdown(internalCountdown - 1);
        updateParentState(prev => ({
          ...prev,
          sosCountdown: internalCountdown - 1
        }));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (internalCountdown === 0) {
      setSosActive(true);
      setInternalCountdown(null);
      const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      
      updateParentState(prev => {
        const newLog = {
          id: Math.random().toString(),
          time: curTime,
          title: '🚨 부모님 SOS 비상 호출 발생',
          description: '부모님이 스마트폰에서 직접 원터치 긴급 구조 호출 버튼을 가동하셨습니다. 자녀 측 기기에 적색 전면 경보고가 울립니다.',
          type: 'sos' as const
        };
        return {
          ...prev,
          status: 'sos',
          lastActiveTime: curTime,
          sosCountdown: null,
          activityLogs: [newLog, ...prev.activityLogs]
        };
      });
    }
  }, [internalCountdown]);

  const handleSendQuickReply = () => {
    if (!selectedQuickReply) return;
    onSendReply(selectedQuickReply);
    setSelectedQuickReply('');

    // Trigger phone use log
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    updateParentState(prev => {
      const newLog = {
        id: Math.random().toString(),
        time: curTime,
        title: '자녀에게 안부 메시지 발송',
        description: `부모님께서 자녀가 보낸 사랑의 카드에 간편 답장("${selectedQuickReply}")을 작성해 발송하셨습니다.`,
        type: 'phone' as const
      };
      return {
        ...prev,
        status: 'active',
        lastActiveTime: curTime,
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  const isSOSActiveOrCounting = parentState.status === 'sos' || parentState.sosCountdown !== null;

  return (
    <div className={`flex flex-col h-full bg-natural-bg border-x border-nature-border transition-colors duration-300 relative ${isSOSActiveOrCounting ? 'bg-nature-warning-bg/40' : ''}`} id="parent-view-root">
      
      {/* simulated smartphone shell title bar */}
      <div className="bg-nature-sage text-white px-4 py-1.5 flex items-center justify-between text-xs font-mono select-none" id="parent-mock-telecom-bar">
        <div className="flex items-center gap-1.5 font-bold">
          <Smartphone className="w-3.5 h-3.5 text-nature-tint" />
          <span>마음연결 실시간 보호 연동만</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <Footprints className="w-3 h-3 text-white/90" />
            <span className="text-[10px] font-bold">{parentState.stepCount} 보</span>
          </span>
          <span className="flex items-center gap-1">
            <Battery className="w-3.5 h-3.5 text-white/90 fill-white" />
            <span className="text-[10px] font-bold">{parentState.batteryLevel}%</span>
          </span>
        </div>
      </div>

      {/* Main interface frame */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4" id="parent-view-content-area">
        
        {/* BIG ANNOUNCEMENT ACCORDING TO EMERGENCY SOS STATE */}
        <AnimatePresence mode="wait">
          {parentState.sosCountdown !== null ? (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-nature-warning-bg border-2 border-nature-warning-border rounded-[32px] p-5 text-center shadow-xs"
              id="sos-countdown-card"
            >
              <AlertTriangle className="w-12 h-12 mx-auto animate-bounce mb-2 text-nature-warning-red" />
              <h2 className="text-lg font-bold tracking-tight text-nature-warning-red">🚨 SOS 긴급 방송 제어 대기</h2>
              <p className="text-xs my-1.5 text-natural-text-muted leading-relaxed">
                오동작을 방지하기 위해 임시 정류 중입니다.<br />
                <span className="text-nature-warning-red font-bold underline">5초 이내에 취소 버튼을 누르면</span> 전송이 회수됩니다.
              </p>
              <div className="text-3xl font-extrabold font-display text-nature-warning-accent my-2.5 animate-pulse">
                {parentState.sosCountdown} 초전
              </div>
              <button
                onClick={handleCancelSOS}
                className="w-full bg-white text-nature-warning-red border border-nature-warning-border py-3 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-xs mt-1"
                id="parent-cancel-sos-countdown-btn"
              >
                호출 전송 취소
              </button>
            </motion.div>
          ) : parentState.status === 'sos' ? (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-nature-warning-bg border-2 border-nature-warning-border rounded-[32px] p-5 text-center shadow-xs animate-pulse"
              id="sos-danger-active-card"
            >
              <ShieldAlert className="w-12 h-12 mx-auto mb-2 text-nature-warning-accent" />
              <h2 className="text-lg font-bold text-nature-warning-red">🚨 SOS 긴급 상황 작동 중</h2>
              <p className="text-xs my-2 text-natural-text-muted leading-relaxed">
                자녀 단말기에 실시간 위치 및 응급 상태가 강제 동기화되었습니다. 자녀가 확인 전화를 보낼 수 있습니다.
              </p>
              <button
                onClick={handleCancelSOS}
                className="w-full bg-white text-nature-warning-red border border-nature-warning-border py-3 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-xs mt-1"
                id="parent-dismiss-sos-btn"
              >
                응급 상황 해제 (다 괜찮아요)
              </button>
            </motion.div>
          ) : (
            /* Senior Home screen Greeting Card */
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs text-center"
              id="parent-greeting-card"
            >
              <div className="flex items-center justify-between border-b border-nature-border pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-nature-tint flex items-center justify-center text-lg">
                    👵
                  </div>
                  <div className="text-left">
                    <div className="text-[10px] text-natural-text-muted font-bold tracking-wider uppercase">마음연결 돌봄 단말</div>
                    <div className="text-sm font-bold text-natural-text-rich">김영희 여사님 단말기</div>
                  </div>
                </div>
                <div className="text-[10px] text-natural-text-muted text-right">
                  <Clock className="w-3.5 h-3.5 inline mr-1 text-natural-text-muted" />
                  최종 안부: <span className="font-bold text-nature-sage">{parentState.lastActiveTime}</span>
                </div>
              </div>

              <div className="space-y-3 mt-3">
                <p className="text-natural-text-dark text-base font-bold leading-snug">
                  "아들, 딸에게 오늘 안전함을 소식 전해볼까요?"
                </p>
                
                {/* BIG WARM WELLBEING ACTIVE HEART BUTTON */}
                <button
                  onClick={handleVerifyActive}
                  className="w-full bg-nature-sage hover:bg-nature-sage/95 text-white font-bold text-base py-4 px-4 rounded-2xl transition-all shadow-xs hover:scale-[1.01] flex items-center justify-center gap-2 border-b-2 border-green-800"
                  id="parent-heart-active-booster-btn"
                >
                  <Heart className="w-5.5 h-5.5 fill-white animate-pulse" />
                  <span>나 잘 있어요! (자녀에게 안부전송)</span>
                </button>
                <p className="text-[10px] text-natural-text-muted font-medium">
                  * 이 버튼을 누르면 자녀 모바일 기기에 보행 정보와 기기 가동 기록이 즉시 리프레시됩니다.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. MEDICATION SECTION */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="parent-medication-section-block">
          <div className="flex items-center gap-2 mb-3.5 border-b border-nature-border pb-2.5">
            <Pill className="w-5 h-5 text-nature-sage" />
            <h3 className="text-base font-bold text-natural-text-rich">💊 오늘 드실 안심 처방약 복용</h3>
          </div>
          <div className="space-y-2.5">
            {parentState.medications.map((med) => (
              <label
                key={med.id}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  med.taken
                    ? 'bg-[#E8F0E7] border-nature-border text-natural-text-rich'
                    : 'bg-white border-nature-border text-natural-text-dark hover:border-nature-border-deep'
                }`}
                id={`parent-med-label-${med.id}`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={med.taken}
                    onChange={() => handleMedicationToggle(med.id)}
                    className="w-5.5 h-5.5 accent-nature-sage border-nature-border cursor-pointer"
                    id={`parent-med-chk-${med.id}`}
                  />
                  <div>
                    <span className={`block text-sm font-bold ${med.taken ? 'line-through text-natural-text-muted' : 'text-natural-text-rich'}`}>
                      {med.name}
                    </span>
                    <span className="block text-[11px] text-natural-text-muted font-medium">복용 기준시간: {med.time}</span>
                  </div>
                </div>
                <div>
                  {med.taken ? (
                    <div className="flex items-center gap-1 text-nature-sage text-[10px] font-bold bg-white border border-nature-border px-2.5 py-1 rounded-full">
                      <Check className="w-3 h-3 text-nature-sage" />
                      <span>{med.takenTime} 완료</span>
                    </div>
                  ) : (
                    <span className="text-natural-text-muted text-[10px] font-bold inline-block border border-nature-border px-2.5 py-1 rounded-full bg-natural-bg">대기 중</span>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* 2. REALTIME LOCATION / GEOFENCE DEMONSTRATION SIMULATOR GRID */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="parent-location-section-block">
          <div className="flex items-center gap-2 mb-3.5 border-b border-nature-border pb-2.5">
            <MapPin className="w-5 h-5 text-nature-sage" />
            <h3 className="text-base font-bold text-natural-text-rich">📍 실시간 위치 시뮬레이터</h3>
          </div>
          
          <div className="mb-2">
            <p className="text-[11px] text-natural-text-muted leading-relaxed mb-3">
              현재 위치를 누르거나 선택해서 외출 환경을 가동해 보세요. 반경 500m 이익 구역 진입 시 이탈 안내 경보가 전달됩니다.
            </p>
            <div className="h-[240px] rounded-2xl overflow-hidden border border-nature-border" id="parent-embedded-map-simulator">
              <MapSimulator 
                currentLocation={parentState.currentLocation} 
                onLocationChange={handleLocationChange} 
                interactive={true} 
              />
            </div>
          </div>
        </div>

        {/* 3. INBOX FOR DEAR NOTES FROM CHILD & LOVING QUICK REPLIES */}
        <div className="bg-white border border-nature-border rounded-[32px] p-5 shadow-xs" id="parent-letters-section-block">
          <div className="flex items-center gap-2 mb-3 border-b border-nature-border pb-2.5">
            <MessageCircle className="w-5 h-5 text-nature-sage" />
            <h3 className="text-base font-bold text-natural-text-rich">💌 자녀가 보낸 사랑의 안부편지</h3>
          </div>

          {parentState.nudgeMessage ? (
            <div className="bg-natural-bg border border-nature-border rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[10px] font-bold text-nature-sage">
                <span>보낸 자녀: 은주</span>
                <span>실시간 수신됨</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#3E3D39] leading-relaxed text-center italic">
                "{parentState.nudgeMessage}"
              </p>

              <div className="border-t border-nature-border pt-3">
                <span className="block text-[11px] font-bold text-natural-text-muted mb-2">간단하고 명확한 안심 답장 선택:</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_REPLIES.map((reply, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedQuickReply(reply)}
                      className={`text-[10px] p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                        selectedQuickReply === reply
                          ? 'bg-nature-sage text-white border-nature-sage'
                          : 'bg-white border-nature-border text-natural-text-dark hover:bg-natural-bg'
                      }`}
                      id={`parent-quick-reply-btn-${idx}`}
                    >
                      {reply}
                    </button>
                  ))}
                </div>

                {selectedQuickReply && (
                  <button
                    onClick={handleSendQuickReply}
                    className="w-full bg-nature-sage hover:bg-nature-sage/95 text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow-xs mt-3 transition cursor-pointer"
                    id="parent-send-selected-reply-btn"
                  >
                    이 안부 답장 즉시 전송하기 ✈️
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-natural-text-muted italic text-[11px]">
              수신된 메시지 카드가 없습니다. 자녀 모니터 보드에서 부모님께 안부 편지를 띄워 보세요!
            </div>
          )}
        </div>

        {/* 4. EMERGENCY SOS TRIGGER OR RED CARD PANEL */}
        <div className="pt-2">
          {!isSOSActiveOrCounting && (
            <div className="bg-nature-warning-bg border border-nature-warning-border rounded-[32px] p-5 text-center">
              <p className="text-[11px] text-nature-warning-red font-bold mb-3">
                ⚠️ 혹시 거동이 곤란하시나요? 신변에 위급을 느낄 때 눌러주세요.
              </p>
              <button
                onClick={handleSOSPress}
                className="w-full bg-nature-warning-accent text-white py-4 px-4 rounded-2xl font-bold text-base tracking-wide hover:bg-red-600 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                id="parent-trigger-sos-red-panel-btn"
              >
                <AlertTriangle className="w-5 h-5 fill-white text-white" />
                <span>🚨 원터치 안심 긴급 SOS 요청</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
