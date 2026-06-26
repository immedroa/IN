/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  BarChart, 
  Layers, 
  CheckCircle2, 
  Briefcase, 
  Flame, 
  TrendingUp,
  Cpu,
  Trophy,
  Dribbble
} from "lucide-react";
import { ProductionOrder, ProductionStatus } from "../types";

interface StatsDashboardProps {
  orders: ProductionOrder[];
}

export default function StatsDashboard({ orders }: StatsDashboardProps) {
  // Aggregate stats
  const totalOrders = orders.length;
  
  const totalPairsPending = orders
    .filter(o => o.status !== ProductionStatus.FINISHED && o.status !== ProductionStatus.ARCHIVED)
    .reduce((sum, o) => sum + o.totalPairs, 0);

  const totalPairsCompleted = orders
    .filter(o => o.status === ProductionStatus.FINISHED || o.status === ProductionStatus.ARCHIVED)
    .reduce((sum, o) => sum + o.totalPairs, 0);

  const totalPairs = orders.reduce((sum, o) => sum + o.totalPairs, 0);

  // Status counts
  const countInQueue = orders.filter(o => o.status === ProductionStatus.QUEUE).length;
  const countInCutting = orders.filter(o => o.status === ProductionStatus.CUTTING).length;
  const countInStitching = orders.filter(o => o.status === ProductionStatus.STITCHING).length;
  const countInLasting = orders.filter(o => o.status === ProductionStatus.LASTING).length;
  const countInSoling = orders.filter(o => o.status === ProductionStatus.SOLING).length;
  const countFinished = orders.filter(o => o.status === ProductionStatus.FINISHED).length;

  // Material calculations:
  // Let's assume on average 1 pair uses 12.5 sq-decimeters of leather
  const estimacionCuero = (totalPairsPending * 12.5).toFixed(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-panel-dashboard">
      
      {/* Total Active Batches */}
      <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Lotes Activos</span>
          <h3 className="text-2xl font-bold font-mono text-gray-900 leading-none">{totalOrders} Lotes</h3>
          <p className="text-xs text-gray-500 mt-1">Órdenes de producción totales en el sistema.</p>
        </div>
        <div className="absolute right-4 bottom-4 bg-gray-100 p-2.5 rounded-xl border border-gray-200">
          <Layers className="w-5 h-5 text-gray-600" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px]">
          <span className="text-gray-500">En Cola: <b className="text-gray-700">{countInQueue}</b></span>
          <span className="text-gray-500">En Curso: <b className="text-gray-700">{countInCutting + countInStitching + countInLasting + countInSoling}</b></span>
        </div>
      </div>

      {/* Total Current Work-In-Progress Pairs */}
      <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pares en Proceso</span>
          <h3 className="text-2xl font-bold font-mono text-amber-600 leading-none">{totalPairsPending} Pares</h3>
          <p className="text-xs text-gray-500 mt-1">Pares actualmente en cola, corte, costura o montado.</p>
        </div>
        <div className="absolute right-4 bottom-4 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
          <Flame className="w-5 h-5 text-amber-600" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center text-[10px] text-gray-400 gap-1 uppercase font-bold tracking-wider">
          <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
          <span>Fuerza laboral al 85% de capacidad</span>
        </div>
      </div>

      {/* Completed Pairs */}
      <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pares Terminados</span>
          <h3 className="text-2xl font-bold font-mono text-emerald-600 leading-none">{totalPairsCompleted} Pares</h3>
          <p className="text-xs text-gray-500 mt-1">Calzado terminado y aprobado por control de calidad.</p>
        </div>
        <div className="absolute right-4 bottom-4 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center text-[11px] text-gray-500 justify-between">
          <span>Tasa de merma: <b className="text-emerald-700">0.8%</b></span>
          <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Eficiente</span>
        </div>
      </div>

      {/* Materials Requirements estimates */}
      <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs relative overflow-hidden flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Demanda Estimada Materia Prima</span>
          <h3 className="text-2xl font-bold font-mono text-blue-600 leading-none">{estimacionCuero} m² / dm²</h3>
          <p className="text-xs text-gray-500 mt-1">Cuero y sintéticos a despachar del almacén principal.</p>
        </div>
        <div className="absolute right-4 bottom-4 bg-blue-50 p-2.5 rounded-xl border border-blue-200">
          <Briefcase className="w-5 h-5 text-blue-600" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
          <span>Horas trabajo estimadas: <b className="text-blue-700">{(totalPairsPending * 0.45).toFixed(0)}h</b></span>
          <span>Suelas requeridas: <b className="text-blue-700">{totalPairsPending}</b></span>
        </div>
      </div>

    </div>
  );
}
