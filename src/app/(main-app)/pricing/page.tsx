import { ArrowRight, Check, MessageCircle, Sparkles } from 'lucide-react';

const whatsappNumber = '528441207267';

const tiers = [
  {
    name: 'Plantilla',
    price: '$799',
    description: 'Elige una de nuestras plantillas y personalízala para celebrar tu evento.',
    features: [
      'Colores e imagen personalizables',
      'Hasta 150 invitados',
      'URL de la página personalizada',
      'Revisión de RSVP y confirmación de asistencia',
    ],
    note: 'Contáctanos para recibir los detalles de pago por transferencia.',
    message: 'Hola, me interesa el paquete de Plantilla para mi evento. ¿Me pueden compartir los detalles?',
    primary: true,
  },
  {
    name: 'Personalizado',
    price: '$1,499',
    description: 'Creamos contigo una invitación única, adaptada a la esencia de tu evento.',
    features: [
      'Todo lo incluido en el paquete Plantilla',
      'Diseño personalizado de tu invitación',
      'Soporte dedicado y URL personalizada',
      'Música de fondo y animaciones personalizadas',
      'Mapa interactivo y RSVP avanzado',
      'Corrección de errores y revisiones',
      'Cuenta regresiva para el evento',
    ],
    note: 'El costo puede variar según la personalización.',
    message: 'Hola, me interesa el paquete Personalizado para mi evento. ¿Me pueden compartir los detalles?',
    primary: false,
  },
];

function whatsappLink(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export default function PricingPage() {
  return (
    <div className="relative overflow-hidden bg-slate-50 py-16 dark:bg-gray-950 md:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-purple-300 opacity-20 blur-3xl dark:opacity-10" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-20 h-72 w-72 rounded-full bg-pink-300 opacity-20 blur-3xl dark:opacity-10" />

      <div className="container relative mx-auto px-4 md:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-semibold text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Una invitación para cada ocasión
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
            Elige el paquete <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">perfecto</span> para tu evento
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600 dark:text-gray-400">
            Desde una plantilla personalizable hasta un diseño hecho a tu medida. Elige la opción ideal para celebrar tus momentos especiales.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:mt-16 md:grid-cols-2">
          {tiers.map((tier) => (
            <article
              key={tier.name}
              className={`flex flex-col rounded-3xl p-7 shadow-xl shadow-indigo-950/5 sm:p-9 ${
                tier.primary
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white ring-1 ring-indigo-500'
                  : 'bg-white text-gray-900 ring-1 ring-gray-200 dark:bg-gray-900 dark:text-white dark:ring-gray-800'
              }`}
            >
              <h2 className="text-2xl font-bold">{tier.name}</h2>
              <p className={`mt-3 min-h-14 text-base leading-7 ${tier.primary ? 'text-indigo-100' : 'text-gray-600 dark:text-gray-300'}`}>
                {tier.description}
              </p>

              <p className="mt-8 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight">{tier.price}</span>
                <span className={`text-sm font-semibold ${tier.primary ? 'text-indigo-100' : 'text-gray-500 dark:text-gray-400'}`}>MXN</span>
              </p>
              <p className={`mt-3 text-sm leading-6 ${tier.primary ? 'text-indigo-100' : 'text-gray-500 dark:text-gray-400'}`}>
                {tier.note}
              </p>

              <div className={`mt-8 border-t pt-7 ${tier.primary ? 'border-white/20' : 'border-gray-100 dark:border-gray-800'}`}>
                <h3 className="text-sm font-semibold">Qué incluye</h3>
                <ul role="list" className={`mt-5 space-y-4 text-sm leading-6 ${tier.primary ? 'text-indigo-50' : 'text-gray-600 dark:text-gray-300'}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className={`mt-0.5 h-5 w-5 shrink-0 ${tier.primary ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`} aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-10">
                <a
                  href={whatsappLink(tier.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-center text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    tier.primary
                      ? 'bg-white text-indigo-700 hover:bg-indigo-50 focus-visible:outline-white'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600'
                  }`}
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Consultar por WhatsApp
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-12 text-center text-gray-600 dark:text-gray-400">
          ¿Tienes preguntas?{' '}
          <a
            href={whatsappLink('Hola, tengo una pregunta sobre sus invitaciones digitales.')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-4 hover:text-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Escríbenos por WhatsApp
          </a>
        </p>
      </div>
    </div>
  );
}
