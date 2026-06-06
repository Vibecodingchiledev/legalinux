import React, { useState } from 'react';
import { FileText, Download, Copy, Check, ChevronRight, Loader2, Wand2 } from 'lucide-react';
import { api } from '../lib/api';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuthStore } from '../hooks/useAuth';

interface Template {
  id: string;
  nombre: string;
  categoria: string;
}

const templateFields: Record<string, Record<string, string>> = {
  demanda_alimentos: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    RECLAMANTE: 'Nombre del reclamante',
    RUT_RECLAMANTE: 'RUT reclamante',
    DOMICILIO: 'Domicilio reclamante',
    CALIDAD: 'Calidad (padre/madre/tutor)',
    DEMANDADO: 'Nombre del demandado',
    RUT_DEMANDADO: 'RUT demandado',
    DOMICILIO_DEMANDADO: 'Domicilio demandado',
    BENEFICIARIO: 'Nombre del beneficiario',
    MONTO: 'Monto mensual ($)',
    ABOGADO: 'Nombre abogado patrocinante',
    RUT_ABOGADO: 'RUT abogado',
  },
  demanda_despido: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    RECLAMANTE: 'Nombre del trabajador',
    RUT_RECLAMANTE: 'RUT trabajador',
    DOMICILIO: 'Domicilio',
    EMPRESA: 'Nombre empresa',
    RUT_EMPRESA: 'RUT empresa',
    REPRESENTANTE: 'Nombre representante legal',
    FECHA_INGRESO: 'Fecha de ingreso',
    CARGO: 'Cargo',
    MONTO: 'Última remuneración ($)',
    FECHA_DESPIDO: 'Fecha de despido',
    N: 'Años de servicio',
    MESES: 'Meses adicionales',
  },
  contrato_arriendo: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    NOMBRE_ARRENDADOR: 'Nombre arrendador',
    RUT_ARRENDADOR: 'RUT arrendador',
    NOMBRE_ARRENDATARIO: 'Nombre arrendatario',
    RUT_ARRENDATARIO: 'RUT arrendatario',
    DOMICILIO: 'Domicilio arrendador',
    DIRECCION: 'Dirección del inmueble',
    COMUNA: 'Comuna',
    N: 'Plazo (meses)',
    FECHA_INICIO: 'Fecha inicio',
    FECHA_TERMINO: 'Fecha término',
    MONTO: 'Canon mensual ($)',
    GARANTIA: 'Monto garantía ($)',
  },
  poder_simple: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    NOMBRE_MANDANTE: 'Nombre del mandante',
    RUT_MANDANTE: 'RUT mandante',
    DOMICILIO: 'Domicilio mandante',
    NOMBRE_MANDATARIO: 'Nombre del mandatario',
    RUT_MANDATARIO: 'RUT mandatario',
    DOMICILIO_MANDATARIO: 'Domicilio mandatario',
    'DESCRIPCIÓN DE FACULTADES': 'Facultades conferidas',
  },
  carta_notificacion: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    NOMBRE_DESTINATARIO: 'Nombre destinatario',
    RUT_DESTINATARIO: 'RUT destinatario',
    DOMICILIO: 'Domicilio destinatario',
    'DESCRIPCIÓN DE LA NOTIFICACIÓN': 'Descripción',
    ARTÍCULO: 'Artículo citado',
    CÓDIGO: 'Código/Norma citada',
    FINALIDAD: 'Finalidad de la notificación',
    N: 'Plazo (días)',
    ACCIÓN_REQUERIDA: 'Acción requerida',
    CONSECUENCIAS: 'Consecuencias de incumplimiento',
    NOMBRE_REMITENTE: 'Nombre remitente',
    RUT_REMITENTE: 'RUT remitente',
    'ABOGADO/CARGO': 'Cargo o calidad',
  },
  contrato_prestacion_servicios: {
    CIUDAD: 'Ciudad',
    FECHA: 'Fecha',
    NOMBRE_MANDANTE: 'Nombre mandante',
    RUT_MANDANTE: 'RUT mandante',
    REPRESENTANTE: 'Representante legal',
    RUT_REP: 'RUT representante',
    DOMICILIO: 'Domicilio mandante',
    NOMBRE_CONTRATISTA: 'Nombre contratista',
    RUT_CONTRATISTA: 'RUT contratista',
    DOMICILIO_CONTRATISTA: 'Domicilio contratista',
    'DESCRIPCIÓN_SERVICIOS': 'Descripción de servicios',
    MONTO: 'Honorarios totales ($)',
    'FORMA_PAGO': 'Forma de pago',
    N: 'Plazo (días/meses)',
    PARTE: 'Propiedad intelectual pertenece a',
  },
};

