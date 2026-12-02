import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckSquare,
  Clapperboard,
  Copy,
  ExternalLink,
  Flame,
  Layers,
  Loader2,
  Mic,
  Pencil,
  Send,
  Settings2,
  Sparkles,
  Square,
  TrendingUp,
  Wand2,
  X,
} from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase.js';
import {
  DEFAULT_AI_WEBHOOKS,
  loadCachedAiWebhooks,
  normalizeWebhookSettings,
  resolveWebhookUrl,
  saveCachedAiWebhooks,
} from '../../config/aiWebhooks.js';

const SPRING_TRANSITION = { type: 'spring', stiffness: 400, damping: 25 };

const STRATEGY_PILLARS = [
  'Alcance / Curiosidad',
  'Proceso / Autoridad',
  'Objeción / Confianza',
  'Venta / Oferta',
];

const PIECE_QUANTITIES = [8, 12, 16, 24];

const BRAND_DNA_CACHE_KEY = 'zenda_brands_dna_cache_v1';
const TRENDS_CACHE_KEY = 'zenda_trends_cache_v1';
const STRATEGIES_CACHE_KEY = 'zenda_strategies_cache_v1';

const INITIAL_BRANDS_DNA = [
  {
    id: 'victoriacakes',
    nombre: 'VictoriaCakes',
    nicho: 'Pastelería artesanal y tortas personalizables',
    publicoObjetivo:
      'Familias, anfitriones de eventos y empresas en Chimbote / Nuevo Chimbote que valoran calidad artesanal e impacto social.',
    ofertaEstrellaDelMes:
      'Tortas base personalizables (1/2kg, 1kg, eventos) y paquetes corporativos al por mayor.',
    tonoDeVoz: 'Cálido, elegante, humano y honesto.',
    palabrasClaveTendencia:
      'pasteleria artesanal, decoracion de tortas, emprendimiento femenino, tortas personalizadas',
    contexto:
      'Taller de pastelería artesanal en Chimbote/Nuevo Chimbote. Misión social: dar empleo digno a mujeres adultas.',
  },
  {
    id: 'dolciangel',
    nombre: 'Dolciangel',
    nicho: 'Pastelería y cafetería de postres al momento',
    publicoObjetivo:
      'Jóvenes, parejas y familias en Villa España y Buenos Aires (Nuevo Chimbote) buscando antojos y cafetería.',
    ofertaEstrellaDelMes:
      'Cheesecakes de vitrina, postres al momento y packs de campaña navideña.',
    tonoDeVoz: 'Cercano, dinámico, provocador y juvenil.',
    palabrasClaveTendencia:
      'cheesecake viral, postres chimbote, cafeteria aesthetic, antojos dulces, navidad',
    contexto:
      'Pastelería y cafetería con locales en Villa España y Buenos Aires (Nuevo Chimbote).',
  },
  {
    id: 'la_lanchita',
    nombre: 'La Lanchita',
    nicho: 'Cevichería y gastronomía marina',
    publicoObjetivo:
      'Comensales de Nuevo Chimbote, oficinas y familias que buscan comida marina fresca y contundente.',
    ofertaEstrellaDelMes:
      'Ceviche del día, dúos marinos contundentes y promociones de almuerzo familiar.',
    tonoDeVoz: 'Criollo, directo, sabroso y con chispa.',
    palabrasClaveTendencia:
      'cevicheria peruana, comida marina, almuerzo contundente, ceviche fresco',
    contexto:
      'Cevichería y comida marina en Nuevo Chimbote. Foco en frescura del día y ambiente familiar.',
  },
  {
    id: 'kings_barber',
    nombre: "King's Barber Shop",
    nicho: 'Barbería masculina y estilismo editorial',
    publicoObjetivo:
      'Hombres jóvenes y profesionales que buscan cortes de precisión, cambio de imagen y atención por cita.',
    ofertaEstrellaDelMes:
      'Corte de precisión + perfilado de barba + asesoría de imagen con reserva previa.',
    tonoDeVoz: 'Seguro, directo, masculino y sin rodeos.',
    palabrasClaveTendencia:
      'barberia editorial, skin fade perfecto, cambio de look hombre, asesoria corte masculino',
    contexto:
      'Barbería masculina enfocada en cortes de precisión, estética editorial masculina y reservas.',
  },
  {
    id: 'nachitos',
    nombre: 'Nachitos',
    nicho: 'Ropa infantil práctica y durable',
    publicoObjetivo:
      'Mamás y papás en Chimbote / Nuevo Chimbote que compran outfits por edad, comodidad y presupuesto.',
    ofertaEstrellaDelMes:
      'Outfits completos por edad y packs de campaña navideña listos para regalar.',
    tonoDeVoz: 'Práctico, empático con mamás/papás y comercial.',
    palabrasClaveTendencia:
      'ropa para ninos, outfits infantiles, regalos navidad ninos, ropa comoda ninos',
    contexto:
      'Tienda de ropa para niños en Chimbote/Nuevo Chimbote. Foco en edad/presupuesto y durabilidad.',
  },
  {
    id: 'wearezenda',
    nombre: 'WeareZenda',
    nicho: 'Agencia de marketing digital, contenido y automatización',
    publicoObjetivo:
      'Dueños de negocio y gerentes en Chimbote / Perú que quieren ventas predecibles y sistemas reales.',
    ofertaEstrellaDelMes:
      'Producción de Reels estratégicos + sistema web/CRM y automatización comercial.',
    tonoDeVoz: 'Dueño a dueño, autoridad, resultados reales.',
    palabrasClaveTendencia:
      'marketing para negocios locales, estrategia reels, automatizacion ventas, agencia peru',
    contexto:
      'Agencia de marketing digital, contenido estratégico y sistemas web/automatización en Chimbote.',
  },
];

