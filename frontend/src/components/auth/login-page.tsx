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
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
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

// Validation
function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Main Component
export function LoginPage() {
  const { language, dir, resolveSession, setLoginPage } = useAppStore()
  const isAr = language === 'ar'

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')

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
        credentials: 'include',
      })
      const data = await res.json()
      if (res.ok && data?.success && data.data?.user) {
        await resolveSession()
        setLoginPage(false)
        toast.success(isAr ? 'تم تسجيل الدخول بنجاح' : 'Login successful!')
      } else {
        const message =
          data?.error?.message ||
          data?.error ||
          (isAr ? 'فشل تسجيل الدخول' : 'Login failed')
        toast.error(message)
      }
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال بالخادم' : 'Server connection error')
    } finally {
      setLoginLoading(false)
    }
  }, [email, password, isAr, resolveSession, setLoginPage])

  // Keyboard submit
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter') handleLogin()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleLogin])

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
                  placeholder="admin@example.com"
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

        </div>
      </motion.div>
    </div>
  )
}
