import { getBrands } from '@/actions';
import { BrandsGrid } from './BrandsGrid';

interface Props {
  variant?: 'grid' | 'row';
}

export const BrandsGridAsync = async ({ variant = 'grid' }: Props) => {
  const brands = await getBrands();
  return <BrandsGrid brands={brands} variant={variant} />;
};
