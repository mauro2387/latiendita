-- =============================================================
-- La Tiendita — Seed de descripciones SEO-friendly
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- Idempotente: se puede re-ejecutar sin efectos secundarios
-- =============================================================

UPDATE products SET description =
  'Nuestro jabón artesanal está elaborado a mano con ingredientes naturales seleccionados. Su fórmula suave limpia profundamente sin resecar la piel, dejándola suave y nutrida. Disponible en tres tamaños — chico, mediano y grande — para adaptarse a tus necesidades.'
WHERE slug = 'jabon-artesanal';

UPDATE products SET description =
  'Bálsamo labial natural hecho a mano en Uruguay. Fórmula nutritiva que hidrata y protege los labios durante todo el día con ingredientes de origen natural. Sin parabenos ni colorantes artificiales. Ideal para llevar en cartera y usarlo en cualquier momento.'
WHERE slug = 'balsamo-labial';

UPDATE products SET description =
  'Vela artesanal de cera de soja 100% natural elaborada en molde. La cera de soja quema más lento y limpio que las velas convencionales, liberando fragancias delicadas sin toxinas. Disponible en cuatro tamaños para ambientar cualquier rincón del hogar.'
WHERE slug = 'vela-soja-molde';

UPDATE products SET description =
  'Vela de número para cumpleaños, hecha a mano con cera natural. El detalle perfecto para decorar la torta o la mesa de celebración. Arden de forma uniforme y segura para que el momento más especial del año sea inolvidable.'
WHERE slug = 'vela-numero-cumpleanos';

UPDATE products SET description =
  'Vela de deseos para cumpleaños, artesanal y llena de intención. Perfecta para acompañar el momento más emotivo del festejo. Elaborada con materiales naturales para una llama limpia, segura y llena de significado.'
WHERE slug = 'vela-deseos-cumpleanos';

UPDATE products SET description =
  'Vela artesanal en vaso sencillo de vidrio, ideal para el hogar. La cera natural se consume de manera pareja, creando una atmósfera cálida y acogedora en cualquier ambiente. Perfecta para regalar o para darte un mimo a vos misma.'
WHERE slug = 'vela-vaso-sencillo';

UPDATE products SET description =
  'Vela caramelera con diseño circo, hecha a mano con amor y detalle artesanal. Ideal para decorar fiestas infantiles, baby showers o cualquier celebración especial. Su forma original y sus colores vibrantes la convierten en el centro de la mesa.'
WHERE slug = 'vela-caramelera-circo';

UPDATE products SET description =
  'Vela caramelera elegante de diseño sofisticado, elaborada artesanalmente con cera natural. El regalo perfecto para ocasiones especiales: cumpleaños, aniversarios o como detalle de decoración en el hogar. Cada unidad es única.'
WHERE slug = 'vela-caramelera-elegante';

UPDATE products SET description =
  'Vela de miel artesanal elaborada con cera natural y esencia de miel pura. Su fragancia suave y cálida crea una atmósfera relajante, perfecta para el baño, el dormitorio o cualquier espacio que quieras transformar en un lugar de descanso.'
WHERE slug = 'vela-miel';

UPDATE products SET description =
  'Sahumo herbal artesanal elaborado con hierbas naturales seleccionadas. Ideal para purificar ambientes, atraer energías positivas y crear momentos de calma y bienestar en tu hogar. Hecho a mano en Uruguay con plantas de primera calidad.'
WHERE slug = 'sahumo-herbal';

UPDATE products SET description =
  'Ambientador artesanal de larga duración para el hogar. Fragancia delicada y persistente que transforma cualquier espacio en un ambiente acogedor y agradable. Disponible en presentación chica y grande para adaptarse a cada ambiente.'
WHERE slug = 'ambientador';

UPDATE products SET description =
  'Box La Tiendita económica: una selección curada de nuestros productos artesanales a un precio accesible. Ideal como regalo para quienes aprecian lo natural y hecho a mano. Presentación cuidada, lista para entregar tal como la recibís.'
WHERE slug = 'box-economica';

UPDATE products SET description =
  'Box La Tiendita premium: una experiencia completa de aromaterapia y cosmética natural. Incluye una selección de nuestros mejores productos artesanales, presentados en un packaging elegante y cuidado. El regalo perfecto para ocasiones especiales.'
WHERE slug = 'box-premium';

UPDATE products SET description =
  'Armamos tu box con los productos artesanales que más te gusten. Vos elegís el contenido, nosotros lo presentamos con cariño. Escribinos por WhatsApp para coordinar los detalles y recibir un presupuesto personalizado a tu medida.'
WHERE slug = 'box-personalizada';
