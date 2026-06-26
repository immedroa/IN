/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Palette, 
  Layers, 
  Plus, 
  Minus, 
  Save, 
  RotateCcw, 
  Cpu, 
  Box, 
  Info,
  Sparkles,
  Zap
} from "lucide-react";
import { ProductionOrder, ProductionStatus, SizeQuantities } from "../types";
import { AVAILABLE_SIZES, SHOE_MODELS, SHOE_COLORS } from "../constants";

interface OrderFormProps {
  onSaveOrder: (order: ProductionOrder) => void;
  orders: ProductionOrder[];
}

export default function OrderForm({ onSaveOrder, orders }: OrderFormProps) {
  // Get today's local date format (YYYY-MM-DD)
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Form states
  const [date, setDate] = useState<string>(getTodayString());
  const [selectedModelId, setSelectedModelId] = useState<string>(SHOE_MODELS[0].id);
  const [selectedColorId, setSelectedColorId] = useState<string>(SHOE_COLORS[0].id);
  const [priority, setPriority] = useState<"Baja" | "Media" | "Alta">("Media");
  const [notes, setNotes] = useState<string>("");

  // Default curve for exact 15 pairs
  const loadStandard15Curve = () => {
    const defaultCurve: SizeQuantities = {};
    AVAILABLE_SIZES.forEach((size) => {
      if (size === 39) defaultCurve[size] = 2;
      else if (size === 40) defaultCurve[size] = 3;
      else if (size === 41) defaultCurve[size] = 3;
      else if (size === 42) defaultCurve[size] = 4;
      else if (size === 43) defaultCurve[size] = 2;
      else if (size === 44) defaultCurve[size] = 1;
      else defaultCurve[size] = 0;
    });
    return defaultCurve;
  };

  // Sizes quantities pre-filled with the 15-pair standard curve
  const [sizes, setSizes] = useState<SizeQuantities>(() => loadStandard15Curve());

  // Track code preview (sequential tracking code)
  const [trackingPreview, setTrackingPreview] = useState<string>("OP-001");

  // Dynamic helpers
  const selectedModel = SHOE_MODELS.find(m => m.id === selectedModelId) || SHOE_MODELS[0];
  const selectedColor = SHOE_COLORS.find(c => c.id === selectedColorId) || SHOE_COLORS[0];

  // Recalculate total pairs accurately
  const totalPairs: number = Object.keys(sizes).reduce((sum, sizeStr) => {
    const sizeNum = parseInt(sizeStr, 10);
    const qty = sizes[sizeNum];
    return sum + (typeof qty === "number" ? qty : 0);
  }, 0);

  // Helper to compute next correlative code based on orders list maximum index
  const getNextCorrelativeCode = () => {
    let maxNum = 0;
    orders.forEach((o) => {
      const match = o.id.match(/^OP-(\d+)$/);
      if (match) {
        const val = parseInt(match[1], 10);
        if (val > maxNum) {
          maxNum = val;
        }
      }
    });
    // Fallback: if there are orders but none match OP-XXX perfectly, use length + 1 as safety
    const nextNumber = Math.max(orders.length + 1, maxNum + 1);
    return `OP-${String(nextNumber).padStart(3, "0")}`;
  };

  // Update sequential tracking code preview whenever the orders database changes
  useEffect(() => {
    setTrackingPreview(getNextCorrelativeCode());
  }, [orders]);

  // Handle size quantities adjustments
  const handleQuantityChange = (size: number, change: number) => {
    setSizes((prev) => {
      const current = prev[size] || 0;
      const newValue = Math.max(0, current + change);
      return { ...prev, [size]: newValue };
    });
  };

  const handleManualInput = (size: number, valueAsString: string) => {
    const parsed = parseInt(valueAsString, 10);
    const validValue = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    setSizes((prev) => ({
      ...prev,
      [size]: validValue,
    }));
  };

  // Quick preset loader shortcuts
  const applyPreset = (type: "clear" | "standard15" | "standardGroup" | "demoAll") => {
    setSizes(() => {
      const newSizes: SizeQuantities = {};
      AVAILABLE_SIZES.forEach(s => { newSizes[s] = 0; });
      
      if (type === "standard15") {
        AVAILABLE_SIZES.forEach(s => {
          if (s === 39) newSizes[s] = 2;
          else if (s === 40) newSizes[s] = 3;
          else if (s === 41) newSizes[s] = 3;
          else if (s === 42) newSizes[s] = 4;
          else if (s === 43) newSizes[s] = 2;
          else if (s === 44) newSizes[s] = 1;
        });
      } else if (type === "standardGroup") {
        // Curva de tallas grandes: exactamente 15 pares totales
        AVAILABLE_SIZES.forEach(s => {
          if (s === 41) newSizes[s] = 2;
          else if (s === 42) newSizes[s] = 4;
          else if (s === 43) newSizes[s] = 4;
          else if (s === 44) newSizes[s] = 3;
          else if (s === 45) newSizes[s] = 2;
        });
      } else if (type === "demoAll") {
        // Curva de tallas pequeñas/medianas: exactamente 15 pares totales
        AVAILABLE_SIZES.forEach(s => {
          if (s === 36) newSizes[s] = 2;
          else if (s === 37) newSizes[s] = 3;
          else if (s === 38) newSizes[s] = 4;
          else if (s === 39) newSizes[s] = 3;
          else if (s === 40) newSizes[s] = 2;
          else if (s === 41) newSizes[s] = 1;
        });
      }
      
      return newSizes;
    });
  };

  // Reset form to initial state with standard 15 pairs
  const handleReset = () => {
    setDate(getTodayString());
    setSelectedModelId(SHOE_MODELS[0].id);
    setSelectedColorId(SHOE_COLORS[0].id);
    setPriority("Media");
    setNotes("");
    setSizes(loadStandard15Curve());
  };

  // Save new production order
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalPairs !== 15) {
      return; // Do nothing, the button will be visually disabled anyway.
    }

    const assignedCode = getNextCorrelativeCode();

    const finalOrder: ProductionOrder = {
      id: assignedCode,
      date,
      modelId: selectedModelId,
      modelName: selectedModel.name,
      colorId: selectedColorId,
      colorName: selectedColor.name,
      colorHex: selectedColor.hex,
      sizes: { ...sizes },
      totalPairs,
      status: ProductionStatus.QUEUE,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      priority,
    };

    onSaveOrder(finalOrder);
    
    // Auto reset for next batch to standard 15 pairs
    setSizes(loadStandard15Curve());
    setNotes("");
  };

  // Dynamic ERP Estimates
  const estCuero = (totalPairs * 12.5).toFixed(1); // sq-decimeters
  const estSuelas = totalPairs;
  const estHoras = (totalPairs * 0.45).toFixed(1); // production hrs

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden" id="card-orden-form">
      {/* Header banner */}
      <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="text-amber-500 w-5 h-5 animate-pulse" />
          <h2 className="text-white font-sans text-sm font-bold tracking-tight">Nueva Orden de Producción</h2>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] px-2.5 py-1 rounded-md font-mono flex items-center gap-1.5 uppercase font-bold">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          SISTEMA CORRELATIVO
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        
        {/* Step 1 & 2: Date, Model, Color */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                Fecha Planificada
              </label>
              <input
                type="date"
                required
                id="form-date-input"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-gray-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all font-sans"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-gray-400" />
                Color del Calzado
              </label>
              <div className="relative">
                <select
                  id="form-color-select"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-gray-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all appearance-none"
                  value={selectedColorId}
                  onChange={(e) => setSelectedColorId(e.target.value)}
                >
                  {SHOE_COLORS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>
                <div 
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 rounded-full border border-gray-300 shadow-3xs transition-all pointer-events-none"
                  style={{ backgroundColor: selectedColor.hex }}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-gray-400" />
                Modelo de Calzado
              </label>
              <div className="relative">
                <select
                  id="form-model-select"
                  className="w-full px-2.5 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 bg-gray-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all appearance-none"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                >
                  {SHOE_MODELS.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.name} [{mod.category}]
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500 text-xs">
                  ▼
                </div>
              </div>
              <p className="text-[11px] text-gray-500 mt-1 italic leading-tight">
                {selectedModel.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Prioridad Lote
                </label>
                <div className="flex gap-1.5">
                  {(["Baja", "Media", "Alta"] as const).map((p) => {
                    const activeColors = {
                      Baja: "bg-green-600 border-green-600 text-white hover:bg-green-700",
                      Media: "bg-amber-600 border-amber-600 text-white hover:bg-amber-700",
                      Alta: "bg-rose-600 border-rose-600 text-white hover:bg-rose-700"
                    };
                    const inactiveColors = "hover:bg-gray-100 text-gray-600 border-gray-300 bg-white";

                    const isSel = priority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        className={`flex-1 text-center py-1.5 px-0.5 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
                          isSel ? activeColors[p] : inactiveColors
                        }`}
                        onClick={() => setPriority(p)}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Firma de ID Correlativo
                </label>
                <div className="w-full px-2.5 py-1.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs font-mono font-bold select-all truncate mt-0.5 text-center">
                  {trackingPreview}
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Step 3: Size Matrix Setup */}
        <div className="border-t border-gray-100 pt-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 font-sans flex items-center gap-1.5">
                <Box className="w-4 h-4 text-amber-600" />
                Tallas & Pares por Producir (Lote)
              </h3>
              <p className="text-xs text-gray-500">Configure cuántos pares por talla se van a producir en este lote.</p>
            </div>

            {/* Presets and Helpers */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 mr-1 hidden sm:inline">Curvas de 15 Pares:</span>
              <button
                type="button"
                className="px-2.5 py-1 bg-amber-600 border border-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-md transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
                onClick={() => applyPreset("standard15")}
                title="Distribución estándar tradicional de 15 pares total"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-100 animate-pulse" />
                Estándar 15p
              </button>
              <button
                type="button"
                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-md transition-all cursor-pointer"
                onClick={() => applyPreset("standardGroup")}
                title="Curva con distribución recargada en tallas grandes, sumando exactamente 15 pares"
              >
                Tallas Grandes (15p)
              </button>
              <button
                type="button"
                className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded-md transition-all cursor-pointer"
                onClick={() => applyPreset("demoAll")}
                title="Curva con distribución recargada en tallas chicas, sumando exactamente 15 pares"
              >
                Tallas Chicas (15p)
              </button>
              <button
                type="button"
                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-medium rounded-md transition-all cursor-pointer"
                onClick={() => applyPreset("clear")}
              >
                Vaciar
              </button>
            </div>
          </div>

          {/* Sizing inputs grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2" id="metric-grid-tallas">
            {AVAILABLE_SIZES.map((size) => {
              const qty = sizes[size] || 0;
              return (
                <div 
                  key={size}
                  className={`flex flex-col border rounded-xl overflow-hidden text-center transition-all ${
                    qty > 0 
                      ? "border-amber-500 bg-amber-50/10 ring-1 ring-amber-550/20" 
                      : "border-gray-250 bg-white hover:border-gray-300"
                  }`}
                >
                  {/* Size label */}
                  <div className={`py-1 text-[11px] font-bold font-mono border-b ${
                    qty > 0 ? "bg-amber-600 text-white border-amber-600" : "bg-gray-50 text-gray-600 border-gray-100"
                  }`}>
                    {size}
                  </div>
                  
                  {/* Quantity controls */}
                  <div className="p-1.5 flex flex-col items-center justify-between gap-1">
                    {/* Raw Text Input */}
                    <input
                      type="number"
                      min="0"
                      className="w-full text-center text-xs font-bold text-gray-800 bg-transparent outline-hidden font-mono"
                      value={qty === 0 ? "" : qty}
                      placeholder="0"
                      onChange={(e) => handleManualInput(size, e.target.value)}
                    />

                    {/* Quick increment / decrement buttons */}
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        aria-label="Disminuir"
                        className="p-0.5 text-gray-400 hover:text-rose-600 hover:bg-gray-100 rounded-md transition-all cursor-pointer"
                        onClick={() => handleQuantityChange(size, -1)}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      
                      <button
                        type="button"
                        aria-label="Aumentar"
                        className="p-0.5 text-gray-400 hover:text-amber-600 hover:bg-gray-100 rounded-md transition-all cursor-pointer"
                        onClick={() => handleQuantityChange(size, 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Note remarks & calculations split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 pt-5">
          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
              Instrucciones Específicas / Notas de Taller
            </label>
            <textarea
              id="form-notes-input"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-900 bg-gray-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all font-sans h-24 resize-none"
              placeholder="Ej: Embalaje especial, molduras reforzadas, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Dynamic Production Estimates (ERP Calculation) */}
          <div className="bg-slate-550/10 rounded-xl p-4.5 border border-slate-200 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-widest flex items-center justify-between mb-1.5">
                <span>Estimados de Planificación de Lote</span>
                <span className={`font-mono text-sm font-bold px-2 py-0.5 rounded ${
                  totalPairs === 15 ? "text-amber-700 bg-amber-500/10 border border-amber-500/20" : "text-gray-900"
                }`}>
                  {totalPairs} Pares {totalPairs === 15 && "(Lote Estándar)"}
                </span>
              </h4>
              
              <div className="grid grid-cols-3 gap-2 text-center mt-2">
                <div className="bg-white p-2 border border-gray-205 rounded-lg shadow-3xs">
                  <span className="block text-[9px] text-gray-400 font-sans uppercase">Cuero Estimado</span>
                  <span className="text-xs font-bold text-gray-800 font-mono block mt-0.5">{estCuero} dm²</span>
                </div>
                <div className="bg-white p-2 border border-gray-205 rounded-lg shadow-3xs">
                  <span className="block text-[9px] text-gray-400 font-sans uppercase">Suelas / Hormas</span>
                  <span className="text-xs font-bold text-gray-800 font-mono block mt-0.5">{estSuelas} unid.</span>
                </div>
                <div className="bg-white p-2 border border-gray-205 rounded-lg shadow-3xs">
                  <span className="block text-[9px] text-gray-400 font-sans uppercase">Esfuerzo Trabajo</span>
                  <span className="text-xs font-bold text-gray-800 font-mono block mt-0.5">{estHoras} Hrs</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-gray-200 text-[11px] text-gray-505">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                {totalPairs === 15 ? (
                  <span className="text-amber-800">
                    Sincronizado con el <b>lote estándar de 15 pares</b> (99% de recurrencia en producción).
                  </span>
                ) : (
                  <span>Curva modificable libremente por el operador si se requiere.</span>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons submission panel */}
        <div className="space-y-3 pt-4 border-t border-gray-100">
          {totalPairs !== 15 && (
            <div className="bg-rose-50 border border-rose-250 text-rose-800 px-4 py-3 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-semibold">
                ⚠️ Requisito Estricto: El lote debe sumar exactamente 15 pares. Actualmente tienes {totalPairs} pares.
              </span>
              <button
                type="button"
                onClick={() => applyPreset("standard15")}
                className="bg-rose-100/80 hover:bg-rose-200/80 text-rose-800 px-3 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer self-start sm:self-auto"
              >
                Cargar Estándar de 15p
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg flex items-center gap-2 transition-all cursor-pointer"
              onClick={handleReset}
            >
              <RotateCcw className="w-4 h-4 text-gray-500" />
              Reiniciar Formulario
            </button>

            <button
              type="submit"
              disabled={totalPairs !== 15}
              className={`px-5 py-2 text-xs font-bold rounded-lg flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
                totalPairs === 15
                  ? "bg-amber-600 hover:bg-amber-700 text-white hover:shadow-xs"
                  : "bg-gray-100 text-gray-400 border border-gray-205 cursor-not-allowed"
              }`}
            >
              <Save className="w-4 h-4 text-amber-105" />
              Guardar Lote de Producción
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
