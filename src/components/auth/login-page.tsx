'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '@/store/app-store'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Building2,
  Shield,
  Activity,
  Heart,
  Globe,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Stethoscope,
} from 'lucide-react'

// Floating Icon Animation Data
const floatingIcons = [
  { Icon: Activity, x: '10%', y: '15%', delay: 0, size: 28, opacity: 0.12 },
  { Icon: Heart, x: '80%', y: '20%', delay: 0.5, size: 24, opacity: 0.10 },
  { Icon: Shield, x: '25%', y: '70%', delay: 1, size: 22, opacity: 0.08 },
  { Icon: Stethoscope, x: '70%', y: '65%', delay: 1.5, size: 26, opacity: 0.10 },
  { Icon: Activity, x: '50%', y: '40%', delay: 0.8, size: 20, opacity: 0.06 },
  { Icon: Heart, x: '15%', y: '50%', delay: 1.2, size: 18, opacity: 0.07 },
  { Icon: Shield, x: '85%', y: '45%', delay: 0.3, size: 20, opacity: 0.09 },
]

// Features List
const features = [
  { en: 'Patient Management & EMR', ar: 'إدارة المرضى والسجلات الطبية', icon: User },
  { en: 'Smart Scheduling', ar: 'جدولة ذكية', icon: Activity },
  { en: 'Pharmacy & Prescriptions', ar: 'الصيدلة والوصفات', icon: Heart },
  { en: 'Laboratory Integration', ar: 'ربط المختبرات', icon: Shield },
  { en: 'Billing & Insurance', ar: 'الفوترة والتأمين', icon: Building2 },
  { en: 'AI-Powered Insights', ar: 'رؤى مدعومة بالذكاء الاصطناعي', icon: Activity },
]

// Role Options
const roles = [
  { value: 'doctor', en: 'Doctor', ar: 'طبيب' },
  { value: 'nurse', en: 'Nurse', ar: 'ممرض/ة' },
  { value: 'receptionist', en: 'Receptionist', ar: 'موظف استقبال' },
  { value: 'pharmacist', en: 'Pharmacist', ar: 'صيدلي' },
  { value: 'lab_tech', en: 'Lab Technician', ar: 'فني مختبر' },
]

// Validation
function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Registration Errors
interface RegErrors {
  fullName?: string
  email?: string
  phone?: string
  password?: string
  confirmPassword?: string
  role?: string
}

