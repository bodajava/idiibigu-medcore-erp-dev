'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Users, UserCheck, UserX, Building2, Search, Plus, Mail, Phone,
  DollarSign, CalendarDays, MoreHorizontal, ArrowUpRight, ArrowDownRight
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { mockEmployees } from '@/lib/mock-data'
import { motion } from 'framer-motion'
import { useState, useMemo } from 'react'

function getStatusBadge(status: string, isAr: boolean) {
  const map: Record<string, { label: string; color: string }> = {
    active: { label: isAr ? 'نشط' : 'Active', color: 'bg-emerald-500/10 text-emerald-600' },
    'on-leave': { label: isAr ? 'إجازة' : 'On Leave', color: 'bg-amber-500/10 text-amber-600' },
    terminated: { label: isAr ? 'منتهي' : 'Terminated', color: 'bg-rose-500/10 text-rose-600' },
  }
  return map[status] || map.active
}

export function HRPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const employees = mockEmployees

  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.status === 'active').length
  const onLeaveEmployees = employees.filter(e => e.status === 'on-leave').length
  const departments = [...new Set(employees.map(e => e.department))]

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.department.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [searchQuery, statusFilter, employees])

  // Department breakdown for chart
  const departmentBreakdown = useMemo(() => {
    const deptMap: Record<string, number> = {}
    employees.forEach(e => {
      deptMap[e.department] = (deptMap[e.department] || 0) + 1
    })
    return Object.entries(deptMap).map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [employees])

  const deptColors = ['#038387', '#0a5e61', '#05a3a8', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4', '#b2f5ea']

  const kpiCards = [
    { label: isAr ? 'إجمالي الموظفين' : 'Total Employees', value: totalEmployees, icon: Users, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+2', up: true },
    { label: isAr ? 'موظفون نشطون' : 'Active', value: activeEmployees, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: `${Math.round((activeEmployees / totalEmployees) * 100)}%`, up: true },
    { label: isAr ? 'في إجازة' : 'On Leave', value: onLeaveEmployees, icon: UserX, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '-1', up: false },
    { label: isAr ? 'الأقسام' : 'Departments', value: departments.length, icon: Building2, color: 'text-violet-600', bg: 'bg-violet-500/10', change: '', up: true },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'إدارة الموارد البشرية' : 'Human Resources'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة الموظفين والأقسام والرواتب' : 'Employee management, departments, and payroll'}
          </p>
        </div>
        <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
          <Plus className="w-4 h-4 me-2" />
          {isAr ? 'إضافة موظف' : 'Add Employee'}
        </Button>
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
                      {kpi.change && (
                        <div className="flex items-center gap-1">
                          {kpi.up ? (
                            <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-rose-500" />
                          )}
                          <span className={`text-xs font-medium ${kpi.up ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {kpi.change}
                          </span>
                        </div>
                      )}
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

      {/* Charts & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">{isAr ? 'توزيع الأقسام' : 'Department Breakdown'}</CardTitle>
            <CardDescription className="text-xs">{isAr ? 'الموظفون حسب القسم' : 'Employees per department'}</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentBreakdown} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 10 }} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" name={isAr ? 'الموظفون' : 'Employees'} radius={[4, 4, 0, 0]}>
                    {departmentBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={deptColors[index % deptColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Department Cards */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">{isAr ? 'الأقسام' : 'Departments'}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {departmentBreakdown.map((dept, index) => (
                <div key={dept.name} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: deptColors[index % deptColors.length] }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{dept.name}</p>
                    <p className="text-xs text-muted-foreground">{dept.count} {isAr ? 'موظف' : 'employees'}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employee Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">{isAr ? 'قائمة الموظفين' : 'Employee Directory'}</CardTitle>
            <Badge variant="secondary" className="text-xs">{filteredEmployees.length} {isAr ? 'موظف' : 'employees'}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search & Filter */}
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={isAr ? 'بحث عن موظف...' : 'Search employees...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ps-9 h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {['all', 'active', 'on-leave'].map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  size="sm"
                  className={`h-8 text-xs ${statusFilter === status ? 'bg-[#038387] text-white hover:bg-[#038387]/90' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {isAr ? (status === 'all' ? 'الكل' : status === 'active' ? 'نشط' : 'إجازة') : status === 'on-leave' ? 'On Leave' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الموظف' : 'Employee'}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الدور' : 'Role'}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">{isAr ? 'القسم' : 'Department'}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="text-left text-xs font-medium text-muted-foreground pb-3">{isAr ? 'تاريخ الانضمام' : 'Join Date'}</th>
                  <th className="text-right text-xs font-medium text-muted-foreground pb-3">{isAr ? 'الراتب' : 'Salary'}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredEmployees.map((emp) => {
                  const statusInfo = getStatusBadge(emp.status, isAr)
                  return (
                    <motion.tr
                      key={emp.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#038387]/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-[#038387]">{emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{emp.name}</p>
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Mail className="w-2.5 h-2.5" />
                              {emp.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-sm">{emp.role}</td>
                      <td className="py-3 text-sm text-muted-foreground">{emp.department}</td>
                      <td className="py-3">
                        <Badge variant="secondary" className={`text-[10px] px-2 py-0.5 ${statusInfo.color}`}>
                          {statusInfo.label}
                        </Badge>
                      </td>
                      <td className="py-3 text-sm text-muted-foreground">{emp.joinDate}</td>
                      <td className="py-3 text-sm font-medium text-right">${emp.salary.toLocaleString()}</td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
