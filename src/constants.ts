/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShoeModel, ShoeColor, Operator, ProductionStatus } from "./types";

export const AVAILABLE_SIZES = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];

export const SHOE_MODELS: ShoeModel[] = [
  {
    id: "mod-veloce",
    name: "Veloce-X (Deportivo)",
    category: "Deportivo",
    basePrice: 45.90,
    description: "Zapatilla de running de alto rendimiento con malla transpirable y suela reactiva.",
  },
  {
    id: "mod-titan",
    name: "Titan B-90 (Bota de Seguridad)",
    category: "Industrial",
    basePrice: 65.00,
    description: "Bota con puntera de acero reforzado y suela antideslizante certificada.",
  },
  {
    id: "mod-augusto",
    name: "Augusto S-10 (Mocasín Cuero)",
    category: "Formal",
    basePrice: 79.90,
    description: "Mocasín de vestir elaborado a mano en cuero vacuno con forro transpirable.",
  },
  {
    id: "mod-urbano",
    name: "Urbano Neo (Casual)",
    category: "Casual",
    basePrice: 38.50,
    description: "Sneaker casual de perfil bajo ideal para uso diario urbano con plantilla acolchada.",
  },
  {
    id: "mod-senda",
    name: "Senda G-80 (Botín de Montaña)",
    category: "Industrial",
    basePrice: 85.00,
    description: "Calzado de senderismo impermeable con excelente tracción y soporte de tobillo.",
  },
  {
    id: "mod-estela",
    name: "Estela Comfort (Casual Dama)",
    category: "Casual",
    basePrice: 42.00,
    description: "Zapato plano ultra ligero con tecnología de absorción de impactos.",
  }
];

export const SHOE_COLORS: ShoeColor[] = [
  { id: "col-negro", name: "Negro Obsidiana", hex: "#111827" },
  { id: "col-marron", name: "Marrón Cognac", hex: "#78350F" },
  { id: "col-azul", name: "Azul Marino", hex: "#1E3A8A" },
  { id: "col-blanco", name: "Blanco Puro", hex: "#F9FAFB" },
  { id: "col-mostaza", name: "Mostaza / Ocre", hex: "#D97706" },
  { id: "col-gris", name: "Gris Cemento", hex: "#4B5563" },
  { id: "col-burdeos", name: "Gris / Burdeos", hex: "#9D174D" }
];

export const INITIAL_OPERATORS: Operator[] = [
  { id: "op-carlos", name: "Carlos Mendoza", phase: ProductionStatus.CUTTING, avatar: "👨‍🔧" },
  { id: "op-sofia", name: "Sofía Aguilar", phase: ProductionStatus.CUTTING, avatar: "👩‍🔧" },
  { id: "op-maria", name: "María Torres", phase: ProductionStatus.STITCHING, avatar: "👩‍💼" },
  { id: "op-eduardo", name: "Eduardo Castillo", phase: ProductionStatus.STITCHING, avatar: "👨‍🏭" },
  { id: "op-santiago", name: "Santiago Vargas", phase: ProductionStatus.LASTING, avatar: "👨‍🎨" },
  { id: "op-julian", name: "Julián Ortega", phase: ProductionStatus.LASTING, avatar: "👨‍💼" },
  { id: "op-roberto", name: "Roberto Gómez", phase: ProductionStatus.SOLING, avatar: "🛠️" },
  { id: "op-liliana", name: "Liliana Rivas", phase: ProductionStatus.SOLING, avatar: "👩‍🔬" },
  { id: "op-elena", name: "Elena Díaz", phase: ProductionStatus.FINISHED, avatar: "👩‍⚕️" },
  { id: "op-ignacio", name: "Ignacio Soler", phase: ProductionStatus.FINISHED, avatar: "👨‍⚕️" }
];

