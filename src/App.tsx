import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Smartphone, 
  Users, 
  Settings2, 
  AlertTriangle, 
  RefreshCw, 
  HelpCircle,
  Clock,
  LogOut,
  Info,
  ShieldCheck,
  SmartphoneNfc
} from 'lucide-react';
import { ParentState, Medication, ActivityLog, AlertMessage } from './types';
import ParentView from './components/ParentView';
import ChildView from './components/ChildView';
import { PRESET_LOCATIONS } from './components/MapSimulator';

// Default initial state
const INITIAL_PARENT_STATE: ParentState = {
  status: 'active',
  lastActiveTime: '오전 07:15',
  stepCount: 1680,
  batteryLevel: 84,
  nudgeMessage: '엄마 날씨 쌀쌀한데 옷 따뜻하게 챙겨 입고 노인정 가세요! ❤️',
  currentLocation: PRESET_LOCATIONS[0], // Home
  sosCountdown: null,
  medications: [
    { id: 'morning', name: '아침 고혈암약', time: '오전 08:00', taken: true, takenTime: '오전 08:15' },
    { id: 'lunch', name: '점심 당뇨조절제 & 비타민', time: '오후 13:00', taken: false },
    { id: 'evening', name: '저녁 혈당조직인 수액 정구', time: '오후 19:00', taken: false }
  ],
  activityLogs: [
    { id: 'log_3', time: '오전 08:15', title: '아침 고혈암약 복용 완료', description: '체크 항목에 부모님이 수동 확인하셨습니다.', type: 'medication' },
    { id: 'log_2', time: '오전 07:45', title: '보행 탐지 센서 기동', description: '부모님이 외출 전 정원을 걸으시며 1,500보 이상 걸으셨습니다.', type: 'location' },
    { id: 'log_1', time: '오전 07:15', title: '스마트폰 화면 활성화', description: '전자기기 활동 센서 포착. 부모님 하루 기상이 안전하게 체크되었습니다.', type: 'phone' }
  ]
};

