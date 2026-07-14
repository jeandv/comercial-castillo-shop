import { auth } from '@/auth';
import { redirect } from 'next/navigation';


export default async function ShopLayout( { children }: {
  children: React.ReactNode;
} ) {


  const session = await auth();


  if ( session?.user?.id ) {
    redirect('/');
  }
  


  return (

    <main className="flex justify-center">
      <div className="w-full max-w-[440px] px-6 sm:px-10">

        { children }

      </div>
    </main>
  );
}
