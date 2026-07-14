"use client";

import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  IoCheckmarkCircleOutline,
  IoChevronBackOutline,
  IoLockClosedOutline,
  IoMailOutline,
  IoRefreshOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  login,
  requestRegistrationOtp,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from '@/actions';
import {
  registerSchema,
  registrationOtpSchema,
  type RegisterFormData,
  type RegistrationOtpFormData,
} from '@/lib/schemas/auth.schema';

type Step = 'details' | 'otp';

const inputClass =
  'w-full rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-50';

export const RegisterForm = () => {
  const [step, setStep] = useState<Step>('details');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [registrationData, setRegistrationData] = useState<RegisterFormData | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    reset: resetOtp,
    setValue: setOtpValue,
    formState: { errors: otpErrors, isValid: isOtpValid, isSubmitting: isVerifying },
  } = useForm<RegistrationOtpFormData>({
    resolver: zodResolver(registrationOtpSchema),
    mode: 'onChange',
    defaultValues: {
      otp: '',
    },
  });

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setInterval(() => {
      setCountdown((value) => Math.max(value - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown]);

  const maskedEmail = useMemo(() => {
    if (!registrationData?.email) return '';
    const [name, domain] = registrationData.email.split('@');
    if (!domain) return registrationData.email;
    const visible = name.slice(0, 2);
    return `${visible}${'*'.repeat(Math.max(name.length - 2, 2))}@${domain}`;
  }, [registrationData?.email]);

  const onSubmitDetails = async (data: RegisterFormData) => {
    setErrorMessage('');
    setSuccessMessage('');

    const normalizedData = {
      ...data,
      email: data.email.toLowerCase().trim(),
      name: data.name.trim(),
    };

    const resp = await requestRegistrationOtp(
      normalizedData.name,
      normalizedData.email,
      normalizedData.password,
    );

    if (!resp.ok) {
      setErrorMessage(resp.message);
      if ('retryAfterSeconds' in resp && resp.retryAfterSeconds) {
        setCountdown(resp.retryAfterSeconds);
      }
      return;
    }

    setRegistrationData(normalizedData);
    setCountdown(resp.resendAfterSeconds ?? 60);
    setSuccessMessage(resp.message);
    resetOtp({ otp: '' });
    setStep('otp');
  };

  const onSubmitOtp = async (data: RegistrationOtpFormData) => {
    if (!registrationData) return;

    setErrorMessage('');
    setSuccessMessage('');

    const resp = await verifyRegistrationOtp(registrationData.email, data.otp);

    if (!resp.ok) {
      setErrorMessage(resp.message);
      return;
    }

    setSuccessMessage('Correo verificado. Entrando a tu cuenta...');
    await login(registrationData.email, registrationData.password);

    if (resp.welcomeCoupon) {
      window.location.replace(`/?welcomeCoupon=${resp.welcomeCoupon}`);
    } else {
      window.location.replace('/');
    }
  };

  const handleResend = async () => {
    if (!registrationData || countdown > 0) return;

    setErrorMessage('');
    setSuccessMessage('');

    const resp = await resendRegistrationOtp(registrationData.email);

    if (!resp.ok) {
      setErrorMessage(resp.message);
      if ('retryAfterSeconds' in resp && resp.retryAfterSeconds) {
        setCountdown(resp.retryAfterSeconds);
      }
      return;
    }

    setCountdown(resp.resendAfterSeconds ?? 60);
    setSuccessMessage(resp.message);
    resetOtp({ otp: '' });
  };

  const handleOtpChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const onlyNumbers = event.target.value.replace(/\D/g, '').slice(0, 6);
    setOtpValue('otp', onlyNumbers, { shouldDirty: true, shouldValidate: true });
  };

  const goBackToDetails = () => {
    setStep('details');
    setErrorMessage('');
    setSuccessMessage('');
    resetOtp({ otp: '' });
  };

  if (step === 'otp') {
    return (
      <div className="animate-fade-in">
        <div className="mb-6 rounded-md border border-primary-100 bg-primary-50/70 p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-primary-600 shadow-sm">
              <IoShieldCheckmarkOutline size={22} />
            </span>
            <div>
              <p className="text-sm font-black text-slate-900">Verifica tu correo</p>
              <p className="text-xs font-medium text-slate-500">{maskedEmail}</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-slate-600">
            Enviamos un código de 6 dígitos. Tu cuenta se creará solo después de confirmar este paso.
          </p>
        </div>

        <form onSubmit={handleOtpSubmit(onSubmitOtp)} className="flex flex-col">
          <label htmlFor="otp" className="mb-1 text-sm font-bold text-slate-700">
            Código OTP
          </label>
          <input
            id="otp"
            className={clsx(
              'mb-1 h-14 w-full rounded-md border bg-slate-50 px-4 text-center font-mono text-2xl font-black tracking-[0.35em] text-slate-900 outline-none transition-all placeholder:tracking-normal focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-50',
              otpErrors.otp ? 'border-red-500' : 'border-slate-200',
            )}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            {...registerOtp('otp')}
            onChange={handleOtpChange}
          />
          <div className="mb-4 min-h-5">
            {otpErrors.otp && (
              <span className="text-xs font-semibold text-red-500">{otpErrors.otp.message}</span>
            )}
          </div>

          {errorMessage && (
            <div className="mb-4 rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 flex items-center gap-2 rounded-md border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              <IoCheckmarkCircleOutline size={18} />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!isOtpValid || isVerifying}
            className={clsx(
              'mb-3 flex items-center justify-center gap-2 rounded-md px-6 py-3 font-bold transition-all duration-200 active:scale-[0.98]',
              isOtpValid && !isVerifying
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20 hover:bg-primary-700'
                : 'cursor-not-allowed bg-slate-100 text-slate-400',
            )}
          >
            <IoLockClosedOutline size={18} />
            {isVerifying ? 'Verificando...' : 'Verificar y crear cuenta'}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || isVerifying}
            className="mb-3 flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <IoRefreshOutline size={17} />
            {countdown > 0 ? `Reenviar en ${countdown}s` : 'Reenviar código'}
          </button>

          <button
            type="button"
            onClick={goBackToDetails}
            className="flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-bold text-slate-500 transition-colors hover:text-primary-600"
          >
            <IoChevronBackOutline size={16} />
            Cambiar datos
          </button>
        </form>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmitDetails)} className="flex flex-col">
      <div className="mb-6 rounded-md border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-primary-600 shadow-sm">
            <IoMailOutline size={22} />
          </span>
          <div>
            <p className="text-sm font-black text-slate-900">Registro protegido</p>
            <p className="text-xs font-medium text-slate-500">Verificación por correo antes de crear la cuenta</p>
          </div>
        </div>
        <p className="text-sm leading-6 text-slate-600">
          Completa tus datos y te enviaremos un código OTP. Después de confirmarlo entrarás automáticamente.
        </p>
      </div>

      <label htmlFor="name" className="mb-1 text-sm font-bold text-slate-700">
        Nombre completo
      </label>
      <input
        id="name"
        className={clsx(inputClass, errors.name && 'border-red-500')}
        type="text"
        autoComplete="name"
        autoFocus
        {...register('name')}
      />
      <div className="mb-4 min-h-5">
        {errors.name && <span className="text-xs font-semibold text-red-500">{errors.name.message}</span>}
      </div>

      <label htmlFor="email" className="mb-1 text-sm font-bold text-slate-700">
        Correo electrónico
      </label>
      <input
        id="email"
        className={clsx(inputClass, errors.email && 'border-red-500')}
        type="email"
        autoComplete="email"
        {...register('email')}
      />
      <div className="mb-4 min-h-5">
        {errors.email && <span className="text-xs font-semibold text-red-500">{errors.email.message}</span>}
      </div>

      <label htmlFor="password" className="mb-1 text-sm font-bold text-slate-700">
        Contraseña
      </label>
      <input
        id="password"
        className={clsx(inputClass, errors.password && 'border-red-500')}
        type="password"
        autoComplete="new-password"
        {...register('password')}
      />
      <div className="mb-4 min-h-5">
        {errors.password && <span className="text-xs font-semibold text-red-500">{errors.password.message}</span>}
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-md border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={!isValid || isSubmitting}
        className={clsx(
          'flex items-center justify-center gap-2 rounded-md px-6 py-3 font-bold transition-all duration-200 active:scale-[0.98]',
          isValid && !isSubmitting
            ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20 hover:bg-primary-700'
            : 'cursor-not-allowed bg-slate-100 text-slate-400',
        )}
      >
        <IoMailOutline size={18} />
        {isSubmitting ? 'Enviando código...' : 'Enviar código OTP'}
      </button>

      <div className="my-5 flex items-center">
        <div className="flex-1 border-t border-slate-200"></div>
        <div className="px-2 text-sm font-semibold text-slate-500">O</div>
        <div className="flex-1 border-t border-slate-200"></div>
      </div>

      <Link href="/auth/login" className="btn-secondary text-center">
        Ingresar
      </Link>
    </form>
  );
};
