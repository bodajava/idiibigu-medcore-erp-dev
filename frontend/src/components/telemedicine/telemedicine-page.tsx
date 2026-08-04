'use client'

import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  Video, VideoOff, Mic, MicOff, Monitor, Phone, PhoneOff, Send,
  MessageSquare, FileText, Heart, Thermometer, Activity, Users,
  Clock, HeartPulse, Radio, MoreVertical, Star, PlayCircle,
  Stethoscope, AlertCircle, CheckCircle2, Wifi, WifiOff, Signal
} from 'lucide-react'
import { motion } from 'framer-motion'

const upcomingConsultations = [
  {
    id: '1',
    patient: 'Sarah Johnson',
    patientAr: 'سارة جونسون',
    age: 34,
    gender: 'Female' as const,
    bloodType: 'A+',
    chiefComplaint: 'Follow-up - Post surgery recovery',
    complaintAr: 'متابعة - مرحلة ما بعد الجراحة',
    scheduledTime: '10:30 AM',
    doctor: 'Dr. Emily Carter',
    status: 'waiting' as const,
  },
  {
    id: '2',
    patient: 'Ahmed Al-Rashid',
    patientAr: 'أحمد الراشد',
    age: 55,
    gender: 'Male' as const,
    bloodType: 'B+',
    chiefComplaint: 'Diabetes management consultation',
    complaintAr: 'استشارة إدارة السكري',
    scheduledTime: '11:00 AM',
    doctor: 'Dr. Emily Carter',
    status: 'waiting' as const,
  },
  {
    id: '3',
    patient: 'Fatima Hassan',
    patientAr: 'فاطمة حسن',
    age: 28,
    gender: 'Female' as const,
    bloodType: 'O-',
    chiefComplaint: 'Prenatal check-up',
    complaintAr: 'فحص ما قبل الولادة',
    scheduledTime: '11:30 AM',
    doctor: 'Dr. Sarah Kim',
    status: 'scheduled' as const,
  },
]

const chatMessages = [
  { id: '1', sender: 'patient', message: 'Good morning doctor, I\'ve been experiencing some discomfort.', time: '10:32 AM' },
  { id: '2', sender: 'doctor', message: 'Hello Sarah! Can you describe the discomfort? Is it near the incision site?', time: '10:33 AM' },
  { id: '3', sender: 'patient', message: 'Yes, it\'s slightly tender around the lower right area. Not severe though.', time: '10:34 AM' },
  { id: '4', sender: 'doctor', message: 'That\'s normal for 2 weeks post-op. Let me check your wound via camera.', time: '10:35 AM' },
]

type ChatMessage = (typeof chatMessages)[number]

const vitalCards = [
  { label: 'Heart Rate', labelAr: 'معدل ضربات القلب', value: '76 bpm', unit: 'bpm', status: 'normal', icon: Heart, color: 'text-rose-500', lastUpdate: '2 min ago' },
  { label: 'Blood Pressure', labelAr: 'ضغط الدم', value: '124/80', unit: 'mmHg', status: 'normal', icon: Activity, color: 'text-blue-500', lastUpdate: '2 min ago' },
  { label: 'SpO2', labelAr: 'تشبع الأكسجين', value: '98', unit: '%', status: 'normal', icon: Radio, color: 'text-emerald-500', lastUpdate: '1 min ago' },
  { label: 'Temperature', labelAr: 'درجة الحرارة', value: '36.7', unit: '°C', status: 'normal', icon: Thermometer, color: 'text-amber-500', lastUpdate: '5 min ago' },
  { label: 'Respiratory Rate', labelAr: 'معدل التنفس', value: '18', unit: '/min', status: 'normal', icon: HeartPulse, color: 'text-violet-500', lastUpdate: '3 min ago' },
  { label: 'Blood Glucose', labelAr: 'سكر الدم', value: '110', unit: 'mg/dL', status: 'elevated', icon: Stethoscope, color: 'text-orange-500', lastUpdate: '10 min ago' },
]

