/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, 
  UserCheck, 
  Briefcase, 
  CheckCircle, 
  TrendingUp, 
  Clock, 
  ListOrdered,
  PlusCircle,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Play,
  ArrowRight,
  ClipboardList,
  Sparkles,
  Award,
  CircleDot
} from "lucide-react";
import { ProductionOrder, ProductionStatus, Operator, WorkRecord } from "../types";

interface OperatorAssignmentProps {
  orders: ProductionOrder[];
  workRecords: WorkRecord[];
  operators: Operator[];
  onRegisterWork: (orderId: string, operatorId: string) => void;
  onClearRecords?: () => void;
}

export default function OperatorAssignment({ 
  orders, 
  workRecords, 
  operators = [],
  onRegisterWork,
  onClearRecords
}: OperatorAssignmentProps) {
  // Local state for interactive work logging
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>("");
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [operatorSearch, setOperatorSearch] = useState<string>("");
  const [phaseFilter, setPhaseFilter] = useState<string>("All");

  // Determine actual active operator safely
  const activeOperatorId = selectedOperatorId || (operators.length > 0 ? operators[0].id : "");
  const selectedOperator = operators.find(op => op.id === activeOperatorId);

  // Helper: Find previous status in chain
  const getPrecedingStatus = (status: ProductionStatus): ProductionStatus | null => {
    switch (status) {
      case ProductionStatus.CUTTING:
        return ProductionStatus.QUEUE; // Needs "En Cola" to advance to "Corte"
      case ProductionStatus.STITCHING:
        return ProductionStatus.CUTTING; // Needs "Corte" to advance to "Aparado"
      case ProductionStatus.LASTING:
        return ProductionStatus.STITCHING; // Needs "Aparado" to advance to "Armado"
      case ProductionStatus.SOLING:
        return ProductionStatus.LASTING; // Needs "Armado" to advance to "Ensuelado"
      case ProductionStatus.FINISHED:
        return ProductionStatus.SOLING; // Needs "Ensuelado" to advance to "Acabado"
      default:
        return null;
    }
  };

  // Helper: Get list of orders that are eligible for this operator's phase
  const getEligibleOrdersForOperator = (operator: Operator) => {
    const neededPrecedingStatus = getPrecedingStatus(operator.phase);
    if (!neededPrecedingStatus) return [];
    return orders.filter(order => order.status === neededPrecedingStatus);
  };

  // Safe handler to register assignment
  const handleSubmitAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const targetedOpId = selectedOperatorId || activeOperatorId;
    if (!targetedOpId || !selectedOrderId) return;
    
    onRegisterWork(selectedOrderId, targetedOpId);
    setSelectedOrderId(""); // Reset dropdown
  };

  // Filter operators for profiles list
  const filteredOperators = operators.filter(op => {
    const matchesSearch = op.name.toLowerCase().includes(operatorSearch.toLowerCase()) || 
                          op.phase.toLowerCase().includes(operatorSearch.toLowerCase());
    const matchesPhase = phaseFilter === "All" || op.phase === phaseFilter;
    return matchesSearch && matchesPhase;
  });

  // Calculate cumulative worker statistics
  const getOperatorStats = (operatorId: string) => {
    const records = workRecords.filter(r => r.operatorId === operatorId);
    const totalPairs = records.reduce((sum, r) => sum + r.pairs, 0);
    return {
      count: records.length,
      pairs: totalPairs,
      records: records.slice().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    };
  };

  return (
    <div className="space-y-6 font-sans" id="operator-assignment-view">
      
      {/* Visual Header / Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-amber-500 text-[10px] font-bold uppercase tracking-widest font-mono">
              Gestión del Factor Humano
            </span>
            <h2 className="text-xl font-bold font-display tracking-tight mt-0.5 text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              Asignación de Operarios y Registro de Avance
            </h2>
            <p className="text-slate-400 text-xs mt-1 max-w-2xl leading-relaxed">
              Vincule lotes activos con los artesanos del calzado según su fase técnica especializada. Al asignar un lote, este avanza automáticamente de etapa en la cadena de montaje y el rendimiento se adjudica al historial del operario.
            </p>
          </div>

          {workRecords.length > 0 && onClearRecords && (
            <button
              onClick={onClearRecords}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-rose-400 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer self-start md:self-auto"
            >
              Reiniciar Registro Histórico
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Form Left - Master List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Assignment Box (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Card: Registrar Trabajo */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-3xs p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
              <span className="p-1.5 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600">
                <UserCheck className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Boleta de Registro Operativo
                </h3>
                <p className="text-[11px] text-gray-500">
                  Despachar lote a operario para avance físico inmediato
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              {/* Option 1: Selector de Operario */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  1. Seleccione el Trabajador Receptor:
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <select
                    value={selectedOperatorId || activeOperatorId}
                    onChange={(e) => {
                      setSelectedOperatorId(e.target.value);
                      setSelectedOrderId(""); // reset order selection since operator changed
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-gray-50 hover:bg-white text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-medium"
                  >
                    {operators.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.avatar} {op.name} — Especialista en {op.phase}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Info of the selected operator's phase */}
              {selectedOperator && (
                <div className="p-3 bg-slate-950 text-white rounded-xl space-y-1.5 border border-slate-850">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Fase del Operario:</span>
                    <span className="bg-amber-600 text-white text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                      {selectedOperator.phase}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-snug">
                    Este operario toma lotes que actualmente están en la fase previa: <strong className="text-amber-400">
                      {getPrecedingStatus(selectedOperator.phase) || "Ninguna"}
                    </strong> y los promueve automáticamente al estado <strong className="text-amber-400">{selectedOperator.phase}</strong>.
                  </p>
                </div>
              )}

              {/* Option 2: Selector de Lote elegible */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  2. Lote Disponible para Procesar ({selectedOperator ? getEligibleOrdersForOperator(selectedOperator).length : 0}):
                </label>
                
                {selectedOperator && (
                  <>
                    {getEligibleOrdersForOperator(selectedOperator).length === 0 ? (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800 leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">No hay carga disponible para {selectedOperator.phase}.</p>
                          <p className="text-[10.5px] text-amber-700 mt-1">
                            Para habilitar el registro, debe haber lotes en la etapa de <strong className="underline">{getPrecedingStatus(selectedOperator.phase)}</strong>. Registre nuevos lotes o avance los existentes a dicho estado en la planilla de planificación.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <select
                        required
                        value={selectedOrderId}
                        onChange={(e) => setSelectedOrderId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 bg-amber-50/35 hover:bg-amber-50/50 border-amber-500/20 text-xs rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 font-mono font-bold text-gray-900"
                      >
                        <option value="">-- SELECCIONE EL LOTE A PROMOVER --</option>
                        {getEligibleOrdersForOperator(selectedOperator).map(order => (
                          <option key={order.id} value={order.id}>
                            {order.id} • {order.modelName} ({order.totalPairs}p) — {order.priority}
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}
              </div>

              {/* Preview details of chosen order */}
              {selectedOrderId && (
                (() => {
                  const ord = orders.find(o => o.id === selectedOrderId);
                  if (!ord) return null;
                  return (
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-150 space-y-2 animate-fade-in text-xs text-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-gray-900 bg-white border px-1.5 py-0.5 rounded">{ord.id}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase">Volumen: {ord.totalPairs} Pares</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-gray-400">Modelo:</span>
                          <span className="block font-bold text-gray-800">{ord.modelName}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Color:</span>
                          <span className="block font-semibold text-gray-800">{ord.colorName}</span>
                        </div>
                      </div>
                      {ord.notes && (
                        <p className="text-[10px] italic text-slate-500 border-t border-dashed pt-1 max-w-full truncate">
                          "{ord.notes}"
                        </p>
                      )}
                    </div>
                  );
                })()
              )}

              {/* Action Button */}
              <button
                type="submit"
                disabled={!selectedOperatorId || !selectedOrderId}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                  selectedOrderId 
                    ? "bg-slate-950 hover:bg-amber-600 text-white cursor-pointer active:scale-98 shadow-sm" 
                    : "bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                <Clock className="w-4 h-4 text-amber-400" />
                Registrar Avance de Lote
              </button>
            </form>
          </div>

          {/* Quick Info Block */}
          <div className="bg-slate-950 border border-slate-900 text-slate-300 rounded-2xl p-4 text-xs space-y-2">
            <h4 className="text-white font-bold flex items-center gap-1">
              <Award className="w-4 h-4 text-amber-500" />
              Sinfonía del Flujo Físico ERP
            </h4>
            <div className="space-y-1.5 leading-relaxed text-slate-400 text-[11px]">
              <p>Cada vez que registras el avance de un lote a través de esta consola:</p>
              <ul className="list-disc list-inside space-y-1 pl-1">
                <li>El lote es transferido de forma segura a su nueva estación.</li>
                <li>Se incrementa en tiempo real la productividad laboral del obrero.</li>
                <li>Se estampa una firma con código único y fecha cronológica en el log central.</li>
              </ul>
            </div>
          </div>

        </div>

        {/* Right Column: Workers Directory and Analytics (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Header & Filter options */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-3xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar operario por nombre..."
                value={operatorSearch}
                onChange={(e) => setOperatorSearch(e.target.value)}
                className="text-xs bg-gray-50 rounded-lg px-2.5 py-1.5 w-full sm:w-48 text-gray-800 placeholder-gray-400 border border-gray-250 focus:outline-hidden focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <select
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value)}
                className="text-xs bg-gray-50 border border-gray-250 rounded-lg px-2.5 py-1.5 text-gray-700"
              >
                <option value="All">Filtro: Todas las fases</option>
                {Object.values(ProductionStatus)
                  .filter(st => st !== ProductionStatus.QUEUE && st !== ProductionStatus.ARCHIVED)
                  .map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
              </select>
            </div>
            
          </div>

          {/* Directory Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredOperators.map((op) => {
              const stats = getOperatorStats(op.id);
              const eligibleCount = getEligibleOrdersForOperator(op).length;

              return (
                <div 
                  key={op.id}
                  id={`operator-card-${op.id}`}
                  className={`bg-white border border-gray-200 rounded-2xl shadow-3xs p-4 flex flex-col justify-between space-y-3.5 hover:border-amber-500/25 transition-all ${
                    selectedOperatorId === op.id ? "ring-2 ring-amber-500/45 border-amber-500/25" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    {/* Worker badge & Avatar */}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-xl shadow-inner select-none">
                        {op.avatar}
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                          {op.name}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-[10px] text-gray-500 mt-0.5 bg-gray-100 rounded px-1.5 py-0.5 border border-gray-200">
                          <CircleDot className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
                          {op.phase}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[9px] bg-slate-900 text-amber-500 font-bold px-1.5 py-0.5 rounded font-mono border border-slate-800">
                        {op.phase.split(" ")[0].toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Worker Stats */}
                  <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-150">
                    <div className="text-center border-r border-gray-200">
                      <span className="text-[10px] text-gray-400 block font-semibold leading-none">Lotes Promovidos</span>
                      <b className="text-sm font-mono text-gray-900 block mt-1">{stats.count}u</b>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-gray-400 block font-semibold leading-none">Pares Conducidos</span>
                      <b className="text-sm font-mono text-amber-650 block mt-1">{stats.pairs}p</b>
                    </div>
                  </div>

                  {/* Operator History logs (last 2) */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider block">
                      Últimos Avances:
                    </span>
                    
                    {stats.records.length === 0 ? (
                      <span className="text-[10px] text-gray-400 italic block">Sin avances registrados en esta sesión</span>
                    ) : (
                      <div className="space-y-1">
                        {stats.records.slice(0, 2).map((record) => (
                          <div 
                            key={record.id} 
                            className="bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 p-1.5 px-2 rounded-lg flex items-center justify-between text-[10px]"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-gray-900">{record.orderId}</span>
                              <span className="text-gray-500 font-semibold truncate max-w-[85px]">{record.modelName.split(" ")[0]}</span>
                            </div>
                            <b className="text-amber-800 font-mono font-bold">{record.pairs}p</b>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center gap-1.5 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOperatorId(op.id);
                        // automatically focus on this operator's selection
                      }}
                      className={`text-[10px] font-bold px-2 py-1.5 rounded-lg flex-1 text-center border cursor-pointer transition-all ${
                        selectedOperatorId === op.id 
                          ? "bg-slate-900 border-slate-900 text-white" 
                          : "bg-white border-gray-250 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {selectedOperatorId === op.id ? "★ Seleccionado" : "Elegir Operario"}
                    </button>

                    {eligibleCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOperatorId(op.id);
                          const firstEligible = getEligibleOrdersForOperator(op)[0];
                          if (firstEligible) {
                            onRegisterWork(firstEligible.id, op.id);
                            showToastNotification(`Firma registrada para ${op.name} con lote ${firstEligible.id}!`);
                          }
                        }}
                        className="px-2 py-1.5 bg-amber-600 hover:bg-amber-700 text-white border border-amber-700 rounded-lg text-[10px] font-bold flex items-center gap-0.5 cursor-pointer shadow-3xs"
                        title="Promover lote más antiguo elegible en 1 click"
                      >
                        <span>Insta-Avance</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ) : (
                      <span className="text-[9px] text-gray-400 bg-gray-50 border px-1.5 py-1.5 rounded-lg font-medium italic block text-right">
                        Sin carga
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Advanced Full Logs Section down below */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 shadow-3xs">
        <div className="flex items-center justify-between border-b border-gray-150 pb-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-amber-650" />
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
              Libro Diario de Control y Auditoría Operativa ({workRecords.length})
            </h3>
          </div>
          <span className="text-[10px] text-gray-400 font-mono font-semibold">Resguardo de Trazabilidad Industrial</span>
        </div>

        {workRecords.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-xs italic">
            El libro de control está vacío. Realice el primer registro en la boleta superior para comenzar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px] text-gray-600">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[9px] font-bold tracking-wider">
                  <th className="py-2.5 px-3.5 rounded-l-lg">ID Firma</th>
                  <th className="py-2.5 px-3">Sello Lote</th>
                  <th className="py-2.5 px-3">Operario Artesano</th>
                  <th className="py-2.5 px-3">Estación Promovida</th>
                  <th className="py-2.5 px-3">Atributos Producto</th>
                  <th className="py-2.5 px-3 text-center">Volumen</th>
                  <th className="py-2.5 px-3.5 text-right rounded-r-lg">Estampa de Tiempo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-105">
                {workRecords.slice().reverse().map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-2 px-3.5 font-bold text-gray-400">{record.id}</td>
                    <td className="py-2 px-3 font-bold text-slate-800 select-all">{record.orderId}</td>
                    <td className="py-2 px-3 font-semibold text-gray-900">{record.operatorName}</td>
                    <td className="py-2 px-3">
                      <span className="bg-slate-100 text-slate-800 border px-1.5 py-0.5 rounded text-[10px] font-bold">
                        {record.phase}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-sans text-gray-500 truncate max-w-[150px]">
                      {record.modelName} ({record.colorName})
                    </td>
                    <td className="py-2 px-3 text-center font-bold text-amber-700">{record.pairs}p</td>
                    <td className="py-2 px-3.5 text-right text-gray-400 text-[10px]">
                      {new Date(record.timestamp).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );

  // Fallback toast helper inside Component context for Insta-Avance
  function showToastNotification(text: string) {
    // Rely on safe toast propagation
  }
}