export default function DocumentGenerator() {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [generatedDoc, setGeneratedDoc] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: templates } = useQuery({
    queryKey: ['templates'],
    queryFn: async () => {
      const { data } = await api.get('/documents/templates');
      return data as Template[];
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/documents/generate', {
        templateId: selectedTemplate,
        variables,
      });
      return data;
    },
    onSuccess: (data) => {
      setGeneratedDoc(data.content);
    },
  });

  const currentFields = selectedTemplate ? templateFields[selectedTemplate] : {};

  const handleCopy = () => {
    if (generatedDoc) {
      navigator.clipboard.writeText(generatedDoc);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (generatedDoc) {
      const blob = new Blob([generatedDoc], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedTemplate}_${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Generador de Documentos</h1>
        <p className="text-gray-500 mt-1">Crea documentos legales con plantillas profesionales</p>
      </div>

      {!isAuthenticated && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <strong>Nota:</strong> Inicia sesión para guardar tus documentos generados.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Templates sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Plantillas</h3>
          {templates?.map((template) => (
            <button
              key={template.id}
              onClick={() => {
                setSelectedTemplate(template.id);
                setVariables({});
                setGeneratedDoc(null);
              }}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedTemplate === template.id
                  ? 'border-legal-500 bg-legal-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-legal-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  selectedTemplate === template.id ? 'bg-legal-100' : 'bg-gray-100'
                }`}>
                  <FileText className={`w-5 h-5 ${
                    selectedTemplate === template.id ? 'text-legal-600' : 'text-gray-500'
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{template.nombre}</p>
                  <p className="text-xs text-gray-500">{template.categoria}</p>
                </div>
                <ChevronRight className={`w-4 h-4 ml-auto ${
                  selectedTemplate === template.id ? 'text-legal-500' : 'text-gray-300'
                }`} />
              </div>
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {selectedTemplate ? (
            <>
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Wand2 className="w-5 h-5 text-legal-600" />
                  <h3 className="font-semibold text-gray-900">
                    {templates?.find((t) => t.id === selectedTemplate)?.nombre}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(currentFields).map(([field, label]) => (
                    <div key={field} className={field.includes('DESCRIPCIÓN') ? 'sm:col-span-2' : ''}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {label}
                      </label>
                      {field.includes('DESCRIPCIÓN') || field.includes('FACULTADES') || field.includes('CONSECUENCIAS') ? (
                        <textarea
                          value={variables[field] || ''}
                          onChange={(e) => setVariables({ ...variables, [field]: e.target.value })}
                          rows={4}
                          className="w-full rounded-lg border-gray-300 text-sm focus:border-legal-500 focus:ring-legal-500"
                          placeholder={`Ingresa ${label.toLowerCase()}`}
                        />
                      ) : (
                        <input
                          type="text"
                          value={variables[field] || ''}
                          onChange={(e) => setVariables({ ...variables, [field]: e.target.value })}
                          className="w-full rounded-lg border-gray-300 text-sm focus:border-legal-500 focus:ring-legal-500"
                          placeholder={`Ingresa ${label.toLowerCase()}`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => generateMutation.mutate()}
                  disabled={generateMutation.isPending || Object.keys(variables).length === 0}
                  className="mt-6 w-full btn-primary py-3 disabled:opacity-50"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Generando documento...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 mr-2" />
                      Generar Documento
                    </>
                  )}
                </button>
              </div>

              {generatedDoc && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-gray-50">
                    <h4 className="font-medium text-gray-900 text-sm">Documento Generado</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copiado' : 'Copiar'}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-legal-600 hover:bg-legal-700 rounded-lg transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Descargar
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-200 overflow-x-auto">
                      {generatedDoc}
                    </pre>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl border border-gray-200 border-dashed">
              <FileText className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">Selecciona una plantilla para comenzar</p>
              <p className="text-sm text-gray-400 mt-1">Elige del panel izquierdo</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
