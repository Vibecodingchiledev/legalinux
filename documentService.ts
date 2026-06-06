import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'legalizes-secret-key-2024';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_KEY || ''
);

const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No autorizado' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido' });
  }
};

// Document templates
const templates = {
  demanda_alimentos: {
    nombre: 'Demanda de Pensión de Alimentos',
    categoria: 'Familia',
    contenido: `DEMANDA DE PENSIÓN DE ALIMENTOS

En [CIUDAD], a [FECHA]

A JUZGADO DE FAMILIA DE [CIUDAD]

[RECLAMANTE], RUT [RUT_RECLAMANTE], domiciliado en [DOMICILIO], en mi calidad de [CALIDAD], vengo en demandar a [DEMANDADO], RUT [RUT_DEMANDADO], domiciliado en [DOMICILIO_DEMANDADO], por PENSIÓN DE ALIMENTOS, en los siguientes términos:

I. PETITORIO

Solicito a S.S.:
1. Se sirva condenar al demandado a pagar pensión de alimentos a favor de [BENEFICIARIO] en la suma de $[MONTO] mensuales.
2. Se ordene la retención de fondos en la cuenta bancaria del demandado.
3. Se condene al demandado al pago de las costas.

II. HECHOS

1. [Relación entre las partes]
2. [Situación económica del demandante]
3. [Situación económica del demandado]
4. [Necesidades del alimentista]
5. [Intentos previos de acuerdo]

III. FUNDAMENTOS DE DERECHO

Art. 323 y ss. Código Civil
Art. 329 Código Civil (proporcionalidad)
Art. 330 Código Civil (modificación)

IV. PRUEBAS

1. Certificado de nacimiento
2. Liquidaciones de sueldo
3. Estado patrimonial
4. Testimonial

POR TANTO: Ruego a S.S. acceder a lo solicitado.

[RECLAMANTE]
RUT: [RUT_RECLAMANTE]
Abogado patrocinante: [ABOGADO]
RUT: [RUT_ABOGADO]`
  },
  demanda_despido: {
    nombre: 'Demanda por Despido Injustificado',
    categoria: 'Laboral',
    contenido: `DEMANDA POR DESPIDO INJUSTIFICADO

En [CIUDAD], a [FECHA]

A JUZGADO DE LETRAS DEL TRABAJO DE [CIUDAD]

[RECLAMANTE], RUT [RUT_RECLAMANTE], domiciliado en [DOMICILIO], en mi calidad de trabajador, vengo en demandar a [EMPRESA], RUT [RUT_EMPRESA], representada por [REPRESENTANTE], por DESPIDO INJUSTIFICADO, en los siguientes términos:

I. PETITORIO

Solicito a S.S.:
1. Se declare la injustificación del despido.
2. Se condene a la empleadora al pago de indemnización por años de servicio equivalente a [N] meses de remuneración.
3. Se condene al pago de indemnización sustitutiva del aviso previo.
4. Se condene al pago de vacaciones proporcionales.
5. Se condene al pago de multa del Art. 57 bis Código del Trabajo.

II. HECHOS

1. Ingreso a la empresa el [FECHA_INGRESO] como [CARGO].
2. Última remuneración devengada: $[MONTO].
3. Fecha de despido: [FECHA_DESPIDO].
4. No se otorgó aviso previo ni causa justificada.
5. Antigüedad: [AÑOS] años y [MESES] meses.

III. FUNDAMENTOS DE DERECHO

Art. 161 Código del Trabajo (causales de término)
Art. 168 Código del Trabajo (indemnización)
Art. 163 Código del Trabajo (necesidades de la empresa)

IV. PRUEBAS

1. Contrato de trabajo
2. Liquidaciones de sueldo
3. Certificado de antigüedad
4. Carta de despido
5. Testimonial

POR TANTO: Ruego a S.S. acceder a lo solicitado.

[RECLAMANTE]
RUT: [RUT_RECLAMANTE]`
  },
  contrato_arriendo: {
    nombre: 'Contrato de Arriendo',
    categoria: 'Civil',
    contenido: `CONTRATO DE ARRIENDO

En [CIUDAD], a [FECHA], comparecen:

ARRENDADOR: [NOMBRE_ARRENDADOR], RUT [RUT_ARRENDADOR], domiciliado en [DOMICILIO].

ARRENDATARIO: [NOMBRE_ARRENDATARIO], RUT [RUT_ARRENDATARIO], domiciliado en [DOMICILIO].

Los comparecientes tienen a bien celebrar el presente CONTRATO DE ARRIENDO, en los siguientes términos:

PRIMERO: OBJETO
El arrendador da en arriendo al arrendatario el inmueble ubicado en [DIRECCION], [COMUNA], para uso [RESIDENCIAL/COMERCIAL].

SEGUNDO: PLAZO
El plazo del arriendo es de [N] meses, contados desde el [FECHA_INICIO] hasta el [FECHA_TERMINO].

TERCERO: CANON DE ARRIENDO
El canon mensual de arriendo asciende a la suma de $[MONTO], pagadero dentro de los primeros cinco días hábiles de cada mes.

CUARTO: GARANTÍA
El arrendatario entrega en garantía la suma de $[GARANTIA] equivalente a [N] meses de canon.

QUINTO: SERVICIOS
Los servicios de [AGUA/LUZ/GAS] corren por cuenta del arrendatario.

SEXTO: MANTENCIÓN
El arrendatario se obliga a mantener el inmueble en buen estado, respondiendo por los daños causados por su culpa o negligencia.

SÉPTIMO: TERMINACIÓN
El contrato terminará por: a) Vencimiento del plazo; b) Mutuo acuerdo; c) Incumplimiento grave de alguna parte.

OCTAVO: DOMICILIO
Para todos los efectos legales, las partes fijan domicilio en las direcciones indicadas en la comparecencia.

En señal de conformidad, las partes firman el presente contrato en dos ejemplares del mismo tenor.

_________________________
ARRENDADOR
RUT: [RUT_ARRENDADOR]

_________________________
ARRENDATARIO
RUT: [RUT_ARRENDATARIO]`
  },
  poder_simple: {
    nombre: 'Poder Simple',
    categoria: 'General',
    contenido: `PODER SIMPLE

En [CIUDAD], a [FECHA], comparece [NOMBRE_MANDANTE], RUT [RUT_MANDANTE], domiciliado en [DOMICILIO], quien confiere PODER ESPECIAL a [NOMBRE_MANDATARIO], RUT [RUT_MANDATARIO], domiciliado en [DOMICILIO_MANDATARIO], para que en mi nombre y representación:

[DESCRIPCIÓN DE FACULTADES]

El presente poder se confiere con todas las facultades generales y especiales que sean necesarias para el cumplimiento del mandato conferido, incluyendo la facultad de comparecer ante cualquier autoridad, tribunal o persona.

El mandatario no podrá ceder ni delegar las facultades conferidas sin autorización expresa del mandante.

En señal de conformidad, el mandante firma el presente documento.

_________________________
[NOMBRE_MANDANTE]
RUT: [RUT_MANDANTE]`
  },
  carta_notificacion: {
    nombre: 'Carta de Notificación',
    categoria: 'Procesal',
    contenido: `CARTA DE NOTIFICACIÓN

En [CIUDAD], a [FECHA]

Señor(a)
[NOMBRE_DESTINATARIO]
RUT: [RUT_DESTINATARIO]
Domicilio: [DOMICILIO]

De mi consideración:

Por medio de la presente, vengo en notificarle lo siguiente:

[DESCRIPCIÓN DE LA NOTIFICACIÓN]

La presente notificación se realiza en cumplimiento de lo dispuesto en el [ARTÍCULO] del [CÓDIGO/NORMA], con el objeto de [FINALIDAD].

Se le otorga un plazo de [N] días hábiles contados desde la recepción de la presente para [ACCIÓN_REQUERIDA].

En caso de no dar cumplimiento a lo solicitado dentro del plazo indicado, se procederá a [CONSECUENCIAS].

Sin otro particular, saludo atentamente a usted.

_________________________
[NOMBRE_REMITENTE]
RUT: [RUT_REMITENTE]
[ABOGADO/CARGO]`
  },
  contrato_prestacion_servicios: {
    nombre: 'Contrato de Prestación de Servicios',
    categoria: 'Laboral/Civil',
    contenido: `CONTRATO DE PRESTACIÓN DE SERVICIOS

En [CIUDAD], a [FECHA], comparecen:

MANDANTE: [NOMBRE_MANDANTE], RUT [RUT_MANDANTE], representada por [REPRESENTANTE], RUT [RUT_REP], domiciliada en [DOMICILIO].

CONTRATISTA: [NOMBRE_CONTRATISTA], RUT [RUT_CONTRATISTA], domiciliado en [DOMICILIO].

Los comparecientes celebran el presente CONTRATO DE PRESTACIÓN DE SERVICIOS:

PRIMERO: OBJETO
El contratista se obliga a prestar los siguientes servicios a la mandante:
[DESCRIPCIÓN_SERVICIOS]

SEGUNDO: HONORARIOS
La mandante pagará al contratista la suma de $[MONTO] por los servicios prestados, de la siguiente forma:
[FORMA_PAGO]

TERCERO: PLAZO
El plazo de ejecución es de [N] días/meses desde la firma del contrato.

CUARTO: OBLIGACIONES DEL CONTRATISTA
- Ejecutar los servicios con la diligencia y profesionalismo debidos
- Mantener confidencialidad
- Entregar los productos en los plazos acordados

QUINTO: OBLIGACIONES DE LA MANDANTE
- Pagar los honorarios en los plazos convenidos
- Facilitar la información necesaria
- Revisar y aprobar los entregables

SEXTO: PROPIEDAD INTELECTUAL
Los derechos de propiedad intelectual sobre los productos generados pertenecerán a [PARTE].

SÉPTIMO: TERMINACIÓN
El contrato podrá terminar por: a) Cumplimiento; b) Mutuo acuerdo; c) Incumplimiento grave; d) Fuerza mayor.

OCTAVO: RESOLUCIÓN DE CONFLICTOS
Las partes se someten a la jurisdicción de los tribunales ordinarios de [CIUDAD].

En señal de conformidad, las partes firman el presente contrato.

_________________________        _________________________
MANDANTE                          CONTRATISTA
RUT: [RUT_MANDANTE]               RUT: [RUT_CONTRATISTA]`
  }
};

// Get templates
router.get('/templates', authenticate, async (_req, res) => {
  const list = Object.entries(templates).map(([id, t]) => ({
    id,
    nombre: t.nombre,
    categoria: t.categoria
  }));
  res.json(list);
});

// Get template by ID
router.get('/templates/:id', authenticate, async (req, res) => {
  const template = templates[req.params.id as keyof typeof templates];
  if (!template) return res.status(404).json({ error: 'Plantilla no encontrada' });
  res.json(template);
});

// Generate document
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { templateId, variables } = req.body;
    const template = templates[templateId as keyof typeof templates];

    if (!template) return res.status(404).json({ error: 'Plantilla no encontrada' });

    let content = template.contenido;
    Object.entries(variables).forEach(([key, value]) => {
      content = content.replace(new RegExp(`\[${key}\]`, 'g'), String(value));
    });

    // Save to database
    const { data, error } = await supabase
      .from('documents')
      .insert([{
        user_id: req.user.userId,
        template_id: templateId,
        title: template.nombre,
        content,
        variables,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    res.json({
      documentId: data.id,
      content,
      title: template.nombre
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get user documents
router.get('/my', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('id, title, template_id, created_at')
      .eq('user_id', req.user.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get document by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.userId)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
