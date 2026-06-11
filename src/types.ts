export interface Medication {
  id: string;
  name: string;
  time: string;
  taken: boolean;
  takenTime?: string;
}

export interface ActivityLog {
  id: string;
  time: string;
  title: string;
  description: string;
  type: 'phone' | 'medication' | 'location' | 'sos' | 'system';
}

export interface LocationInfo {
  name: string;
  lat: number;
  lng: number;
  isSafe: boolean;
  description: string;
}

export interface ParentState {
  status: 'active' | 'idle' | 'sos';
  lastActiveTime: string;
  activityLogs: ActivityLog[];
  medications: Medication[];
  currentLocation: LocationInfo;
  batteryLevel: number;
  stepCount: number;
  nudgeMessage: string | null;
  sosCountdown: number | null; 
}

export interface AlertMessage {
  id: string;
  time: string;
  type: 'sos' | 'inactive' | 'location' | 'medication';
  message: string;
  resolved: boolean;
  resolvedTime?: string;
}
