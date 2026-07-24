'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import {
  Bot, Send, Sparkles, Stethoscope, Pill, TestTubes, FileText,
  Users, CalendarDays, DollarSign, Brain, Copy, RefreshCw, HeartPulse
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'

interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

const suggestionChips = [
  { label: 'Patient Summary', labelAr: 'ملخص المريض', icon: Users, query: 'Give me a summary of today\'s critical patients' },
  { label: 'Lab Results', labelAr: 'نتائج المختبر', icon: TestTubes, query: 'Which lab results are outside normal range today?' },
  { label: 'Drug Interactions', labelAr: 'تداخلات دوائية', icon: Pill, query: 'Check for drug interactions in James Wilson\'s prescription' },
  { label: 'Schedule', labelAr: 'الجدول', icon: CalendarDays, query: 'What\'s the doctor schedule for today?' },
  { label: 'Revenue Report', labelAr: 'تقرير الإيرادات', icon: DollarSign, query: 'Generate a quick revenue summary for this month' },
  { label: 'Diagnosis Help', labelAr: 'مساعدة التشخيص', icon: Stethoscope, query: 'Help me with differential diagnosis for chest pain with normal ECG' },
]

const initialMessages: Message[] = [
  {
    id: 1,
    role: 'assistant',
    content: 'Hello! I\'m your AI Medical Assistant. I can help you with patient summaries, drug interactions, lab result analysis, scheduling, and much more. How can I assist you today?',
    timestamp: '09:00',
  },
]

