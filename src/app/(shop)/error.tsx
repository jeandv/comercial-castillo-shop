'use client';
 
import { useEffect } from 'react';
import { titleFont } from '@/config/fonts';
import Link from 'next/link';
import { IoCartOutline } from 'react-icons/io5';
 
export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Lanzado por Shop ErrorBoundary:', error)
  }, [error])
 
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full px-5 text-center">
      <IoCartOutline className="text-secondary opacity-50 mb-4" size={ 100 } />
      <h2 className={ `${ titleFont.className } antialiased text-4xl mb-4` }>Algo salió mal en la tienda</h2>
      <p className="font-semibold text-xl mb-8 text-slate-600">Lo sentimos, no pudimos cargar esta sección de productos.</p>
      
      <div className="flex gap-4">
        <button
          className="btn-primary"
          onClick={() => reset()}
        >
          Reintentar
        </button>
        <Link href="/" className="btn-secondary">
          Regresar a Inicio
        </Link>
      </div>
    </div>
  )
}
