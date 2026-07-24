'use client'

import { useAppStore } from '@/store/app-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  Wallet, CreditCard, Receipt, PiggyBank, FileText, Plus, Download,
  Filter, ChevronRight
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { mockInvoices } from '@/lib/mock-data'
import { motion } from 'framer-motion'
import { useState } from 'react'

const monthlyFinancials = [
  { month: 'Jan', revenue: 185000, expenses: 98000, profit: 87000, receivable: 45000, payable: 22000 },
  { month: 'Feb', revenue: 192000, expenses: 102000, profit: 90000, receivable: 48000, payable: 24000 },
  { month: 'Mar', revenue: 178000, expenses: 95000, profit: 83000, receivable: 42000, payable: 20000 },
  { month: 'Apr', revenue: 205000, expenses: 108000, profit: 97000, receivable: 52000, payable: 26000 },
  { month: 'May', revenue: 215000, expenses: 112000, profit: 103000, receivable: 55000, payable: 28000 },
  { month: 'Jun', revenue: 198000, expenses: 105000, profit: 93000, receivable: 50000, payable: 25000 },
  { month: 'Jul', revenue: 225000, expenses: 115000, profit: 110000, receivable: 58000, payable: 30000 },
  { month: 'Aug', revenue: 218000, expenses: 110000, profit: 108000, receivable: 56000, payable: 29000 },
  { month: 'Sep', revenue: 235000, expenses: 120000, profit: 115000, receivable: 62000, payable: 32000 },
  { month: 'Oct', revenue: 242000, expenses: 118000, profit: 124000, receivable: 64000, payable: 31000 },
  { month: 'Nov', revenue: 255000, expenses: 125000, profit: 130000, receivable: 68000, payable: 33000 },
  { month: 'Dec', revenue: 268000, expenses: 130000, profit: 138000, receivable: 72000, payable: 35000 },
]

const chartOfAccounts = [
  { code: '1000', name: 'Cash & Bank', nameAr: 'النقد والبنك', balance: 245000, type: 'Asset' },
  { code: '1100', name: 'Accounts Receivable', nameAr: 'الذمم المدينة', balance: 125800, type: 'Asset' },
  { code: '1200', name: 'Inventory (Medicine)', nameAr: 'مخزون (أدوية)', balance: 89000, type: 'Asset' },
  { code: '2000', name: 'Accounts Payable', nameAr: 'الذمم الدائنة', balance: 67000, type: 'Liability' },
  { code: '2100', name: 'Accrued Expenses', nameAr: 'مصروفات مستحقة', balance: 34000, type: 'Liability' },
  { code: '3000', name: 'Owner Equity', nameAr: 'حقوق الملكية', balance: 500000, type: 'Equity' },
  { code: '4000', name: 'Service Revenue', nameAr: 'إيرادات الخدمات', balance: 268000, type: 'Revenue' },
  { code: '4100', name: 'Insurance Revenue', nameAr: 'إيرادات التأمين', balance: 95000, type: 'Revenue' },
  { code: '5000', name: 'Staff Salaries', nameAr: 'رواتب الموظفين', balance: 180000, type: 'Expense' },
  { code: '5100', name: 'Medical Supplies', nameAr: 'المستلزمات الطبية', balance: 45000, type: 'Expense' },
  { code: '5200', name: 'Utilities & Rent', nameAr: 'المرافق والإيجار', balance: 28000, type: 'Expense' },
]

const recentTransactions = [
  { id: 1, date: '2025-01-15', description: 'Service payment - Sarah Johnson', type: 'income', amount: 750, method: 'Insurance', status: 'completed' },
  { id: 2, date: '2025-01-15', description: 'Pharmacy purchase - PharmaCorp', type: 'expense', amount: 4500, method: 'Bank Transfer', status: 'completed' },
  { id: 3, date: '2025-01-14', description: 'Service payment - Ahmed Al-Rashid', type: 'income', amount: 200, method: 'Insurance', status: 'completed' },
  { id: 4, date: '2025-01-14', description: 'Equipment maintenance', type: 'expense', amount: 1200, method: 'Cash', status: 'pending' },
  { id: 5, date: '2025-01-14', description: 'Lab supplies restock', type: 'expense', amount: 3800, method: 'Bank Transfer', status: 'completed' },
  { id: 6, date: '2025-01-13', description: 'Consultation fee - Fatima Hassan', type: 'income', amount: 580, method: 'Cash', status: 'completed' },
  { id: 7, date: '2025-01-13', description: 'Monthly rent payment', type: 'expense', amount: 15000, method: 'Bank Transfer', status: 'completed' },
  { id: 8, date: '2025-01-12', description: 'Insurance claim - BlueCross', type: 'income', amount: 3200, method: 'Insurance', status: 'pending' },
]

