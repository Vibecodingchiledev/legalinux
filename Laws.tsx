import React, { useState } from 'react';
import { Search, BookOpen, Scale, ChevronRight, Filter, X, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import { useQuery } from '@tanstack/react-query';
import { Law, CodeInfo } from '../../../shared/types';

const codes: CodeInfo[] = [
  { id: 'CC', nombre: 'Código Civil', año: 1855, vigencia: 'Vigente con reformas' },
  { id: 'CPC', nombre: 'Código de Procedimiento Civil', año: 1902, vigencia: 'Vigente con reformas' },
  { id: 'CPP', nombre: 'Código Procesal Penal', año: 2000, vigencia: 'Vigente' },
  { id: 'CT', nombre: 'Código Tributario', año: 1974, vigencia: 'Vigente con reformas' },
  { id: 'L21719', nombre: 'Ley 21.719 - Protección de Datos', año: 2024, vigencia: 'Vigente' },
];

const categories = [
  'Derecho de Familia',
  'Derecho de Obligaciones',
  'Derecho Real',
  'Derecho Laboral',
  'Derecho Penal',
  'Derecho Tributario',
  'Derecho Procesal',
  'Protección de Datos',
];

export default function LawSearch() {
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLaw, setSelectedLaw] = useState<Law | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['laws', query, selectedCode, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (selectedCode) params.append('codigo', selectedCode);
      if (selectedCategory) params.append('categoria', selectedCategory);
      const { data } = await api.get(`/laws/search?${params}`);
      return data.results as Law[];
    },
    enabled: query.length > 2 || selectedCode !== '' || selectedCategory !== '',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Buscador Normativo</h1>
        <p className="text-gray-500 mt-1">Consulta la normativa chilena vigente</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 lg:p-6 shadow-sm">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por artículo, título o contenido..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-legal-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
              showFilters
                ? 'bg-legal-50 border-legal-300 text-legal-700'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4 inline mr-2" />
            Filtros
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Código</label>
              <select
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                className="w-full rounded-lg border-gray-300 text-sm focus:border-legal-500 focus:ring-legal-500"
              >
                <option value="">Todos los códigos</option>
                {codes.map((code) => (
                  <option key={code.id} value={code.id}>
                    {code.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-lg border-gray-300 text-sm focus:border-legal-500 focus:ring-legal-500"
              >
                <option value="">Todas las categorías</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Codes cards */}
      {!query && !selectedCode && !selectedCategory && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {codes.map((code) => (
            <button
              key={code.id}
              onClick={() => setSelectedCode(code.id)}
              className="text-left p-5 bg-white rounded-xl border border-gray-200 hover:border-legal-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 bg-legal-50 rounded-lg flex items-center justify-center group-hover:bg-legal-100 transition-colors">
                  <BookOpen className="w-5 h-5 text-legal-600" />
                </div>
                <span className="text-xs font-medium px-2 py-1 bg-green-50 text-green-700 rounded-full">
                  {code.vigencia}
                </span>
              </div>
              <h3 className="mt-3 font-semibold text-gray-900">{code.nombre}</h3>
              <p className="text-sm text-gray-500 mt-1">Año {code.año}</p>
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-legal-600" />
        </div>
      ) : searchResults && searchResults.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">
            {searchResults.length} resultado{searchResults.length !== 1 ? 's' : ''} encontrado{searchResults.length !== 1 ? 's' : ''}
          </p>
          {searchResults.map((law) => (
            <button
              key={law.id}
              onClick={() => setSelectedLaw(law)}
              className="w-full text-left p-4 bg-white rounded-xl border border-gray-200 hover:border-legal-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-legal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Scale className="w-4 h-4 text-legal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium px-2 py-0.5 bg-legal-100 text-legal-700 rounded">
                      {law.codigo}
                    </span>
                    <span className="text-xs text-gray-400">{law.numero}</span>
                  </div>
                  <h3 className="mt-1 font-medium text-gray-900">{law.titulo}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{law.contenido}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-gray-400">{law.categoria}</span>
                    {law.vigente && (
                      <span className="text-xs text-green-600 font-medium">Vigente</span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      ) : (query || selectedCode || selectedCategory) ? (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900">No se encontraron resultados</h3>
          <p className="text-sm text-gray-500 mt-1">Intenta con otros términos o filtros</p>
        </div>
      ) : null}

      {/* Law detail modal */}
      {selectedLaw && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold px-2 py-1 bg-legal-100 text-legal-700 rounded">
                  {selectedLaw.codigo}
                </span>
                <span className="text-sm text-gray-500">{selectedLaw.numero}</span>
              </div>
              <button
                onClick={() => setSelectedLaw(null)}
                className="p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900">{selectedLaw.titulo}</h2>
              <div className="flex items-center gap-2 mt-2 mb-4">
                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                  {selectedLaw.categoria}
                </span>
                <span className="text-xs px-2 py-1 bg-green-50 text-green-700 rounded-full">
                  Vigente desde {selectedLaw.fechaPromulgacion}
                </span>
              </div>
              <div className="prose prose-sm max-w-none">
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedLaw.contenido}
                  </p>
                </div>
                {selectedLaw.articulos.length > 1 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Artículos relacionados:</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedLaw.articulos.map((art) => (
                        <span
                          key={art}
                          className="text-xs px-2 py-1 bg-legal-50 text-legal-700 rounded border border-legal-200"
                        >
                          Art. {art}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
