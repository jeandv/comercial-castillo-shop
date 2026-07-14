'use client';
 
import { useEffect } from 'react';
import { titleFont } from '@/config/fonts';
import Link from 'next/link';
import { IoHardwareChipOutline } from 'react-icons/io5';
 
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Lanzado por Admin ErrorBoundary:', error)
  }, [error])
 
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full px-5 text-center">
      <IoHardwareChipOutline className="text-secondary opacity-50 mb-4" size={ 100 } />
      <h2 className={ `${ titleFont.className } antialiased text-4xl mb-4` }>Error Interno (Admin)</h2>
      <p className="font-semibold text-xl mb-8 text-slate-600">Lo sentimos, la tabla o vista administrativa no pudo cargar.</p>
      
      <div className="flex gap-4">
        <button
          className="btn-primary"
          onClick={() => reset()}
        >
          Recargar Panel
        </button>
        <Link href="/admin/orders" className="btn-secondary">
          Volver al Inicio Admin
        </Link>
      </div>
    </div>
  )
}
