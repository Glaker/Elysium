/**
 * Los datos de la marca que se muestran en la tienda: quiénes son, cómo se los
 * contacta y las preguntas de siempre. Salen de la tienda de Tiendanube de
 * Elysium (nuestro origen, preguntas frecuentes y contacto) y viven en un solo
 * lugar para que cambiar un teléfono no sea buscarlo en tres pantallas.
 */

export const CONTACTO = {
  whatsapp: '5492215689609',
  whatsappTexto: '+54 9 221 568-9609',
  instagram: 'elysium.cft',
  email: 'elysiumcft@gmail.com',
};

export const linkWhatsapp = (mensaje?: string) =>
  `https://wa.me/${CONTACTO.whatsapp}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`;

export const VALORES = [
  'Sustentabilidad',
  'Transparencia',
  'Respeto por la naturaleza',
  'Ciencia y comunidad',
];

export type Pregunta = { pregunta: string; respuesta: string };

export const PREGUNTAS: Pregunta[] = [
  {
    pregunta: '¿Qué ingredientes usan?',
    respuesta:
      'Ingredientes naturales de origen vegetal y mineral —aceite de almendras, cera de abeja, vitamina E, aceite de coco, betaína de coco, entre otros— elegidos con proveedores de calidad.',
  },
  {
    pregunta: '¿Tienen opciones veganas?',
    respuesta:
      'Sí, en toda la línea. Los únicos productos con un ingrediente de origen animal son los que llevan cera de abeja. Ninguno se prueba en animales.',
  },
  {
    pregunta: '¿Usan fragancias artificiales?',
    respuesta:
      'No. El aroma viene de aceites esenciales, que además suman a los beneficios de cada producto.',
  },
  {
    pregunta: '¿Sirven para pieles sensibles?',
    respuesta:
      'Están pensados para eso: no llevan derivados del petróleo ni químicos agresivos. Si tenés dudas con algún producto en particular, escribinos y te asesoramos.',
  },
  {
    pregunta: '¿Cuándo se ven los resultados?',
    respuesta:
      'Depende del producto. Los sérums van en la rutina facial diaria; con los shampoos sólidos los cambios se notan desde las 3 o 4 semanas de uso continuo. Los resultados son progresivos.',
  },
  {
    pregunta: '¿Cómo los conservo?',
    respuesta:
      'A temperatura ambiente, en un lugar oscuro y lejos del sol directo. Así mantienen sus propiedades por más tiempo.',
  },
  {
    pregunta: '¿Hacen envíos?',
    respuesta:
      'Sí, a todo el país. En general llegan entre 3 y 7 días hábiles desde que se acredita el pago, según el tipo de envío.',
  },
  {
    pregunta: '¿Puedo probar antes de comprar?',
    respuesta:
      'Sí: escribinos por WhatsApp o Instagram y coordinamos. También estamos en ferias y eventos.',
  },
];
