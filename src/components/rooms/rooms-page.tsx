'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  BedDouble, DoorOpen, Wrench, Sparkles, Building2, Plus, Search, LayoutGrid, List,
  ChevronRight
} from 'lucide-react'
import { mockRooms } from '@/lib/mock-data'
import { motion } from 'framer-motion'
import { useState } from 'react'

function getStatusColor(status: string) {
  switch (status) {
    case 'available': return 'bg-emerald-500'
    case 'occupied': return 'bg-amber-500'
    case 'maintenance': return 'bg-rose-500'
    case 'cleaning': return 'bg-blue-500'
    default: return 'bg-gray-400'
  }
}

function getStatusLabel(status: string, isAr: boolean) {
  const map: Record<string, { en: string; ar: string }> = {
    available: { en: 'Available', ar: 'متاح' },
    occupied: { en: 'Occupied', ar: 'مشغول' },
    maintenance: { en: 'Maintenance', ar: 'صيانة' },
    cleaning: { en: 'Cleaning', ar: 'تنظيف' },
  }
  return map[status]?.[isAr ? 'ar' : 'en'] || status
}

function getTypeLabel(type: string, isAr: boolean) {
  const map: Record<string, { en: string; ar: string; color: string }> = {
    ipd: { en: 'IPD', ar: 'إقامة', color: 'bg-[#038387]/10 text-[#038387]' },
    icu: { en: 'ICU', ar: 'العناية المركزة', color: 'bg-rose-500/10 text-rose-600' },
    operation: { en: 'OR', ar: 'عمليات', color: 'bg-violet-500/10 text-violet-600' },
    recovery: { en: 'Recovery', ar: 'التعافي', color: 'bg-cyan-500/10 text-cyan-600' },
    consultation: { en: 'Consult', ar: 'استشاري', color: 'bg-emerald-500/10 text-emerald-600' },
    emergency: { en: 'ER', ar: 'الطوارئ', color: 'bg-amber-500/10 text-amber-600' },
  }
  return map[type] || { en: type, ar: type, color: 'bg-gray-100 text-gray-600' }
}

export function RoomsPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const rooms = mockRooms
  const totalRooms = rooms.length
  const totalBeds = rooms.reduce((sum, r) => sum + r.bedCount, 0)
  const totalOccupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0)
  const availableRooms = rooms.filter(r => r.status === 'available').length
  const occupiedRooms = rooms.filter(r => r.status === 'occupied').length
  const maintenanceRooms = rooms.filter(r => r.status === 'maintenance').length
  const cleaningRooms = rooms.filter(r => r.status === 'cleaning').length

  const occupancyRate = totalBeds > 0 ? Math.round((totalOccupiedBeds / totalBeds) * 100) : 0

  // Group rooms by floor
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => a - b)
  const roomsByFloor = floors.map(floor => ({
    floor,
    rooms: rooms.filter(r => r.floor === floor),
  }))

  const kpiCards = [
    { label: isAr ? 'إجمالي الغرف' : 'Total Rooms', value: totalRooms, icon: Building2, color: 'text-[#038387]', bg: 'bg-[#038387]/10', sub: isAr ? `${totalBeds} أسرة` : `${totalBeds} beds` },
    { label: isAr ? 'متاح' : 'Available', value: availableRooms, icon: DoorOpen, color: 'text-emerald-600', bg: 'bg-emerald-500/10', sub: isAr ? `${totalBeds - totalOccupiedBeds} أسرة شاغرة` : `${totalBeds - totalOccupiedBeds} free beds` },
    { label: isAr ? 'مشغول' : 'Occupied', value: occupiedRooms, icon: BedDouble, color: 'text-amber-600', bg: 'bg-amber-500/10', sub: isAr ? `${totalOccupiedBeds} أسرة مستخدمة` : `${totalOccupiedBeds} occupied beds` },
    { label: isAr ? 'صيانة / تنظيف' : 'Maint / Cleaning', value: maintenanceRooms + cleaningRooms, icon: Wrench, color: 'text-rose-600', bg: 'bg-rose-500/10', sub: isAr ? `${maintenanceRooms} صيانة، ${cleaningRooms} تنظيف` : `${maintenanceRooms} maint, ${cleaningRooms} cleaning` },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'إدارة الغرف والأسرة' : 'Room & Bed Management'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'مراقبة وإدارة الغرف والأسرة في المستشفى' : 'Monitor and manage hospital rooms and beds'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </Button>
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'إضافة غرفة' : 'Add Room'}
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
                      <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>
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

      {/* Occupancy Overview */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">{isAr ? 'نسبة الإشغال العام' : 'Overall Occupancy'}</CardTitle>
            <Badge variant="outline" className="text-xs">{occupancyRate}%</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{isAr ? 'الأسرة المشغولة' : 'Occupied Beds'}</span>
              <span className="font-semibold">{totalOccupiedBeds} / {totalBeds}</span>
            </div>
            <Progress value={occupancyRate} className="h-3" />
            <div className="flex items-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                {isAr ? 'متاح' : 'Available'} ({totalBeds - totalOccupiedBeds})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                {isAr ? 'مشغول' : 'Occupied'} ({totalOccupiedBeds})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                {isAr ? 'صيانة' : 'Maintenance'} ({maintenanceRooms})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                {isAr ? 'تنظيف' : 'Cleaning'} ({cleaningRooms})
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rooms by Floor */}
      <div className="space-y-6">
        {roomsByFloor.map(({ floor, rooms: floorRooms }) => (
          <motion.div
            key={floor}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#038387]/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-[#038387]" />
              </div>
              <h3 className="text-sm font-semibold">
                {isAr ? 'الطابق' : 'Floor'} {floor}
              </h3>
              <Badge variant="secondary" className="text-xs">{floorRooms.length} {isAr ? 'غرفة' : 'rooms'}</Badge>
            </div>
            <div className={viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
              : 'space-y-2'
            }>
              {floorRooms.map((room) => {
                const typeInfo = getTypeLabel(room.type, isAr)
                const roomOccupancy = room.bedCount > 0 ? Math.round((room.occupiedBeds / room.bedCount) * 100) : 0
                return (
                  <Card key={room.id} className="medical-card hover:border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${getStatusColor(room.status)}`} />
                          <p className="text-sm font-semibold">{room.name}</p>
                        </div>
                        <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 ${typeInfo.color}`}>
                          {typeInfo[isAr ? 'ar' : 'en']}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {room.bedCount > 1 && (
                          <div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                              <span>{isAr ? 'الأسرة' : 'Beds'}: {room.occupiedBeds}/{room.bedCount}</span>
                              <span>{roomOccupancy}%</span>
                            </div>
                            <Progress value={roomOccupancy} className="h-1.5" />
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {getStatusLabel(room.status, isAr)}
                          </span>
                          {room.rate > 0 && (
                            <span className="text-xs font-medium text-[#038387]">${room.rate}/{isAr ? 'ليلة' : 'night'}</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
