import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Modal,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  MapPin,
  Camera,
  Clock,
  FileText,
  Home,
  CheckCircle,
  XCircle,
  ChevronRight,
  Bell,
  Calendar,
  Upload,
  Download,
  AlertCircle,
  User,
  Briefcase,
  Shield,
  Star,
  TrendingUp,
  LogIn,
  LogOut,
  Scan,
  Plus,
  Search,
  Eye,
  Filter,
  Info,
} from 'lucide-react-native';
import Svg, {
  Rect,
  Circle,
  Line,
  Text as SvgText,
  G,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type Tab = 'home' | 'absensi' | 'izin' | 'lembur' | 'dokumen';

// Initial Mock Data
const initialLeaveRequests = [
  {
    id: 1,
    type: 'Cuti Tahunan',
    date: '12–14 Agustus 2026',
    days: 3,
    status: 'approved',
    reason: 'Liburan keluarga',
  },
  {
    id: 2,
    type: 'Izin Sakit',
    date: '5 Agustus 2026',
    days: 1,
    status: 'pending',
    reason: 'Demam tinggi',
  },
  {
    id: 3,
    type: 'Izin Keperluan',
    date: '28 Juli 2026',
    days: 1,
    status: 'approved',
    reason: 'Urusan keluarga',
  },
];

const initialOvertimeRecords = [
  {
    id: 1,
    date: '9 Agustus 2026',
    duration: '2 jam',
    reason: 'Deadline proyek Q3',
    status: 'approved',
    pay: 'Rp 180.000',
  },
  {
    id: 2,
    date: '5 Agustus 2026',
    duration: '3 jam',
    reason: 'Meeting klien internasional',
    status: 'pending',
    pay: 'Rp 270.000',
  },
  {
    id: 3,
    date: '31 Juli 2026',
    duration: '1.5 jam',
    reason: 'Finalisasi laporan bulanan',
    status: 'approved',
    pay: 'Rp 135.000',
  },
];

const initialDocuments = [
  {
    id: 1,
    name: 'Kontrak Kerja 2026',
    type: 'PDF',
    size: '2.4 MB',
    date: '1 Jan 2026',
    color: '#EF4444',
  },
  {
    id: 2,
    name: 'Slip Gaji Juli 2026',
    type: 'PDF',
    size: '1.1 MB',
    date: '5 Agu 2026',
    color: '#2563EB',
  },
  {
    id: 3,
    name: 'SK Jabatan',
    type: 'PDF',
    size: '0.8 MB',
    date: '15 Mar 2026',
    color: '#8B5CF6',
  },
  {
    id: 4,
    name: 'Sertifikat Training',
    type: 'PDF',
    size: '3.2 MB',
    date: '20 Jun 2026',
    color: '#F59E0B',
  },
  {
    id: 5,
    name: 'KPI Semester 1',
    type: 'XLSX',
    size: '1.5 MB',
    date: '30 Jun 2026',
    color: '#10B981',
  },
];

const initialAttendanceLog = [
  { day: 'Sen', date: '4', status: 'present', in: '08:02', out: '17:15' },
  { day: 'Sel', date: '5', status: 'sick', in: '–', out: '–' },
  { day: 'Rab', date: '6', status: 'present', in: '07:58', out: '17:30' },
  { day: 'Kam', date: '7', status: 'present', in: '08:05', out: '19:10' },
  { day: 'Jum', date: '8', status: 'present', in: '08:00', out: '17:05' },
  { day: 'Sab', date: '9', status: 'off', in: '–', out: '–' },
  { day: 'Min', date: '10', status: 'today', in: '–', out: '–' },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    approved: { label: 'Disetujui', bg: '#D1FAE5', text: '#065F46' },
    pending: { label: 'Menunggu', bg: '#FEF3C7', text: '#92400E' },
    rejected: { label: 'Ditolak', bg: '#FEE2E2', text: '#991B1B' },
  };
  const s = map[status] ?? map.pending;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.text }]}>{s.label}</Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const [currentScreen, setCurrentScreen] = useState<'login' | 'main'>('login');
  const [activeTab, setActiveTab] = useState<Tab>('home');

  // Attendance states
  const [checkedIn, setCheckedIn] = useState(false);
  const [checkedInTime, setCheckedInTime] = useState<string | null>(null);
  const [checkedOutTime, setCheckedOutTime] = useState<string | null>(null);
  const [showFaceRecog, setShowFaceRecog] = useState(false);
  const [faceRecogMode, setFaceRecogMode] = useState<'masuk' | 'keluar'>('masuk');

  // Live Time state
  const [timeStr, setTimeStr] = useState('08:00');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Form states
  const [leaveRequests, setLeaveRequests] = useState(initialLeaveRequests);
  const [overtimeRequests, setOvertimeRequests] = useState(initialOvertimeRecords);
  const [searchQuery, setSearchQuery] = useState('');

  // Leaves Form states
  const [isLeaveFormOpen, setIsLeaveFormOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('Cuti Tahunan');
  const [leaveStartDate, setLeaveStartDate] = useState('');
  const [leaveEndDate, setLeaveEndDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  // Overtime Form states
  const [isOvertimeFormOpen, setIsOvertimeFormOpen] = useState(false);
  const [overtimeDate, setOvertimeDate] = useState('');
  const [overtimeDuration, setOvertimeDuration] = useState('');
  const [overtimeReason, setOvertimeReason] = useState('');

  // Recent activity log state
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, label: 'Izin Disetujui', time: '9 Agu · Cuti 3 hari', type: 'izin', status: 'approved' },
    { id: 2, label: 'Lembur 2 Jam', time: '8 Agu · Disetujui', type: 'lembur', status: 'approved' },
    { id: 3, label: 'Absen Keluar', time: '7 Agu · 17:05', type: 'absen', status: 'out' },
  ]);

  const handleLogin = () => {
    setCurrentScreen('main');
  };

  const handleLogout = () => {
    setCurrentScreen('login');
    setCheckedIn(false);
    setCheckedInTime(null);
    setCheckedOutTime(null);
  };

  // GPS Maps SVG component
  function MapSVG({ userInRadius }: { userInRadius: boolean }) {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 340 180">
        {/* Base ground */}
        <Rect width="340" height="180" fill="#E8EEF4" />

        {/* City blocks */}
        <Rect x="0" y="0" width="80" height="50" fill="#D4DCE8" />
        <Rect x="90" y="0" width="60" height="45" fill="#D4DCE8" />
        <Rect x="160" y="0" width="70" height="45" fill="#D4DCE8" />
        <Rect x="240" y="0" width="100" height="50" fill="#D4DCE8" />

        <Rect x="0" y="60" width="75" height="60" fill="#D4DCE8" />
        <Rect x="240" y="60" width="100" height="60" fill="#D4DCE8" />

        <Rect x="0" y="130" width="80" height="50" fill="#D4DCE8" />
        <Rect x="90" y="135" width="60" height="45" fill="#D4DCE8" />
        <Rect x="160" y="135" width="70" height="45" fill="#D4DCE8" />
        <Rect x="240" y="130" width="100" height="50" fill="#D4DCE8" />

        {/* Main roads */}
        <Rect x="0" y="50" width="340" height="10" fill="#FFFFFF" />
        <Rect x="0" y="120" width="340" height="10" fill="#FFFFFF" />
        <Rect x="80" y="0" width="10" height="180" fill="#FFFFFF" />
        <Rect x="230" y="0" width="10" height="180" fill="#FFFFFF" />

        {/* Center lines */}
        <Line x1="0" y1="55" x2="340" y2="55" stroke="#FCD34D" strokeWidth="0.8" strokeDasharray="6 4" />
        <Line x1="0" y1="125" x2="340" y2="125" stroke="#FCD34D" strokeWidth="0.8" strokeDasharray="6 4" />
        <Line x1="85" y1="0" x2="85" y2="180" stroke="#FCD34D" strokeWidth="0.8" strokeDasharray="6 4" />
        <Line x1="235" y1="0" x2="235" y2="180" stroke="#FCD34D" strokeWidth="0.8" strokeDasharray="6 4" />

        {/* Highlighted office area */}
        <Rect x="136" y="67" width="32" height="24" rx="3" fill="#3B82F6" opacity="0.85" />
        <Rect x="141" y="71" width="5" height="5" rx="1" fill="#BFDBFE" />
        <Rect x="149" y="71" width="5" height="5" rx="1" fill="#BFDBFE" />
        <Rect x="157" y="71" width="5" height="5" rx="1" fill="#BFDBFE" />
        <Rect x="141" y="80" width="5" height="5" rx="1" fill="#BFDBFE" />
        <Rect x="149" y="80" width="5" height="5" rx="1" fill="#BFDBFE" />
        <Rect x="157" y="80" width="5" height="5" rx="1" fill="#BFDBFE" />

        {/* Radius circle */}
        <Circle
          cx="152"
          cy="79"
          r="48"
          fill={userInRadius ? 'rgba(37,99,235,0.06)' : 'rgba(239,68,68,0.06)'}
          stroke={userInRadius ? '#2563EB' : '#EF4444'}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Office pin */}
        <Circle cx="152" cy="79" r="8" fill="#2563EB" />
        <Circle cx="152" cy="79" r="4" fill="white" />
        <Circle cx="152" cy="79" r="2" fill="#2563EB" />

        {/* User location dot */}
        <Circle cx="170" cy="105" r="14" fill={userInRadius ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'} />
        <Circle cx="170" cy="105" r="8" fill={userInRadius ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'} />
        <Circle cx="170" cy="105" r="5" fill={userInRadius ? '#10B981' : '#EF4444'} />
        <Circle cx="170" cy="105" r="2.5" fill="white" />

        {/* Connection line */}
        <Line x1="152" y1="79" x2="170" y2="105" stroke={userInRadius ? '#10B981' : '#EF4444'} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

        <SvgText x="105" y="47" fontSize="5" fill="#94A3B8" fontFamily="monospace" textAnchor="middle">Jl. Jend. Sudirman</SvgText>
        <SvgText x="32" y="110" fontSize="5" fill="#94A3B8" fontFamily="monospace" textAnchor="middle" transform="rotate(-90, 85, 110)">Jl. M.H. Thamrin</SvgText>
      </Svg>
    );
  }

  // Submit Leave Pengajuan
  const submitLeaveRequest = () => {
    if (!leaveStartDate || !leaveReason) return;
    const newReq = {
      id: leaveRequests.length + 1,
      type: leaveType,
      date: `${leaveStartDate}${leaveEndDate ? ' - ' + leaveEndDate : ''}`,
      days: 2,
      status: 'pending',
      reason: leaveReason,
    };
    setLeaveRequests([newReq, ...leaveRequests]);
    // Add to activity
    setRecentActivities([
      { id: Date.now(), label: `Mengajukan ${leaveType}`, time: 'Baru saja · Menunggu', type: 'izin', status: 'pending' },
      ...recentActivities,
    ]);
    // reset form
    setLeaveStartDate('');
    setLeaveEndDate('');
    setLeaveReason('');
    setIsLeaveFormOpen(false);
  };

  // Submit Lembur Pengajuan
  const submitOvertimeRequest = () => {
    if (!overtimeDate || !overtimeDuration || !overtimeReason) return;
    const newReq = {
      id: overtimeRequests.length + 1,
      date: overtimeDate,
      duration: `${overtimeDuration} jam`,
      reason: overtimeReason,
      status: 'pending',
      pay: `Rp ${parseInt(overtimeDuration, 10) * 90000}.000`,
    };
    setOvertimeRequests([newReq, ...overtimeRequests]);
    setRecentActivities([
      { id: Date.now(), label: `Mengajukan Lembur`, time: `Baru saja · ${overtimeDuration} jam`, type: 'lembur', status: 'pending' },
      ...recentActivities,
    ]);
    setOvertimeDate('');
    setOvertimeDuration('');
    setOvertimeReason('');
    setIsOvertimeFormOpen(false);
  };

  // Document filter
  const filteredDocuments = initialDocuments.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.rootContainer}>
      <StatusBar
        barStyle={currentScreen === 'login' || showFaceRecog ? 'light-content' : 'dark-content'}
        backgroundColor={currentScreen === 'login' || showFaceRecog ? '#0A0E1A' : '#F8FAFC'}
      />

      {currentScreen === 'login' ? (
        <LoginScreen onLogin={handleLogin} />
      ) : (
        <View style={styles.appContainer}>
          <ScrollView
            style={styles.mainScroll}
            contentContainerStyle={{
              paddingBottom: 90 + insets.bottom,
            }}
            showsVerticalScrollIndicator={false}
          >
            {activeTab === 'home' && (
              <View style={[styles.tabContent, { paddingTop: insets.top }]}>
                {/* Header */}
                <View style={styles.homeHeader}>
                  <View style={styles.profileRow}>
                    <Image
                      source={{
                        uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop',
                      }}
                      style={styles.avatar}
                    />
                    <View style={styles.profileMeta}>
                      <Text style={styles.welcomeText}>Selamat Pagi 👋</Text>
                      <Text style={styles.nameText}>Ahmad Rizky</Text>
                      <Text style={styles.titleText}>Product Designer · ID-2847</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.notificationButton}>
                    <Bell size={20} color="#64748B" />
                    <View style={styles.notificationDot} />
                  </TouchableOpacity>
                </View>

                {/* Check In Card */}
                <View style={styles.attendanceCard}>
                  <View style={styles.attendanceCardTop}>
                    <View>
                      <Text style={styles.attendanceDate}>Senin, 10 Agustus 2026</Text>
                      <Text style={styles.attendanceClock}>{timeStr}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusIndicator,
                        {
                          backgroundColor: checkedIn ? '#D1FAE5' : '#F1F5F9',
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: checkedIn ? '#10B981' : '#94A3B8',
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.statusIndicatorText,
                          {
                            color: checkedIn ? '#065F46' : '#64748B',
                          },
                        ]}
                      >
                        {checkedIn ? 'Aktif' : 'Belum Absen'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.gpsStatusRow}>
                    <MapPin size={12} color="#10B981" />
                    <Text style={styles.gpsStatusText}>Kantor Pusat Jakarta · Lt. 7</Text>
                    <Text style={styles.gpsInsideText}>✓ Dalam radius</Text>
                  </View>

                  <View style={styles.cardButtonsRow}>
                    <TouchableOpacity
                      style={[
                        styles.checkButton,
                        {
                          backgroundColor: checkedIn ? '#F1F5F9' : '#10B981',
                        },
                      ]}
                      onPress={() => {
                        if (!checkedIn) {
                          setFaceRecogMode('masuk');
                          setShowFaceRecog(true);
                        }
                      }}
                      disabled={checkedIn}
                    >
                      <LogIn size={16} color={checkedIn ? '#94A3B8' : '#FFFFFF'} />
                      <Text style={[styles.checkButtonText, { color: checkedIn ? '#94A3B8' : '#FFFFFF' }]}>
                        {checkedInTime ? `Masuk: ${checkedInTime}` : 'Absen Masuk'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.checkButton,
                        {
                          backgroundColor: !checkedIn ? '#F1F5F9' : '#EF4444',
                        },
                      ]}
                      onPress={() => {
                        if (checkedIn) {
                          setFaceRecogMode('keluar');
                          setShowFaceRecog(true);
                        }
                      }}
                      disabled={!checkedIn}
                    >
                      <LogOut size={16} color={!checkedIn ? '#94A3B8' : '#FFFFFF'} />
                      <Text style={[styles.checkButtonText, { color: !checkedIn ? '#94A3B8' : '#FFFFFF' }]}>
                        {checkedOutTime ? `Keluar: ${checkedOutTime}` : 'Absen Keluar'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Ringkasan Bulanan */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Ringkasan Bulan Ini</Text>
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: '#E6F4EA' }]}>
                      <Text style={[styles.statNumber, { color: '#137333' }]}>18</Text>
                    </View>
                    <Text style={styles.statLabel}>Hadir</Text>
                  </View>
                  <View style={styles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: '#FEF7E0' }]}>
                      <Text style={[styles.statNumber, { color: '#B06000' }]}>2</Text>
                    </View>
                    <Text style={styles.statLabel}>Terlambat</Text>
                  </View>
                  <View style={styles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: '#F3E8FF' }]}>
                      <Text style={[styles.statNumber, { color: '#6B21A8' }]}>1</Text>
                    </View>
                    <Text style={styles.statLabel}>Izin</Text>
                  </View>
                </View>

                {/* Minggu Ini */}
                <View style={styles.sectionCard}>
                  <Text style={styles.cardHeaderTitle}>Minggu Ini</Text>
                  <View style={styles.weeklyGrid}>
                    {initialAttendanceLog.map((day, idx) => {
                      const isToday = day.status === 'today';
                      const isSick = day.status === 'sick';
                      const isPresent = day.status === 'present';
                      const isOff = day.status === 'off';

                      let dayBg = '#F1F5F9';
                      let dayColor = '#94A3B8';
                      let indicatorColor = 'transparent';

                      if (isPresent) {
                        dayBg = '#D1FAE5';
                        dayColor = '#065F46';
                        indicatorColor = '#10B981';
                      } else if (isSick) {
                        dayBg = '#FEE2E2';
                        dayColor = '#991B1B';
                        indicatorColor = '#EF4444';
                      } else if (isToday) {
                        dayBg = '#DBEAFE';
                        dayColor = '#1D4ED8';
                        indicatorColor = '#2563EB';
                      }

                      return (
                        <View key={idx} style={styles.weeklyDayContainer}>
                          <Text style={styles.weeklyDayName}>{day.day}</Text>
                          <View
                            style={[
                              styles.weeklyDayBox,
                              {
                                backgroundColor: dayBg,
                                borderColor: isToday ? '#2563EB' : 'transparent',
                                borderWidth: isToday ? 1.5 : 0,
                              },
                            ]}
                          >
                            <Text style={[styles.weeklyDayNum, { color: dayColor }]}>{day.date}</Text>
                          </View>
                          <View style={[styles.weeklyIndicator, { backgroundColor: indicatorColor }]} />
                        </View>
                      );
                    })}
                  </View>
                </View>

                {/* Aksi Cepat */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Aksi Cepat</Text>
                </View>
                <View style={styles.actionGrid}>
                  {[
                    { tab: 'absensi', label: 'Absensi', icon: Camera, bg: '#DBEAFE', color: '#2563EB' },
                    { tab: 'izin', label: 'Izin & Cuti', icon: Calendar, bg: '#EDE9FE', color: '#8B5CF6' },
                    { tab: 'lembur', label: 'Lembur', icon: Clock, bg: '#FEF3C7', color: '#F59E0B' },
                    { tab: 'dokumen', label: 'Dokumen', icon: FileText, bg: '#D1FAE5', color: '#10B981' },
                  ].map((act, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.actionItem}
                      onPress={() => setActiveTab(act.tab as Tab)}
                    >
                      <View style={[styles.actionIconBox, { backgroundColor: act.bg }]}>
                        <act.icon size={22} color={act.color} />
                      </View>
                      <Text style={styles.actionLabel}>{act.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Aktivitas Terkini */}
                <View style={styles.sectionCard}>
                  <View style={styles.cardHeaderWithAction}>
                    <Text style={styles.cardHeaderTitle}>Aktivitas Terkini</Text>
                    <TouchableOpacity>
                      <Text style={styles.cardHeaderLink}>Lihat Semua</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.activitiesList}>
                    {recentActivities.map((act) => {
                      let itemBg = '#EFF6FF';
                      let itemColor = '#2563EB';
                      let IconComponent = Info;

                      if (act.type === 'izin') {
                        itemBg = '#F5F3FF';
                        itemColor = '#8B5CF6';
                        IconComponent = Calendar;
                      } else if (act.type === 'lembur') {
                        itemBg = '#FFFBEB';
                        itemColor = '#D97706';
                        IconComponent = Clock;
                      } else if (act.type === 'absen') {
                        itemBg = '#ECFDF5';
                        itemColor = '#059669';
                        IconComponent = LogIn;
                      }

                      return (
                        <View key={act.id} style={styles.activityRow}>
                          <View style={[styles.activityIconBox, { backgroundColor: itemBg }]}>
                            <IconComponent size={16} color={itemColor} />
                          </View>
                          <View style={styles.activityMeta}>
                            <Text style={styles.activityLabel}>{act.label}</Text>
                            <Text style={styles.activityTime}>{act.time}</Text>
                          </View>
                          <ChevronRight size={16} color="#CBD5E1" />
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {activeTab === 'absensi' && (
              <View style={[styles.tabContent, { paddingTop: insets.top }]}>
                {/* Header Absensi */}
                <View style={styles.innerHeader}>
                  <View>
                    <Text style={styles.headerSubtitle}>Senin, 10 Agustus 2026</Text>
                    <Text style={styles.headerTitle}>Presensi Online</Text>
                  </View>
                  <View style={styles.headerTimeBox}>
                    <Text style={styles.headerTime}>{timeStr}</Text>
                    <Text style={styles.headerTz}>WIB</Text>
                  </View>
                </View>

                {/* Switch Mode Masuk / Keluar */}
                <View style={styles.tabToggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.tabToggleBtn,
                      { backgroundColor: faceRecogMode === 'masuk' ? '#FFFFFF' : 'transparent' },
                    ]}
                    onPress={() => setFaceRecogMode('masuk')}
                  >
                    <Text
                      style={[
                        styles.tabToggleBtnText,
                        { color: faceRecogMode === 'masuk' ? '#1E40AF' : '#64748B' },
                      ]}
                    >
                      ▲ Absen Masuk
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.tabToggleBtn,
                      { backgroundColor: faceRecogMode === 'keluar' ? '#FFFFFF' : 'transparent' },
                    ]}
                    onPress={() => setFaceRecogMode('keluar')}
                  >
                    <Text
                      style={[
                        styles.tabToggleBtnText,
                        { color: faceRecogMode === 'keluar' ? '#1E40AF' : '#64748B' },
                      ]}
                    >
                      ▼ Absen Keluar
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* GPS Map Card */}
                <View style={styles.mapCard}>
                  <View style={styles.mapContainer}>
                    <MapSVG userInRadius={true} />

                    {/* GPS Badges */}
                    <View style={styles.gpsSignalBadge}>
                      <View style={[styles.pulseDot, { backgroundColor: '#10B981' }]} />
                      <Text style={styles.gpsSignalText}>GPS Aktif</Text>
                    </View>
                    <View style={styles.gpsAccuracyBadge}>
                      <Text style={styles.gpsAccuracyText}>±4m</Text>
                    </View>
                  </View>

                  <View style={styles.locationDetailContainer}>
                    <View style={styles.locationHeaderRow}>
                      <View style={styles.locationTitleBox}>
                        <View style={styles.locationIconWrapper}>
                          <MapPin size={16} color="#2563EB" />
                        </View>
                        <View style={styles.locationMeta}>
                          <Text style={styles.locationTitle}>Kantor Pusat Jakarta</Text>
                          <Text style={styles.locationAddress}>
                            Jl. Jend. Sudirman No. 28, Jakarta Selatan
                          </Text>
                        </View>
                      </View>
                      <View style={[styles.radiusStatusBadge, { backgroundColor: '#D1FAE5' }]}>
                        <Text style={styles.radiusStatusText}>✓ Dalam Radius</Text>
                      </View>
                    </View>

                    <View style={styles.radiusDivider} />

                    <View style={styles.radiusDetailsRow}>
                      <View style={styles.mapLegendItem}>
                        <View style={[styles.legendColor, { backgroundColor: '#10B981' }]} />
                        <Text style={styles.legendText}>Posisi Anda</Text>
                      </View>
                      <View style={styles.mapLegendItem}>
                        <View style={[styles.legendColor, { backgroundColor: '#2563EB' }]} />
                        <Text style={styles.legendText}>Kantor</Text>
                      </View>
                      <View style={styles.legendDistanceBox}>
                        <Text style={styles.distanceValueText}>42m</Text>
                        <Text style={styles.distanceBatasText}> / batas 100m</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Face Recognition Placeholder Card */}
                <View style={styles.facePlaceholderCard}>
                  <View style={styles.facePlaceholderHeader}>
                    <View>
                      <Text style={styles.facePlaceholderTitle}>Verifikasi Biometrik</Text>
                      <Text style={styles.facePlaceholderSubtitle}>Deteksi Liveness & Anti-Spoofing</Text>
                    </View>
                    <View style={styles.faceIconBox}>
                      <Scan size={18} color="#2563EB" />
                    </View>
                  </View>

                  <View style={styles.cameraFrameSim}>
                    {/* Simulated scanning lines */}
                    <Svg width="100%" height="100%" style={styles.cameraSimSvg}>
                      <Line x1="0" y1="40" x2="350" y2="40" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                      <Line x1="0" y1="80" x2="350" y2="80" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    </Svg>
                    <View style={styles.cameraSimOval}>
                      <View style={styles.ovalCornerTL} />
                      <View style={styles.ovalCornerTR} />
                      <View style={styles.ovalCornerBL} />
                      <View style={styles.ovalCornerBR} />
                    </View>
                    <Text style={styles.cameraSimText}>Tekan tombol di bawah untuk verifikasi wajah</Text>
                  </View>

                  <View style={styles.chipsRow}>
                    <View style={styles.infoChip}>
                      <Text style={styles.chipEmoji}>👁</Text>
                      <Text style={styles.chipText}>Liveness</Text>
                    </View>
                    <View style={styles.infoChip}>
                      <Text style={styles.chipEmoji}>🛡</Text>
                      <Text style={styles.chipText}>Anti-Spoof</Text>
                    </View>
                    <View style={styles.infoChip}>
                      <Text style={styles.chipEmoji}>📡</Text>
                      <Text style={styles.chipText}>3D Match</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.startScanButton}
                    onPress={() => setShowFaceRecog(true)}
                  >
                    <Camera size={18} color="#FFFFFF" />
                    <Text style={styles.startScanButtonText}>
                      Verifikasi & Absen {faceRecogMode === 'masuk' ? 'Masuk' : 'Keluar'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Log Hari Ini */}
                <View style={styles.sectionCard}>
                  <Text style={styles.cardHeaderTitle}>Log Presensi Hari Ini</Text>
                  <View style={styles.logTimeline}>
                    {[
                      {
                        title: 'Absen Masuk',
                        time: checkedInTime ?? '–',
                        done: checkedInTime !== null,
                        desc: checkedInTime ? 'Kantor Pusat · Terverifikasi GPS & Wajah' : 'Belum absen masuk',
                      },
                      {
                        title: 'Istirahat / Istirahat Selesai',
                        time: '–',
                        done: false,
                        desc: '–',
                      },
                      {
                        title: 'Absen Keluar',
                        time: checkedOutTime ?? '–',
                        done: checkedOutTime !== null,
                        desc: checkedOutTime ? 'Kantor Pusat · Terverifikasi GPS & Wajah' : 'Mulai absen jam 17:00',
                      },
                    ].map((log, i, arr) => (
                      <View key={i} style={styles.timelineRow}>
                        <View style={styles.timelineLeft}>
                          <View
                            style={[
                              styles.timelineDot,
                              {
                                backgroundColor: log.done ? '#10B981' : '#E2E8F0',
                                borderColor: log.done ? '#D1FAE5' : '#F1F5F9',
                              },
                            ]}
                          />
                          {i < arr.length - 1 && <View style={styles.timelineLine} />}
                        </View>
                        <View style={styles.timelineRight}>
                          <View style={styles.timelineHeaderRow}>
                            <Text style={[styles.timelineTitle, { color: log.done ? '#0F172A' : '#94A3B8' }]}>
                              {log.title}
                            </Text>
                            <Text style={[styles.timelineTime, { color: log.done ? '#0F172A' : '#CBD5E1' }]}>
                              {log.time}
                            </Text>
                          </View>
                          <Text style={[styles.timelineDesc, { color: log.done ? '#64748B' : '#CBD5E1' }]}>
                            {log.desc}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}

            {activeTab === 'izin' && (
              <View style={[styles.tabContent, { paddingTop: insets.top }]}>
                {/* Header Izin */}
                <View style={styles.purpleHeader}>
                  <View>
                    <Text style={styles.headerTitleLight}>Izin & Cuti</Text>
                    <Text style={styles.purpleQuotaText}>Sisa kuota tahunan: 9 Hari</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.purpleHeaderBtn}
                    onPress={() => setIsLeaveFormOpen(!isLeaveFormOpen)}
                  >
                    <Plus size={16} color="#8B5CF6" />
                    <Text style={styles.purpleHeaderBtnText}>Ajukan</Text>
                  </TouchableOpacity>
                </View>

                {/* Quota Row */}
                <View style={styles.quotaGrid}>
                  {[
                    { label: 'Cuti Tahunan', count: '9', max: '12', pct: 0.75 },
                    { label: 'Cuti Sakit', count: '11', max: '12', pct: 0.91 },
                    { label: 'Keperluan', count: '2', max: '3', pct: 0.66 },
                  ].map((q, i) => (
                    <View key={i} style={styles.quotaBox}>
                      <Text style={styles.quotaBoxLabel}>{q.label}</Text>
                      <Text style={styles.quotaBoxNum}>
                        {q.count}
                        <Text style={styles.quotaBoxMax}>/{q.max}</Text>
                      </Text>
                      <View style={styles.quotaProgressBarBase}>
                        <View style={[styles.quotaProgressBarFill, { width: `${q.pct * 100}%`, backgroundColor: '#8B5CF6' }]} />
                      </View>
                    </View>
                  ))}
                </View>

                {/* Form Ajukan Izin */}
                {isLeaveFormOpen && (
                  <View style={styles.formContainer}>
                    <Text style={styles.formHeaderTitle}>Pengajuan Izin / Cuti Baru</Text>

                    <Text style={styles.inputLabel}>Jenis Izin</Text>
                    <View style={styles.formTypesRow}>
                      {['Cuti Tahunan', 'Izin Sakit', 'Izin Keperluan'].map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={[
                            styles.formTypeBtn,
                            { backgroundColor: leaveType === t ? '#8B5CF6' : '#F8FAFC', borderColor: leaveType === t ? '#8B5CF6' : '#E2E8F0' },
                          ]}
                          onPress={() => setLeaveType(t)}
                        >
                          <Text style={[styles.formTypeBtnText, { color: leaveType === t ? '#FFFFFF' : '#64748B' }]}>
                            {t}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={styles.inputLabel}>Tanggal Mulai</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Contoh: 12 Agustus 2026"
                      value={leaveStartDate}
                      onChangeText={setLeaveStartDate}
                      placeholderTextColor="#94A3B8"
                    />

                    <Text style={styles.inputLabel}>Tanggal Selesai (Opsional)</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Contoh: 14 Agustus 2026"
                      value={leaveEndDate}
                      onChangeText={setLeaveEndDate}
                      placeholderTextColor="#94A3B8"
                    />

                    <Text style={styles.inputLabel}>Alasan / Keterangan</Text>
                    <TextInput
                      style={[styles.formInput, styles.formInputTextarea]}
                      placeholder="Tulis alasan pengajuan cuti/izin..."
                      value={leaveReason}
                      onChangeText={setLeaveReason}
                      multiline
                      numberOfLines={3}
                      placeholderTextColor="#94A3B8"
                    />

                    <Text style={styles.inputLabel}>Dokumen Pendukung</Text>
                    <TouchableOpacity style={styles.dashedUploadBox}>
                      <Upload size={16} color="#94A3B8" />
                      <Text style={styles.uploadText}>Unggah Surat Dokter / Bukti (PDF/JPG)</Text>
                    </TouchableOpacity>

                    <View style={styles.formActionButtons}>
                      <TouchableOpacity
                        style={[styles.formActionBtn, styles.formCancelBtn]}
                        onPress={() => setIsLeaveFormOpen(false)}
                      >
                        <Text style={styles.formCancelBtnText}>Batal</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formActionBtn, styles.formSubmitBtn, { backgroundColor: '#8B5CF6' }]}
                        onPress={submitLeaveRequest}
                      >
                        <Text style={styles.formSubmitBtnText}>Kirim Pengajuan</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* History List */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Riwayat Pengajuan</Text>
                </View>
                <View style={styles.historyList}>
                  {leaveRequests.map((req) => (
                    <View key={req.id} style={styles.historyCard}>
                      <View style={styles.historyCardTop}>
                        <View>
                          <Text style={styles.historyCardTitle}>{req.type}</Text>
                          <Text style={styles.historyCardDate}>{req.date}</Text>
                        </View>
                        <StatusBadge status={req.status} />
                      </View>
                      <Text style={styles.historyCardReason}>{req.reason}</Text>
                      <View style={styles.historyCardBottom}>
                        <View style={styles.historyCardDayTag}>
                          <Text style={styles.historyCardDayTagText}>{req.days} Hari Kerja</Text>
                        </View>
                        {req.status === 'pending' && (
                          <TouchableOpacity>
                            <Text style={styles.cancelLinkText}>Batalkan</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {activeTab === 'lembur' && (
              <View style={[styles.tabContent, { paddingTop: insets.top }]}>
                {/* Header Lembur */}
                <View style={styles.amberHeader}>
                  <View>
                    <Text style={styles.headerTitleLight}>Lembur</Text>
                    <Text style={styles.amberQuotaText}>Agustus 2026</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.amberHeaderBtn}
                    onPress={() => setIsOvertimeFormOpen(!isOvertimeFormOpen)}
                  >
                    <Plus size={16} color="#D97706" />
                    <Text style={styles.amberHeaderBtnText}>Ajukan</Text>
                  </TouchableOpacity>
                </View>

                {/* Statistics Cards */}
                <View style={styles.statsOverviewRow}>
                  <View style={styles.statOverviewBox}>
                    <Text style={styles.statOverviewVal}>6.5 jam</Text>
                    <Text style={styles.statOverviewLbl}>Total Jam</Text>
                  </View>
                  <View style={styles.statOverviewBox}>
                    <Text style={styles.statOverviewVal}>2 ×</Text>
                    <Text style={styles.statOverviewLbl}>Disetujui</Text>
                  </View>
                  <View style={styles.statOverviewBox}>
                    <Text style={styles.statOverviewVal}>315K</Text>
                    <Text style={styles.statOverviewLbl}>Upah Estimasi</Text>
                  </View>
                </View>

                {/* Form Ajukan Lembur */}
                {isOvertimeFormOpen && (
                  <View style={styles.formContainer}>
                    <Text style={[styles.formHeaderTitle, { color: '#B45309' }]}>Pengajuan Lembur Baru</Text>

                    <Text style={styles.inputLabel}>Tanggal Lembur</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Contoh: 10 Agustus 2026"
                      value={overtimeDate}
                      onChangeText={setOvertimeDate}
                      placeholderTextColor="#94A3B8"
                    />

                    <Text style={styles.inputLabel}>Durasi Lembur (Jam)</Text>
                    <TextInput
                      style={styles.formInput}
                      placeholder="Contoh: 2"
                      keyboardType="numeric"
                      value={overtimeDuration}
                      onChangeText={setOvertimeDuration}
                      placeholderTextColor="#94A3B8"
                    />

                    <Text style={styles.inputLabel}>Tujuan / Pekerjaan Lembur</Text>
                    <TextInput
                      style={[styles.formInput, styles.formInputTextarea]}
                      placeholder="Deskripsikan tugas lembur yang dikerjakan..."
                      value={overtimeReason}
                      onChangeText={setOvertimeReason}
                      multiline
                      numberOfLines={3}
                      placeholderTextColor="#94A3B8"
                    />

                    <View style={styles.formActionButtons}>
                      <TouchableOpacity
                        style={[styles.formActionBtn, styles.formCancelBtn]}
                        onPress={() => setIsOvertimeFormOpen(false)}
                      >
                        <Text style={styles.formCancelBtnText}>Batal</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.formActionBtn, styles.formSubmitBtn, { backgroundColor: '#F59E0B' }]}
                        onPress={submitOvertimeRequest}
                      >
                        <Text style={styles.formSubmitBtnText}>Kirim Pengajuan</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* History List */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Riwayat Lembur</Text>
                </View>
                <View style={styles.historyList}>
                  {overtimeRequests.map((rec) => (
                    <View key={rec.id} style={styles.historyCard}>
                      <View style={styles.historyCardTop}>
                        <View>
                          <Text style={styles.historyCardTitle}>{rec.date}</Text>
                          <Text style={styles.historyCardDate}>{rec.reason}</Text>
                        </View>
                        <StatusBadge status={rec.status} />
                      </View>
                      <View style={styles.overtimeBottomMeta}>
                        <View style={styles.overtimeDurationBox}>
                          <Clock size={12} color="#64748B" />
                          <Text style={styles.overtimeDurationText}>{rec.duration}</Text>
                        </View>
                        <Text style={styles.overtimePayText}>{rec.pay}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Kebijakan Lembur Card */}
                <View style={styles.warningCard}>
                  <AlertCircle size={18} color="#D97706" />
                  <View style={styles.warningMeta}>
                    <Text style={styles.warningTitle}>Kebijakan Lembur Instansi</Text>
                    <Text style={styles.warningDesc}>
                      Maksimal 3 jam per hari atau 14 jam per minggu. Upah lembur dihitung sebesar 1.5× gaji per jam. Pengajuan maksimal diajukan 1 hari setelah pengerjaan.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {activeTab === 'dokumen' && (
              <View style={[styles.tabContent, { paddingTop: insets.top }]}>
                {/* Header Dokumen */}
                <View style={styles.greenHeader}>
                  <Text style={styles.headerTitleLight}>Dokumen Arsip</Text>
                  <Text style={styles.greenQuotaText}>Arsip berkas & data profil karyawan</Text>

                  {/* Search Bar */}
                  <View style={styles.searchBar}>
                    <Search size={16} color="#FFFFFF" opacity={0.7} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Cari nama dokumen..."
                      placeholderTextColor="rgba(255,255,255,0.6)"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>
                </View>

                {/* Upload Button */}
                <TouchableOpacity style={styles.dashedUploadBoxGreen}>
                  <View style={styles.uploadGreenIconBox}>
                    <Upload size={18} color="#FFFFFF" />
                  </View>
                  <View style={styles.uploadGreenMeta}>
                    <Text style={styles.uploadGreenTitle}>Unggah Dokumen Karyawan</Text>
                    <Text style={styles.uploadGreenSubtitle}>Format PDF, DOCX, XLSX · Maksimal 10 MB</Text>
                  </View>
                </TouchableOpacity>

                {/* Documents List */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Dokumen Tersimpan</Text>
                  <Text style={styles.sectionCountText}>{filteredDocuments.length} File</Text>
                </View>
                <View style={styles.documentsList}>
                  {filteredDocuments.map((doc) => (
                    <View key={doc.id} style={styles.documentRow}>
                      <View style={[styles.docTypeIconWrapper, { backgroundColor: `${doc.color}15` }]}>
                        <FileText size={20} color={doc.color} />
                      </View>
                      <View style={styles.docDetails}>
                        <Text style={styles.docName}>{doc.name}</Text>
                        <View style={styles.docSubRow}>
                          <View style={[styles.docTypeTag, { backgroundColor: `${doc.color}15` }]}>
                            <Text style={[styles.docTypeTagText, { color: doc.color }]}>{doc.type}</Text>
                          </View>
                          <Text style={styles.docSizeText}>{doc.size}</Text>
                          <Text style={styles.docDividerText}>·</Text>
                          <Text style={styles.docSizeText}>{doc.date}</Text>
                        </View>
                      </View>
                      <View style={styles.docActions}>
                        <TouchableOpacity style={styles.docActionBtn}>
                          <Eye size={16} color="#94A3B8" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.docActionBtn}>
                          <Download size={16} color="#94A3B8" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Profile Card */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Profil Lengkap</Text>
                </View>
                <View style={styles.profileCard}>
                  <View style={styles.profileCardHeader}>
                    <Image
                      source={{
                        uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop',
                      }}
                      style={styles.profileCardAvatar}
                    />
                    <View style={styles.profileCardMeta}>
                      <Text style={styles.profileCardName}>Ahmad Rizky Pratama</Text>
                      <Text style={styles.profileCardSub}>Product Designer · Design & UX Division</Text>
                    </View>
                  </View>

                  <View style={styles.profileDetailsList}>
                    {[
                      { label: 'NIP Karyawan', value: 'ID-2847', icon: User },
                      { label: 'Divisi Kerja', value: 'Design & UX', icon: Briefcase },
                      { label: 'Tanggal Bergabung', value: '15 Maret 2022', icon: Calendar },
                      { label: 'Status Kontrak', value: 'Karyawan Tetap', icon: Shield },
                    ].map((item, i) => (
                      <View key={i} style={styles.profileDetailRow}>
                        <item.icon size={14} color="#94A3B8" />
                        <Text style={styles.profileDetailLabel}>{item.label}</Text>
                        <Text style={styles.profileDetailValue}>{item.value}</Text>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                  >
                    <LogOut size={16} color="#EF4444" />
                    <Text style={styles.logoutButtonText}>Keluar Akun</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Bottom Tabs navigation */}
          <View style={[styles.bottomNavBar, { paddingBottom: insets.bottom }]}>
            {[
              { tab: 'home', label: 'Beranda', icon: Home },
              { tab: 'absensi', label: 'Absensi', icon: Camera },
              { tab: 'izin', label: 'Izin', icon: Calendar },
              { tab: 'lembur', label: 'Lembur', icon: Clock },
              { tab: 'dokumen', label: 'Dokumen', icon: FileText },
            ].map((item) => {
              const active = activeTab === item.tab;
              return (
                <TouchableOpacity
                  key={item.tab}
                  style={[styles.bottomTabItem, active && styles.bottomTabItemActive]}
                  onPress={() => setActiveTab(item.tab as Tab)}
                >
                  <item.icon size={18} color={active ? '#2563EB' : '#94A3B8'} />
                  <Text style={[styles.bottomTabLabel, { color: active ? '#2563EB' : '#94A3B8' }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Face Recognition Modal Simulation */}
      {showFaceRecog && (
        <FaceRecognitionModal
          mode={faceRecogMode}
          onClose={() => {
            setShowFaceRecog(false);
          }}
          onSuccess={(time) => {
            setShowFaceRecog(false);
            if (faceRecogMode === 'masuk') {
              setCheckedIn(true);
              setCheckedInTime(time);
              setRecentActivities([
                { id: Date.now(), label: 'Absen Masuk', time: `Hari ini · ${time}`, type: 'absen', status: 'in' },
                ...recentActivities,
              ]);
            } else {
              setCheckedIn(false);
              setCheckedOutTime(time);
              setRecentActivities([
                { id: Date.now(), label: 'Absen Keluar', time: `Hari ini · ${time}`, type: 'absen', status: 'out' },
                ...recentActivities,
              ]);
            }
          }}
        />
      )}
    </View>
  );
}

// ----------------------------------------------------
// LOGIN SCREEN COMPONENT
// ----------------------------------------------------
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={[styles.loginContainer, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.loginDecorCircle1} />
      <View style={styles.loginDecorCircle2} />

      <ScrollView contentContainerStyle={styles.loginScrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.loginHeaderWrapper}>
          <View style={styles.loginLogoIconWrapper}>
            <Scan size={36} color="#FFFFFF" />
          </View>
          <Text style={styles.loginLogoTitle}>HRmob</Text>
          <Text style={styles.loginLogoSubtitle}>Employee Attendance System</Text>
        </View>

        <View style={styles.loginCard}>
          <Text style={styles.loginCardTitle}>Selamat Datang</Text>
          <Text style={styles.loginCardSubtitle}>Masuk untuk melanjutkan pekerjaan Anda</Text>

          <Text style={styles.inputLabelDark}>NIP / Email</Text>
          <TextInput
            style={styles.loginInput}
            placeholder="ID-2847 atau email@rwn.id"
            placeholderTextColor="#64748B"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          <Text style={styles.inputLabelDark}>Password</Text>
          <TextInput
            style={styles.loginInput}
            placeholder="••••••••"
            placeholderTextColor="#64748B"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <View style={styles.loginMetaRow}>
            <TouchableOpacity style={styles.loginCheckboxRow}>
              <View style={styles.checkboxMock} />
              <Text style={styles.loginCheckboxText}>Ingat Saya</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.loginForgotText}>Lupa Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={onLogin}>
            <Text style={styles.loginButtonText}>Masuk Sekarang</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickFaceIdContainer}>
          <Text style={styles.quickFaceIdTitle}>Atau masuk cepat dengan</Text>
          <TouchableOpacity style={styles.quickFaceIdButton} onPress={onLogin}>
            <Scan size={28} color="#2563EB" />
            <Text style={styles.quickFaceIdBtnText}>Face ID / Biometrik</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Text style={styles.loginFooterText}>RwN Attendance App v1.0.0</Text>
    </View>
  );
}

// ----------------------------------------------------
// FACE RECOGNITION SIMULATION MODAL
// ----------------------------------------------------
interface FaceRecognitionModalProps {
  mode: 'masuk' | 'keluar';
  onClose: () => void;
  onSuccess: (time: string) => void;
}

function FaceRecognitionModal({ mode, onClose, onSuccess }: FaceRecognitionModalProps) {
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState<'ready' | 'detecting' | 'analyzing' | 'verified' | 'failed'>('ready');
  const [confidence, setConfidence] = useState(0);

  // Validation Checkmarks states
  const [poseChecked, setPoseChecked] = useState(false);
  const [livenessChecked, setLivenessChecked] = useState(false);
  const [matchChecked, setMatchChecked] = useState(false);

  // Animated position of scanning line
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Face scanner simulation process
  const startScan = () => {
    setPhase('detecting');
    setConfidence(0);
    setPoseChecked(false);
    setLivenessChecked(false);
    setMatchChecked(false);

    // Setup line animation loop
    scanLineAnim.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 240,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 1. Detecting face pose
    setTimeout(() => {
      setPhase('analyzing');
      setPoseChecked(true);

      // Increment confidence simulation
      let currentConf = 0;
      const confInterval = setInterval(() => {
        currentConf += Math.floor(Math.random() * 5) + 3;
        if (currentConf >= 97) {
          currentConf = 97;
          clearInterval(confInterval);
        }
        setConfidence(currentConf);

        // Checkpoint indicators based on confidence levels
        if (currentConf > 40 && currentConf < 75) {
          setLivenessChecked(true);
        } else if (currentConf >= 90) {
          setMatchChecked(true);
        }
      }, 100);

      // Final complete match
      setTimeout(() => {
        setPhase('verified');
      }, 3500);

    }, 1500);
  };

  const currentActionText = () => {
    if (phase === 'ready') return 'Tekan Mulai untuk Memindai';
    if (phase === 'detecting') return 'Posisikan wajah Anda...';
    if (phase === 'analyzing') return 'Menganalisis data biometrik...';
    if (phase === 'verified') return 'Wajah Terverifikasi!';
    return 'Gagal Memverifikasi';
  };

  const handleConfirm = () => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    onSuccess(formattedTime);
  };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.faceModalContainer, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Top Header Row */}
        <View style={styles.faceModalHeader}>
          <TouchableOpacity style={styles.backModalBtn} onPress={onClose}>
            <ChevronRight size={18} color="#FFFFFF" style={{ transform: [{ rotate: '180deg' }] }} />
            <Text style={styles.backModalBtnText}>Kembali</Text>
          </TouchableOpacity>
          <View style={styles.badgeScanStatus}>
            <View
              style={[
                styles.badgeScanDot,
                { backgroundColor: phase === 'verified' ? '#10B981' : phase === 'analyzing' || phase === 'detecting' ? '#60A5FA' : '#94A3B8' },
              ]}
            />
            <Text style={styles.badgeScanText}>{phase === 'verified' ? 'Sukses' : phase === 'analyzing' || phase === 'detecting' ? 'Memindai' : 'Siap'}</Text>
          </View>
        </View>

        {/* Viewport Frame */}
        <View style={styles.cameraViewport}>
          {phase === 'ready' ? (
            <View style={styles.cameraViewportReadyBox}>
              <Scan size={48} color="rgba(255,255,255,0.2)" />
              <Text style={styles.viewportReadyText}>Kamera Siap</Text>
            </View>
          ) : (
            <View style={styles.cameraFrameWrapper}>
              {/* Simulated camera feed image */}
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop&faces=1&facepad=3',
                }}
                style={styles.cameraFeedImg}
              />
              <View style={styles.vignetteOverlay} />

              {/* Landmark points Overlay */}
              {(phase === 'analyzing' || phase === 'verified') && (
                <View style={styles.landmarksOverlayContainer}>
                  {/* Landmark Dots */}
                  <View style={[styles.landmarkDot, { top: '38%', left: '38%' }]} />
                  <View style={[styles.landmarkDot, { top: '38%', left: '60%' }]} />
                  <View style={[styles.landmarkDot, { top: '48%', left: '49%' }]} />
                  <View style={[styles.landmarkDot, { top: '58%', left: '42%' }]} />
                  <View style={[styles.landmarkDot, { top: '58%', left: '56%' }]} />
                  <View style={[styles.landmarkDot, { top: '65%', left: '49%' }]} />
                  <View style={[styles.landmarkDot, { top: '48%', left: '30%' }]} />
                  <View style={[styles.landmarkDot, { top: '48%', left: '68%' }]} />

                  {/* Connected mesh line illustration */}
                  <Svg height="100%" width="100%" style={styles.landmarkMeshSvg}>
                    <Line x1="38%" y1="38%" x2="60%" y2="38%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="38%" y1="38%" x2="49%" y2="48%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="60%" y1="38%" x2="49%" y2="48%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="30%" y1="48%" x2="38%" y2="38%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="68%" y1="48%" x2="60%" y2="38%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="49%" y1="48%" x2="49%" y2="65%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="42%" y1="58%" x2="49%" y2="65%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="56%" y1="58%" x2="49%" y2="65%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="30%" y1="48%" x2="42%" y2="58%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                    <Line x1="68%" y1="48%" x2="56%" y2="58%" stroke="rgba(96,165,250,0.5)" strokeWidth="0.8" />
                  </Svg>
                </View>
              )}

              {/* Scanning moving line */}
              {phase === 'analyzing' && (
                <Animated.View
                  style={[
                    styles.scanGreenLine,
                    {
                      transform: [{ translateY: scanLineAnim }],
                    },
                  ]}
                />
              )}

              {/* Verified checkmark overlay */}
              {phase === 'verified' && (
                <View style={styles.verifiedAnimOverlay}>
                  <View style={styles.verifiedCircleBg}>
                    <CheckCircle size={42} color="#FFFFFF" />
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Oval frame overlay */}
          <View
            style={[
              styles.viewportOvalFrame,
              {
                borderColor: phase === 'verified' ? '#10B981' : phase === 'analyzing' || phase === 'detecting' ? '#3B82F6' : 'rgba(255,255,255,0.3)',
              },
            ]}
          >
            {/* Camera bracket bounds */}
            <View style={styles.camBracketTL} />
            <View style={styles.camBracketTR} />
            <View style={styles.camBracketBL} />
            <View style={styles.camBracketBR} />
          </View>

          {/* Viewport footer texts */}
          <View style={styles.viewportFooterOverlay}>
            <Text style={styles.viewportActionTxt}>{currentActionText()}</Text>
            {phase === 'detecting' && (
              <Text style={styles.viewportSubTxt}>Jangan menggerakkan wajah Anda...</Text>
            )}
          </View>
        </View>

        {/* Confidence rating info */}
        {phase === 'analyzing' && (
          <View style={styles.scanAccuracyCard}>
            <View style={styles.accuracyTextRow}>
              <Text style={styles.accuracyTextLbl}>Akurasi Pengenalan</Text>
              <Text style={styles.accuracyTextVal}>{confidence}%</Text>
            </View>
            <View style={styles.accuracyProgressBarBase}>
              <View style={[styles.accuracyProgressBarFill, { width: `${confidence}%` }]} />
            </View>
          </View>
        )}

        {phase === 'verified' && (
          <View style={styles.verifiedMetaCard}>
            <Text style={styles.verifiedPersonName}>Ahmad Rizky Pratama</Text>
            <Text style={styles.verifiedPersonMeta}>ID-2847 · Tingkat Kecocokan 97%</Text>
          </View>
        )}

        {/* Checks verification indicators */}
        <View style={styles.checksPanel}>
          {[
            { label: 'Pose Wajah', done: poseChecked },
            { label: 'Liveness Test', done: livenessChecked },
            { label: 'Cocok Database', done: matchChecked },
          ].map((check, i) => (
            <View key={i} style={styles.checkIndicatorItem}>
              <View
                style={[
                  styles.checkIndicatorCircle,
                  {
                    backgroundColor: check.done ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)',
                    borderColor: check.done ? '#10B981' : 'rgba(255,255,255,0.1)',
                  },
                ]}
              >
                {check.done ? (
                  <CheckCircle size={14} color="#10B981" />
                ) : (
                  <View style={styles.checkIndicatorMockDot} />
                )}
              </View>
              <Text style={[styles.checkIndicatorLabel, { color: check.done ? '#4ADE80' : '#64748B' }]}>
                {check.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Trigger Buttons */}
        <View style={styles.faceModalActionBox}>
          {phase === 'ready' && (
            <TouchableOpacity style={styles.startScanModalBtn} onPress={startScan}>
              <Camera size={18} color="#FFFFFF" />
              <Text style={styles.startScanModalBtnText}>Mulai Pemindaian</Text>
            </TouchableOpacity>
          )}

          {(phase === 'detecting' || phase === 'analyzing') && (
            <View style={styles.scanningLoadingBtn}>
              <ActivityIndicator size="small" color="#93C5FD" style={{ marginRight: 8 }} />
              <Text style={styles.scanningLoadingBtnText}>
                {phase === 'detecting' ? 'Mendeteksi Wajah...' : 'Menganalisis Biometrik...'}
              </Text>
            </View>
          )}

          {phase === 'verified' && (
            <TouchableOpacity style={styles.verifiedConfirmBtn} onPress={handleConfirm}>
              <CheckCircle size={18} color="#FFFFFF" />
              <Text style={styles.verifiedConfirmBtnText}>
                Konfirmasi Absen {mode === 'masuk' ? 'Masuk' : 'Keluar'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

// ----------------------------------------------------
// PREMIUM UI/UX COLOR SCHEME & STYLING
// ----------------------------------------------------
const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  appContainer: {
    flex: 1,
  },
  mainScroll: {
    flex: 1,
  },
  tabContent: {
    paddingHorizontal: 16,
  },

  // ---------------- HEADER STYLES ----------------
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
  },
  profileMeta: {
    marginLeft: 12,
  },
  welcomeText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  nameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 1,
  },
  titleText: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1,
  },
  notificationButton: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },

  // ---------------- ATTENDANCE CARD STYLES ----------------
  attendanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
    marginVertical: 8,
  },
  attendanceCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  attendanceDate: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  attendanceClock: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 2,
    fontFamily: 'monospace',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusIndicatorText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  gpsStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  gpsStatusText: {
    fontSize: 10,
    color: '#64748B',
    marginLeft: 6,
    flex: 1,
  },
  gpsInsideText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#10B981',
  },
  cardButtonsRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  checkButton: {
    flex: 1,
    flexDirection: 'row',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  checkButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ---------------- SECTION HEADERS ----------------
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  sectionCountText: {
    fontSize: 11,
    color: '#64748B',
  },

  // ---------------- STATS ROW ----------------
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
  },

  // ---------------- SECTION CARD ----------------
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginVertical: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 12,
  },
  cardHeaderWithAction: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderLink: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '600',
  },

  // ---------------- WEEKLY GRID ----------------
  weeklyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weeklyDayContainer: {
    alignItems: 'center',
    gap: 4,
  },
  weeklyDayName: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '500',
  },
  weeklyDayBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyDayNum: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  weeklyIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  // ---------------- ACTION GRID ----------------
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionItem: {
    flex: 1,
    alignItems: 'center',
  },
  actionIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  actionLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
  },

  // ---------------- ACTIVITIES LIST ----------------
  activitiesList: {
    gap: 12,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityMeta: {
    flex: 1,
  },
  activityLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  activityTime: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1,
  },

  // ---------------- INNER PAGE HEADERS ----------------
  innerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 1,
  },
  headerTimeBox: {
    alignItems: 'flex-end',
  },
  headerTime: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
    fontFamily: 'monospace',
  },
  headerTz: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 1,
    fontWeight: '500',
  },

  // ---------------- TAB TOGGLE ROW ----------------
  tabToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  tabToggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabToggleBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ---------------- MAP CARD STYLES ----------------
  mapCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
  },
  mapContainer: {
    height: 180,
    backgroundColor: '#E2E8F0',
    position: 'relative',
  },
  gpsSignalBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  gpsSignalText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#065F46',
  },
  gpsAccuracyBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  gpsAccuracyText: {
    fontSize: 9,
    fontWeight: '500',
    color: '#475569',
  },
  locationDetailContainer: {
    padding: 16,
  },
  locationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationMeta: {
    marginLeft: 10,
    flex: 1,
  },
  locationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  locationAddress: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  radiusStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  radiusStatusText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#065F46',
  },
  radiusDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  radiusDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  legendColor: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  legendText: {
    fontSize: 9,
    color: '#64748B',
  },
  legendDistanceBox: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  distanceValueText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    fontFamily: 'monospace',
  },
  distanceBatasText: {
    fontSize: 9,
    color: '#94A3B8',
  },

  // ---------------- FACE RECOGNITION PLACEHOLDER CARD ----------------
  facePlaceholderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 16,
  },
  facePlaceholderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  facePlaceholderTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  facePlaceholderSubtitle: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  faceIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraFrameSim: {
    height: 120,
    backgroundColor: '#0A0D18',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  cameraSimSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  cameraSimOval: {
    width: 80,
    height: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderStyle: 'dashed',
    borderRadius: 40,
    position: 'relative',
  },
  ovalCornerTL: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#60A5FA',
  },
  ovalCornerTR: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#60A5FA',
  },
  ovalCornerBL: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#60A5FA',
  },
  ovalCornerBR: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 10,
    height: 10,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#60A5FA',
  },
  cameraSimText: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.4)',
    position: 'absolute',
    bottom: 10,
    textAlign: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 6,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  chipEmoji: {
    fontSize: 10,
  },
  chipText: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '500',
  },
  startScanButton: {
    backgroundColor: '#2563EB',
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  startScanButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // ---------------- TIMELINE PRESENSI ----------------
  logTimeline: {
    marginTop: 8,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineLeft: {
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  timelineLine: {
    width: 1.5,
    backgroundColor: '#F1F5F9',
    flex: 1,
    marginVertical: 4,
    minHeight: 28,
  },
  timelineRight: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineTitle: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  timelineTime: {
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  timelineDesc: {
    fontSize: 9,
    marginTop: 2,
  },

  // ---------------- PURPLE HEADER (IZIN) ----------------
  purpleHeader: {
    backgroundColor: '#8B5CF6',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  headerTitleLight: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  purpleQuotaText: {
    color: '#E0D7FF',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  purpleHeaderBtn: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  purpleHeaderBtnText: {
    color: '#8B5CF6',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // ---------------- AMBER HEADER (LEMBUR) ----------------
  amberHeader: {
    backgroundColor: '#F59E0B',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  amberQuotaText: {
    color: '#FFF3C4',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  amberHeaderBtn: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  amberHeaderBtnText: {
    color: '#D97706',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // ---------------- GREEN HEADER (DOKUMEN) ----------------
  greenHeader: {
    backgroundColor: '#10B981',
    borderRadius: 24,
    padding: 16,
    marginVertical: 12,
  },
  greenQuotaText: {
    color: '#D1FAE5',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
    marginBottom: 16,
  },

  // ---------------- QUOTA GRID ----------------
  quotaGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  quotaBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  quotaBoxLabel: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '500',
  },
  quotaBoxNum: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 4,
  },
  quotaBoxMax: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: 'normal',
  },
  quotaProgressBarBase: {
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    marginTop: 8,
  },
  quotaProgressBarFill: {
    height: '100%',
    borderRadius: 2,
  },

  // ---------------- FORM CONTAINER ----------------
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formHeaderTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 6,
  },
  inputLabelDark: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 6,
  },
  formTypesRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  formTypeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  formTypeBtnText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 12,
    color: '#0F172A',
    marginBottom: 12,
  },
  formInputTextarea: {
    height: 70,
    paddingTop: 8,
    textAlignVertical: 'top',
  },
  dashedUploadBox: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 10,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },
  uploadText: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '500',
  },
  formActionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  formActionBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCancelBtn: {
    backgroundColor: '#F1F5F9',
  },
  formCancelBtnText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  formSubmitBtn: {
    backgroundColor: '#2563EB',
  },
  formSubmitBtnText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // ---------------- HISTORY LIST ----------------
  historyList: {
    gap: 12,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
  },
  historyCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  historyCardTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
  },
  historyCardDate: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  historyCardReason: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 8,
    lineHeight: 14,
  },
  historyCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  historyCardDayTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  historyCardDayTagText: {
    fontSize: 9,
    color: '#2563EB',
    fontWeight: 'bold',
  },
  cancelLinkText: {
    fontSize: 10,
    color: '#EF4444',
    fontWeight: 'bold',
  },

  // ---------------- STATS OVERVIEW ROW ----------------
  statsOverviewRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  statOverviewBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statOverviewVal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B45309',
  },
  statOverviewLbl: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },

  // ---------------- OVERTIME BOTTOM META ----------------
  overtimeBottomMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  overtimeDurationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  overtimeDurationText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '500',
  },
  overtimePayText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#059669',
  },

  // ---------------- WARNING CARD ----------------
  warningCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  warningMeta: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#B45309',
  },
  warningDesc: {
    fontSize: 9,
    color: '#D97706',
    lineHeight: 13,
    marginTop: 2,
  },

  // ---------------- SEARCH BAR STYLES ----------------
  searchBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 38,
    marginTop: 4,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 11,
    marginLeft: 8,
    padding: 0,
  },

  // ---------------- DASHED UPLOAD BOX GREEN ----------------
  dashedUploadBoxGreen: {
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderStyle: 'dashed',
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 12,
  },
  uploadGreenIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadGreenMeta: {
    flex: 1,
  },
  uploadGreenTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#065F46',
  },
  uploadGreenSubtitle: {
    fontSize: 9,
    color: '#10B981',
    marginTop: 1,
  },

  // ---------------- DOCUMENTS LIST ----------------
  documentsList: {
    gap: 10,
  },
  documentRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  docTypeIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docDetails: {
    flex: 1,
    marginLeft: 12,
  },
  docName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
  },
  docSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  docTypeTag: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  docTypeTagText: {
    fontSize: 8,
    fontWeight: 'bold',
  },
  docSizeText: {
    fontSize: 9,
    color: '#94A3B8',
  },
  docDividerText: {
    fontSize: 9,
    color: '#CBD5E1',
  },
  docActions: {
    flexDirection: 'row',
    gap: 4,
  },
  docActionBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
  },

  // ---------------- PROFILE CARD ----------------
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    marginBottom: 20,
  },
  profileCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileCardAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  profileCardMeta: {
    marginLeft: 12,
  },
  profileCardName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  profileCardSub: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  profileDetailsList: {
    gap: 10,
    marginBottom: 16,
  },
  profileDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 28,
  },
  profileDetailLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginLeft: 8,
    width: 90,
  },
  profileDetailValue: {
    fontSize: 10,
    fontWeight: '600',
    color: '#334155',
  },
  logoutButton: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#FCA5A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
  },
  logoutButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#EF4444',
  },

  // ---------------- BOTTOM NAVIGATION BAR ----------------
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
  },
  bottomTabItem: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    gap: 3,
  },
  bottomTabItemActive: {
    backgroundColor: '#EFF6FF',
  },
  bottomTabLabel: {
    fontSize: 9,
    fontWeight: 'bold',
  },

  // ---------------- LOGIN CONTAINER ----------------
  loginContainer: {
    flex: 1,
    backgroundColor: '#0A0E1A',
    justifyContent: 'center',
  },
  loginScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loginDecorCircle1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(37,99,235,0.08)',
  },
  loginDecorCircle2: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(139,92,246,0.05)',
  },
  loginHeaderWrapper: {
    alignItems: 'center',
    marginBottom: 32,
  },
  loginLogoIconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  loginLogoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  loginLogoSubtitle: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  loginCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  loginCardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 20,
  },
  loginInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 16,
    fontSize: 13,
    color: '#0F172A',
    marginBottom: 16,
  },
  loginMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  checkboxMock: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 1.2,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  loginCheckboxText: {
    fontSize: 10,
    color: '#64748B',
  },
  loginForgotText: {
    fontSize: 10,
    color: '#2563EB',
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: '#2563EB',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  quickFaceIdContainer: {
    alignItems: 'center',
    marginTop: 32,
    gap: 12,
  },
  quickFaceIdTitle: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '500',
  },
  quickFaceIdButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  quickFaceIdBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  loginFooterText: {
    textAlign: 'center',
    fontSize: 9,
    color: '#475569',
    marginBottom: 8,
  },

  // ---------------- FACE MODAL CONTAINER ----------------
  faceModalContainer: {
    flex: 1,
    backgroundColor: '#070A13',
  },
  faceModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backModalBtnText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '500',
  },
  badgeScanStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  badgeScanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeScanText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '500',
  },
  cameraViewport: {
    flex: 1,
    backgroundColor: '#0F1321',
    borderRadius: 28,
    marginHorizontal: 16,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraViewportReadyBox: {
    alignItems: 'center',
    gap: 8,
  },
  viewportReadyText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 11,
    fontWeight: '500',
  },
  cameraFrameWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cameraFeedImg: {
    width: '100%',
    height: '100%',
  },
  vignetteOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  viewportOvalFrame: {
    width: 220,
    height: 280,
    borderRadius: 110,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    position: 'relative',
    backgroundColor: 'transparent',
  },
  camBracketTL: {
    position: 'absolute',
    top: 15,
    left: 15,
    width: 14,
    height: 14,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: '#3B82F6',
  },
  camBracketTR: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 14,
    height: 14,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderColor: '#3B82F6',
  },
  camBracketBL: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    width: 14,
    height: 14,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: '#3B82F6',
  },
  camBracketBR: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    width: 14,
    height: 14,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderColor: '#3B82F6',
  },
  viewportFooterOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 2,
  },
  viewportActionTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  viewportSubTxt: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 9,
  },

  // Landmarks dots and lines overlay
  landmarksOverlayContainer: {
    ...StyleSheet.absoluteFill,
  },
  landmarkDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#60A5FA',
    shadowColor: '#60A5FA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  landmarkMeshSvg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },

  // Scanline overlay anim
  scanGreenLine: {
    position: 'absolute',
    left: '10%',
    right: '10%',
    height: 2,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },

  // Verified circle overlay
  verifiedAnimOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.15)',
  },
  verifiedCircleBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  // Progress Bar for Scanner
  scanAccuracyCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  accuracyTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  accuracyTextLbl: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 9,
    fontWeight: '500',
  },
  accuracyTextVal: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  accuracyProgressBarBase: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
  },
  accuracyProgressBarFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },

  verifiedMetaCard: {
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  verifiedPersonName: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: 'bold',
  },
  verifiedPersonMeta: {
    color: 'rgba(74,222,128,0.7)',
    fontSize: 9,
    marginTop: 2,
  },

  // Checks Panel
  checksPanel: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  checkIndicatorItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  checkIndicatorCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIndicatorMockDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  checkIndicatorLabel: {
    fontSize: 9,
  },

  // Modal actions
  faceModalActionBox: {
    padding: 16,
  },
  startScanModalBtn: {
    backgroundColor: '#2563EB',
    height: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startScanModalBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  scanningLoadingBtn: {
    backgroundColor: 'rgba(37,99,235,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(37,99,235,0.3)',
    height: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningLoadingBtnText: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: 'bold',
  },
  verifiedConfirmBtn: {
    backgroundColor: '#10B981',
    height: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  verifiedConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Badges & Miscellaneous helper classes
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
});
