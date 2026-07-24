'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  Users, Target, Megaphone, Star, Plus, TrendingUp, TrendingDown,
  Phone, Mail, Calendar, ArrowRight, DollarSign, Eye, MousePointerClick, BarChart3
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'

const leads = [
  { id: 1, name: 'Robert Chen', source: 'Website', status: 'new', value: 2500, date: '2025-01-14', contact: '+1-555-0401', email: 'robert.c@email.com' },
  { id: 2, name: 'Sarah Miller', source: 'Referral', status: 'contacted', value: 1800, date: '2025-01-13', contact: '+1-555-0402', email: 'sarah.m@email.com' },
  { id: 3, name: 'Ahmed Al-Zahrani', source: 'Social Media', status: 'qualified', value: 3200, date: '2025-01-12', contact: '+966-50-123456', email: 'ahmed.z@email.com' },
  { id: 4, name: 'Lisa Wong', source: 'Walk-in', status: 'proposal', value: 4500, date: '2025-01-11', contact: '+852-9123-4567', email: 'lisa.w@email.com' },
  { id: 5, name: 'James Thompson', source: 'Insurance Partner', status: 'new', value: 1500, date: '2025-01-15', contact: '+1-555-0405', email: 'james.t@email.com' },
  { id: 6, name: 'Maria Santos', source: 'Website', status: 'negotiation', value: 5000, date: '2025-01-10', contact: '+34-612-789012', email: 'maria.s@email.com' },
  { id: 7, name: 'Fatima Al-Sayed', source: 'Referral', status: 'won', value: 3500, date: '2025-01-09', contact: '+971-50-987654', email: 'fatima.s@email.com' },
  { id: 8, name: 'Tom Anderson', source: 'Event', status: 'lost', value: 2000, date: '2025-01-08', contact: '+44-20-7946-0001', email: 'tom.a@email.com' },
]

const campaigns = [
  { id: 1, name: 'Health Screening Drive', nameAr: 'حملة فحص الصحة', status: 'active', type: 'Offline', budget: 15000, spent: 8500, leads: 45, conversions: 12, startDate: '2025-01-01', endDate: '2025-01-31' },
  { id: 2, name: 'Winter Wellness Campaign', nameAr: 'حملة العافية الشتوية', status: 'active', type: 'Digital', budget: 8000, spent: 5200, leads: 120, conversions: 28, startDate: '2024-12-01', endDate: '2025-02-28' },
  { id: 3, name: 'Pediatric Care Awareness', nameAr: 'التوعية برعاية الأطفال', status: 'active', type: 'Social Media', budget: 5000, spent: 3800, leads: 78, conversions: 15, startDate: '2025-01-10', endDate: '2025-02-10' },
  { id: 4, name: 'New Year Resolution Health', nameAr: 'صحة عادات السنة الجديدة', status: 'completed', type: 'Email', budget: 3000, spent: 3000, leads: 95, conversions: 22, startDate: '2025-01-01', endDate: '2025-01-15' },
  { id: 5, name: 'Diabetes Awareness Month', nameAr: 'شهر التوعية بالسكري', status: 'completed', type: 'Multi-channel', budget: 20000, spent: 19500, leads: 200, conversions: 45, startDate: '2024-11-01', endDate: '2024-11-30' },
]

function getLeadStatusColor(status: string) {
  const map: Record<string, string> = {
    new: 'bg-blue-500/10 text-blue-600',
    contacted: 'bg-amber-500/10 text-amber-600',
    qualified: 'bg-violet-500/10 text-violet-600',
    proposal: 'bg-cyan-500/10 text-cyan-600',
    negotiation: 'bg-orange-500/10 text-orange-600',
    won: 'bg-emerald-500/10 text-emerald-600',
    lost: 'bg-rose-500/10 text-rose-600',
  }
  return map[status] || 'bg-gray-100 text-gray-600'
}

function getLeadStatusLabel(status: string, isAr: boolean) {
  const map: Record<string, { en: string; ar: string }> = {
    new: { en: 'New', ar: 'جديد' },
    contacted: { en: 'Contacted', ar: 'تم التواصل' },
    qualified: { en: 'Qualified', ar: 'مؤهل' },
    proposal: { en: 'Proposal', ar: 'عرض سعر' },
    negotiation: { en: 'Negotiation', ar: 'تفاوض' },
    won: { en: 'Won', ar: 'تم الكسب' },
    lost: { en: 'Lost', ar: 'خسر' },
  }
  return map[status]?.[isAr ? 'ar' : 'en'] || status
}

