import { motion } from 'motion/react';
import { MapPin, ShieldAlert, CircleDot, Info } from 'lucide-react';
import { LocationInfo } from '../types';

interface MapSimulatorProps {
  currentLocation: LocationInfo;
  onLocationChange?: (location: LocationInfo) => void;
  interactive?: boolean;
}

export const PRESET_LOCATIONS: LocationInfo[] = [
  {
    name: '집 (안내 센터)',
    lat: 37.5665,
    lng: 126.9780,
    isSafe: true,
    description: '부모님이 가장 오랜 시간을 보내시는 주거지'
  },
  {
    name: '동네 노인정',
    lat: 37.5680,
    lng: 126.9800,
    isSafe: true,
    description: '오전 10:00부터 오후 14:00까지 주로 머무는 사교 공간'
  },
  {
    name: '우리들가정의원/약국',
    lat: 37.5650,
    lng: 126.9760,
    isSafe: true,
    description: '정기 검진 및 약 처방 조제를 위해 매주 방문하는 병의원'
  },
  {
    name: '골목 뜨락슈퍼',
    lat: 37.5660,
    lng: 126.9820,
    isSafe: true,
    description: '안심 구역 경계선 부근에 위치한 단골 생활 마트'
  },
  {
    name: '구립 체육공원 (이탈 구역)',
    lat: 37.5720,
    lng: 126.9720,
    isSafe: false,
    description: '설정된 안심 생활 반경(500m)을 이탈한 원거리 체육공원'
  }
];

