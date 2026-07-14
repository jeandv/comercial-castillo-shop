'use client';
 
import { useEffect } from 'react';
import { titleFont } from '@/config/fonts';
import Link from 'next/link';
import { IoAlertCircleOutline } from 'react-icons/io5';
 
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Lanzado por ErrorBoundary:', error)
  }, [error])
 
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] w-full px-5 text-center">
      <IoAlertCircleOutline className="text-secondary opacity-50 mb-4" size={ 100 } />
      <h2 className={ `${ titleFont.className } antialiased text-4xl mb-4` }>Algo falló catastróficamente</h2>
      <p className="font-semibold text-xl mb-8 text-slate-600">Lo sentimos, ocurrió un error inesperado a nivel global.</p>
      
      <div className="flex gap-4">
        <button
          className="btn-primary"
          onClick={() => reset()}
        >
          Intentar de nuevo
        </button>
        <Link href="/" className="btn-secondary">
          Regresar al inicio
        </Link>
      </div>
    </div>
  )
}
