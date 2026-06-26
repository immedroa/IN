/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ProductionStatus {
  QUEUE = "En Cola",
  CUTTING = "Corte",
  STITCHING = "Aparado",
  LASTING = "Armado",
  SOLING = "Ensuelado",
  FINISHED = "Acabado",
  ARCHIVED = "Archivado"
}

export interface SizeQuantities {
  [size: number]: number;
}

export interface ProductionOrder {
  id: string; // tracking code
  date: string; // YYYY-MM-DD
  modelId: string;
  modelName: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizes: SizeQuantities;
  totalPairs: number;
  status: ProductionStatus;
  notes?: string;
  createdAt: string;
  priority: "Baja" | "Media" | "Alta";
}

export interface ShoeModel {
  id: string;
  name: string;
  category: "Deportivo" | "Formal" | "Casual" | "Industrial" | "Sandalia";
  basePrice: number;
  imageUrl?: string;
  description: string;
}

export interface ShoeColor {
  id: string;
  name: string;
  hex: string;
}

export interface Operator {
  id: string;
  name: string;
  phase: ProductionStatus; // e.g. CUTTING, STITCHING, etc.
  avatar: string;
}

export interface WorkRecord {
  id: string;
  operatorId: string;
  operatorName: string;
  orderId: string;
  modelName: string;
  colorName: string;
  phase: ProductionStatus;
  pairs: number;
  timestamp: string;
}

export interface PaymentRecord {
  id: string;
  operatorId: string;
  operatorName: string;
  amount: number;
  date: string; // ISO date-time string
  notes?: string;
  reference?: string; // payment method or receipt number
}

export type PhaseRates = Record<ProductionStatus, number>;

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  safetyStock: number;
  weeklySales: number;
  productionDays: number;
  category: string;
}

export interface InventoryMovement {
  id: string;
  itemId: string;
  itemName: string;
  type: "ingreso" | "salida" | "merma";
  quantity: number;
  timestamp: string;
  notes?: string;
}