export function AccountingPage() {
  const { language } = useAppStore()
  const isAr = language === 'ar'

  const totalRevenue = monthlyFinancials.reduce((sum, m) => sum + m.revenue, 0)
  const totalExpenses = monthlyFinancials.reduce((sum, m) => sum + m.expenses, 0)
  const totalProfit = totalRevenue - totalExpenses
  const accountsReceivable = chartOfAccounts.find(a => a.code === '1100')?.balance || 0
  const accountsPayable = chartOfAccounts.find(a => a.code === '2000')?.balance || 0

  const kpiCards = [
    { label: isAr ? 'الإيرادات' : 'Revenue', value: `$${(totalRevenue / 1000).toFixed(0)}K`, icon: DollarSign, color: 'text-[#038387]', bg: 'bg-[#038387]/10', change: '+12.5%', up: true },
    { label: isAr ? 'المصروفات' : 'Expenses', value: `$${(totalExpenses / 1000).toFixed(0)}K`, icon: Receipt, color: 'text-rose-600', bg: 'bg-rose-500/10', change: '+8.3%', up: true },
    { label: isAr ? 'صافي الربح' : 'Net Profit', value: `$${(totalProfit / 1000).toFixed(0)}K`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-500/10', change: '+15.2%', up: true },
    { label: isAr ? 'الذمم المدينة' : 'Accounts Receivable', value: `$${(accountsReceivable / 1000).toFixed(1)}K`, icon: Wallet, color: 'text-amber-600', bg: 'bg-amber-500/10', change: '-5%', up: false },
    { label: isAr ? 'الذمم الدائنة' : 'Accounts Payable', value: `$${(accountsPayable / 1000).toFixed(1)}K`, icon: CreditCard, color: 'text-violet-600', bg: 'bg-violet-500/10', change: '-2%', up: false },
  ]

  const accountTypeColors: Record<string, string> = {
    Asset: '#038387',
    Liability: '#f97316',
    Equity: '#8b5cf6',
    Revenue: '#10b981',
    Expense: '#ef4444',
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{isAr ? 'المحاسبة المالية' : 'Financial Accounting'}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isAr ? 'إدارة الحسابات المالية والإيرادات والمصروفات' : 'Revenue tracking, expenses, and financial reports'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 me-2" />
            {isAr ? 'تصدير' : 'Export'}
          </Button>
          <Button size="sm" className="bg-[#038387] hover:bg-[#038387]/90 text-white">
            <Plus className="w-4 h-4 me-2" />
            {isAr ? 'قيد جديد' : 'New Entry'}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
                          <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3 text-rose-500" />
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

      {/* Financial Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold">{isAr ? 'الملخص المالي الشهري' : 'Monthly Financial Summary'}</CardTitle>
              <CardDescription className="text-xs mt-0.5">{isAr ? 'الإيرادات مقابل المصروفات - 12 شهر' : 'Revenue vs Expenses - 12 months'}</CardDescription>
            </div>
            <Badge variant="secondary" className="text-xs">
              <TrendingUp className="w-3 h-3 me-1" />
              +15.2%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyFinancials} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenueAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#038387" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#038387" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpensesAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid oklch(0.91 0.005 180)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#038387" fillOpacity={1} fill="url(#colorRevenueAcc)" strokeWidth={2} name={isAr ? 'الإيرادات' : 'Revenue'} />
                <Area type="monotone" dataKey="expenses" stroke="#f97316" fillOpacity={1} fill="url(#colorExpensesAcc)" strokeWidth={2} name={isAr ? 'المصروفات' : 'Expenses'} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">{isAr ? 'المعاملات الأخيرة' : 'Recent Transactions'}</CardTitle>
              <Badge variant="secondary" className="text-xs">{recentTransactions.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[380px]">
              <div className="divide-y">
                {recentTransactions.map((txn) => (
                  <div key={txn.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${txn.type === 'income' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
                      {txn.type === 'income'
                        ? <TrendingUp className="w-4 h-4 text-emerald-600" />
                        : <TrendingDown className="w-4 h-4 text-rose-600" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{txn.description}</p>
                      <p className="text-[10px] text-muted-foreground">{txn.date} · {txn.method}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-semibold ${txn.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {txn.type === 'income' ? '+' : '-'}${txn.amount.toLocaleString()}
                      </p>
                      <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${txn.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                        {txn.status === 'completed' ? (isAr ? 'مكتمل' : 'Done') : (isAr ? 'معلق' : 'Pending')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chart of Accounts */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">{isAr ? 'الدليل المحاسبي' : 'Chart of Accounts'}</CardTitle>
              <Badge variant="secondary" className="text-xs">{chartOfAccounts.length} {isAr ? 'حساب' : 'accounts'}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[380px]">
              <div className="divide-y">
                {chartOfAccounts.map((account) => (
                  <div key={account.code} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors cursor-pointer">
                    <div className="w-2 h-8 rounded-full" style={{ backgroundColor: accountTypeColors[account.type] || '#888' }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{account.code}</span>
                        <p className="text-sm font-medium truncate">{isAr ? account.nameAr : account.name}</p>
                      </div>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 mt-0.5">
                        {account.type}
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold">${account.balance.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