function readJsonCache(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeJsonCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getPillarBadgeStyle(pillar) {
  switch (pillar) {
    case 'Alcance / Curiosidad':
      return 'border-sky-200 bg-sky-50 text-[#0066C5]';
    case 'Proceso / Autoridad':
      return 'border-slate-200 bg-slate-100 text-[#0F172A]';
    case 'Objeción / Confianza':
      return 'border-amber-200 bg-amber-50 text-amber-800';
    case 'Venta / Oferta':
      return 'border-emerald-200 bg-emerald-50 text-[#10B981]';
    default:
      return 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700';
  }
}

function buildDemoTrends(brand) {
  const keywords = String(brand?.palabrasClaveTendencia || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  const k1 = keywords[0] || brand?.nicho || 'tu negocio';
  const k2 = keywords[1] || 'detrás de cámaras';
  const k3 = keywords[2] || 'antes y después';
  const slug = encodeURIComponent(k1);

  return [
    {
      id: `tr-${Date.now()}-1`,
      gancho: `"La mayoría elige mal en ${k1} por esto que nadie te dice..."`,
      formato: 'POV / Error común (18–25s, 1 plano fijo + 2 insertos)',
      porQueFunciono:
        'Activa curiosidad inmediata con una verdad incómoda y retiene hasta el ejemplo visual.',
      referenciaUrl: `https://www.tiktok.com/search?q=${slug}`,
    },
    {
      id: `tr-${Date.now()}-2`,
      gancho: `"¿Cuánto cuesta realmente pedir ${k2} sin sorpresas?"`,
      formato: 'Desglose transparente con producto real en cámara',
      porQueFunciono:
        'Rompe la objeción de precio desde el segundo 1 y genera guardados y mensajes al DM.',
      referenciaUrl: `https://www.tiktok.com/search?q=${encodeURIComponent(k2)}`,
    },
    {
      id: `tr-${Date.now()}-3`,
      gancho: `"3 segundos antes vs el resultado final de ${brand?.nombre || 'hoy'}"`,
      formato: 'Transformación rápida en 3 planos con voz en cámara',
      porQueFunciono:
        'Contraste visual directo en 0–3s con prueba tangible de calidad.',
      referenciaUrl: `https://www.tiktok.com/search?q=${encodeURIComponent(k3)}`,
    },
    {
      id: `tr-${Date.now()}-4`,
      gancho: `"Lo que pasa detrás cuando preparas un pedido especial"`,
      formato: 'Mini-historia humana en taller/local con 1 solo micrófono',
      porQueFunciono:
        'Construye confianza y diferencia la marca de competidores genéricos.',
      referenciaUrl: `https://www.instagram.com/explore/tags/${slug.replace(/%20/g, '')}/`,
    },
    {
      id: `tr-${Date.now()}-5`,
      gancho: `"Si buscas ${brand?.ofertaEstrellaDelMes?.slice(0, 42) || 'esto'}, míralo antes de decidir"`,
      formato: 'Demostración directa + CTA claro a comentario/WhatsApp',
      porQueFunciono:
        'Convierte tráfico frío en prospectos calificados con un llamado a la acción simple.',
      referenciaUrl: `https://www.tiktok.com/search?q=${slug}`,
    },
  ];
}

function buildDemoStrategyIdeas(brand, trends, quantity, campaignFocus) {
  const focusNote = campaignFocus?.trim()
    ? `Campaña: ${campaignFocus.trim()}`
    : brand?.ofertaEstrellaDelMes || 'Oferta principal';
  const trendHooks = (trends || []).map((t) => t.gancho).filter(Boolean);

  const templatesByPillar = {
    'Alcance / Curiosidad': [
      {
        titulo: `El mito #1 sobre ${brand.nicho.toLowerCase()}`,
        gancho: `Casi nadie nota este detalle cuando busca ${brand.nicho.toLowerCase()}.`,
        angulo: trendHooks[0] || 'Curiosidad + contraste rápido en cámara',
      },
      {
        titulo: `3 señales de calidad real en ${brand.nombre}`,
        gancho: `Así distingues en 5 segundos un trabajo hecho con nivel real.`,
        angulo: 'Checklist visual filmado en el local',
      },
      {
        titulo: `Lo que NO te muestran de ${brand.nombre}`,
        gancho: `Te cuento el lado real detrás de cada pedido que entregamos.`,
        angulo: trendHooks[3] || 'Storytelling auténtico de equipo',
      },
    ],
    'Proceso / Autoridad': [
      {
        titulo: `Paso a paso real en cámara: ${brand.nombre}`,
        gancho: `Mira cómo convertimos un pedido normal en una experiencia memorable.`,
        angulo: 'Proceso real en 3 planos con 1 micrófono',
      },
      {
        titulo: `Por qué nuestro estándar tarda lo justo`,
        gancho: `No aceleramos este paso aunque haya cola, y esta es la razón.`,
        angulo: 'Criterio técnico explicado dueño a cliente',
      },
      {
        titulo: `Antes y después real sin filtros`,
        gancho: `De cero al resultado final en una sola toma continua.`,
        angulo: trendHooks[2] || 'Demostración de destreza en vivo',
      },
    ],
    'Objeción / Confianza': [
      {
        titulo: `¿Vale la pena el precio? Desglose honesto`,
        gancho: `Si alguna vez dudaste del precio en ${brand.nombre}, mira esto.`,
        angulo: trendHooks[1] || 'Transparencia de insumos y valor',
      },
      {
        titulo: `La duda más repetida por nuestros clientes`,
        gancho: `Todos nos preguntan esto por WhatsApp antes de separar.`,
        angulo: 'Respuesta directa en 3 planos cortos',
      },
      {
        titulo: `Cómo garantizamos entrega puntual y consistente`,
        gancho: `Esto hacemos cada mañana antes de abrir para no fallarte.`,
        angulo: 'Prueba de proceso operativo real',
      },
    ],
    'Venta / Oferta': [
      {
        titulo: `${focusNote}`,
        gancho: `Si estás planeando pedir este mes, esto te ahorra tiempo y dinero.`,
        angulo: trendHooks[4] || `Conversión directa para ${brand.nombre}`,
      },
      {
        titulo: `Combo / Paquete recomendado para decidir hoy`,
        gancho: `La opción más pedida por quienes vienen por primera vez.`,
        angulo: 'Presentación física del paquete + CTA directo',
      },
      {
        titulo: `Cupos y reservas abiertas esta semana`,
        gancho: `Esto es lo que incluye ${brand.ofertaEstrellaDelMes}`,
        angulo: 'Urgencia honesta + palabra clave al DM',
      },
    ],
  };

  const count = Math.max(4, Number(quantity) || 12);
  const ideas = [];
  for (let i = 0; i < count; i += 1) {
    const pillar = STRATEGY_PILLARS[i % STRATEGY_PILLARS.length];
    const pool = templatesByPillar[pillar];
    const tpl = pool[Math.floor(i / STRATEGY_PILLARS.length) % pool.length];
    const variantSuffix =
      i >= STRATEGY_PILLARS.length * pool.length ? ` · Enfoque ${i + 1}` : '';
    ideas.push({
      id: `idea-${Date.now()}-${i + 1}`,
      titulo: `${tpl.titulo}${variantSuffix}`,
      pilar: pillar,
      gancho: tpl.gancho,
      angulo: tpl.angulo,
      approved: false,
      script: null,
      sentToPipeline: false,
    });
  }
  return ideas;
}

function buildDemoScript(idea, brand, campaignFocus) {
  const bName = brand?.nombre || 'Zenda';
  const focus = campaignFocus?.trim() || brand?.ofertaEstrellaDelMes || 'nuestra propuesta';
  return {
    gancho: idea.gancho || `Esto es lo que tienes que ver hoy en ${bName}.`,
    planos: [
      {
        plano: 'Plano 1',
        indicacion: `Cámara en plano medio al protagonista con el producto/local de ${bName} de fondo (1 micrófono de solapa): "${idea.gancho}"`,
      },
      {
        plano: 'Plano 2',
        indicacion: `Corte directo mostrando detalle real en acción (manos trabajando o entrega en vivo mientras la misma voz continúa): "Aquí cuidamos cada detalle para ${focus.toLowerCase()} sin atajos, usando nuestra línea de ${brand?.tonoDeVoz || 'calidad directa'}."`,
      },
      {
        plano: 'Plano 3',
        indicacion: `Vuelta a cámara o resultado final listo frente al lente: "Por eso quienes prueban ${bName} vuelven y recomiendan. Lo ves tal cual llega a tus manos."`,
      },
    ],
    cta: `Escríbenos "${bName.split(' ')[0].toUpperCase()}" por mensaje o visítanos hoy para separar tu pedido.`,
    generatedAt: new Date().toISOString(),
  };
}

function normalizeTrendItem(item, index) {
  if (!item || typeof item !== 'object') return null;
  return {
    id: item.id || `tr-${Date.now()}-${index}`,
    gancho: String(item.gancho || item.hook || item.title || 'Gancho viral detectado').trim(),
    formato: String(item.formato || item.format || 'Video vertical corto').trim(),
    porQueFunciono: String(
      item.porQueFunciono || item.why || item.razon || item.analysis || 'Alta retención en los primeros 3 segundos.',
    ).trim(),
    referenciaUrl: String(item.referenciaUrl || item.url || item.link || '').trim(),
  };
}

function normalizeStrategyIdea(item, index) {
  if (!item || typeof item !== 'object') return null;
  const rawPilar = String(item.pilar || item.pillar || '').trim();
  const matchedPilar =
    STRATEGY_PILLARS.find((p) => p.toLowerCase() === rawPilar.toLowerCase()) ||
    STRATEGY_PILLARS[index % STRATEGY_PILLARS.length];
  return {
    id: item.id || `idea-${Date.now()}-${index}`,
    titulo: String(item.titulo || item.title || `Idea ${index + 1}`).trim(),
    pilar: matchedPilar,
    gancho: String(item.gancho || item.hook || '').trim(),
    angulo: String(item.angulo || item.angle || item.tendencia || '').trim(),
    approved: Boolean(item.approved),
    script: item.script || null,
    sentToPipeline: Boolean(item.sentToPipeline),
  };
}

function normalizeScriptObject(raw) {
  const src = raw?.script && typeof raw.script === 'object' ? raw.script : raw;
  if (!src || typeof src !== 'object') return null;
  const rawPlanos = Array.isArray(src.planos || src.shots || src.desarrollo)
    ? src.planos || src.shots || src.desarrollo
    : [];
  const planos = rawPlanos.map((pl, idx) => {
    if (typeof pl === 'string') {
      return { plano: `Plano ${idx + 1}`, indicacion: pl.trim() };
    }
    return {
      plano: String(pl?.plano || pl?.shot || `Plano ${idx + 1}`).trim(),
      indicacion: String(pl?.indicacion || pl?.text || pl?.descripcion || pl?.action || '').trim(),
    };
  });
  return {
    gancho: String(src.gancho || src.hook || '').trim(),
    planos,
    cta: String(src.cta || src.llamadoALaAccion || '').trim(),
    generatedAt: src.generatedAt || new Date().toISOString(),
  };
}

export default function AiStrategistModule({
  activeOperator = 'Kevin',
  showToast,
  awardOperatorXp,
  onSendScriptToPipeline,
}) {
  // 1. Banco de ADN de Marca (zenda_brands_dna)
  const [brandsDna, setBrandsDna] = useState(() => {
    const cached = readJsonCache(BRAND_DNA_CACHE_KEY, null);
    return Array.isArray(cached) && cached.length > 0 ? cached : INITIAL_BRANDS_DNA;
  });
  const [selectedBrandId, setSelectedBrandId] = useState('victoriacakes');
  const [dnaModalOpen, setDnaModalOpen] = useState(false);
  const [dnaDraft, setDnaDraft] = useState(null);
  const dnaSeededRef = useRef(false);

  // 2. Webhooks n8n (zenda_settings/ai_webhooks) + Modo Demo
  const [webhookSettings, setWebhookSettings] = useState(() => loadCachedAiWebhooks());
  const [webhookModalOpen, setWebhookModalOpen] = useState(false);
  const [webhookDraft, setWebhookDraft] = useState(() => loadCachedAiWebhooks());
  const [demoMode, setDemoMode] = useState(false);

  // 3. Tendencias (zenda_trends/{brandId})
  const [trendsByBrand, setTrendsByBrand] = useState(() => readJsonCache(TRENDS_CACHE_KEY, {}));
  const [loadingTrends, setLoadingTrends] = useState(false);

  // 4. Estrategia Mensual + Guiones (zenda_strategies/{brandId})
  const [strategiesByBrand, setStrategiesByBrand] = useState(() =>
    readJsonCache(STRATEGIES_CACHE_KEY, {}),
  );
  const [pieceQuantity, setPieceQuantity] = useState(12);
  const [campaignFocus, setCampaignFocus] = useState('');
  const [pillarFilter, setPillarFilter] = useState('all');
  const [loadingStrategy, setLoadingStrategy] = useState(false);
  const [generatingScriptIds, setGeneratingScriptIds] = useState({});
  const [batchGeneratingScripts, setBatchGeneratingScripts] = useState(false);
  const [sendingPipelineIds, setSendingPipelineIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  // Subscripciones en tiempo real a Firestore
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return undefined;

    let unsubBrands = () => {};
    let unsubSettings = () => {};
    let unsubTrends = () => {};
    let unsubStrategies = () => {};
    let cancelled = false;

    const attach = async () => {
      try {
        const {
          collection,
          doc,
          onSnapshot,
          setDoc,
          serverTimestamp,
        } = await import('firebase/firestore');

        if (cancelled) return;

        // 1. zenda_brands_dna
        unsubBrands = onSnapshot(collection(db, 'zenda_brands_dna'), async (snap) => {
          if (snap.empty) {
            if (!dnaSeededRef.current) {
              dnaSeededRef.current = true;
              try {
                await Promise.all(
                  INITIAL_BRANDS_DNA.map((b) =>
                    setDoc(
                      doc(db, 'zenda_brands_dna', b.id),
                      { ...b, updatedAt: serverTimestamp() },
                      { merge: true },
                    ),
                  ),
                );
              } catch (seedErr) {
                console.warn('[Firestore] Seed zenda_brands_dna falló:', seedErr);
              }
            }
            return;
          }
          const byId = {};
          snap.docs.forEach((d) => {
            byId[d.id] = { id: d.id, ...d.data() };
          });
          const mergedOrder = INITIAL_BRANDS_DNA.map((base) =>
            byId[base.id] ? { ...base, ...byId[base.id] } : base,
          );
          Object.keys(byId).forEach((k) => {
            if (!mergedOrder.some((m) => m.id === k)) {
              mergedOrder.push(byId[k]);
            }
          });
          setBrandsDna(mergedOrder);
          writeJsonCache(BRAND_DNA_CACHE_KEY, mergedOrder);
        });

        // 2. zenda_settings/ai_webhooks
        unsubSettings = onSnapshot(doc(db, 'zenda_settings', 'ai_webhooks'), (snap) => {
          if (snap.exists()) {
            const norm = normalizeWebhookSettings(snap.data());
            setWebhookSettings(norm);
            saveCachedAiWebhooks(norm);
          }
        });

        // 3. zenda_trends
        unsubTrends = onSnapshot(collection(db, 'zenda_trends'), (snap) => {
          const map = {};
          snap.docs.forEach((d) => {
            map[d.id] = { id: d.id, ...d.data() };
          });
          if (Object.keys(map).length > 0) {
            setTrendsByBrand((prev) => {
              const next = { ...prev, ...map };
              writeJsonCache(TRENDS_CACHE_KEY, next);
              return next;
            });
          }
        });

        // 4. zenda_strategies
        unsubStrategies = onSnapshot(collection(db, 'zenda_strategies'), (snap) => {
          const map = {};
          snap.docs.forEach((d) => {
            map[d.id] = { id: d.id, ...d.data() };
          });
          if (Object.keys(map).length > 0) {
            setStrategiesByBrand((prev) => {
              const next = { ...prev, ...map };
              writeJsonCache(STRATEGIES_CACHE_KEY, next);
              return next;
            });
          }
        });
      } catch (err) {
        console.warn('[Firestore] Error conectando Estratega IA:', err);
      }
    };

    attach();
    return () => {
      cancelled = true;
      unsubBrands();
      unsubSettings();
      unsubTrends();
      unsubStrategies();
    };
  }, []);

  const activeBrand = useMemo(
    () => brandsDna.find((b) => b.id === selectedBrandId) || brandsDna[0] || INITIAL_BRANDS_DNA[0],
    [brandsDna, selectedBrandId],
  );

  const activeTrendsDoc = useMemo(
    () => trendsByBrand[activeBrand.id] || {},
    [trendsByBrand, activeBrand.id],
  );
  const activeTrends = useMemo(
    () => (Array.isArray(activeTrendsDoc.trends) ? activeTrendsDoc.trends : []),
    [activeTrendsDoc],
  );

  const activeStrategyDoc = useMemo(
    () => strategiesByBrand[activeBrand.id] || {},
    [strategiesByBrand, activeBrand.id],
  );
  const activeIdeas = useMemo(
    () => (Array.isArray(activeStrategyDoc.ideas) ? activeStrategyDoc.ideas : []),
    [activeStrategyDoc],
  );

  const approvedIdeas = useMemo(
    () => activeIdeas.filter((it) => Boolean(it.approved)),
    [activeIdeas],
  );

  const filteredIdeas = useMemo(() => {
    if (pillarFilter === 'all') return activeIdeas;
    return activeIdeas.filter((it) => it.pilar === pillarFilter);
  }, [activeIdeas, pillarFilter]);

  const trendsUrl = resolveWebhookUrl(webhookSettings, 'trendsWebhook');
  const strategyUrl = resolveWebhookUrl(webhookSettings, 'strategyWebhook');
  const scriptUrl = resolveWebhookUrl(webhookSettings, 'scriptWebhook');
  const hasAnyWebhookConfigured = Boolean(trendsUrl || strategyUrl || scriptUrl);

  const persistBrandDna = async (updatedBrand) => {
    const nextList = brandsDna.map((b) => (b.id === updatedBrand.id ? updatedBrand : b));
    setBrandsDna(nextList);
    writeJsonCache(BRAND_DNA_CACHE_KEY, nextList);

    if (isFirebaseConfigured && db) {
      try {
        const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
        await setDoc(
          doc(db, 'zenda_brands_dna', updatedBrand.id),
          { ...updatedBrand, updatedAt: serverTimestamp() },
          { merge: true },
        );
      } catch (err) {
        console.warn('[Firestore] Error guardando ADN:', err);
      }
    }
  };

  const persistTrendsForBrand = async (brandId, trendsArr, source = 'n8n') => {
    const payload = {
      brandId,
      trends: trendsArr.slice(0, 8),
      source,
      updatedAtIso: new Date().toISOString(),
    };
    setTrendsByBrand((prev) => {
      const next = { ...prev, [brandId]: payload };
      writeJsonCache(TRENDS_CACHE_KEY, next);
      return next;
    });
    if (isFirebaseConfigured && db) {
      try {
        const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
        await setDoc(
          doc(db, 'zenda_trends', brandId),
          { ...payload, updatedAt: serverTimestamp() },
          { merge: true },
        );
      } catch (err) {
        console.warn('[Firestore] Error guardando tendencias:', err);
      }
    }
  };

  const persistStrategyForBrand = async (brandId, nextFields) => {
    const current = strategiesByBrand[brandId] || {};
    const merged = {
      ...current,
      brandId,
      ...nextFields,
      updatedAtIso: new Date().toISOString(),
    };
    setStrategiesByBrand((prev) => {
      const next = { ...prev, [brandId]: merged };
      writeJsonCache(STRATEGIES_CACHE_KEY, next);
      return next;
    });
    if (isFirebaseConfigured && db) {
      try {
        const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
        await setDoc(
          doc(db, 'zenda_strategies', brandId),
          { ...merged, updatedAt: serverTimestamp() },
          { merge: true },
        );
      } catch (err) {
        console.warn('[Firestore] Error guardando estrategia:', err);
      }
    }
  };

  const handleSaveWebhooks = async (e) => {
    e.preventDefault();
    const cleaned = normalizeWebhookSettings(webhookDraft);
    setWebhookSettings(cleaned);
    saveCachedAiWebhooks(cleaned);
    setWebhookModalOpen(false);
    if (cleaned.trendsWebhook || cleaned.strategyWebhook || cleaned.scriptWebhook) {
      setDemoMode(false);
    }
    if (isFirebaseConfigured && db) {
      try {
        const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
        await setDoc(
          doc(db, 'zenda_settings', 'ai_webhooks'),
          { ...cleaned, updatedAt: serverTimestamp() },
          { merge: true },
        );
      } catch (err) {
        console.warn('[Firestore] Error guardando ai_webhooks:', err);
      }
    }
    showToast?.('Webhooks n8n guardados ✓');
  };

  const handleSaveDnaModal = async (e) => {
    e.preventDefault();
    if (!dnaDraft) return;
    await persistBrandDna({
      ...activeBrand,
      ...dnaDraft,
    });
    setDnaModalOpen(false);
    showToast?.(`ADN de ${dnaDraft.nombre || activeBrand.nombre} actualizado ✓`);
  };

  // Acción 2: Actualizar Tendencias
  const handleFetchTrends = async (forceDemo = false) => {
    const useDemo = forceDemo || demoMode;
    if (!trendsUrl && !useDemo) {
      showToast?.('Configura VITE_N8N_TRENDS_WEBHOOK o activa Modo Demo');
      return;
    }

    setLoadingTrends(true);
    try {
      if (useDemo || !trendsUrl) {
        await new Promise((r) => setTimeout(r, 450));
        const demoTrends = buildDemoTrends(activeBrand);
        await persistTrendsForBrand(activeBrand.id, demoTrends, 'demo');
        showToast?.(`Radar actualizado en Modo Demo (${demoTrends.length} tendencias)`);
        return;
      }

      const res = await fetch(trendsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandId: activeBrand.id,
          nombre: activeBrand.nombre,
          nicho: activeBrand.nicho,
          palabrasClaveTendencia: activeBrand.palabrasClaveTendencia,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      const rawList = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.trends)
        ? raw.trends
        : Array.isArray(raw?.data)
        ? raw.data
        : [];
      const normalized = rawList.map(normalizeTrendItem).filter(Boolean).slice(0, 8);
      if (normalized.length === 0) {
        throw new Error('n8n no devolvió tendencias en el formato esperado');
      }
      await persistTrendsForBrand(activeBrand.id, normalized, 'n8n');
      showToast?.(`${normalized.length} tendencias actualizadas desde n8n ✓`);
    } catch (err) {
      console.warn('[Radar Tendencias Error]:', err);
      showToast?.(`Error n8n Tendencias: ${err.message}`);
    } finally {
      setLoadingTrends(false);
    }
  };

  // Acción 3: Generar Estrategia Mensual
  const handleGenerateStrategy = async (forceDemo = false) => {
    const useDemo = forceDemo || demoMode;
    if (!strategyUrl && !useDemo) {
      showToast?.('Configura VITE_N8N_STRATEGY_WEBHOOK o activa Modo Demo');
      return;
    }

    setLoadingStrategy(true);
    try {
      if (useDemo || !strategyUrl) {
        await new Promise((r) => setTimeout(r, 550));
        const demoIdeas = buildDemoStrategyIdeas(
          activeBrand,
          activeTrends,
          pieceQuantity,
          campaignFocus,
        );
        await persistStrategyForBrand(activeBrand.id, {
          quantity: pieceQuantity,
          campaignFocus: campaignFocus.trim(),
          ideas: demoIdeas,
          source: 'demo',
        });
        showToast?.(`Estrategia de ${demoIdeas.length} Reels lista (Modo Demo)`);
        return;
      }

      const res = await fetch(strategyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandId: activeBrand.id,
          dna: activeBrand,
          trends: activeTrends,
          quantity: pieceQuantity,
          campaignFocus: campaignFocus.trim(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      const rawIdeas = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.ideas)
        ? raw.ideas
        : Array.isArray(raw?.strategy)
        ? raw.strategy
        : Array.isArray(raw?.data)
        ? raw.data
        : [];
      const normalized = rawIdeas.map(normalizeStrategyIdea).filter(Boolean);
      if (normalized.length === 0) {
        throw new Error('n8n no devolvió ideas estratégicas');
      }
      await persistStrategyForBrand(activeBrand.id, {
        quantity: pieceQuantity,
        campaignFocus: campaignFocus.trim(),
        ideas: normalized,
        source: 'n8n',
      });
      showToast?.(`Estrategia mensual generada (${normalized.length} ideas) ✓`);
    } catch (err) {
      console.warn('[Generar Estrategia Error]:', err);
      showToast?.(`Error n8n Estrategia: ${err.message}`);
    } finally {
      setLoadingStrategy(false);
    }
  };

  const handleToggleApproveIdea = async (ideaId) => {
    const nextIdeas = activeIdeas.map((it) =>
      it.id === ideaId ? { ...it, approved: !it.approved } : it,
    );
    await persistStrategyForBrand(activeBrand.id, { ideas: nextIdeas });
  };

  // Acción 4: Generar Guion individual o por lote (solo ideas aprobadas)
  const generateSingleScript = async (idea, useDemoOverride = false) => {
    const useDemo = useDemoOverride || demoMode;
    if (!scriptUrl && !useDemo) {
      showToast?.('Configura VITE_N8N_SCRIPT_WEBHOOK o activa Modo Demo');
      return null;
    }

    if (useDemo || !scriptUrl) {
      await new Promise((r) => setTimeout(r, 350));
      return buildDemoScript(idea, activeBrand, activeStrategyDoc.campaignFocus || campaignFocus);
    }

    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brandId: activeBrand.id,
        dna: activeBrand,
        idea,
        campaignFocus: activeStrategyDoc.campaignFocus || campaignFocus,
        constraints: {
          singleMic: true,
          shotByShot: true,
          noEditingFluff: true,
        },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const parsed = normalizeScriptObject(raw);
    if (!parsed || (!parsed.gancho && parsed.planos.length === 0)) {
      throw new Error('Respuesta de guion inválida desde n8n');
    }
    return parsed;
  };

  const handleGenerateScriptForIdea = async (idea, forceDemo = false) => {
    setGeneratingScriptIds((prev) => ({ ...prev, [idea.id]: true }));
    try {
      const scriptObj = await generateSingleScript(idea, forceDemo);
      if (!scriptObj) return;
      const nextIdeas = activeIdeas.map((it) =>
        it.id === idea.id ? { ...it, script: scriptObj } : it,
      );
      await persistStrategyForBrand(activeBrand.id, { ideas: nextIdeas });
      showToast?.(`Guion listo: ${idea.titulo}`);
    } catch (err) {
      console.warn('[Generar Guion Error]:', err);
      showToast?.(`Error n8n Guion: ${err.message}`);
    } finally {
      setGeneratingScriptIds((prev) => ({ ...prev, [idea.id]: false }));
    }
  };

  const handleGenerateAllApprovedScripts = async (forceDemo = false) => {
    const pending = approvedIdeas.filter((it) => !it.script);
    const targets = pending.length > 0 ? pending : approvedIdeas;
    if (targets.length === 0) {
      showToast?.('Aprueba al menos 1 idea primero');
      return;
    }
    const useDemo = forceDemo || demoMode;
    if (!scriptUrl && !useDemo) {
      showToast?.('Configura VITE_N8N_SCRIPT_WEBHOOK o activa Modo Demo');
      return;
    }

    setBatchGeneratingScripts(true);
    try {
      let updatedIdeas = [...activeIdeas];
      for (const idea of targets) {
        setGeneratingScriptIds((prev) => ({ ...prev, [idea.id]: true }));
        try {
          const scriptObj = await generateSingleScript(idea, useDemo);
          if (scriptObj) {
            updatedIdeas = updatedIdeas.map((it) =>
              it.id === idea.id ? { ...it, script: scriptObj } : it,
            );
          }
        } finally {
          setGeneratingScriptIds((prev) => ({ ...prev, [idea.id]: false }));
        }
      }
      await persistStrategyForBrand(activeBrand.id, { ideas: updatedIdeas });
      showToast?.(`${targets.length} guion(es) listos para rodar ✓`);
    } catch (err) {
      showToast?.(`Error generando guiones: ${err.message}`);
    } finally {
      setBatchGeneratingScripts(false);
    }
  };

  const handleCopyScript = async (idea) => {
    if (!idea?.script) return;
    const { gancho, planos, cta } = idea.script;
    const lines = [
      `🎬 *${activeBrand.nombre}* — ${idea.titulo}`,
      `📌 Pilar: ${idea.pilar}`,
      '',
      `🔥 *GANCHO (0-3s):*`,
      gancho,
      '',
      `🎥 *DESARROLLO POR PLANOS (1 solo micro):*`,
      ...(planos || []).map((pl) => `• *${pl.plano}:* ${pl.indicacion}`),
      '',
      `📣 *CTA:*`,
      cta,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedId(idea.id);
      setTimeout(() => setCopiedId((cur) => (cur === idea.id ? null : cur)), 1800);
      showToast?.('Guion copiado para rodaje / WhatsApp ✓');
    } catch {
      showToast?.('No se pudo copiar al portapapeles');
    }
  };

  const handleSendToPipeline = async (idea) => {
    if (!idea?.script || sendingPipelineIds[idea.id]) return;
    setSendingPipelineIds((prev) => ({ ...prev, [idea.id]: true }));
    try {
      const scriptTextFormatted = [
        `GANCHO (0-3s): ${idea.script.gancho}`,
        ...(idea.script.planos || []).map((p) => `${p.plano}: ${p.indicacion}`),
        `CTA: ${idea.script.cta}`,
      ].join('\n');

      if (onSendScriptToPipeline) {
        await onSendScriptToPipeline({
          client: activeBrand.nombre,
          title: idea.titulo,
          stage: 'Guion listo',
          assignee: activeOperator,
          scriptText: scriptTextFormatted,
          pillar: idea.pilar,
        });
      }

      const nextIdeas = activeIdeas.map((it) =>
        it.id === idea.id ? { ...it, sentToPipeline: true } : it,
      );
      await persistStrategyForBrand(activeBrand.id, { ideas: nextIdeas });

      awardOperatorXp?.({
        player: activeOperator,
        amount: 15,
        action: `Guion IA → Pipeline (${activeBrand.nombre}): ${idea.titulo}`,
        category: 'Estratega IA',
        historyType: 'quest',
      });
    } catch (err) {
      console.warn('[Enviar a Pipeline Error]:', err);
      showToast?.('Error al enviar al Pipeline');
    } finally {
      setSendingPipelineIds((prev) => ({ ...prev, [idea.id]: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* ================================================================== */}
      {/* 1. CABECERA, SELECTOR DE MARCA (6 MARCAS) & BANCO ADN DE MARCA      */}
      {/* ================================================================== */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#0066C5]" />
              <h2 className="text-lg font-bold text-[#0F172A]">
                Estratega IA & Fábrica de Guiones
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Estrategia mensual, tendencias y guiones listos para rodar con 1 solo micrófono ·{' '}
              <span className="font-mono font-bold text-[#0066C5]">+15 XP 🔥</span> por cada guion enviado al Pipeline ({activeOperator}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoMode((prev) => !prev)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-xs font-semibold transition-colors ${
                demoMode
                  ? 'border-[#0066C5] bg-[#0066C5]/10 text-[#0066C5]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-600 hover:text-[#0F172A]'
              }`}
              title="Permite simular respuestas de n8n mientras configuras los webhooks"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span>{demoMode ? 'Modo Demo: ON' : 'Modo Demo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setWebhookDraft(webhookSettings);
                setWebhookModalOpen(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 font-mono text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#0066C5] hover:text-[#0066C5]"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>Configurar Webhooks n8n</span>
            </button>
          </div>
        </div>

        {/* Selector horizontal de las 6 marcas reales */}
        <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {brandsDna.map((brand) => {
            const isSel = brand.id === activeBrand.id;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => setSelectedBrandId(brand.id)}
                className={`min-h-[42px] shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                  isSel
                    ? 'border-[#0066C5] bg-[#0066C5] text-white shadow-xs'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0066C5]/50'
                }`}
              >
                {brand.nombre}
              </button>
            );
          })}
        </div>

        {/* Ficha resumida del ADN activo + botón Editar ADN */}
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#0F172A]">{activeBrand.nombre}</span>
              <span className="rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0066C5]">
                {activeBrand.nicho}
              </span>
            </div>
            <p className="text-slate-600">
              <span className="font-semibold text-[#0F172A]">Oferta estrella:</span>{' '}
              {activeBrand.ofertaEstrellaDelMes}
            </p>
            <p className="text-slate-600">
              <span className="font-semibold text-[#0F172A]">Tono:</span> {activeBrand.tonoDeVoz} ·{' '}
              <span className="font-semibold text-[#0F172A]">Keywords:</span>{' '}
              <span className="font-mono text-[11px] text-slate-500">
                {activeBrand.palabrasClaveTendencia}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDnaDraft({ ...activeBrand });
              setDnaModalOpen(true);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 font-mono text-xs font-bold text-[#0F172A] transition-colors hover:border-[#0066C5] hover:text-[#0066C5]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Editar ADN</span>
          </button>
        </div>

        {/* Aviso limpio cuando faltan URLs de n8n */}
        {!hasAnyWebhookConfigured && !demoMode && (
          <div className="mt-3 flex flex-col gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <span>
              <strong>Webhooks n8n aún sin configurar:</strong> pega tus URLs en{' '}
              <em>Configurar Webhooks n8n</em> o activa el <strong>Modo Demo</strong> para probar el flujo completo hoy.
            </span>
            <button
              type="button"
              onClick={() => setDemoMode(true)}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-lg bg-[#0F172A] px-3 py-1.5 font-mono text-[11px] font-bold text-white"
            >
              Activar Modo Demo
            </button>
          </div>
        )}
      </section>

      {/* ================================================================== */}
      {/* 2. RADAR DE TENDENCIAS EN TIEMPO REAL (N8N + APIFY)                */}
      {/* ================================================================== */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#0066C5]" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                Radar de Tendencias (TikTok & Reels)
              </h3>
              {activeTrends.length > 0 && (
                <span className="rounded-full bg-[#0066C5]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0066C5]">
                  {activeTrends.length} detectadas
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Guardado por marca en <code className="font-semibold text-slate-700">zenda_trends/{activeBrand.id}</code>.
            </p>
          </div>

          <button
            type="button"
            disabled={loadingTrends}
            onClick={() => handleFetchTrends(false)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 font-mono text-xs font-bold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-60"
          >
            {loadingTrends ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Flame className="h-4 w-4 text-amber-400" />
            )}
            <span>Actualizar Tendencias Ahora</span>
          </button>
        </div>

        {activeTrends.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center text-xs text-slate-500">
            Aún no hay tendencias guardadas para <strong>{activeBrand.nombre}</strong>. Pulsa{' '}
            <strong>&ldquo;Actualizar Tendencias Ahora&rdquo;</strong>{' '}
            {!trendsUrl && !demoMode ? 'tras configurar tu webhook o activar Modo Demo.' : 'para escanear el nicho.'}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {activeTrends.map((tr) => (
              <div
                key={tr.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-bold leading-snug text-[#0F172A]">{tr.gancho}</p>
                  <p className="font-mono text-[10px] font-semibold text-[#0066C5]">
                    {tr.formato}
                  </p>
                  <p className="text-[11px] leading-relaxed text-slate-600">{tr.porQueFunciono}</p>
                </div>

                {tr.referenciaUrl && (
                  <a
                    href={tr.referenciaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#0066C5] hover:underline"
                  >
                    <span>Ver referencia</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================================================================== */}
      {/* 3. GENERADOR DE ESTRATEGIA MENSUAL + APROBACIÓN (zenda_strategies) */}
      {/* ================================================================== */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#0066C5]" />
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Generador de Estrategia Mensual
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Combina el ADN de {activeBrand.nombre} + Radar de Tendencias para proponer ideas por pilar.
              </p>
            </div>

            {activeIdeas.length > 0 && (
              <span className="self-start rounded-full bg-[#10B981]/10 px-3 py-1 font-mono text-xs font-bold text-[#10B981]">
                {approvedIdeas.length}/{activeIdeas.length} aprobadas
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-3">
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Cantidad de piezas
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {PIECE_QUANTITIES.map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setPieceQuantity(qty)}
                    className={`min-h-[42px] rounded-xl border font-mono text-xs font-bold transition-colors ${
                      pieceQuantity === qty
                        ? 'border-[#0066C5] bg-[#0066C5] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0066C5]'
                    }`}
                  >
                    {qty}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Foco o campaña especial del mes (Opcional)
              </label>
              <input
                type="text"
                value={campaignFocus}
                onChange={(e) => setCampaignFocus(e.target.value)}
                placeholder="Ej. Campaña Navidad y pedidos al por mayor..."
                className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs text-[#0F172A] placeholder-slate-400 outline-none focus:border-[#0066C5] focus:bg-white"
              />
            </div>

            <div className="lg:col-span-3">
              <button
                type="button"
                disabled={loadingStrategy}
                onClick={() => handleGenerateStrategy(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0066C5] px-4 py-2 font-mono text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0052A3] disabled:opacity-60"
              >
                {loadingStrategy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>Generar Estrategia Mensual</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filtros por Pilar */}
        {activeIdeas.length > 0 && (
          <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
            {[
              { id: 'all', label: `Todos los pilares (${activeIdeas.length})` },
              ...STRATEGY_PILLARS.map((p) => ({
                id: p,
                label: `${p} (${activeIdeas.filter((it) => it.pilar === p).length})`,
              })),
            ].map((chip) => (
              <button
                key={`pilar-${chip.id}`}
                type="button"
                onClick={() => setPillarFilter(chip.id)}
                className={`min-h-[38px] shrink-0 rounded-xl px-3 py-1.5 font-mono text-[11px] transition-colors ${
                  pillarFilter === chip.id
                    ? 'bg-[#0F172A] font-bold text-white'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] font-medium text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {/* Tarjetas de Ideas Propuestas */}
        {activeIdeas.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
            Elige la cantidad de Reels (8, 12, 16 o 24) y pulsa{' '}
            <strong>&ldquo;Generar Estrategia Mensual&rdquo;</strong> para planificar el mes de{' '}
            <strong>{activeBrand.nombre}</strong>.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                  idea.approved
                    ? 'border-[#0066C5]/40 bg-[#0066C5]/[0.03]'
                    : 'border-[#E2E8F0] bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getPillarBadgeStyle(
                        idea.pilar,
                      )}`}
                    >
                      {idea.pilar}
                    </span>
                    {idea.sentToPipeline && (
                      <span className="rounded-full bg-[#10B981]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#10B981]">
                        ✓ En Pipeline
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold leading-snug text-[#0F172A]">{idea.titulo}</h4>

                  <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A]">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0066C5]">
                      Gancho 0-3s:{' '}
                    </span>
                    {idea.gancho}
                  </p>

                  {idea.angulo && (
                    <p className="text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">Ángulo / Tendencia:</span>{' '}
                      {idea.angulo}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleToggleApproveIdea(idea.id)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                      idea.approved
                        ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-600 hover:border-[#0066C5] hover:text-[#0066C5]'
                    }`}
                  >
                    {idea.approved ? (
                      <CheckSquare className="h-4 w-4 text-[#10B981]" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400" />
                    )}
                    <span>{idea.approved ? 'Idea Aprobada' : 'Aprobar Idea'}</span>
                  </button>

                  {idea.approved && (
                    <button
                      type="button"
                      disabled={Boolean(generatingScriptIds[idea.id])}
                      onClick={() => handleGenerateScriptForIdea(idea, false)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#0066C5] bg-white px-3 py-1.5 font-mono text-xs font-bold text-[#0066C5] transition-colors hover:bg-[#0066C5] hover:text-white disabled:opacity-50"
                    >
                      {generatingScriptIds[idea.id] ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Clapperboard className="h-3.5 w-3.5" />
                      )}
                      <span>{idea.script ? 'Regenerar Guion' : 'Generar Guion'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================================================================== */}
      {/* 4. FÁBRICA DE GUIONES (SOLO IDEAS APROBADAS · 1 MICRO + PLANOS)    */}
      {/* ================================================================== */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-[#0066C5]" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                Fábrica de Guiones Listos para Rodar
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Solo ideas aprobadas · Grabación directa con 1 solo micrófono, cortados por planos y sin relleno de edición.
            </p>
          </div>

          <button
            type="button"
            disabled={batchGeneratingScripts || approvedIdeas.length === 0}
            onClick={() => handleGenerateAllApprovedScripts(false)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 font-mono text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-45"
          >
            {batchGeneratingScripts ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Clapperboard className="h-4 w-4" />
            )}
            <span>Escribir Guiones Aprobados ({approvedIdeas.length})</span>
          </button>
        </div>

        {approvedIdeas.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center text-xs text-slate-500">
            Marca el checkbox <strong>&ldquo;Aprobar Idea&rdquo;</strong> arriba para redactar los guiones listos para campo aquí.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {approvedIdeas.map((idea) => {
              const sc = idea.script;
              const isBusy = Boolean(generatingScriptIds[idea.id]);
              const isSending = Boolean(sendingPipelineIds[idea.id]);

              return (
                <div
                  key={`script-${idea.id}`}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getPillarBadgeStyle(
                            idea.pilar,
                          )}`}
                        >
                          {idea.pilar}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-slate-500">
                          {activeBrand.nombre}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#0F172A] sm:text-base">
                        {idea.titulo}
                      </h4>
                    </div>

                    {!sc && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleGenerateScriptForIdea(idea, false)}
                        className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0066C5] px-4 py-2 font-mono text-xs font-bold text-white hover:bg-[#0052A3] disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Clapperboard className="h-3.5 w-3.5" />
                        )}
                        <span>Generar Guion</span>
                      </button>
                    )}
                  </div>

                  {sc ? (
                    <div className="mt-4 space-y-3">
                      {/* Gancho 0-3s */}
                      <div className="rounded-xl border border-[#0066C5]/25 bg-white p-3.5">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0066C5]">
                          Gancho (0–3s)
                        </p>
                        <p className="mt-1 text-sm font-bold leading-snug text-[#0F172A]">
                          {sc.gancho}
                        </p>
                      </div>

                      {/* Desarrollo por Planos */}
                      <div className="space-y-2">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Desarrollo por Planos (1 solo micrófono)
                        </p>
                        {(sc.planos || []).map((pl, idx) => (
                          <div
                            key={`${idea.id}-plano-${idx}`}
                            className="flex flex-col gap-1 rounded-xl border border-[#E2E8F0] bg-white p-3 sm:flex-row sm:items-start sm:gap-3"
                          >
                            <span className="inline-block w-fit shrink-0 rounded-lg bg-[#0F172A] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                              {pl.plano}
                            </span>
                            <p className="text-xs leading-relaxed text-[#0F172A] sm:text-sm">
                              {pl.indicacion}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* CTA Final */}
                      <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/5 p-3.5">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                          Llamado a la Acción (CTA)
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#0F172A] sm:text-sm">
                          {sc.cta}
                        </p>
                      </div>

                      {/* Acciones: Copiar Guion & Enviar al Pipeline (+15 XP) */}
                      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopyScript(idea)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 font-mono text-xs font-bold text-[#0F172A] transition-colors hover:border-[#0066C5] hover:text-[#0066C5]"
                        >
                          {copiedId === idea.id ? (
                            <Check className="h-4 w-4 text-[#10B981]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                          <span>{copiedId === idea.id ? 'Copiado ✓' : 'Copiar Guion'}</span>
                        </button>

                        <motion.button
                          type="button"
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          transition={SPRING_TRANSITION}
                          disabled={isSending}
                          onClick={() => handleSendToPipeline(idea)}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-mono text-xs font-bold shadow-xs transition-colors ${
                            idea.sentToPipeline
                              ? 'border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]'
                              : 'bg-[#0066C5] text-white hover:bg-[#0052A3]'
                          }`}
                        >
                          {isSending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          <span>
                            {idea.sentToPipeline
                              ? 'Enviado al Pipeline ✓ (Reenviar +15 XP)'
                              : 'Enviar al Pipeline (+15 XP 🔥)'}
                          </span>
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 font-mono text-[11px] text-slate-400">
                      Pendiente de guion. Pulsa &ldquo;Generar Guion&rdquo; o &ldquo;Escribir Guiones Aprobados&rdquo;.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ================================================================== */}
      {/* MODAL: EDITAR ADN DE MARCA                                         */}
      {/* ================================================================== */}
      <AnimatePresence>
        {dnaModalOpen && dnaDraft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDnaModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={SPRING_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h3 className="text-base font-bold text-[#0F172A]">
                  Editar ADN de Marca · {dnaDraft.nombre}
                </h3>
                <button
                  type="button"
                  onClick={() => setDnaModalOpen(false)}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] text-slate-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveDnaModal} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Nombre de la marca
                  </label>
                  <input
                    type="text"
                    required
                    value={dnaDraft.nombre || ''}
                    onChange={(e) => setDnaDraft({ ...dnaDraft, nombre: e.target.value })}
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Nicho
                  </label>
                  <input
                    type="text"
                    required
                    value={dnaDraft.nicho || ''}
                    onChange={(e) => setDnaDraft({ ...dnaDraft, nicho: e.target.value })}
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Público Objetivo
                  </label>
                  <textarea
                    rows={2}
                    value={dnaDraft.publicoObjetivo || ''}
                    onChange={(e) => setDnaDraft({ ...dnaDraft, publicoObjetivo: e.target.value })}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Oferta Estrella del Mes
                  </label>
                  <textarea
                    rows={2}
                    value={dnaDraft.ofertaEstrellaDelMes || ''}
                    onChange={(e) =>
                      setDnaDraft({ ...dnaDraft, ofertaEstrellaDelMes: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Tono de Voz
                  </label>
                  <input
                    type="text"
                    value={dnaDraft.tonoDeVoz || ''}
                    onChange={(e) => setDnaDraft({ ...dnaDraft, tonoDeVoz: e.target.value })}
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    Palabras Clave de Tendencia (para Radar Apify / n8n)
                  </label>
                  <input
                    type="text"
                    value={dnaDraft.palabrasClaveTendencia || ''}
                    onChange={(e) =>
                      setDnaDraft({ ...dnaDraft, palabrasClaveTendencia: e.target.value })
                    }
                    placeholder="pasteleria artesanal, decoracion de tortas, emprendimiento femenino"
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                  <button
                    type="button"
                    onClick={() => setDnaModalOpen(false)}
                    className="min-h-[42px] rounded-xl px-4 py-2 font-mono text-xs text-slate-500 hover:text-[#0F172A]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-[#0066C5] px-5 py-2 font-mono text-xs font-bold text-white hover:bg-[#0052A3]"
                  >
                    Guardar ADN en Firestore
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* MODAL: CONFIGURAR WEBHOOKS N8N (zenda_settings/ai_webhooks)        */}
      {/* ================================================================== */}
      <AnimatePresence>
        {webhookModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWebhookModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={SPRING_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">Configurar Webhooks n8n</h3>
                  <p className="text-[11px] text-slate-500">
                    Persistido en <code className="font-semibold">zenda_settings/ai_webhooks</code> sin redeployar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setWebhookModalOpen(false)}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#E2E8F0] text-slate-500"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveWebhooks} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    VITE_N8N_TRENDS_WEBHOOK (Radar Apify)
                  </label>
                  <input
                    type="url"
                    value={webhookDraft.trendsWebhook || ''}
                    onChange={(e) =>
                      setWebhookDraft({ ...webhookDraft, trendsWebhook: e.target.value })
                    }
                    placeholder={
                      DEFAULT_AI_WEBHOOKS.trendsWebhook ||
                      'https://n8n.wearezenda.com/webhook/radar-tendencias'
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    VITE_N8N_STRATEGY_WEBHOOK (Estrategia Mensual)
                  </label>
                  <input
                    type="url"
                    value={webhookDraft.strategyWebhook || ''}
                    onChange={(e) =>
                      setWebhookDraft({ ...webhookDraft, strategyWebhook: e.target.value })
                    }
                    placeholder={
                      DEFAULT_AI_WEBHOOKS.strategyWebhook ||
                      'https://n8n.wearezenda.com/webhook/estrategia-mensual'
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold uppercase text-slate-500">
                    VITE_N8N_SCRIPT_WEBHOOK (Fábrica de Guiones)
                  </label>
                  <input
                    type="url"
                    value={webhookDraft.scriptWebhook || ''}
                    onChange={(e) =>
                      setWebhookDraft({ ...webhookDraft, scriptWebhook: e.target.value })
                    }
                    placeholder={
                      DEFAULT_AI_WEBHOOKS.scriptWebhook ||
                      'https://n8n.wearezenda.com/webhook/fabrica-guiones'
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A] outline-none focus:border-[#0066C5] focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[#E2E8F0] pt-3">
                  <button
                    type="button"
                    onClick={() => setWebhookModalOpen(false)}
                    className="min-h-[42px] rounded-xl px-4 py-2 font-mono text-xs text-slate-500 hover:text-[#0F172A]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[42px] rounded-xl bg-[#0066C5] px-5 py-2 font-mono text-xs font-bold text-white hover:bg-[#0052A3]"
                  >
                    Guardar Webhooks
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