export default function MapSimulator({ currentLocation, onLocationChange, interactive = false }: MapSimulatorProps) {
  // Translate GPS coordinates to relative canvas percentage coordinates for easy visualization.
  // Map range parameters:
  // Center is Home: 37.5665, 126.9780
  const getMapCoords = (lat: number, lng: number) => {
    // Relative scale calculations to fit in standard 100% SVG box
    const x = 50 + (lng - 126.9780) * 1500;
    const y = 50 - (lat - 37.5665) * 1500;
    return { x, y };
  };

  const getDistanceInMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const phi1 = lat1 * Math.PI/180;
    const phi2 = lat2 * Math.PI/180;
    const deltaPhi = (lat2-lat1) * Math.PI/180;
    const deltaLambda = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(deltaPhi/2) * Math.sin(deltaPhi/2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda/2) * Math.sin(deltaLambda/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return Math.round(R * c); // in metres
  };

  const home = PRESET_LOCATIONS[0];
  const { x: parentX, y: parentY } = getMapCoords(currentLocation.lat, currentLocation.lng);
  const { x: homeX, y: homeY } = getMapCoords(home.lat, home.lng);

  // Safe radius represents about 500m
  const safeRadiusPx = 32; 
  const distance = getDistanceInMeters(home.lat, home.lng, currentLocation.lat, currentLocation.lng);

  return (
    <div className="relative flex flex-col h-full bg-[#FAF8F5] rounded-3xl overflow-hidden border border-nature-border" id="map-simulator-container">
      {/* Visual Status Bar */}
      <div className="flex items-center justify-between p-3 bg-white border-b border-nature-border">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${currentLocation.isSafe ? 'bg-nature-sage animate-pulse' : 'bg-nature-warning-red animate-ping'}`} />
          <span className="text-xs font-bold text-natural-text-rich">
            {currentLocation.isSafe ? '안심생활 존 반경 내' : '⚠️ 안심구역 이탈 상황!'}
          </span>
        </div>
        <div className="text-[10px] sm:text-xs font-mono font-bold text-natural-text-muted">
          자택 거리 <span className={currentLocation.isSafe ? 'text-nature-sage font-bold' : 'text-nature-warning-red font-bold'}>{distance}m</span>
        </div>
      </div>

      {/* SVG Canvas Map Layout */}
      <div className="relative flex-1 bg-natural-bg overflow-hidden min-h-[220px]">
        {/* Simple grid lines and secondary layout paths to symbolize street grid */}
        <svg className="absolute inset-0 w-full h-full opacity-60 pointer-events-none select-none" xmlns="http://www.w3.org/2000/svg">
          {/* Street grids */}
          <line x1="10%" y1="0%" x2="10%" y2="100%" stroke="var(--color-nature-border)" strokeWidth="3" />
          <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="var(--color-nature-border-deep)" strokeWidth="5" />
          <line x1="90%" y1="0%" x2="90%" y2="100%" stroke="var(--color-nature-border)" strokeWidth="3" />
          
          <line x1="0%" y1="20%" x2="100%" y2="20%" stroke="var(--color-nature-border)" strokeWidth="3" />
          <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="var(--color-nature-border-deep)" strokeWidth="5" />
          <line x1="0%" y1="80%" x2="100%" y2="80%" stroke="var(--color-nature-border)" strokeWidth="3" />

          {/* Diagonal trails */}
          <path d="M-20,30 L120,70" stroke="var(--color-nature-border-deep)" strokeWidth="2" strokeDasharray="5,5" />
          <path d="M30,-10 L80,110" stroke="var(--color-nature-border-deep)" strokeWidth="2" strokeDasharray="5,5" />

          {/* Home Safe Zone radius circle (represented in percentage scale) */}
          <circle cx={`${homeX}%`} cy={`${homeY}%`} r={`${safeRadiusPx}%`} fill="rgba(85, 107, 47, 0.05)" stroke="var(--color-nature-sage)" strokeWidth="1.5" strokeDasharray="4,3" />
        </svg>

        {/* Labels for landmarks painted directly on SVG background */}
        <div className="absolute top-[21%] left-[52%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
          <span className="text-[9px] font-bold text-natural-text-muted bg-white/95 px-2 py-0.5 rounded-full border border-nature-border">중앙 오거리</span>
        </div>

        {/* Home marker anchor node */}
        <div 
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 text-center"
          style={{ left: `${homeX}%`, top: `${homeY}%` }}
        >
          <div className="w-5 h-5 rounded-full bg-white border-2 border-nature-outline flex items-center justify-center shadow-xs">
            <div className="w-2.5 h-2.5 rounded-full bg-nature-sage" />
          </div>
          <span className="block text-[8px] sm:text-[9px] font-bold text-nature-sage mt-1 bg-white px-2 py-0.5 rounded-full shadow-xs border border-nature-border">
            부모님 자택 (중심지)
          </span>
        </div>

        {/* Map Elements: Landmark locations mapped */}
        {PRESET_LOCATIONS.map((loc, idx) => {
          if (idx === 0) return null; // skip home as it's already highlighted
          const { x, y } = getMapCoords(loc.lat, loc.lng);
          const isSelected = currentLocation.name === loc.name;

          return (
            <div
              key={idx}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${interactive ? 'cursor-pointer hover:scale-105 z-20' : 'pointer-events-none z-10'}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => interactive && onLocationChange && onLocationChange(loc)}
            >
              <div className={`p-1 rounded-full flex items-center justify-center transition-all ${
                isSelected 
                  ? 'bg-nature-sage text-white scale-110 shadow-sm ring-4 ring-nature-sage/20' 
                  : loc.isSafe 
                    ? 'bg-white hover:bg-neutral-50 text-natural-text-muted border border-nature-border' 
                    : 'bg-nature-warning-bg text-nature-warning-red border border-nature-warning-border'
              }`}>
                <CircleDot className="w-2.5 h-2.5" />
              </div>
              <span className={`block whitespace-nowrap text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-xs mt-1 max-w-[85px] truncate border ${
                isSelected 
                  ? 'bg-nature-sage text-white border-nature-sage' 
                  : 'bg-white text-natural-text-muted border-nature-border'
              }`}>
                {loc.name.split(' (')[0]}
              </span>
            </div>
          );
        })}

        {/* Current Active Parent Indicator Node */}
        <motion.div 
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30"
          style={{ left: `${parentX}%`, top: `${parentY}%` }}
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
        >
          {/* Animated radar rings around parent mark */}
          <div className={`absolute inset-0 -m-3 rounded-full border-2 animate-ping ${currentLocation.isSafe ? 'border-nature-sage/40' : 'border-nature-warning-accent/40'}`} />
          <div className="absolute inset-0 -m-6 rounded-full border border-nature-border opacity-50" />

          <div className={`p-2 rounded-full shadow-md ${currentLocation.isSafe ? 'bg-nature-sage text-white' : 'bg-nature-warning-red text-white'}`}>
            <MapPin className="w-4.5 h-4.5 fill-current" />
          </div>
          
          <div className="absolute left-1/2 -translate-x-1/2 -top-9 bg-natural-text-rich text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1.5 border border-white">
            <span>부모님 안심 위치</span>
            <span className={`w-1.5 h-1.5 rounded-full ${currentLocation.isSafe ? 'bg-green-400' : 'bg-amber-400'}`} />
          </div>
        </motion.div>
      </div>

      {/* Manual Simulation Selector UI if in parent view or interactive demo helper */}
      {interactive && (
        <div className="p-3.5 bg-white border-t border-nature-border">
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-natural-text-muted mb-2 font-medium">
            <Info className="w-3.5 h-3.5 text-nature-sage" />
            <span>장소를 선택하면 부모님의 실시간 이동 동태가 재현됩니다:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_LOCATIONS.map((loc, idx) => {
              const isSelected = currentLocation.name === loc.name;
              return (
                <button
                  key={idx}
                  onClick={() => onLocationChange && onLocationChange(loc)}
                  className={`text-[9px] sm:text-xs px-2.5 py-1.5 rounded-xl border font-bold transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#E8F0E7] border-nature-border-deep text-nature-sage shadow-xs'
                      : 'bg-[#FAF8F5] border-nature-border text-natural-text-dark hover:bg-white'
                  }`}
                  id={`map-btn-select-${idx}`}
                >
                  {loc.name.split(' (')[0]}
                </button>
              );
            })}
          </div>
          {/* Active Landmark Description */}
          <p className="text-[10px] text-natural-text-muted mt-2.5 italic bg-[#FAF8F5] p-2 rounded-xl border border-dashed border-nature-border">
            📍 {currentLocation.description}
          </p>
        </div>
      )}

      {/* Safety Alarm indicator for Outside Breaches */}
      {!currentLocation.isSafe && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-3 my-2.5 p-3.5 bg-[#FAF8F5] border border-nature-warning-border rounded-2xl flex items-start gap-2.5 text-nature-warning-red"
          id="map-safezone-alert-node"
        >
          <ShieldAlert className="w-5 h-5 shrink-0 text-nature-warning-red" />
          <div className="text-[10px] sm:text-xs leading-relaxed">
            <span className="font-bold block text-nature-warning-red mb-0.5">안심 생활반경 이탈 경보 감지</span>
            부모님이 주거 안심 영역을 이탈하여 보호자용 앱으로 구조 침범 경보 푸시가 스마트하게 동보 전송되었습니다.
          </div>
        </motion.div>
      )}
    </div>
  );
}