export function AIAssistantPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const simulateResponse = (userQuery: string): string => {
    const lower = userQuery.toLowerCase()
    if (lower.includes('critical') || lower.includes('patient')) {
      return `Based on current data:\n\n🔴 **Critical Patient**: James Wilson (P004)\n- Room: ER Room 1\n- Chief Complaint: Chest pain\n- Vitals: BP 145/92, HR 98, Temp 38.2°C, SpO2 94%\n- Status: Cardiac monitoring active\n- BNP test in progress\n\n⚠️ **Requires immediate attention**. Cardiology team has been notified.\n\nWould you like me to pull up the full medical history or check medication interactions?`
    }
    if (lower.includes('lab') || lower.includes('result')) {
      return `Here are today's flagged lab results:\n\n1. **Sarah Johnson** - HbA1c: 7.8% (Ref: <6.5%) ⬆️ HIGH\n   - Suggest adjusting diabetes medication\n\n2. **Chen Wei** - Total IgE: 450 IU/mL (Ref: <100) ⬆️ HIGH\n   - Latex IgE: 3.2 kUA/L (Ref: <0.35) ⬆️ HIGH\n   - Confirmed latex allergy\n\n3. **James Wilson** - BNP Test: In Progress (STAT)\n\nWould you like detailed reports for any of these?`
    }
    if (lower.includes('drug') || lower.includes('interaction') || lower.includes('prescription')) {
      return `Drug Interaction Analysis for James Wilson:\n\n💊 **Current Medications:**\n1. Furosemide 40mg - Loop Diuretic\n2. Potassium Chloride 20mEq - Supplement\n3. Spironolactone 25mg - K-sparing Diuretic\n\n⚠️ **Alerts:**\n- Furosemide + Spironolactone: Monitor serum potassium closely (risk of hyperkalemia)\n- Both are diuretics - watch for dehydration and orthostatic hypotension\n- Potassium supplementation with K-sparing diuretic needs careful monitoring\n\n✅ **Recommendation:** Check potassium levels every 12 hours. Current combination is acceptable with monitoring.`
    }
    if (lower.includes('schedule') || lower.includes('doctor') || lower.includes('today')) {
      return `Today's Doctor Schedule:\n\n🏥 **Available:**\n- Dr. Emily Carter (Cardiology) - 12 patients today\n- Dr. Lisa Park (Pediatrics) - 15 patients today\n- Dr. Omar Abdel Nasser (Dermatology) - 10 patients today\n- Dr. Raj Patel (Neurology) - 6 patients today\n\n🔧 **Busy:**\n- Dr. Khalid Mansour (Orthopedics) - In surgery\n\n🏖️ **On Leave:**\n- Dr. Anna Schmidt (OB-GYN)\n\nTotal appointments today: 52`
    }
    if (lower.includes('revenue') || lower.includes('financial') || lower.includes('income')) {
      return `Monthly Financial Summary:\n\n💰 **Revenue (Jan):** $268,000 (+12.5% MoM)\n📉 **Expenses (Jan):** $130,000 (+8.3% MoM)\n📊 **Net Profit:** $138,000 (+15.2% MoM)\n\n**Top revenue sources:**\n- Consultations: $85,000\n- Procedures: $62,000\n- Lab Tests: $38,000\n- Pharmacy: $48,000\n- Room Charges: $35,000\n\n📊 **Outstanding invoices:** $125,800\n**Insurance claims pending:** 34\n\nYear-to-date revenue is trending 12.5% above last year.`
    }
    return `I understand your query about "${userQuery}". Let me analyze the relevant data and provide you with actionable insights.\n\nBased on the available information, here are my key findings:\n\n1. **Data Point 1**: Relevant clinical information from the patient records\n2. **Data Point 2**: Historical trends and patterns\n3. **Recommendation**: Suggested course of action based on best practices\n\nWould you like me to elaborate on any of these points or generate a detailed report?`
  }

  const handleSend = () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: messages.length + 1,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    setTimeout(() => {
      const aiResponse: Message = {
        id: messages.length + 2,
        role: 'assistant',
        content: simulateResponse(userMessage.content),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 1500)
  }

  const handleSuggestionClick = (query: string) => {
    setInputValue(query)
    const userMessage: Message = {
      id: messages.length + 1,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    setTimeout(() => {
      const aiResponse: Message = {
        id: messages.length + 2,
        role: 'assistant',
        content: simulateResponse(query),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      setMessages(prev => [...prev, aiResponse])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#038387]/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-[#038387]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{isAr ? 'مساعد الذكاء الاصطناعي' : 'AI Medical Assistant'}</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isAr ? 'مساعد طبي ذكي مدعوم بالذكاء الاصطناعي' : 'Smart AI-powered medical assistant'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            {isAr ? 'متصل' : 'Online'}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => setMessages(initialMessages)}>
            <RefreshCw className="w-4 h-4 me-2" />
            {isAr ? 'محادثة جديدة' : 'New Chat'}
          </Button>
        </div>
      </div>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col min-h-0">
        <CardContent className="flex-1 flex flex-col p-0 min-h-0">
          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  message.role === 'assistant'
                    ? 'bg-[#038387]/10'
                    : 'bg-primary/10'
                }`}>
                  {message.role === 'assistant' ? (
                    <Bot className="w-4 h-4 text-[#038387]" />
                  ) : (
                    <Users className="w-4 h-4 text-primary" />
                  )}
                </div>
                {/* Message Bubble */}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'assistant'
                    ? 'bg-muted rounded-tl-sm'
                    : 'bg-[#038387] text-white rounded-tr-sm'
                }`}>
                  <div className="text-sm leading-relaxed whitespace-pre-line">
                    {message.content}
                  </div>
                  <div className={`flex items-center gap-2 mt-2 ${message.role === 'assistant' ? 'text-muted-foreground' : 'text-white/70'}`}>
                    <span className="text-[10px]">{message.timestamp}</span>
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-5 w-5">
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-[#038387]/10 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#038387]" />
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Suggestion Chips */}
          {messages.length <= 1 && (
            <div className="px-4 py-3 border-t">
              <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                {isAr ? 'اقتراحات سريعة' : 'Quick Suggestions'}
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestionChips.map((chip) => {
                  const Icon = chip.icon
                  return (
                    <Button
                      key={chip.label}
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs gap-1.5 hover:bg-[#038387]/10 hover:border-[#038387]/30 hover:text-[#038387]"
                      onClick={() => handleSuggestionClick(chip.query)}
                    >
                      <Icon className="w-3 h-3" />
                      {isAr ? chip.labelAr : chip.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="px-4 py-3 border-t">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder={isAr ? 'اكتب سؤالك هنا...' : 'Type your question here...'}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="w-full h-10 rounded-lg border border-input bg-background px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#038387]/20 focus:border-[#038387]/40"
                />
              </div>
              <Button
                size="icon"
                className="h-10 w-10 bg-[#038387] hover:bg-[#038387]/90 text-white rounded-lg shrink-0"
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              {isAr ? 'مساعد الذكاء الاصطناعي الطبي - للأغراض المعلوماتية فقط وليس بديلاً عن المشورة الطبية المهنية' : 'AI Medical Assistant — For informational purposes only, not a substitute for professional medical advice'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
