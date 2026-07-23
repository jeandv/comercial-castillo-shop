import prisma from '../lib/prisma';
import { initialData } from './seed';
import { countries } from './seed-countries';
import { LEGAL_PAGES } from '../lib/legal/legal-pages';
import {
  DEFAULT_CONTACT_SETTINGS,
  SYSTEM_SETTING_KEYS,
} from '../lib/settings/system-settings';



async function main() {

  // 1. Borrar registros previos
  // await Promise.all( [

  await prisma.orderAddress.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();


  await prisma.userAddress.deleteMany();
  await prisma.user.deleteMany();
  await prisma.country.deleteMany();

  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  // ]);
  
  const { categories, products, users } = initialData;


  await prisma.user.createMany({
    data: users
  });

  await prisma.country.createMany({
    data: countries
  });



  //  Categorias
  // {
  //   name: 'Shirt'
  // }
  const categoriesData = categories.map( (name) => ({ name }));
  
  await prisma.category.createMany({
    data: categoriesData
  });

  
  const categoriesDB = await prisma.category.findMany();
  
  const categoriesMap = categoriesDB.reduce( (map: Record<string, string>, category: (typeof categoriesDB)[number]) => {
    map[ category.name.toLowerCase()] = category.id;
    return map;
  }, {} as Record<string, string>); //<string=shirt, string=categoryID>
  
  

  // Productos
  for (const product of products) {
    const { type, images, ...rest } = product;

    const dbProduct = await prisma.product.create({
      data: {
        ...rest,
        categoryId: categoriesMap[type]
      }
    });

    // Images
    const imagesData = images.map(image => ({
      url: image,
      productId: dbProduct.id
    }));

    await prisma.productImage.createMany({
      data: imagesData
    });
  }

  for (const page of LEGAL_PAGES) {
    await prisma.legalPage.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
      },
      create: {
        slug: page.slug,
        title: page.title,
        metaTitle: page.metaTitle,
        metaDescription: page.metaDescription,
        content: `<p>Contenido pendiente para ${page.title}.</p>`,
      },
    });
  }

  await prisma.systemSetting.upsert({
    where: { key: SYSTEM_SETTING_KEYS.contactEmail },
    update: {},
    create: {
      key: SYSTEM_SETTING_KEYS.contactEmail,
      value: DEFAULT_CONTACT_SETTINGS.contactEmail,
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: SYSTEM_SETTING_KEYS.contactWhatsappPhone },
    update: {},
    create: {
      key: SYSTEM_SETTING_KEYS.contactWhatsappPhone,
      value: DEFAULT_CONTACT_SETTINGS.contactWhatsappPhone,
    },
  });

  await prisma.systemSetting.upsert({
    where: { key: SYSTEM_SETTING_KEYS.contactWhatsappMessage },
    update: {},
    create: {
      key: SYSTEM_SETTING_KEYS.contactWhatsappMessage,
      value: DEFAULT_CONTACT_SETTINGS.contactWhatsappMessage,
    },
  });

  const faqCount = await prisma.faqCategory.count();
  if (faqCount === 0) {
    await prisma.faqCategory.create({
      data: {
        title: 'Tu compra paso a paso',
        order: 0,
        items: {
          create: [
            {
              question: 'Como puedo hacer una compra?',
              answer: '<p>Elige tus productos, agregalos al carrito y completa el checkout.</p>',
              order: 0,
            },
            {
              question: 'Como puedo contactar soporte?',
              answer: '<p>Puedes escribirnos desde la página de contacto o por WhatsApp.</p>',
              order: 1,
            },
          ],
        },
      },
    });
  }





  console.log( 'Seed ejecutado correctamente' );
}









( () => {

  if ( process.env.NODE_ENV === 'production' ) return;


  main();
} )();