// Main Component
export function LoginPage() {
  const { language, dir, login, setLoginPage } = useAppStore()
  const isAr = language === 'ar'

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Registration dialog state
  const [regOpen, setRegOpen] = useState(false)
  const [regLoading, setRegLoading] = useState(false)
  const [regForm, setRegForm] = useState({
    fullName: '',
    nameAr: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: '',
  })
  const [regErrors, setRegErrors] = useState<RegErrors>({})

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight

  // Login Submit
  const handleLogin = useCallback(async () => {
    let valid = true
    setEmailError('')
    setPasswordError('')

    if (!email.trim()) {
      setEmailError(isAr ? 'البريد الإلكتروني مطلوب' : 'Email is required')
      valid = false
    } else if (!validateEmail(email)) {
      setEmailError(isAr ? 'صيغة البريد الإلكتروني غير صحيحة' : 'Invalid email format')
      valid = false
    }

    if (!password) {
      setPasswordError(isAr ? 'كلمة المرور مطلوبة' : 'Password is required')
      valid = false
    } else if (password.length < 6) {
      setPasswordError(isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters')
      valid = false
    }

    if (!valid) return

    setLoginLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (res.ok && data.user) {
        login(data.user)
        setLoginPage(false)
        toast.success(isAr ? 'تم تسجيل الدخول بنجاح' : 'Login successful!')
      } else {
        toast.error(data.error || (isAr ? 'فشل تسجيل الدخول' : 'Login failed'))
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال بالخادم' : 'Server connection error')
    } finally {
      setLoginLoading(false)
    }
  }, [email, password, isAr, login, setLoginPage])

  // Registration Validate
  const validateRegForm = useCallback((): boolean => {
    const errs: RegErrors = {}
    const f = regForm

    if (!f.fullName.trim()) errs.fullName = isAr ? 'الاسم الكامل مطلوب' : 'Full name is required'
    if (!f.email.trim()) {
      errs.email = isAr ? 'البريد الإلكتروني مطلوب' : 'Email is required'
    } else if (!validateEmail(f.email)) {
      errs.email = isAr ? 'صيغة البريد الإلكتروني غير صحيحة' : 'Invalid email format'
    }
    if (!f.phone.trim()) errs.phone = isAr ? 'رقم الهاتف مطلوب' : 'Phone is required'
    if (!f.role) errs.role = isAr ? 'يرجى اختيار الدور' : 'Please select a role'
    if (!f.password) {
      errs.password = isAr ? 'كلمة المرور مطلوبة' : 'Password is required'
    } else if (f.password.length < 6) {
      errs.password = isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters'
    }
    if (!f.confirmPassword) {
      errs.confirmPassword = isAr ? 'تأكيد كلمة المرور مطلوب' : 'Please confirm password'
    } else if (f.password !== f.confirmPassword) {
      errs.confirmPassword = isAr ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match'
    }

    setRegErrors(errs)
    return Object.keys(errs).length === 0
  }, [regForm, isAr])

  // Registration Submit
  const handleRegister = useCallback(async () => {
    if (!validateRegForm()) return

    setRegLoading(true)
    try {
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success(isAr ? 'تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.' : 'Account created successfully! You can now log in.')
        setRegOpen(false)
        setRegForm({ fullName: '', nameAr: '', email: '', phone: '', password: '', confirmPassword: '', role: '' })
        setRegErrors({})
      } else {
        toast.error(data.error || (isAr ? 'فشل إنشاء الحساب' : 'Registration failed'))
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال بالخادم' : 'Server connection error')
    } finally {
      setRegLoading(false)
    }
  }, [regForm, validateRegForm, isAr])

  // Update reg field
  const updateReg = (field: string, value: string) => {
    setRegForm((prev) => ({ ...prev, [field]: value }))
    if (regErrors[field as keyof RegErrors]) {
      setRegErrors((prev) => {
        const next = { ...prev }
        delete next[field as keyof RegErrors]
        return next
      })
    }
  }

  // Keyboard submit
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !regOpen) handleLogin()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleLogin, regOpen])

  return (
    <div dir={dir} className="fixed inset-0 z-50 flex overflow-hidden">
      {/* Branded Panel - hidden on mobile */}
      <motion.div
        initial={{ opacity: 0, x: isAr ? 60 : -60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative hidden w-[55%] lg:flex flex-col justify-between overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #025c5f 0%, #038387 35%, #04a3a8 65%, #025c5f 100%)',
        }}
      >
        {/* Floating Icons */}
        {floatingIcons.map(({ Icon, x, y, delay, size, opacity }, i) => (
          <motion.div
            key={i}
            className="absolute text-white pointer-events-none"
            style={{ left: x, top: y, opacity }}
            animate={{
              y: [0, -18, 0],
              rotate: [0, 8, -8, 0],
            }}
            transition={{
              duration: 5 + i * 0.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay,
            }}
          >
            <Icon size={size} />
          </motion.div>
        ))}

        {/* Decorative circles */}
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-white/5" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-white/[0.03]" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between flex-1 p-10 xl:p-14">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm">
              <Stethoscope className="text-white" size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                MedCore{' '}
                <span className="font-medium opacity-80">ERP</span>
              </h1>
              <p className="text-xs text-white/60 mt-0.5">
                {isAr ? 'نظام إدارة المستشفيات والمنشآت الطبية' : 'Hospital & Medical Center Management System'}
              </p>
            </div>
          </motion.div>

          {/* Features List */}
          <div className="space-y-5 max-w-md">
            {features.map((feat, i) => {
              const FeatIcon = feat.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: isAr ? 30 : -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 0.4 }}
                  className="flex items-center gap-4 group"
                >
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 backdrop-blur-sm group-hover:bg-white/20 transition-colors duration-200">
                    <FeatIcon className="text-white" size={20} />
                  </div>
                  <span className="text-white/90 text-sm font-medium">
                    {isAr ? feat.ar : feat.en}
                  </span>
                  <ChevronRight
                    className={`text-white/40 group-hover:text-white/70 transition-colors ${
                      isAr ? 'rotate-180' : ''
                    }`}
                    size={16}
                  />
                </motion.div>
              )
            })}
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <p className="text-white/50 text-xs">
              &copy; {new Date().getFullYear()} MedCore ERP.{' '}
              {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Login Form Side */}
      <motion.div
        initial={{ opacity: 0, x: isAr ? -40 : 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative flex flex-col items-center justify-center flex-1 w-full lg:w-[45%] bg-white px-6 py-8 sm:px-10"
      >
        {/* Background gradient accent for mobile */}
        <div
          className="absolute inset-0 lg:hidden opacity-[0.03]"
          style={{ background: 'linear-gradient(160deg, #038387 0%, #04a3a8 100%)' }}
        />

        <div className="relative z-10 w-full max-w-md space-y-8">
          {/* Language Toggle */}
          <div className="flex justify-end">
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => useAppStore.getState().setLanguage(isAr ? 'en' : 'ar')}
                className="text-muted-foreground hover:text-[#038387] hover:bg-[#038387]/5 gap-1.5 font-medium text-sm"
              >
                <Globe size={16} />
                {isAr ? 'English' : 'العربية'}
              </Button>
            </motion.div>
          </div>

          {/* Mobile Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2.5 lg:hidden"
          >
            <div
              className="flex items-center justify-center w-10 h-10 rounded-xl"
              style={{ background: 'linear-gradient(135deg, #038387, #04a3a8)' }}
            >
              <Stethoscope className="text-white" size={22} />
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              MedCore <span className="font-medium text-gray-500">ERP</span>
            </h1>
          </motion.div>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="space-y-2 text-center lg:text-start"
          >
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {isAr ? 'مرحباً بعودتك' : 'Welcome back'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isAr
                ? 'قم بتسجيل الدخول للوصول إلى لوحة التحكم'
                : 'Sign in to access your dashboard'}
            </p>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="space-y-5"
          >
            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-sm font-medium">
                {isAr ? 'البريد الإلكتروني' : 'Email Address'}
              </Label>
              <div className="relative">
                <Mail className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="login-email"
                  type="email"
                  placeholder="admin@medcore.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) setEmailError('')
                  }}
                  className={`ps-10 h-11 transition-all duration-200 focus:ring-2 focus:ring-[#038387]/20 focus:border-[#038387] ${
                    emailError ? 'border-destructive focus:ring-destructive/20 focus:border-destructive' : ''
                  }`}
                  dir="ltr"
                />
              </div>
              <AnimatePresence>
                {emailError && (
                  <motion.p
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    className="text-xs text-destructive"
                  >
                    {emailError}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="text-sm font-medium">
                {isAr ? 'كلمة المرور' : 'Password'}
              </Label>
              <div className="relative">
                <Lock className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (passwordError) setPasswordError('')
                  }}
                  className={`ps-10 pe-10 h-11 transition-all duration-200 focus:ring-2 focus:ring-[#038387]/20 focus:border-[#038387] ${
                    passwordError ? 'border-destructive focus:ring-destructive/20 focus:border-destructive' : ''
                  }`}
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 -translate-y-1/2 end-3 text-muted-foreground hover:text-gray-700 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? (isAr ? 'إخفاء كلمة المرور' : 'Hide password') : (isAr ? 'إظهار كلمة المرور' : 'Show password')}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <AnimatePresence>
                {passwordError && (
                  <motion.p
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    className="text-xs text-destructive"
                  >
                    {passwordError}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Remember / Forgot */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(v) => setRememberMe(!!v)}
                  className="data-[state=checked]:bg-[#038387] data-[state=checked]:border-[#038387]"
                />
                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer select-none">
                  {isAr ? 'تذكرني' : 'Remember me'}
                </Label>
              </div>
              <button
                type="button"
                onClick={() =>
                  toast.info(isAr ? 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك' : 'Password reset link sent to your email')
                }
                className="text-sm font-medium text-[#038387] hover:text-[#025c5f] transition-colors"
              >
                {isAr ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
              </button>
            </div>

            {/* Login Button */}
            <motion.div whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleLogin}
                disabled={loginLoading}
                className="w-full h-11 text-sm font-semibold text-white transition-all duration-200 hover:shadow-lg hover:shadow-[#038387]/25"
                style={{
                  background: 'linear-gradient(135deg, #038387 0%, #04a3a8 100%)',
                }}
              >
                {loginLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} />
                    {isAr ? 'جاري تسجيل الدخول...' : 'Signing in...'}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isAr ? 'تسجيل الدخول' : 'Sign In'}
                    <ArrowIcon size={16} />
                  </span>
                )}
              </Button>
            </motion.div>
          </motion.div>

          {/* Register Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="text-center text-sm text-muted-foreground"
          >
            {isAr ? 'ليس لديك حساب؟' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => setRegOpen(true)}
              className="font-semibold text-[#038387] hover:text-[#025c5f] transition-colors"
            >
              {isAr ? 'إنشاء حساب' : 'Register'}
            </button>
          </motion.div>

          {/* Demo hint */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="text-center text-xs text-muted-foreground/60"
          >
            {isAr
              ? 'للتجربة: admin@medcore.com / admin123'
              : 'Demo: admin@medcore.com / admin123'}
          </motion.p>
        </div>
      </motion.div>

      {/* Registration Dialog */}
      <Dialog open={regOpen} onOpenChange={setRegOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {isAr ? 'إنشاء حساب جديد' : 'Create New Account'}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? 'أدخل بياناتك لإنشاء حساب في نظام MedCore ERP'
                : 'Enter your details to create a MedCore ERP account'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-name" className="text-sm font-medium">
                {isAr ? 'الاسم الكامل' : 'Full Name'} <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <User className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-name"
                  value={regForm.fullName}
                  onChange={(e) => updateReg('fullName', e.target.value)}
                  placeholder={isAr ? 'د. أحمد محمد' : 'Dr. John Smith'}
                  className={`ps-10 h-10 ${regErrors.fullName ? 'border-destructive' : ''}`}
                />
              </div>
              {regErrors.fullName && (
                <p className="text-xs text-destructive">{regErrors.fullName}</p>
              )}
            </div>

            {/* Arabic Name (optional) */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-name-ar" className="text-sm font-medium">
                {isAr ? 'الاسم بالعربية (اختياري)' : 'Arabic Name (optional)'}
              </Label>
              <div className="relative">
                <User className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-name-ar"
                  value={regForm.nameAr}
                  onChange={(e) => updateReg('nameAr', e.target.value)}
                  placeholder={isAr ? 'د. أحمد محمد' : 'د. أحمد محمد'}
                  dir="rtl"
                  className="ps-10 h-10"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-email" className="text-sm font-medium">
                {isAr ? 'البريد الإلكتروني' : 'Email'} <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Mail className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-email"
                  type="email"
                  value={regForm.email}
                  onChange={(e) => updateReg('email', e.target.value)}
                  placeholder="name@hospital.com"
                  dir="ltr"
                  className={`ps-10 h-10 ${regErrors.email ? 'border-destructive' : ''}`}
                />
              </div>
              {regErrors.email && (
                <p className="text-xs text-destructive">{regErrors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-phone" className="text-sm font-medium">
                {isAr ? 'رقم الهاتف' : 'Phone'} <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Phone className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-phone"
                  type="tel"
                  value={regForm.phone}
                  onChange={(e) => updateReg('phone', e.target.value)}
                  placeholder={isAr ? '+966 5x xxx xxxx' : '+1 (555) 000-0000'}
                  dir="ltr"
                  className={`ps-10 h-10 ${regErrors.phone ? 'border-destructive' : ''}`}
                />
              </div>
              {regErrors.phone && (
                <p className="text-xs text-destructive">{regErrors.phone}</p>
              )}
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                {isAr ? 'الدور الوظيفي' : 'Role'} <span className="text-destructive">*</span>
              </Label>
              <Select value={regForm.role} onValueChange={(v) => updateReg('role', v)}>
                <SelectTrigger className={`w-full h-10 ${regErrors.role ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder={isAr ? 'اختر الدور الوظيفي' : 'Select a role'} />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {isAr ? r.ar : r.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {regErrors.role && (
                <p className="text-xs text-destructive">{regErrors.role}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-password" className="text-sm font-medium">
                {isAr ? 'كلمة المرور' : 'Password'} <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Lock className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-password"
                  type="password"
                  value={regForm.password}
                  onChange={(e) => updateReg('password', e.target.value)}
                  placeholder={isAr ? '6 أحرف على الأقل' : 'Min 6 characters'}
                  dir="ltr"
                  className={`ps-10 h-10 ${regErrors.password ? 'border-destructive' : ''}`}
                />
              </div>
              {regErrors.password && (
                <p className="text-xs text-destructive">{regErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="reg-confirm" className="text-sm font-medium">
                {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}{' '}
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Lock className="absolute top-1/2 -translate-y-1/2 start-3 text-muted-foreground" size={16} />
                <Input
                  id="reg-confirm"
                  type="password"
                  value={regForm.confirmPassword}
                  onChange={(e) => updateReg('confirmPassword', e.target.value)}
                  placeholder={isAr ? 'أعد إدخال كلمة المرور' : 'Re-enter password'}
                  dir="ltr"
                  className={`ps-10 h-10 ${regErrors.confirmPassword ? 'border-destructive' : ''}`}
                />
              </div>
              {regErrors.confirmPassword && (
                <p className="text-xs text-destructive">{regErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setRegOpen(false)
                setRegErrors({})
              }}
              className="flex-1 sm:flex-none"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </Button>
            <motion.div whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleRegister}
                disabled={regLoading}
                className="flex-1 sm:flex-none text-white"
                style={{
                  background: 'linear-gradient(135deg, #038387 0%, #04a3a8 100%)',
                }}
              >
                {regLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="animate-spin" size={16} />
                    {isAr ? 'جاري الإنشاء...' : 'Creating...'}
                  </span>
                ) : (
                  isAr ? 'إنشاء حساب' : 'Create Account'
                )}
              </Button>
            </motion.div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