export default function App() {
  const [parentState, setParentState] = useState<ParentState>(() => {
    const saved = localStorage.getItem('parent_care_state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PARENT_STATE;
      }
    }
    return INITIAL_PARENT_STATE;
  });

  const [activeLayout, setActiveLayout] = useState<'both' | 'parent' | 'child'>('both');
  const [alerts, setAlerts] = useState<AlertMessage[]>([]);
  const [showScenarioMenu, setShowScenarioMenu] = useState<boolean>(true);

  // Synchronize with local storage for persistence across reloads
  useEffect(() => {
    localStorage.setItem('parent_care_state', JSON.stringify(parentState));
  }, [parentState]);

  // Synchronize alerts lists based on parent location and emergency status
  useEffect(() => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    const localAlerts: AlertMessage[] = [];

    // 1. SOS alert
    if (parentState.status === 'sos') {
      localAlerts.push({
        id: 'alert_sos',
        time: curTime,
        type: 'sos',
        message: '🚨 부모님이 단말기 원터치 긴급 구조 호출(SOS)을 발령했습니다!',
        resolved: false
      });
    }

    // 2. Geofence alert
    if (!parentState.currentLocation.isSafe) {
      localAlerts.push({
        id: 'alert_location',
        time: curTime,
        type: 'location',
        message: '⚠️ 안심생활구역(지정 반경 500m) 이탈 감지! 현재 구립 체육공원 체류 중.',
        resolved: false
      });
    }

    // 3. Battery warning
    if (parentState.batteryLevel < 15) {
      localAlerts.push({
        id: 'alert_battery',
        time: curTime,
        type: 'inactive',
        message: '🔋 부모님 스마트폰 배터리가 15% 미만입니다. 조속히 충전 유도를 조언합니다.',
        resolved: false
      });
    }

    setAlerts(localAlerts);
  }, [parentState.status, parentState.currentLocation, parentState.batteryLevel]);

  // Handler for Child sending loving nudge message
  const handleSendNudge = (newMsg: string) => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    
    setParentState(prev => {
      const newLog: ActivityLog = {
        id: Math.random().toString(),
        time: curTime,
        title: '자녀 안부 엽서 수신',
        description: `자녀 측에서 원격으로 사랑의 안부 편지 카드("${newMsg}")를 수신했습니다.`,
        type: 'phone'
      };

      return {
        ...prev,
        nudgeMessage: newMsg,
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  // Handler for Parent replying back to nudge msg
  const handleSendReply = (replyMsg: string) => {
    // Treat as child received new push alert log
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    
    setParentState(prev => {
      const newLog: ActivityLog = {
        id: Math.random().toString(),
        time: curTime,
        title: '부모님 따뜻한 답글 답변',
        description: `부모님께서 자녀의 편지에 대해 다음과 같이 말씀하셨습니다: "${replyMsg}"`,
        type: 'phone'
      };

      return {
        ...prev,
        nudgeMessage: null, // clear message box upon reply
        activityLogs: [newLog, ...prev.activityLogs]
      };
    });
  };

  // Resolve Alert events on child screen
  const handleResolveAlert = (alertId: string) => {
    // If it is the SOS alert, clear SOS status natively
    if (alertId === 'alert_sos') {
      setParentState(prev => ({
        ...prev,
        status: 'active'
      }));
    }
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  // Reset simulator to defaults
  const handleResetSimulator = () => {
    if (window.confirm('시뮬레이터를 초기 기본값으로 리셋하시겠습니까?')) {
      localStorage.removeItem('parent_care_state');
      setParentState(INITIAL_PARENT_STATE);
    }
  };

  // Preset Scenario Activators
  const triggerScenario = (type: 'morning' | 'geofence'| 'sos' | 'battery') => {
    const curTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

    if (type === 'morning') {
      setParentState(prev => ({
        ...prev,
        status: 'active',
        stepCount: 2240,
        batteryLevel: 92,
        currentLocation: PRESET_LOCATIONS[0], // 집
        nudgeMessage: '어머니, 오늘 오전 미끄럼 주위하세요!',
        medications: prev.medications.map(m => m.id === 'morning' ? { ...m, taken: true, takenTime: '오전 08:30' } : m),
        activityLogs: [{
          id: Math.random().toString(),
          time: curTime,
          title: '[시나리오] 아침 복용 및 잠금해제 완료',
          description: '시나리오에 따라 아침 혈압약의 실시간 복약이 기재되었고, 활동 센싱 정보가 업데이트 되었습니다.',
          type: 'medication'
        }, ...prev.activityLogs]
      }));
    } else if (type === 'geofence') {
      setParentState(prev => ({
        ...prev,
        status: 'active',
        currentLocation: PRESET_LOCATIONS[4], // 원거리 이탈 구역
        stepCount: 3890,
        activityLogs: [{
          id: Math.random().toString(),
          time: curTime,
          title: '[시나리오] 안심지리반경 이탈 경보',
          description: '부모님이 외곽 500m 거리를 이격한 체육공원에 당도하여 탈출 경보 센서가 자녀 휴대전화로 통신되었습니다.',
          type: 'location'
        }, ...prev.activityLogs]
      }));
    } else if (type === 'sos') {
      setParentState(prev => ({
        ...prev,
        status: 'sos',
        sosCountdown: null,
        activityLogs: [{
          id: Math.random().toString(),
          time: curTime,
          title: '[시나리오] 즉시 119 구조 위급 호출',
          description: '부모님이 신체 마비 또는 심혈관 통증 등으로 휴대형 비상 버튼을 수동 격화했습니다.',
          type: 'sos'
        }, ...prev.activityLogs]
      }));
    } else if (type === 'battery') {
      setParentState(prev => ({
        ...prev,
        batteryLevel: 8,
        activityLogs: [{
          id: Math.random().toString(),
          time: curTime,
          title: '[시나리오] 배터리 초저용량 경보',
          description: '부모님 단말 배터리 용량이 8% 미만으로 강하하여 방전 대기 주의가 자녀에게 통보되었습니다.',
          type: 'system'
        }, ...prev.activityLogs]
      }));
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text-rich flex flex-col font-sans selection:bg-nature-sage selection:text-white" id="main-app-root">
      
      {/* GLOBAL BANNER HEADER */}
      <header className="bg-white border-b border-nature-border shrink-0 shadow-xs" id="global-application-header">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-nature-sage rounded-xl shadow-md text-white flex items-center justify-center">
              <Heart className="w-6 h-6 fill-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-natural-text-rich flex items-center gap-2">
                <span>마음연결 Care</span>
                <span className="text-[10px] bg-nature-sage/10 px-2 py-0.5 rounded text-nature-sage font-bold font-mono uppercase tracking-wider">Linked Sync</span>
              </h1>
              <p className="text-xs text-natural-text-muted">4050 자녀 세대와 7080 고령 부모님의 실시간 웰빙 연동·응급 돌봄 서비스</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetSimulator}
              className="px-3.5 py-2 text-xs font-bold bg-nature-tint hover:bg-nature-border-deep text-nature-sage border border-nature-border-deep rounded-xl transition flex items-center gap-1.5"
              id="global-reset-simulator-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>상태 초기화</span>
            </button>
          </div>
        </div>
      </header>

      {/* DETAILED INTERACTIVE SCENARIOS ACTION BOARD */}
      <section className="bg-white border-b border-nature-border p-3 sm:p-4 shrink-0 transition-all" id="scenario-helper-deck">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-natural-bg p-4 rounded-3xl border border-nature-border">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-nature-sage/10 text-nature-sage rounded-xl shrink-0">
              <Settings2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-bold text-natural-text-rich block">원클릭 상황 재현 시뮬레이터</span>
              <span className="text-[10px] sm:text-xs text-natural-text-muted block mt-0.5">자녀와 부모님의 기기연동 및 응급 알림 반응 등을 즉석에서 테스트해 보세요:</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full lg:w-auto">
            <button
              onClick={() => triggerScenario('morning')}
              className="flex-1 sm:flex-initial text-[11px] sm:text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-2.5 rounded-xl transition"
              id="scen-btn-morning"
            >
              🟢 정상 아침 복용
            </button>
            <button
              onClick={() => triggerScenario('geofence')}
              className="flex-1 sm:flex-initial text-[11px] sm:text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-2.5 rounded-xl transition"
              id="scen-btn-geofence"
            >
              🟡 구역 이탈 경보
            </button>
            <button
              onClick={() => triggerScenario('sos')}
              className="flex-1 sm:flex-initial text-[11px] sm:text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 px-3 py-2.5 rounded-xl transition"
              id="scen-btn-sos"
            >
              🔴 즉시 응급 SOS
            </button>
            <button
              onClick={() => triggerScenario('battery')}
              className="flex-1 sm:flex-initial text-[11px] sm:text-xs font-bold bg-nature-tint hover:bg-nature-border-deep text-natural-text-dark border border-nature-border px-3 py-2.5 rounded-xl transition"
              id="scen-btn-battery"
            >
              🔋 저전력 방전
            </button>
          </div>
        </div>
      </section>

      {/* MOBILE RESPONSIVE DEVICE SELECTOR HEADER */}
      <nav className="bg-white border-b border-nature-border p-2 shrink-0 flex items-center justify-center gap-1.5" id="layout-toggle-navigation">
        <button
          onClick={() => setActiveLayout('both')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeLayout === 'both'
              ? 'bg-nature-sage text-white shadow-sm'
              : 'text-natural-text-muted hover:bg-natural-bg hover:text-natural-text-rich'
          }`}
          id="toggle-layout-btn-both"
        >
          <Users className="w-4 h-4" />
          <span className="hidden sm:inline">📱 실시간 연동 (두 기기 동시 보기)</span>
          <span className="inline sm:hidden">두 기기 동시</span>
        </button>

        <button
          onClick={() => setActiveLayout('parent')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeLayout === 'parent'
              ? 'bg-nature-sage text-white shadow-sm'
              : 'text-natural-text-muted hover:bg-natural-bg hover:text-natural-text-rich'
          }`}
          id="toggle-layout-btn-parent"
        >
          <Smartphone className="w-4 h-4" />
          <span>부모 스마트폰</span>
        </button>

        <button
          onClick={() => setActiveLayout('child')}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeLayout === 'child'
              ? 'bg-nature-sage text-white shadow-sm'
              : 'text-natural-text-muted hover:bg-natural-bg hover:text-natural-text-rich'
          }`}
          id="toggle-layout-btn-child"
        >
          <SmartphoneNfc className="w-4 h-4" />
          <span>자녀용 제어판</span>
        </button>
      </nav>

      {/* SIDE-BY-SIDE MOBILE DEVICES VISUAL AREA */}
      <main className="flex-1 overflow-y-auto bg-natural-bg p-4 sm:p-6" id="main-working-simulation-stage">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-center">
          
          <AnimatePresence mode="wait">
            {activeLayout === 'both' ? (
              /* DOCKING BOTH CONTROLLER BOARDS IN SIDE-BY-SIDE PHONES */
              <motion.div 
                key="both-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-6xl items-start pb-8"
                id="dual-phones-layout-block"
              >
                
                {/* LEFT DEVICE PHONE SHELL: PARENT PHONE */}
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center justify-between text-xs px-2 text-natural-text-muted font-bold tracking-wide">
                    <span>DEVICE 01: 부모님 단말기</span>
                    <span className="text-nature-sage font-mono font-bold">SENIOR COMFORT UI</span>
                  </div>

                  <div className="bg-[#2D2C29] rounded-[40px] p-4.5 border-[9px] border-[#3E3D39] shadow-xl relative min-h-[640px] flex flex-col shrink-0 glow-parent-ring transition-transform hover:scale-[1.005]">
                    {/* Speaker sensor notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#3E3D39] rounded-b-2xl z-40 flex items-center justify-center">
                      <div className="w-12 h-1 bg-[#2D2C29] rounded-full" />
                    </div>
                    {/* Screen wrapper */}
                    <div className="flex-1 rounded-[24px] overflow-hidden bg-white flex flex-col relative pt-2">
                      <ParentView 
                        parentState={parentState} 
                        updateParentState={setParentState} 
                        onSendReply={handleSendReply}
                      />
                    </div>
                  </div>
                </div>

                {/* RIGHT DEVICE PHONE SHELL: CHILD PHONE */}
                <div className="flex flex-col space-y-2">
                  <div className="flex items-center justify-between text-xs px-2 text-natural-text-muted font-bold tracking-wide">
                    <span>DEVICE 02: 자녀용 모니터링 단말</span>
                    <span className="text-nature-sage font-mono font-bold">CHILD MONITOR PANEL</span>
                  </div>

                  <div className="bg-[#2D2C29] rounded-[40px] p-4.5 border-[9px] border-[#3E3D39] shadow-xl relative min-h-[640px] flex flex-col shrink-0 glow-child-ring transition-transform hover:scale-[1.005]">
                    {/* Speaker sensor notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#3E3D39] rounded-b-2xl z-40 flex items-center justify-center">
                      <div className="w-12 h-1 bg-[#2D2C29] rounded-full" />
                    </div>
                    {/* Screen wrapper */}
                    <div className="flex-1 rounded-[24px] overflow-hidden bg-slate-900 flex flex-col relative pt-2">
                      <ChildView 
                        parentState={parentState} 
                        updateParentState={setParentState} 
                        onSendNudge={handleSendNudge}
                        alerts={alerts}
                        onResolveAlert={handleResolveAlert}
                      />
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : activeLayout === 'parent' ? (
              /* INDIVIDUAL DEVICE VIEW - PARENT ONLY */
              <motion.div 
                key="parent-only-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full max-w-md bg-[#2D2C29] rounded-[40px] p-4.5 border-[9px] border-[#3E3D39] shadow-xl relative min-h-[660px]"
                id="parent-only-phone-block"
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#3E3D39] rounded-b-2xl z-40 flex items-center justify-center">
                  <div className="w-12 h-1 bg-[#2D2C29] rounded-full" />
                </div>
                <div className="rounded-[24px] overflow-hidden bg-white flex flex-col h-full pt-2">
                  <ParentView 
                    parentState={parentState} 
                    updateParentState={setParentState} 
                    onSendReply={handleSendReply}
                  />
                </div>
              </motion.div>
            ) : (
              /* INDIVIDUAL DEVICE VIEW - CHILD DASHBOARD ONLY */
              <motion.div 
                key="child-only-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full max-w-md bg-[#2D2C29] rounded-[40px] p-4.5 border-[9px] border-[#3E3D39] shadow-xl relative min-h-[660px]"
                id="child-only-phone-block"
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#3E3D39] rounded-b-2xl z-40 flex items-center justify-center">
                  <div className="w-12 h-1 bg-[#2D2C29] rounded-full" />
                </div>
                <div className="rounded-[24px] overflow-hidden bg-slate-900 flex flex-col h-full pt-2">
                  <ChildView 
                    parentState={parentState} 
                    updateParentState={setParentState} 
                    onSendNudge={handleSendNudge}
                    alerts={alerts}
                    onResolveAlert={handleResolveAlert}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* FOOTER METRICS EXPLAINER AND INFO */}
      <footer className="bg-nature-tint border-t border-nature-border py-4 px-10 text-center text-xs text-natural-text-muted shrink-0" id="global-application-footer-details">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-nature-sage" />
            <span>마지막 동기화 감지: 방금 전 | 안심 서버 상태: 매우 정상</span>
          </div>
          <div className="flex gap-4 underline">
            <a href="#" className="hover:text-natural-text-rich">자녀 연동 관리</a>
            <a href="#" className="hover:text-natural-text-rich">개인정보 설정</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