const noteTemplates = [
  { id: 'soap', label: 'SOAP Note', labelAr: 'ملاحظة SOAP' },
  { id: 'progress', label: 'Progress Note', labelAr: 'ملاحظة تقدم' },
  { id: 'consult', label: 'Consultation Summary', labelAr: 'ملخص الاستشارة' },
]

const quickMessages = [
  { label: 'Send prescription', labelAr: 'إرسال وصفة' },
  { label: 'Share lab results', labelAr: 'مشاركة نتائج المختبر' },
  { label: 'Schedule follow-up', labelAr: 'تحديد موعد متابعة' },
  { label: 'Upload document', labelAr: 'رفع مستند' },
]

export function TelemedicinePage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  const [isCallActive, setIsCallActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>(chatMessages)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const screenStreamRef = useRef<MediaStream | null>(null)

  const attachPreview = (stream: MediaStream | null) => {
    if (localVideoRef.current) localVideoRef.current.srcObject = stream
  }

  const stopScreenShare = () => {
    screenStreamRef.current?.getTracks().forEach((track) => track.stop())
    screenStreamRef.current = null
    setIsScreenSharing(false)
    attachPreview(localStreamRef.current)
  }

  const endCall = () => {
    screenStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current?.getTracks().forEach((track) => track.stop())
    screenStreamRef.current = null
    localStreamRef.current = null
    attachPreview(null)
    setIsScreenSharing(false)
    setIsCallActive(false)
    setIsMuted(false)
    setIsCameraOff(false)
    setCallDuration(0)
  }

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      localStreamRef.current = stream
      setIsCallActive(true)
      setIsMuted(false)
      setIsCameraOff(false)
      requestAnimationFrame(() => attachPreview(stream))
    } catch {
      toast.error(isAr ? 'تعذر الوصول إلى الكاميرا أو الميكروفون' : 'Camera or microphone access was denied')
    }
  }

  const toggleMute = () => {
    const nextMuted = !isMuted
    localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted })
    setIsMuted(nextMuted)
  }

  const toggleCamera = () => {
    const nextOff = !isCameraOff
    localStreamRef.current?.getVideoTracks().forEach((track) => { track.enabled = !nextOff })
    setIsCameraOff(nextOff)
  }

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      stopScreenShare()
      return
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
      screenStreamRef.current = stream
      setIsScreenSharing(true)
      attachPreview(stream)
      stream.getVideoTracks()[0]?.addEventListener('ended', stopScreenShare, { once: true })
    } catch {
      toast.error(isAr ? 'لم تبدأ مشاركة الشاشة' : 'Screen sharing was not started')
    }
  }

  const sendMessage = (text: string = chatInput) => {
    const message = text.trim()
    if (!message) return
    setMessages((current) => [...current, {
      id: crypto.randomUUID(),
      sender: 'doctor',
      message,
      time: new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
    }])
    setChatInput('')
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
    }
    return () => { if (interval) clearInterval(interval) }
  }, [isCallActive])

  useEffect(() => () => {
    screenStreamRef.current?.getTracks().forEach((track) => track.stop())
    localStreamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const statCards = [
    { label: isAr ? 'جلسات نشطة' : 'Active Sessions', value: 3, icon: Video, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: isAr ? 'غرفة الانتظار' : 'Waiting Room', value: 5, icon: Users, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: isAr ? 'مكتمل اليوم' : 'Completed Today', value: 12, icon: CheckCircle2, color: 'text-[#038387]', bg: 'bg-[#038387]/10' },
    { label: isAr ? 'متوسط المدة' : 'Avg Duration', value: '18 min', icon: Clock, color: 'text-violet-500', bg: 'bg-violet-500/10' },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'الطب عن بعد' : 'Telemedicine'}</h1>
          <p className="text-sm text-muted-foreground">{isAr ? 'استشارات فيديو ورعاية عن بعد' : 'Video consultation & remote care'}</p>
        </div>
        <Button className="btn-brand text-white">
          <Phone className="w-4 h-4 mr-2" />
          {isAr ? 'بدء استشارة جديدة' : 'New Consultation'}
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-3xl font-extrabold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Main Content: Video + Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Video Area */}
        <div className="xl:col-span-2">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {/* Video Container */}
              <div className="relative bg-gray-900 rounded-t-xl aspect-video flex items-center justify-center">
                {!isCallActive ? (
                  <div className="text-center space-y-4">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-[#038387]/20 flex items-center justify-center mx-auto pulse-ring">
                        <Video className="w-10 h-10 text-[#038387]" />
                      </div>
                    </div>
                    <div>
                      <p className="text-white/80 text-lg font-medium">{isAr ? 'جاهز لبدء الاستشارة' : 'Ready to Start'}</p>
                      <p className="text-white/40 text-sm mt-1">{isAr ? 'اختر مريضاً من قائمة الانتظار' : 'Select a patient from the waiting room'}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Active call placeholder */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-32 h-32 rounded-full bg-gray-700/50 flex items-center justify-center">
                        <span className="text-4xl font-bold text-white/60">SJ</span>
                      </div>
                    </div>

                    {/* Patient info overlay */}
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-[#038387]/50">
                          <AvatarFallback className="bg-[#038387] text-white text-sm font-bold">SJ</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-white text-sm font-medium">Sarah Johnson</p>
                          <div className="flex items-center gap-2 text-xs text-white/60">
                            <span>34 yrs, A+</span>
                            <Badge variant="secondary" className="text-[10px] h-5 bg-amber-500/20 text-amber-400 border-0">Follow-up</Badge>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Duration overlay */}
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
                        <span className="text-white/80 text-sm font-mono">{formatDuration(callDuration)}</span>
                      </div>
                    </div>

                    {/* Recording indicator */}
                    {isRecording && (
                      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600/90 backdrop-blur-md rounded-lg px-3 py-1.5 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span className="text-white text-xs font-medium">REC</span>
                      </div>
                    )}

                    {/* Connection quality indicator */}
                    <div className="absolute bottom-20 left-4 bg-black/60 backdrop-blur-md rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                      <Signal className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-white/70 text-[10px] font-medium">{isAr ? 'جودة ممتازة' : 'Excellent'}</span>
                    </div>

                    {/* Call controls */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                      <div className="flex items-center justify-center gap-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm"
                          onClick={toggleMute}
                          aria-label={isMuted ? (isAr ? 'تشغيل الميكروفون' : 'Unmute microphone') : (isAr ? 'كتم الميكروفون' : 'Mute microphone')}
                        >
                          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm"
                          onClick={toggleCamera}
                          aria-label={isCameraOff ? (isAr ? 'تشغيل الكاميرا' : 'Turn camera on') : (isAr ? 'إيقاف الكاميرا' : 'Turn camera off')}
                        >
                          {isCameraOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm"
                          onClick={toggleScreenShare}
                          aria-label={isScreenSharing ? (isAr ? 'إيقاف مشاركة الشاشة' : 'Stop sharing screen') : (isAr ? 'مشاركة الشاشة' : 'Share screen')}
                        >
                          {isScreenSharing ? <WifiOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-12 w-12 rounded-full backdrop-blur-sm ${isRecording ? 'bg-red-600/80 hover:bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                          onClick={() => setIsRecording(!isRecording)}
                        >
                          <Radio className="w-5 h-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-12 w-12 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30"
                          onClick={endCall}
                          aria-label={isAr ? 'إنهاء المكالمة' : 'End call'}
                        >
                          <PhoneOff className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}

                {/* Small self-view */}
                {isCallActive && (
                  <div className="absolute bottom-20 right-4 w-36 h-24 rounded-xl bg-gray-800 border-2 border-white/20 overflow-hidden">
                    <video ref={localVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                    {isCameraOff && !isScreenSharing && <div className="absolute inset-0 bg-gray-900 flex items-center justify-center"><VideoOff className="h-5 w-5 text-white/60" /></div>}
                    <span className="absolute bottom-1 start-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] text-white">{isScreenSharing ? (isAr ? 'شاشتك' : 'Your screen') : (isAr ? 'كاميرتك' : 'Your camera')}</span>
                  </div>
                )}
              </div>

              {/* Patient Quick Info Bar */}
              <div className="p-4 border-t border-border/50">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{isAr ? 'المريض:' : 'Patient:'}</span>
                    <span className="font-medium">Sarah Johnson</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{isAr ? 'الشكوى:' : 'Chief Complaint:'}</span>
                    <span className="font-medium">Post surgery recovery</span>
                  </div>
                  <Separator orientation="vertical" className="h-4" />
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{isAr ? 'الطبيب:' : 'Doctor:'}</span>
                    <span className="font-medium">Dr. Emily Carter</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Panel */}
        <div className="xl:col-span-1">
          <Card className="medical-card h-full">
            <Tabs defaultValue="chat" className="h-full flex flex-col">
              <TabsList className="w-full rounded-none border-b bg-transparent h-11 p-0">
                <TabsTrigger value="chat" className="flex-1 rounded-none gap-1.5 data-[state=active]:border-b-2 data-[state=active]:border-[#038387] data-[state=active]:shadow-none">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="text-xs">{isAr ? 'الدردشة' : 'Chat'}</span>
                </TabsTrigger>
                <TabsTrigger value="notes" className="flex-1 rounded-none gap-1.5 data-[state=active]:border-b-2 data-[state=active]:border-[#038387] data-[state=active]:shadow-none">
                  <FileText className="w-3.5 h-3.5" />
                  <span className="text-xs">{isAr ? 'ملاحظات' : 'Notes'}</span>
                </TabsTrigger>
                <TabsTrigger value="vitals" className="flex-1 rounded-none gap-1.5 data-[state=active]:border-b-2 data-[state=active]:border-[#038387] data-[state=active]:shadow-none">
                  <Heart className="w-3.5 h-3.5" />
                  <span className="text-xs">{isAr ? 'الحيويات' : 'Vitals'}</span>
                </TabsTrigger>
              </TabsList>

              {/* Chat Tab */}
              <TabsContent value="chat" className="flex-1 flex flex-col m-0 p-0 min-h-[400px]">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender === 'doctor' ? 'justify-end' : 'justify-start'} gap-2`}>
                        {msg.sender === 'patient' && (
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-1">
                            <span className="text-[9px] font-bold text-muted-foreground">SJ</span>
                          </div>
                        )}
                        <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                          msg.sender === 'doctor'
                            ? 'bg-[#038387] text-white rounded-br-md'
                            : 'bg-muted text-foreground rounded-bl-md'
                        }`}>
                          <p>{msg.message}</p>
                          <p className={`text-[10px] mt-1 ${msg.sender === 'doctor' ? 'text-white/60' : 'text-muted-foreground'}`}>{msg.time}</p>
                        </div>
                        {msg.sender === 'doctor' && (
                          <div className="w-6 h-6 rounded-full bg-[#038387] flex items-center justify-center shrink-0 mt-1">
                            <span className="text-[9px] font-bold text-white">EC</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {/* Quick Messages */}
                <div className="px-3 py-2 border-t border-border/50">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {quickMessages.map((msg) => (
                      <Badge key={msg.label} variant="outline" role="button" tabIndex={0} onClick={() => sendMessage(isAr ? msg.labelAr : msg.label)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') sendMessage(isAr ? msg.labelAr : msg.label) }} className="text-[10px] cursor-pointer hover:bg-[#038387] hover:text-white hover:border-[#038387] transition-all duration-200 py-1.5 px-3 rounded-full">
                        {isAr ? msg.labelAr : msg.label}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(event) => { if (event.key === 'Enter') sendMessage() }}
                      placeholder={isAr ? 'اكتب رسالة...' : 'Type a message...'}
                      className="flex-1 h-9 px-3 rounded-lg bg-muted/50 border border-border/50 text-sm focus:outline-none focus:ring-1 focus:ring-[#038387]/30 input-glow"
                    />
                    <Button size="icon" className="h-9 w-9 btn-brand text-white shrink-0" onClick={() => sendMessage()} disabled={!chatInput.trim()}>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes" className="flex-1 flex flex-col m-0 p-0">
                <div className="p-3 space-y-3 flex-1">
                  {/* Template Selector */}
                  <div className="flex gap-2">
                    {noteTemplates.map((t) => (
                      <Badge key={t.id} variant="outline" className="cursor-pointer hover:bg-[#038387]/10 hover:border-[#038387]/30 text-xs py-1">
                        {isAr ? t.labelAr : t.label}
                      </Badge>
                    ))}
                  </div>

                  {/* Note Editor */}
                  <Textarea
                    placeholder={isAr ? 'ابدأ كتابة ملاحظاتك السريرية...' : 'Start writing your clinical notes...'}
                    className="min-h-[200px] resize-none text-sm input-glow"
                  />

                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <Button size="sm" className="btn-brand text-white flex-1">
                      <FileText className="w-3.5 h-3.5 mr-1.5" />
                      {isAr ? 'حفظ الملاحظة' : 'Save Note'}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Star className="w-3.5 h-3.5 mr-1.5" />
                      {isAr ? 'إضافة وصفة' : 'Add Rx'}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Vitals Tab */}
              <TabsContent value="vitals" className="flex-1 m-0 p-0">
                <ScrollArea className="h-[450px]">
                  <div className="p-3 space-y-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-muted-foreground">{isAr ? 'الحيويات الحالية' : 'Current Vitals'}</p>
                      <Badge variant="outline" className="text-[10px] py-0">{isAr ? 'مباشر' : 'Live'}</Badge>
                    </div>

                    {vitalCards.map((vital, i) => {
                      const Icon = vital.icon
                      return (
                        <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/30 border border-border/30 hover:border-[#038387]/20 transition-colors">
                          <div className={`w-9 h-9 rounded-lg ${vital.color}/10 flex items-center justify-center`}>
                            <Icon className={`w-4 h-4 ${vital.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium">{isAr ? vital.labelAr : vital.label}</p>
                              <Badge variant="outline" className={`text-[9px] py-0 h-4 ${vital.status === 'normal' ? 'border-emerald-300 text-emerald-600' : 'border-amber-300 text-amber-600'}`}>
                                {vital.status === 'normal' ? (isAr ? 'طبيعي' : 'Normal') : (isAr ? 'مرتفع' : 'Elevated')}
                              </Badge>
                            </div>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-lg font-bold">{vital.value}</span>
                              <span className="text-xs text-muted-foreground">{vital.unit}</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}

                    <Separator className="my-2" />

                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{isAr ? 'آخر تحديث' : 'Last updated'}</p>
                      <p className="text-xs text-muted-foreground">2 {isAr ? 'دقائق مضت' : 'min ago'}</p>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>

      {/* Upcoming Consultations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{isAr ? 'قائمة الانتظار' : 'Waiting Room'}</h2>
          <Badge variant="secondary" className="text-xs">{upcomingConsultations.length} {isAr ? 'انتظار' : 'waiting'}</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {upcomingConsultations.map((consult, i) => (
            <motion.div
              key={consult.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-[#038387]/10 text-[#038387] text-sm font-bold">
                          {consult.patient.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{isAr ? consult.patientAr : consult.patient}</p>
                        <p className="text-xs text-muted-foreground">{consult.age} yrs, {consult.bloodType}</p>
                      </div>
                    </div>
                    <Badge variant={consult.status === 'waiting' ? 'default' : 'secondary'} className={`text-[10px] ${consult.status === 'waiting' ? 'bg-amber-500 text-white hover:bg-amber-600' : ''}`}>
                      {consult.status === 'waiting' ? (isAr ? 'في الانتظار' : 'Waiting') : (isAr ? 'مجدول' : 'Scheduled')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{isAr ? consult.complaintAr : consult.chiefComplaint}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {consult.scheduledTime}
                    </div>
                    <Button
                      size="sm"
                      className="h-7 text-xs btn-brand text-white"
                      onClick={startCall}
                    >
                      <Video className="w-3 h-3 mr-1" />
                      {isAr ? 'انضمام' : 'Join'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