export function CRMPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  const totalLeads = leads.length
  const conversionRate = Math.round((leads.filter(l => l.status === 'won').length / totalLeads) * 100)
  const activeCampaigns = campaigns.filter(c => c.status === 'active').length
  const satisfactionScore = 4.6
  const totalPipelineValue = leads.reduce((sum, l) => sum + l.value, 0)

  const kpiCards = [
    { label: isAr ? 'العملاء المحتملون' : 'Total Leads', value: totalLeads, icon: Users, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+12%', up: true },
    { label: isAr ? 'معدل التحويل' : 'Conversion Rate', value: `${conversionRate}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: '+5.2%', up: true },
    { label: isAr ? 'الحملات النشطة' : 'Active Campaigns', value: activeCampaigns, icon: Megaphone, color: 'text-violet-600', bg: 'bg-violet-500/10', change: `${campaigns.length} ${isAr ? 'إجمالي' : 'total'}`, up: true },
    { label: isAr ? 'رضا المرضى' : 'Satisfaction', value: `${satisfactionScore}/5`, icon: Star, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '+0.2', up: true },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'إدارة العلاقات والتسويق' : 'CRM & Marketing'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة العملاء المحتملين والحملات التسويقية' : 'Lead management and marketing campaigns'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <BarChart3 className="w-4 h-4 me-2" />
            {isAr ? 'التقارير' : 'Analytics'}
          </Button>
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'عميل جديد' : 'New Lead'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="medical-card cursor-pointer hover:border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs text-muted-foreground font-medium">{kpi.label}</p>
                      <p className="text-3xl font-extrabold tracking-tight">{kpi.value}</p>
                      <div className="flex items-center gap-1">
                        {kpi.up ? (
                          <TrendingUp className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-rose-500" />
                        )}
                        <span className={`text-xs font-medium ${kpi.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {kpi.change}
                        </span>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      {/* Marketing Metrics */}
      <Card className="border-[#038387]/20 bg-gradient-to-br from-[#038387]/5 to-transparent">
        <CardContent className="p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: isAr ? 'قيمة خط المبيعات' : 'Pipeline Value', value: `$${totalPipelineValue.toLocaleString()}`, icon: DollarSign },
              { label: isAr ? 'إجمالي الزيارات' : 'Total Visits', value: '2,450', icon: Eye },
              { label: isAr ? 'نسبة النقر' : 'Click Rate', value: '3.8%', icon: MousePointerClick },
              { label: isAr ? 'الإيرادات من الحملات' : 'Campaign Revenue', value: '$42,500', icon: TrendingUp },
            ].map((metric) => {
              const Icon = metric.icon
              return (
                <div key={metric.label} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#038387]/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#038387]" />
                  </div>
                  <div>
                    <p className="text-lg font-bold">{metric.value}</p>
                    <p className="text-xs text-muted-foreground">{metric.label}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leads List */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">{isAr ? 'العملاء المحتملون' : 'Leads Pipeline'}</CardTitle>
              <Badge variant="secondary" className="text-xs">{totalLeads} {isAr ? 'عميل' : 'leads'}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[420px]">
              <div className="divide-y">
                {leads.map((lead) => (
                  <div key={lead.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{lead.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{lead.name}</p>
                        <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${getLeadStatusColor(lead.status)}`}>
                          {getLeadStatusLabel(lead.status, isAr)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{lead.source} · {lead.date}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold">${lead.value.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground">{isAr ? 'القيمة المتوقعة' : 'Est. Value'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Campaigns */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">{isAr ? 'الحملات التسويقية' : 'Campaigns'}</CardTitle>
              <Badge variant="secondary" className="text-xs">{campaigns.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[420px]">
              <div className="px-4 space-y-3 py-3">
                {campaigns.map((campaign) => {
                  const progressPct = Math.round((campaign.spent / campaign.budget) * 100)
                  return (
                    <div key={campaign.id} className="p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{isAr ? campaign.nameAr : campaign.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {campaign.type}
                            </Badge>
                            <Badge className={`text-[10px] px-1.5 py-0 ${campaign.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-gray-100 text-gray-600'}`}>
                              {campaign.status === 'active' ? (isAr ? 'نشط' : 'Active') : (isAr ? 'مكتمل' : 'Completed')}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1.5 mt-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>${campaign.spent.toLocaleString()} / ${campaign.budget.toLocaleString()}</span>
                          <span>{progressPct}%</span>
                        </div>
                        <Progress value={progressPct} className="h-1.5" />
                      </div>
                      <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground">
                        <span>{campaign.leads} {isAr ? 'عميل محتمل' : 'leads'}</span>
                        <span>{campaign.conversions} {isAr ? 'تحويل' : 'conversions'}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
