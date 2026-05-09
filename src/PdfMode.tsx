import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  memo,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronRight,
  Upload,
  Sparkles,
  RotateCcw,
  AlertCircle,
  FileText,
  ChevronLeft,
  Download,
  AlertTriangle,
  Code,
  Quote,
  Table as TableIcon,
  CheckCircle,
  ListOrdered,
  BookOpen,
  MoreVertical,
  Printer,
  Share2,
  Copy,
  X,
  Check,
  PlayCircle,
  Settings,
  List,
  DownloadCloud,
  Save,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Star,
  Info,
  Zap,
  Heart,
  ImagePlus,
  Trash2,
  MonitorPlay,
  Languages,
  Volume2,
  Search,
  CheckCircle2,
  MessageSquare,
  Sparkle,
  HelpCircle,
  XCircle,
  RefreshCw,
  Stethoscope,
  Brain,
  Lightbulb,
  Mic,
  Square,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ChevronFirst,
  ChevronLast,
  Trophy,
  Image as ImageIcon,
  GraduationCap,
  Layers,
  Activity,
  Repeat,
  Microscope,
  Scissors,
  Highlighter,
  Underline as UnderlineIcon,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Box,
  Type,
  Loader2,
  Syringe,
  Pill,
  ShieldAlert,
  Dna,
  Skull,
  Palette,
} from "lucide-react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import * as pdfjsLib from "pdfjs-dist";
import { PdfNativeExportButton } from "./components/PdfExport";
import {
  PdfDocument,
  PdfBlock,
  PdfAugmentation,
  PdfAugmentedDocument,
  OverlaySettings,
  DrawingPath,
  HighlightInfo,
  ToolMode,
} from "./types";

const OverlayPortal = ({ children }: { children: React.ReactNode }) => {
  return createPortal(children, document.body);
};

// Set worker source using CDN to avoid Vite dynamic import issues in dev
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const cleanText = (text: string) => {
  if (!text) return "";
  return String(text)
    .replace(/\{\{(.*?)\|(.*?)\}\}/g, "$1")
    .replace(/!!(.*?)\|(.*?)!!/g, "$1")
    .replace(/>>(.*?)\|(.*?)<</g, "$1")
    .replace(/\(\((.*?)\|(.*?)\)\)/g, "$1")
    .replace(/\?\?(.*?)\|(.*?)\?\?/g, "$1")
    .replace(/@@([^|@]+)\|((?:[^@]|@(?!@))*)@@/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1");
};

export type ThemeColor =
  | "indigo"
  | "blue"
  | "emerald"
  | "rose"
  | "amber"
  | "purple"
  | "teal"
  | "pink"
  | "cyan"
  | "fuchsia"
  | "violet"
  | "sky"
  | "lime"
  | "orange"
  | "zinc"
  | "slate"
  | "red"
  | "yellow"
  | "mint"
  | "lavender"
  | "crimson"
  | "forest"
  | "midnight"
  | "gold"
  | "coral"
  | "aqua"
  | "plum"
  | "custom"
  | (string & {});

export interface PdfCustomTheme {
  enabled: boolean;
  logo?: string;
  customUploadedFont?: { name: string; dataUrl: string; fontFamilyName?: string };
  headingFont: string;
  bodyFont: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontWeight: string;
  lineHeight: number;
  letterSpacing: number;
  margins: number;
  contentGap: number;
}

export const fontPairs = [
  { name: "Modern Sans", heading: "Inter", body: "Inter" },
  { name: "Modern Serif", heading: "Playfair Display", body: "Inter" },
  {
    name: "Classic Editorial",
    heading: "Libre Baskerville",
    body: "Source Sans Pro",
  },
  { name: "Tech Minimal", heading: "Space Grotesk", body: "JetBrains Mono" },
  { name: "Elegant Sans", heading: "Outfit", body: "Plus Jakarta Sans" },
  { name: "Brutalist Mono", heading: "Syne", body: "Space Mono" },
];

export type PdfTheme = "modern" | "brutalist" | "liquid-glass";

export const getGradientPair = (colors: ThemeColor[], index: number): [ThemeColor, ThemeColor] => {
  if (colors.length === 0) return ['indigo', 'indigo'];
  if (colors.length === 1) return [colors[0], colors[0]];
  const startIdx = (index * 2) % colors.length;
  const isOdd = colors.length % 2 !== 0;
  let endIdx = (startIdx + 1) % colors.length;
  // wait, the user says "if I have 3 colors, red->green".
  // so if 3 colors:
  // idx = 0: start=0, end=1
  // idx = 1: start=2, end=0
  // startIdx is: index == 0 ? 0 : 2
  // index 2: start=1, end=2 (since startIdx = 4 % 3 = 1) -> ok!
  return [colors[startIdx], colors[endIdx]];
};

const colorThemesBase: Record<string, any> = {
  indigo: {
    text: "text-indigo-600 dark:text-indigo-300",
    bg: "bg-indigo-600",
    bgLight: "bg-indigo-50 dark:bg-indigo-900/30",
    border: "border-indigo-600",
    borderLight: "border-indigo-500/30",
    highlight: "bg-indigo-300 dark:bg-indigo-500/50",
    gradient: "from-indigo-500 to-indigo-600",
    shadow: "shadow-indigo-500/40",
    swatch: "bg-indigo-500",
  },
  blue: {
    text: "text-blue-600 dark:text-blue-300",
    bg: "bg-blue-600",
    bgLight: "bg-blue-50 dark:bg-blue-900/30",
    border: "border-blue-600",
    borderLight: "border-blue-500/30",
    highlight: "bg-blue-300 dark:bg-blue-500/50",
    gradient: "from-blue-500 to-blue-600",
    shadow: "shadow-blue-500/40",
    swatch: "bg-blue-500",
  },
  emerald: {
    text: "text-emerald-600 dark:text-emerald-300",
    bg: "bg-emerald-600",
    bgLight: "bg-emerald-50 dark:bg-emerald-900/30",
    border: "border-emerald-600",
    borderLight: "border-emerald-500/30",
    highlight: "bg-emerald-300 dark:bg-emerald-500/50",
    gradient: "from-emerald-500 to-emerald-600",
    shadow: "shadow-emerald-500/40",
    swatch: "bg-emerald-500",
  },
  rose: {
    text: "text-rose-600 dark:text-rose-300",
    bg: "bg-rose-600",
    bgLight: "bg-rose-50 dark:bg-rose-900/30",
    border: "border-rose-600",
    borderLight: "border-rose-500/30",
    highlight: "bg-rose-300 dark:bg-rose-500/50",
    gradient: "from-rose-500 to-rose-600",
    shadow: "shadow-rose-500/40",
    swatch: "bg-rose-500",
  },
  amber: {
    text: "text-amber-600 dark:text-amber-300",
    bg: "bg-amber-600",
    bgLight: "bg-amber-50 dark:bg-amber-900/30",
    border: "border-amber-600",
    borderLight: "border-amber-500/30",
    highlight: "bg-amber-300 dark:bg-amber-500/50",
    gradient: "from-amber-500 to-amber-600",
    shadow: "shadow-amber-500/40",
    swatch: "bg-amber-500",
  },
  purple: {
    text: "text-purple-600 dark:text-purple-300",
    bg: "bg-purple-600",
    bgLight: "bg-purple-50 dark:bg-purple-900/30",
    border: "border-purple-600",
    borderLight: "border-purple-500/30",
    highlight: "bg-purple-300 dark:bg-purple-500/50",
    gradient: "from-purple-500 to-purple-600",
    shadow: "shadow-purple-500/40",
    swatch: "bg-purple-500",
  },
  teal: {
    text: "text-teal-600 dark:text-teal-300",
    bg: "bg-teal-600",
    bgLight: "bg-teal-50 dark:bg-teal-900/30",
    border: "border-teal-600",
    borderLight: "border-teal-500/30",
    highlight: "bg-teal-300 dark:bg-teal-500/50",
    gradient: "from-teal-500 to-teal-600",
    shadow: "shadow-teal-500/40",
    swatch: "bg-teal-500",
  },
  pink: {
    text: "text-pink-600 dark:text-pink-300",
    bg: "bg-pink-600",
    bgLight: "bg-pink-50 dark:bg-pink-900/30",
    border: "border-pink-600",
    borderLight: "border-pink-500/30",
    highlight: "bg-pink-300 dark:bg-pink-500/50",
    gradient: "from-pink-500 to-pink-600",
    shadow: "shadow-pink-500/40",
    swatch: "bg-pink-500",
  },
  fuchsia: {
    text: "text-fuchsia-600 dark:text-fuchsia-300",
    bg: "bg-fuchsia-600",
    bgLight: "bg-fuchsia-50 dark:bg-fuchsia-900/30",
    border: "border-fuchsia-600",
    borderLight: "border-fuchsia-500/30",
    highlight: "bg-fuchsia-300 dark:bg-fuchsia-500/50",
    gradient: "from-fuchsia-500 to-fuchsia-600",
    shadow: "shadow-fuchsia-500/40",
    swatch: "bg-fuchsia-500",
  },
  violet: {
    text: "text-violet-600 dark:text-violet-300",
    bg: "bg-violet-600",
    bgLight: "bg-violet-50 dark:bg-violet-900/30",
    border: "border-violet-600",
    borderLight: "border-violet-500/30",
    highlight: "bg-violet-300 dark:bg-violet-500/50",
    gradient: "from-violet-500 to-violet-600",
    shadow: "shadow-violet-500/40",
    swatch: "bg-violet-500",
  },
  sky: {
    text: "text-sky-600 dark:text-sky-300",
    bg: "bg-sky-600",
    bgLight: "bg-sky-50 dark:bg-sky-900/30",
    border: "border-sky-600",
    borderLight: "border-sky-500/30",
    highlight: "bg-sky-300 dark:bg-sky-500/50",
    gradient: "from-sky-500 to-sky-600",
    shadow: "shadow-sky-500/40",
    swatch: "bg-sky-500",
  },
  lime: {
    text: "text-lime-600 dark:text-lime-300",
    bg: "bg-lime-600",
    bgLight: "bg-lime-50 dark:bg-lime-900/30",
    border: "border-lime-600",
    borderLight: "border-lime-500/30",
    highlight: "bg-lime-300 dark:bg-lime-500/50",
    gradient: "from-lime-500 to-lime-600",
    shadow: "shadow-lime-500/40",
    swatch: "bg-lime-500",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-300",
    bg: "bg-orange-600",
    bgLight: "bg-orange-50 dark:bg-orange-900/30",
    border: "border-orange-600",
    borderLight: "border-orange-500/30",
    highlight: "bg-orange-300 dark:bg-orange-500/50",
    gradient: "from-orange-500 to-orange-600",
    shadow: "shadow-orange-500/40",
    swatch: "bg-orange-500",
  },
  cyan: {
    text: "text-cyan-600 dark:text-cyan-300",
    bg: "bg-cyan-600",
    bgLight: "bg-cyan-50 dark:bg-cyan-900/30",
    border: "border-cyan-600",
    borderLight: "border-cyan-500/30",
    highlight: "bg-cyan-300 dark:bg-cyan-500/50",
    gradient: "from-cyan-500 to-cyan-600",
    shadow: "shadow-cyan-500/40",
    swatch: "bg-cyan-500",
  },
  zinc: {
    text: "text-zinc-600 dark:text-zinc-300",
    bg: "bg-zinc-600",
    bgLight: "bg-zinc-50 dark:bg-zinc-900/30",
    border: "border-zinc-800",
    borderLight: "border-zinc-500/30",
    highlight: "bg-zinc-300 dark:bg-zinc-500/50",
    gradient: "from-zinc-700 to-zinc-800",
    shadow: "shadow-zinc-500/40",
    swatch: "bg-zinc-700",
  },
  slate: {
    text: "text-slate-600 dark:text-slate-300",
    bg: "bg-slate-600",
    bgLight: "bg-slate-50 dark:bg-slate-900/30",
    border: "border-slate-800",
    borderLight: "border-slate-500/30",
    highlight: "bg-slate-300 dark:bg-slate-500/50",
    gradient: "from-slate-700 to-slate-800",
    shadow: "shadow-slate-500/40",
    swatch: "bg-slate-700",
  },
  red: {
    text: "text-red-600 dark:text-red-400",
    bg: "bg-red-600",
    bgLight: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-600",
    borderLight: "border-red-500/30",
    highlight: "bg-red-300 dark:bg-red-500/40",
    gradient: "from-red-500 to-red-600",
    shadow: "shadow-red-500/40",
    swatch: "bg-red-500",
  },
  yellow: {
    text: "text-yellow-600 dark:text-yellow-400",
    bg: "bg-yellow-500",
    bgLight: "bg-yellow-50 dark:bg-yellow-900/20",
    border: "border-yellow-500",
    borderLight: "border-yellow-400/30",
    highlight: "bg-yellow-200 dark:bg-yellow-500/40",
    gradient: "from-yellow-400 to-yellow-500",
    shadow: "shadow-yellow-500/40",
    swatch: "bg-yellow-500",
  },
  mint: {
    text: "text-emerald-500 dark:text-emerald-400",
    bg: "bg-emerald-400",
    bgLight: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-400",
    borderLight: "border-emerald-300/30",
    highlight: "bg-emerald-100 dark:bg-emerald-500/30",
    gradient: "from-emerald-300 to-emerald-400",
    shadow: "shadow-emerald-400/30",
    swatch: "bg-emerald-400",
  },
  lavender: {
    text: "text-violet-500 dark:text-violet-300",
    bg: "bg-violet-400",
    bgLight: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-400",
    borderLight: "border-violet-300/30",
    highlight: "bg-violet-100 dark:bg-violet-500/30",
    gradient: "from-violet-300 to-violet-400",
    shadow: "shadow-violet-400/30",
    swatch: "bg-violet-400",
  },
  crimson: {
    text: "text-red-700 dark:text-red-500",
    bg: "bg-red-800",
    bgLight: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-800",
    borderLight: "border-red-700/30",
    highlight: "bg-red-200 dark:bg-red-500/30",
    gradient: "from-red-700 to-red-800",
    shadow: "shadow-red-800/40",
    swatch: "bg-red-800",
  },
  forest: {
    text: "text-emerald-900 dark:text-emerald-400",
    bg: "bg-emerald-900",
    bgLight: "bg-emerald-100 dark:bg-emerald-950/40",
    border: "border-emerald-900",
    borderLight: "border-emerald-800/40",
    highlight: "bg-emerald-200 dark:bg-emerald-800/30",
    gradient: "from-emerald-800 to-emerald-900",
    shadow: "shadow-emerald-900/50",
    swatch: "bg-emerald-900",
  },
  midnight: {
    text: "text-slate-900 dark:text-white",
    bg: "bg-slate-950",
    bgLight: "bg-slate-100 dark:bg-slate-900/40",
    border: "border-slate-950",
    borderLight: "border-slate-800/40",
    highlight: "bg-slate-300 dark:bg-slate-700/30",
    gradient: "from-slate-900 to-slate-950",
    shadow: "shadow-slate-900/50",
    swatch: "bg-slate-950",
  },
  gold: {
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-600",
    bgLight: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-600",
    borderLight: "border-amber-500/30",
    highlight: "bg-amber-200 dark:bg-amber-500/30",
    gradient: "from-amber-500 to-amber-600",
    shadow: "shadow-amber-500/40",
    swatch: "bg-amber-600",
  },
  coral: {
    text: "text-orange-500 dark:text-orange-400",
    bg: "bg-orange-500",
    bgLight: "bg-orange-50 dark:bg-orange-950/30",
    border: "border-orange-500",
    borderLight: "border-orange-400/30",
    highlight: "bg-orange-100 dark:bg-orange-500/30",
    gradient: "from-orange-400 to-orange-500",
    shadow: "shadow-orange-400/30",
    swatch: "bg-orange-500",
  },
  aqua: {
    text: "text-cyan-500 dark:text-cyan-300",
    bg: "bg-cyan-400",
    bgLight: "bg-cyan-50 dark:bg-cyan-950/30",
    border: "border-cyan-400",
    borderLight: "border-cyan-300/30",
    highlight: "bg-cyan-100 dark:bg-cyan-500/30",
    gradient: "from-cyan-300 to-cyan-400",
    shadow: "shadow-cyan-400/30",
    swatch: "bg-cyan-400",
  },
  plum: {
    text: "text-purple-900 dark:text-purple-400",
    bg: "bg-purple-900",
    bgLight: "bg-purple-100 dark:bg-purple-950/40",
    border: "border-purple-900",
    borderLight: "border-purple-800/40",
    highlight: "bg-purple-200 dark:bg-purple-800/30",
    gradient: "from-purple-800 to-purple-900",
    shadow: "shadow-purple-900/50",
    swatch: "bg-purple-950",
  },
  custom: {
    text: "",
    bg: "",
    bgLight: "",
    border: "",
    borderLight: "",
    highlight: "",
    gradient: "",
    shadow: "",
    swatch: "",
  },
};

export const colorThemes: Record<string, any> = new Proxy(colorThemesBase, {
  get(target, prop: string) {
    if (prop && prop.startsWith('custom-')) {
      return {
        text: `text-${prop}`,
        bg: `bg-${prop}`,
        bgLight: `bg-${prop}-light`,
        border: `border-${prop}`,
        borderLight: `border-${prop}-light`,
        highlight: `bg-${prop}-highlight`,
        gradient: `from-${prop}-start to-${prop}-end`,
        shadow: `shadow-${prop}`,
        swatch: `bg-${prop}`,
      };
    }
    return target[prop] || target['indigo'];
  }
});

const brutalistColorThemesBase: Record<string, any> = {
  indigo: {
    text: "text-black dark:text-white",
    bg: "bg-[#0000FF]",
    bgLight: "bg-[#0000FF]/10",
    bgMedium: "bg-[#3333FF]",
    accent: "bg-[#FFFF00]",
    secondary: "bg-[#00FFFF]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#0000FF] to-[#3333FF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#0000FF]",
  },
  blue: {
    text: "text-black dark:text-white",
    bg: "bg-[#00FFFF]",
    bgLight: "bg-[#00FFFF]/10",
    bgMedium: "bg-[#33FFFF]",
    accent: "bg-[#FF00FF]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#00FFFF] to-[#33FFFF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#00FFFF]",
  },
  emerald: {
    text: "text-black dark:text-white",
    bg: "bg-[#00FF00]",
    bgLight: "bg-[#00FF00]/10",
    bgMedium: "bg-[#33FF33]",
    accent: "bg-[#FF0000]",
    secondary: "bg-[#0000FF]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#00FF00] to-[#33FF33]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#00FF00]",
  },
  rose: {
    text: "text-black dark:text-white",
    bg: "bg-[#FF00FF]",
    bgLight: "bg-[#FF00FF]/10",
    bgMedium: "bg-[#FF33FF]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#FF00FF] to-[#FF33FF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FF00FF]",
  },
  amber: {
    text: "text-black dark:text-white",
    bg: "bg-[#FFFF00]",
    bgLight: "bg-[#FFFF00]/10",
    bgMedium: "bg-[#FFFF33]",
    accent: "bg-[#0000FF]",
    secondary: "bg-[#FF00FF]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#00FFFF]",
    gradient: "from-[#FFFF00] to-[#FFFF33]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FFFF00]",
  },
  purple: {
    text: "text-black dark:text-white",
    bg: "bg-[#8000FF]",
    bgLight: "bg-[#8000FF]/10",
    bgMedium: "bg-[#9933FF]",
    accent: "bg-[#00FF00]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#8000FF] to-[#9933FF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#8000FF]",
  },
  teal: {
    text: "text-black dark:text-white",
    bg: "bg-[#008080]",
    bgLight: "bg-[#008080]/10",
    bgMedium: "bg-[#009999]",
    accent: "bg-[#FF8000]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#008080] to-[#009999]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#008080]",
  },
  pink: {
    text: "text-black dark:text-white",
    bg: "bg-[#FF0080]",
    bgLight: "bg-[#FF0080]/10",
    bgMedium: "bg-[#FF3399]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#FF0080] to-[#FF3399]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FF0080]",
  },
  cyan: {
    text: "text-black dark:text-white",
    bg: "bg-[#00FFFF]",
    bgLight: "bg-[#00FFFF]/10",
    bgMedium: "bg-[#33FFFF]",
    accent: "bg-[#FF00FF]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#00FFFF] to-[#33FFFF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#00FFFF]",
  },
  fuchsia: {
    text: "text-black dark:text-white",
    bg: "bg-[#FF00FF]",
    bgLight: "bg-[#FF00FF]/10",
    bgMedium: "bg-[#FF33FF]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#FF00FF] to-[#FF33FF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FF00FF]",
  },
  violet: {
    text: "text-black dark:text-white",
    bg: "bg-[#7F00FF]",
    bgLight: "bg-[#7F00FF]/10",
    bgMedium: "bg-[#9933FF]",
    accent: "bg-[#00FF00]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#7F00FF] to-[#9933FF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#7F00FF]",
  },
  sky: {
    text: "text-black dark:text-white",
    bg: "bg-[#00BFFF]",
    bgLight: "bg-[#00BFFF]/10",
    bgMedium: "bg-[#33CCFF]",
    accent: "bg-[#FF4500]",
    secondary: "bg-[#FFFF00]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#00BFFF] to-[#33CCFF]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#00BFFF]",
  },
  lime: {
    text: "text-black dark:text-white",
    bg: "bg-[#BFFF00]",
    bgLight: "bg-[#BFFF00]/10",
    bgMedium: "bg-[#CCFF33]",
    accent: "bg-[#0000FF]",
    secondary: "bg-[#FF00FF]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#0000FF]",
    gradient: "from-[#BFFF00] to-[#CCFF33]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#BFFF00]",
  },
  orange: {
    text: "text-black dark:text-white",
    bg: "bg-[#FF8000]",
    bgLight: "bg-[#FF8000]/10",
    bgMedium: "bg-[#FF9933]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#0000FF]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#00FFFF]",
    gradient: "from-[#FF8000] to-[#FF9933]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FF8000]",
  },
  zinc: {
    text: "text-black dark:text-white",
    bg: "bg-[#808080]",
    bgLight: "bg-[#808080]/10",
    bgMedium: "bg-[#999999]",
    accent: "bg-[#FFFF00]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#808080] to-[#999999]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#808080]",
  },
  slate: {
    text: "text-black dark:text-white",
    bg: "bg-[#1e293b]",
    bgLight: "bg-[#1e293b]/10",
    bgMedium: "bg-[#334155]",
    accent: "bg-[#FFFF00]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#1e293b] to-[#334155]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#1e293b]",
  },
  red: {
    text: "text-black dark:text-white",
    bg: "bg-[#FF0000]",
    bgLight: "bg-[#FF0000]/10",
    bgMedium: "bg-[#FF3333]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#FF0000] to-[#FF3333]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FF0000]",
  },
  yellow: {
    text: "text-black dark:text-white",
    bg: "bg-[#FFFF00]",
    bgLight: "bg-[#FFFF00]/10",
    bgMedium: "bg-[#FFFF33]",
    accent: "bg-[#0000FF]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#00FFFF]",
    gradient: "from-[#FFFF00] to-[#FFFF33]",
    shadow:
      "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#FFFF00]",
  },
  mint: {
    text: "text-black dark:text-white",
    bg: "bg-[#7FFF00]",
    bgLight: "bg-[#7FFF00]/10",
    bgMedium: "bg-[#99FF33]",
    accent: "bg-[#FF00FF]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FF00FF]",
    gradient: "from-[#7FFF00] to-[#99FF33]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#7FFF00]",
  },
  lavender: {
    text: "text-black dark:text-white",
    bg: "bg-[#E6E6FA]",
    bgLight: "bg-[#E6E6FA]/10",
    bgMedium: "bg-[#CCCCFF]",
    accent: "bg-[#FFFF00]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#E6E6FA] to-[#CCCCFF]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#E6E6FA]",
  },
  crimson: {
    text: "text-white",
    bg: "bg-[#DC143C]",
    bgLight: "bg-[#DC143C]/10",
    bgMedium: "bg-[#FF3366]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#00FFFF]",
    gradient: "from-[#DC143C] to-[#FF3366]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#DC143C]",
  },
  forest: {
    text: "text-white",
    bg: "bg-[#228B22]",
    bgLight: "bg-[#228B22]/10",
    bgMedium: "bg-[#32CD32]",
    accent: "bg-[#FF8C00]",
    secondary: "bg-[#000000]",
    border: "border-black dark:border-white",
    borderLight: "border-black/40 dark:border-white/40",
    highlight: "bg-[#FF8C00]",
    gradient: "from-[#228B22] to-[#32CD32]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
    swatch: "bg-[#228B22]",
  },
  midnight: {
    text: "text-white",
    bg: "bg-[#191970]",
    bgLight: "bg-[#191970]/10",
    bgMedium: "bg-[#252585]",
    accent: "bg-[#FFFF00]",
    secondary: "bg-[#000000]",
    border: "border-white",
    borderLight: "border-white/40",
    highlight: "bg-[#FFFF00]",
    gradient: "from-[#191970] to-[#252585]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]",
    swatch: "bg-[#191970]",
  },
  gold: {
    text: "text-black",
    bg: "bg-[#FFD700]",
    bgLight: "bg-[#FFD700]/10",
    bgMedium: "bg-[#FFEC8B]",
    accent: "bg-[#0000FF]",
    secondary: "bg-[#000000]",
    border: "border-black",
    borderLight: "border-black/40",
    highlight: "bg-[#0000FF]",
    gradient: "from-[#FFD700] to-[#FFEC8B]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    swatch: "bg-[#FFD700]",
  },
  coral: {
    text: "text-black",
    bg: "bg-[#FF7F50]",
    bgLight: "bg-[#FF7F50]/10",
    bgMedium: "bg-[#FF8C69]",
    accent: "bg-[#00FFFF]",
    secondary: "bg-[#000000]",
    border: "border-black",
    borderLight: "border-black/40",
    highlight: "bg-[#00FFFF]",
    gradient: "from-[#FF7F50] to-[#FF8C69]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    swatch: "bg-[#FF7F50]",
  },
  aqua: {
    text: "text-black",
    bg: "bg-[#00FFFF]",
    bgLight: "bg-[#00FFFF]/10",
    bgMedium: "bg-[#70FFFF]",
    accent: "bg-[#FF00FF]",
    secondary: "bg-[#000000]",
    border: "border-black",
    borderLight: "border-black/40",
    highlight: "bg-[#FF00FF]",
    gradient: "from-[#00FFFF] to-[#70FFFF]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
    swatch: "bg-[#00FFFF]",
  },
  plum: {
    text: "text-white",
    bg: "bg-[#DDA0DD]",
    bgLight: "bg-[#DDA0DD]/10",
    bgMedium: "bg-[#EE82EE]",
    accent: "bg-[#00FF00]",
    secondary: "bg-[#000000]",
    border: "border-black",
    borderLight: "border-black/40",
    highlight: "bg-[#00FF00]",
    gradient: "from-[#DDA0DD] to-[#EE82EE]",
    shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
  }
};

export const brutalistColorThemes: Record<string, any> = new Proxy(brutalistColorThemesBase, {
  get(target, prop: string) {
    if (prop && prop.startsWith('custom-')) {
      return {
        text: "text-black dark:text-white",
        bg: `bg-${prop}`,
        bgLight: `bg-${prop}-light`,
        bgMedium: `bg-${prop}-medium`,
        accent: `bg-${prop}-accent`,
        secondary: `bg-${prop}-secondary`,
        border: "border-black dark:border-white",
        borderLight: "border-black/40 dark:border-white/40",
        highlight: `bg-${prop}-highlight`,
        gradient: `from-${prop}-start to-${prop}-end`,
        shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
        swatch: `bg-${prop}`,
      };
    }
    return target[prop] || target['indigo'];
  }
});

export const CustomColorStyles = ({ colors }: { colors: string[] }) => {
  return (
    <style dangerouslySetInnerHTML={{__html: colors.map(c => {
      if (!c.startsWith('custom-')) return '';
      const hex = '#' + c.replace('custom-', '');
      const bgLight = hex + '20'; // 12% opacity
      const borderLight = hex + '40';
      const shadowHex = hex + '66';
      
      return `
        .text-${c} { color: ${hex} !important; }
        .bg-${c} { background-color: ${hex} !important; }
        .bg-${c}-light { background-color: ${bgLight} !important; }
        .bg-${c}-medium { background-color: ${hex}CC !important; }
        .bg-${c}-accent { background-color: ${hex}99 !important; }
        .bg-${c}-secondary { background-color: ${hex}66 !important; }
        .border-${c} { border-color: ${hex} !important; }
        .border-${c}-light { border-color: ${borderLight} !important; }
        .bg-${c}-highlight { background-color: ${hex}40 !important; }
        .from-${c}-start { --tw-gradient-from: ${hex} !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(255, 255, 255, 0)) !important; }
        .to-${c}-end { --tw-gradient-to: ${hex} !important; }
        .shadow-${c} { box-shadow: 0 4px 14px 0 ${shadowHex} !important; }
      `;
    }).join('\n')}} />
  );
};

export const PdfHome = ({
  onStart,
}: {
  onStart: (format?: "pdf" | "augment") => void;
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative mb-12"
      >
        <div className="absolute -inset-4 bg-indigo-500/20 blur-3xl rounded-full" />
        <h1 className="relative text-6xl sm:text-8xl font-black tracking-tighter text-slate-900 dark:text-white uppercase italic">
          Document{" "}
          <span className="text-indigo-600 drop-shadow-[0_0_15px_rgba(79,70,229,0.4)]">
            Engine
          </span>
        </h1>
      </motion.div>

      <div className="flex flex-wrap justify-center gap-6 max-w-4xl">
        <button
          onClick={() => onStart("pdf")}
          className="group relative px-10 py-6 bg-indigo-600 text-white font-black text-xl uppercase tracking-tighter rounded-[2rem] shadow-[0_8px_0_var(--color-indigo-900)] hover:shadow-[0_4px_0_var(--color-indigo-900)] hover:translate-y-[4px] active:shadow-none active:translate-y-[8px] transition-all overflow-hidden flex items-center justify-center gap-4 min-w-[240px]"
        >
          <span className="relative z-10 flex items-center gap-3">
            <FileText className="w-6 h-6" />
            PDF MODE
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        <button
          onClick={() => onStart("augment")}
          className="group relative px-10 py-6 bg-emerald-600 text-white font-black text-xl uppercase tracking-tighter rounded-[2rem] shadow-[0_8px_0_#064e3b] hover:shadow-[0_4px_0_#064e3b] hover:translate-y-[4px] active:shadow-none active:translate-y-[8px] transition-all overflow-hidden flex items-center justify-center gap-4 min-w-[240px]"
        >
          <span className="relative z-10 flex items-center gap-3">
            <Sparkles className="w-6 h-6" />
            AUGMENT MODE
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>
      </div>
    </div>
  );
};

export const PdfParser = ({
  onGenerate,
}: {
  onGenerate: (docs: PdfDocument[]) => void;
}) => {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [showPromptMenu, setShowPromptMenu] = useState(false);
  const docFileInputRef = useRef<HTMLInputElement>(null);

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      try {
        const match = content.match(
          /window\.jsonData\s*=\s*(\[[\s\S]*?\]);\s*[\s\S]*?document\.addEventListener/s,
        );
        if (match && match[1]) {
          const jsonStr = match[1].replace(/\\u003c/g, "<");
          const parsedDocs = JSON.parse(jsonStr);
          if (Array.isArray(parsedDocs) && parsedDocs.length > 0) {
            onGenerate(parsedDocs);
          } else {
            setError("No valid documents found in the uploaded document.");
          }
        } else {
          setError(
            "Could not find document data in the uploaded HTML file. Make sure it is an exported document.",
          );
        }
      } catch (err) {
        setError("Failed to parse the uploaded document file.");
      }
    };
    reader.readAsText(file);
    if (docFileInputRef.current) {
      docFileInputRef.current.value = "";
    }
  };

  const handleGenerate = () => {
    try {
      const trimmed = text.trim();

      // Helper to extract JSON objects from text, handling stacked objects and surrounding text
      const extractJsonObjects = (str: string) => {
        const objects: any[] = [];
        let depth = 0;
        let start = -1;
        let inString = false;
        let escape = false;

        for (let i = 0; i < str.length; i++) {
          const char = str[i];
          if (inString) {
            if (escape) {
              escape = false;
            } else if (char === "\\") {
              escape = true;
            } else if (char === '"') {
              inString = false;
            }
          } else {
            if (char === '"') {
              inString = true;
            } else if (char === "{") {
              if (depth === 0) start = i;
              depth++;
            } else if (char === "}") {
              depth--;
              if (depth === 0 && start !== -1) {
                try {
                  const objStr = str.substring(start, i + 1);
                  // Try to fix common JSON errors like trailing commas
                  const fixedObjStr = objStr.replace(/,\s*([}\]])/g, "$1");
                  const obj = JSON.parse(fixedObjStr);
                  if (obj && typeof obj === "object") {
                    objects.push(obj);
                  }
                } catch (e) {
                  console.warn("Failed to parse extracted JSON object:", e);
                }
                start = -1;
              }
            } else if (char === "[") {
              if (depth === 0) start = i;
              depth++;
            } else if (char === "]") {
              depth--;
              if (depth === 0 && start !== -1) {
                try {
                  const arrStr = str.substring(start, i + 1);
                  const fixedArrStr = arrStr.replace(/,\s*([}\]])/g, "$1");
                  const arr = JSON.parse(fixedArrStr);
                  if (Array.isArray(arr)) {
                    objects.push(...arr);
                  }
                } catch (e) {
                  console.warn("Failed to parse extracted JSON array:", e);
                }
                start = -1;
              }
            }
          }
        }
        return objects;
      };

      if (
        trimmed.startsWith("[") ||
        trimmed.startsWith("{") ||
        trimmed.includes("{")
      ) {
        let docs: any[] = [];
        try {
          // First try standard parsing, fixing trailing commas
          const fixedTrimmed = trimmed.replace(/,\s*([}\]])/g, "$1");
          let jsonToParse = fixedTrimmed;

          // Handle stacked JSON objects like }{ or } {
          if (fixedTrimmed.startsWith("{") && fixedTrimmed.endsWith("}")) {
            if (fixedTrimmed.match(/\}\s*\{/)) {
              jsonToParse = `[${fixedTrimmed.replace(/\}\s*\{/g, "},{")}]`;
            }
          }

          const parsed = JSON.parse(jsonToParse);
          docs = Array.isArray(parsed) ? parsed : [parsed];
        } catch (e) {
          // Fallback to robust extraction
          console.log(
            "Standard JSON parse failed, falling back to robust extraction",
            e,
          );
          docs = extractJsonObjects(trimmed);
        }

        if (Array.isArray(docs) && docs.length > 0) {
          // Filter out non-document objects
          const validDocs = docs.filter(
            (doc) => doc && doc.blocks && Array.isArray(doc.blocks),
          );
          if (validDocs.length > 0) {
            onGenerate(validDocs);
          } else {
            setError(
              'Found JSON objects, but they do not match the expected document format (missing "blocks" array).',
            );
          }
        } else {
          setError("Could not extract valid JSON documents from the input.");
        }
      } else {
        // Try CSV parsing
        const parsedCsv = parseCSV(trimmed);
        if (parsedCsv.length < 2) {
          setError(
            "Invalid CSV format. Must have headers and at least one row.",
          );
          return;
        }
        const headers = parsedCsv[0].map((h) =>
          h.toLowerCase().replace(/[^a-z0-9]/g, ""),
        );

        const groupIdx = headers.indexOf("group");
        const titleIdx = headers.indexOf("documenttitle");
        const typeIdx = headers.indexOf("blocktype");
        const contentIdx = headers.indexOf("content");
        const itemsIdx = headers.indexOf("items");
        const langIdx = headers.indexOf("language");
        const termIdx = headers.indexOf("term");
        const defIdx = headers.indexOf("definition");
        const colsIdx = headers.indexOf("columns");
        const rowsIdx = headers.indexOf("rows");
        const imgUrlIdx = headers.indexOf("imageurl");
        const imgCapIdx = headers.indexOf("imagecaption");

        if (titleIdx === -1 || typeIdx === -1) {
          setError("CSV must contain DocumentTitle and BlockType columns.");
          return;
        }

        const docsMap = new Map<string, PdfDocument>();

        for (let i = 1; i < parsedCsv.length; i++) {
          const row = parsedCsv[i];
          if (row.length === 0 || (row.length === 1 && !row[0])) continue;

          const title = row[titleIdx] || "Untitled Document";
          const group = groupIdx !== -1 ? row[groupIdx] : undefined;
          const docKey = `${group || "Ungrouped"}-${title}`;
          const type = row[typeIdx] as any;

          if (!docsMap.has(docKey)) {
            docsMap.set(docKey, { title, group, blocks: [] });
          }

          const block: any = { type };
          if (contentIdx !== -1 && row[contentIdx])
            block.content = row[contentIdx];
          if (langIdx !== -1 && row[langIdx]) block.language = row[langIdx];
          if (termIdx !== -1 && row[termIdx]) block.term = row[termIdx];
          if (defIdx !== -1 && row[defIdx]) block.definition = row[defIdx];
          if (imgUrlIdx !== -1 && row[imgUrlIdx])
            block.imageUrl = row[imgUrlIdx];
          if (imgCapIdx !== -1 && row[imgCapIdx])
            block.imageCaption = row[imgCapIdx];

          try {
            if (itemsIdx !== -1 && row[itemsIdx])
              block.items = JSON.parse(row[itemsIdx]);
            if (colsIdx !== -1 && row[colsIdx])
              block.columns = JSON.parse(row[colsIdx]);
            if (rowsIdx !== -1 && row[rowsIdx])
              block.rows = JSON.parse(row[rowsIdx]);
          } catch (e) {
            console.warn("Failed to parse JSON in CSV column for row", i);
          }

          docsMap.get(docKey)!.blocks.push(block);
        }

        onGenerate(Array.from(docsMap.values()));
      }
    } catch (e) {
      setError("Invalid format. Please ensure your JSON/CSV is valid.");
    }
  };

  function parseCSV(csv: string) {
    const result: string[][] = [];
    let row: string[] = [];
    let inQuotes = false;
    let currentVal = "";
    for (let i = 0; i < csv.length; i++) {
      const char = csv[i];
      if (inQuotes) {
        if (char === '"') {
          if (csv[i + 1] === '"') {
            currentVal += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          currentVal += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ",") {
          row.push(currentVal);
          currentVal = "";
        } else if (char === "\n") {
          row.push(currentVal);
          result.push(row);
          row = [];
          currentVal = "";
        } else if (char !== "\r") {
          currentVal += char;
        }
      }
    }
    if (currentVal || csv[csv.length - 1] === ",") {
      row.push(currentVal);
    }
    if (row.length > 0) {
      result.push(row);
    }
    return result;
  }

  const loadSample = () => {
    const sample = JSON.stringify(
      [
        {
          group: "Medical Sciences",
          title: "Cardiovascular Physiology & Anatomy",
          blocks: [
            { type: "heading", content: "1. The Heart: An Overview" },
            { type: "subheading", content: "Cardiac Chambers and Internal Structures" },
            {
              type: "paragraph",
              content:
                "The heart is a complex muscular organ responsible for pumping blood throughout the body. It consists of **four chambers**: two atria and two ventricles. The flow of blood is regulated by valves that ensure a one-way circuit.",
            },
            {
              type: "clinical_correlation",
              content:
                "Understanding the cardiac cycle is essential for diagnosing conditions like **Atrial Fibrillation** or **Heart Failure**. The efficiency of the left ventricle is often measured by the *Ejection Fraction*.",
            },
            {
              type: "high_yield",
              content:
                "The **SA Node** (Sinoatrial Node) is the natural pacemaker of the heart, located in the right atrium. It initiates the electrical impulse for each heartbeat.",
            },
            {
              type: "example",
              content:
                "Think of the heart as a dual-pump system. The right side pumps deoxygenated blood to the lungs (Pulmonary Circuit), while the left side pumps oxygenated blood to the rest of the body (Systemic Circuit).",
            },
            {
              type: "explanation",
              content:
                "Depolarization of the heart muscle cells leads to contraction (systole), while repolarization leads to relaxation (diastole). This electrical activity is what we measure with an ECG.",
            },
            {
              type: "tip",
              content:
                "Remember the mnemonic **'A' for Artery** (vessels that carry blood *Away* from the heart) and **'V' for Vein** (vessels that carry blood *to* the heart).",
            },
            {
              type: "dialogue",
              content:
                "Doctor: 'How long have you been feeling this shortness of breath?'\nPatient: 'It started about two weeks ago, especially when I climb stairs.'",
            },
            {
              type: "reference",
              content:
                "Source: *Guyton and Hall Textbook of Medical Physiology, 14th Edition*",
            },
            { type: "heading", content: "2. Interactive Anatomy & Terms" },
            {
              type: "paragraph",
              content:
                "Let's explore some interactive terms. The {{Myocardium|The muscular tissue of the heart}} is responsible for the actual pumping action. The ^^Aorta|ay-OR-tah^^ is the largest artery in the body.",
            },
            {
              type: "paragraph",
              content:
                "We can also look at corrections: The heart has ~~three|four~~ chambers. And translations: The heart (%%Cor|Latin for heart%%) is a vital organ.",
            },
            {
              type: "paragraph",
              content:
                "For a deep dive: The **Bundle of His|A collection of heart muscle cells specialized for electrical conduction that transmits the electrical impulses from the AV node to the point of the apex of the fascicular branches via the bundle branches.** is crucial for conduction.",
            },
            {
              type: "paragraph",
              content:
                "((Star|Important)) **Reveal Answer**: Which valve separates the left atrium from the left ventricle? !!Click to reveal|The Mitral (Bicuspid) Valve!!",
            },
            {
              type: "paragraph",
              content:
                ">>The History of the Stethoscope|The stethoscope was invented in France in 1816 by René Laennec at the Necker-Enfants Malades Hospital in Paris. It consisted of a wooden tube and was monaural. Laennec invented the stethoscope because he was not comfortable placing his ear directly onto a woman's chest to listen to her heart.<<",
            },
            {
              type: "paragraph",
              content:
                "??Cardiac Output|Cardiac output (CO) is the amount of blood pumped by the heart per minute. It is the product of the heart rate (HR), which is the number of heartbeats per minute, and the stroke volume (SV), which is the amount of blood pumped from the ventricle with each beat. CO = HR × SV.?? Click to see the full breakdown.",
            },
            {
              type: "paragraph",
              content:
                "@@Echocardiogram|An ultrasound of the heart used to visualize its structure and function.@@ Click to upload an example scan!",
            },
            {
              type: "vocabulary",
              term: "Systole",
              definition:
                "The phase of the heartbeat when the heart muscle contracts and pumps blood from the chambers into the arteries.",
            },
            {
              type: "disease",
              title: "Myocardial Infarction",
              children: [
                {
                  type: "text",
                  subType: "Definition",
                  content: "A myocardial infarction (MI), commonly known as a heart attack, occurs when blood flow decreases or stops to a part of the heart, causing damage to the heart muscle."
                },
                {
                  type: "text",
                  subType: "Classification",
                  content: "- **STEMI**: ST-segment elevation myocardial infarction (transmural).\n- **NSTEMI**: Non-ST-segment elevation myocardial infarction (subendocardial)."
                },
                {
                  type: "text",
                  subType: "Etiology",
                  content: "Most commonly caused by acute thrombus formation at the site of a ruptured atherosclerotic plaque. Less commonly caused by coronary artery spasm."
                },
                {
                  type: "text",
                  subType: "Clinical Features",
                  content: "Sudden onset of severe, crushing chest pain that radiates. Patients typically appear pale, diaphoretic, and in significant distress."
                },
                {
                  type: "text",
                  subType: "Signs",
                  content: "- Diaphoresis\n- Tachycardia or bradycardia\n- Gallop rhythm (S4)\n- Hypotension/Shock"
                },
                {
                  type: "text",
                  subType: "Symptoms",
                  content: "- Chest pain or discomfort (angina) which may travel into the shoulder, arm, back, neck, or jaw.\n- Shortness of breath.\n- Nausea, feeling faint, a cold sweat, or feeling tired."
                },
                {
                  type: "text",
                  subType: "Diagnosis",
                  content: "- **ECG**: ST elevation, T wave inversion, or new LBBB.\n- **Biomarkers**: Elevated Troponin I or T, CK-MB."
                },
                {
                  type: "text",
                  subType: "Differential Diagnosis",
                  content: "- Aortic Dissection\n- Pulmonary Embolism\n- Acute Pericarditis\n- Gastroesophageal Reflux"
                },
                {
                  type: "text",
                  subType: "Management",
                  content: "Immediate hospital admission, preferably to an intensive care or coronary care unit. Continuous ECG monitoring and symptom relief."
                },
                {
                  type: "text",
                  subType: "Treatment",
                  content: "- **Initial**: Aspirin, Nitroglycerin, Oxygen (if sats low), Morphine.\n- **Reperfusion**: Percutaneous Coronary Intervention (PCI) or Thrombolytic therapy."
                },
                {
                  type: "text",
                  subType: "Complications",
                  content: "- Arrhythmias (e.g., Ventricular fibrillation)\n- Heart failure\n- Cardiogenic shock\n- Ventricular wall rupture"
                },
                {
                  type: "text",
                  subType: "Risk Factors",
                  content: "- Age, male gender\n- Smoking\n- Hypertension\n- Hyperlipidemia\n- Diabetes mellitus\n- Family history"
                },
                {
                  type: "text",
                  subType: "Exam Traps & Keys",
                  content: "1. **The Silent MI**: Women, diabetics, and elderly patients often lack chest pain; look for 'dyspnea on exertion' or unexplained fatigue.\n2. **Time is Muscle**: Reperfusion within the 'Golden Hour' (first 60-90 mins) is the single most important prognostic factor.\n3. **Normal ECG?**: A normal initial ECG does NOT rule out MI; repeat serial ECGs and check high-sensitivity Troponins."
                }
              ]
            },
            {
              type: "table",
              columns: ["Chamber", "Inflow", "Outflow"],
              rows: [
                ["Right Atrium", "Vena Cava", "Tricuspid Valve"],
                ["Right Ventricle", "Tricuspid Valve", "Pulmonary Valve"],
                ["Left Atrium", "Pulmonary Veins", "Mitral Valve"],
                ["Left Ventricle", "Mitral Valve", "Aortic Valve"],
              ],
            },
            {
              type: "step",
              items: [
                "Electrical impulse starts at the **SA Node**.",
                "Impulse travels through the atria causing contraction.",
                "Impulse reaches the **AV Node** where it is slightly delayed.",
                "Impulse travels down the **Bundle of His** and **Purkinje Fibers**.",
                "Ventricles contract, pumping blood out.",
              ],
            },
            {
              type: "list",
              items: [
                "((Check|Done)) Anatomy Review",
                "((Zap|Fast)) Physiology Overview",
                "((Info|Note)) Clinical Correlations",
                "??What is the natural pacemaker of the heart?|AV Node|SA Node|Bundle of His|1??",
              ],
            },
            {
              type: "tip",
              content:
                "((Zap|Pro)) **Pro Tip**: Highlight key stats or quick facts in a visually dense but clean way.",
            },
            {
              type: "paragraph",
              content: "The heart beats about **100,000** times a day.",
            },
            {
              type: "paragraph",
              content: "It pumps about **2,000** gallons of blood.",
            },
            {
              type: "flashcard",
              front:
                "Which chamber of the heart has the thickest muscular wall?",
              back: "The **Left Ventricle**, because it must pump blood to the entire systemic circulation.",
            },
            {
              type: "paragraph",
              content:
                "Test your knowledge with this interactive matcher: [[Match|Mitochondria:Powerhouse|Nucleus:Brain|Ribosome:Protein Factory]]",
            },
            {
              type: "paragraph",
              content:
                'Can you find the error in this sentence? "The human body has !!FindError|206|105|An adult human has 206 bones!! bones."',
            },
            {
              type: "paragraph",
              content:
                "Practice your pronunciation: (((Record|Deoxyribonucleic Acid)))",
            },
            {
              type: "summary",
              content:
                "In summary, the cardiovascular system is a highly efficient transport network. By using interactive blocks like {{Ejection Fraction|The percentage of blood leaving your heart each time it contracts}}, students can better visualize and retain complex physiological concepts.",
            },
          ],
        },
      ],
      null,
      2,
    );
    setText(sample);
    setError("");
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-12 px-2 sm:px-4 space-y-6 sm:space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4 sm:gap-6">
        <div className="space-y-1 sm:space-y-3 text-center md:text-left">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase italic text-slate-900 dark:text-white leading-none">
            Load Data
          </h2>
          <p className="text-indigo-500 font-black text-[8px] sm:text-[10px] uppercase tracking-[0.2em]">
            Paste your JSON content
          </p>
        </div>
        <div className="flex flex-wrap justify-center md:justify-end gap-2 sm:gap-3">
          <input
            type="file"
            accept=".html"
            ref={docFileInputRef}
            onChange={handleDocUpload}
            className="hidden"
          />
          <button
            onClick={() => docFileInputRef.current?.click()}
            className="flex-1 sm:flex-none px-3 py-2.5 sm:px-6 sm:py-4 bg-white dark:bg-slate-900 border-b-4 border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 font-black uppercase text-[9px] sm:text-xs rounded-xl sm:rounded-2xl hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:border-emerald-200 transition-all flex items-center justify-center gap-1.5 sm:gap-3 shadow-sm active:translate-y-1 active:border-b-0"
          >
            <FileText className="w-3 h-3 sm:w-4 sm:h-4" /> Upload Doc
          </button>
          <button
            onClick={() => setShowPromptMenu(true)}
            className="flex-1 sm:flex-none px-3 py-2.5 sm:px-6 sm:py-4 bg-indigo-50 dark:bg-indigo-900/20 border-b-4 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-black uppercase text-[9px] sm:text-xs rounded-xl sm:rounded-2xl hover:bg-indigo-100 dark:hover:bg-indigo-900/30 hover:border-indigo-300 transition-all flex items-center justify-center gap-1.5 sm:gap-3 shadow-sm active:translate-y-1 active:border-b-0"
          >
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" /> AI Prompt
          </button>
          <button
            onClick={loadSample}
            className="flex-1 sm:flex-none px-3 py-2.5 sm:px-6 sm:py-4 bg-white dark:bg-slate-900 border-b-4 border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 font-black uppercase text-[9px] sm:text-xs rounded-xl sm:rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:border-indigo-200 transition-all flex items-center justify-center gap-1.5 sm:gap-3 shadow-sm active:translate-y-1 active:border-b-0"
          >
            <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" /> Load Sample
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showPromptMenu && (
          <PromptMenu onClose={() => setShowPromptMenu(false)} />
        )}
      </AnimatePresence>

      <div className="relative group">
        <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-300 rounded-[2rem] sm:rounded-[2.5rem] blur-xl opacity-10 group-hover:opacity-20 transition duration-1000"></div>
        <div className="relative bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2rem] p-1 shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            placeholder={`Paste JSON document data...\n\nExample JSON: [{"title": "...", "blocks": [{"type": "heading", "content": "..."}]}]`}
            className="w-full h-[250px] sm:h-[300px] md:h-[400px] p-4 sm:p-6 md:p-10 bg-slate-50/50 dark:bg-slate-800/50 rounded-[1.3rem] sm:rounded-[1.8rem] font-mono text-xs sm:text-sm focus:bg-white dark:focus:bg-slate-800 focus:ring-0 outline-none transition-all resize-none border-none text-slate-900 dark:text-slate-100"
          />
        </div>
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute bottom-10 left-10 flex items-center gap-3 text-white font-black text-xs uppercase bg-gradient-to-r from-red-500 to-rose-600 px-6 py-3 rounded-2xl shadow-xl z-20"
          >
            <AlertCircle className="w-5 h-5" /> {error}
          </motion.div>
        )}
      </div>

      <div className="flex justify-center pt-4">
        <button
          onClick={handleGenerate}
          disabled={!text.trim()}
          className="group relative px-8 py-4 sm:px-12 sm:py-6 md:px-16 md:py-8 bg-indigo-600 text-white font-black text-lg sm:text-xl uppercase tracking-tighter rounded-[2rem] shadow-[0_10px_0_var(--color-indigo-900)] hover:shadow-[0_5px_0_var(--color-indigo-900)] hover:translate-y-1 active:shadow-none active:translate-y-2.5 disabled:opacity-50 transition-all flex items-center gap-4"
        >
          GENERATE PDFS{" "}
          <ChevronRight className="w-7 h-7 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

const PromptMenu = ({ onClose }: { onClose: () => void }) => {
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [targetMode, setTargetMode] = useState<"document" | "presentation">(
    "document",
  );
  const [syntaxes, setSyntaxes] = useState<Record<string, boolean>>({
    tooltips: true,
    reveal: true,
    expandable: true,
    badges: true,
    quiz: true,
    explanation: true,
    photo: false,
    translation: false,
    correction: false,
    pronunciation: false,
    deep_dive: false,
    find_error: false,
    voice: false,
    matcher: false,
  });
  const [types, setTypes] = useState<Record<string, boolean>>({
    heading: true,
    subheading: true,
    paragraph: true,
    high_yield: true,
    note: true,
    warning: false,
    summary: false,
    code: false,
    quote: false,
    list: true,
    step: false,
    vocabulary: false,
    table: false,
    image: false,
    example: true,
    explanation: true,
    clinical_correlation: true,
    tip: true,
    reference: true,
    dialogue: true,
    flashcard: true,
    disease: false,
  });
  const [diseaseSubtypes, setDiseaseSubtypes] = useState<Record<string, boolean>>({
    definition: true,
    etiology: true,
    classification: true,
    riskFactors: true,
    clinicalFeatures: true,
    signs: true,
    symptoms: true,
    diagnosis: true,
    differentialDiagnosis: true,
    complications: true,
    management: true,
    treatment: true,
    traps: true,
  });
  const [copied, setCopied] = useState(false);

  const toggleType = (key: string) => {
    setTypes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleDiseaseSubtype = (key: string) => {
    setDiseaseSubtypes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSyntax = (key: string) => {
    setSyntaxes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const interactiveSyntaxData = [
    {
      id: "tooltips",
      label: "Term Tooltips",
      syntax: "{{Term|Def}}",
      desc: "Shows a definition on hover.",
      sample: "The {{Myocardium|Heart muscle}} is thick.",
    },
    {
      id: "reveal",
      label: "Reveal",
      syntax: "!!Label|Content!!",
      desc: "Click to reveal hidden content.",
      sample: "Answer: !!Click|The SA Node!!",
    },
    {
      id: "expandable",
      label: "Expandable",
      syntax: ">>Title|Content<<",
      desc: "A collapsible section for details.",
      sample: ">>ECG Analysis|The P-wave...<<",
    },
    {
      id: "badges",
      label: "Badges",
      syntax: "((Type|Content))",
      desc: "Visual icons (Star, Info, etc).",
      sample: "((Star|High Yield)) Important.",
    },
    {
      id: "quiz",
      label: "Quiz",
      syntax: "??Q|O1|O2|Idx??",
      desc: "Multiple choice questions.",
      sample: "??2+2?|3|4|5|1??",
    },
    {
      id: "explanation",
      label: "Explanation",
      syntax: "??Text|Info??",
      desc: "Dashed underline for extra info.",
      sample: "The ??Cycle|Events...?? is complex.",
    },
    {
      id: "photo",
      label: "Interactive Photo",
      syntax: "@@Text|Info@@",
      desc: "Click to upload/view related image.",
      sample: "See the @@Valve|Info@@ in action.",
    },
    {
      id: "translation",
      label: "Translation",
      syntax: "%%Text|Trans%%",
      desc: "Shows translation on hover.",
      sample: "Heart (%%Cor|Latin%%) is vital.",
    },
    {
      id: "correction",
      label: "Correction",
      syntax: "~~Old|New~~",
      desc: "Strikethrough with correction.",
      sample: "Heart has ~~3|4~~ chambers.",
    },
    {
      id: "pronunciation",
      label: "Pronunciation",
      syntax: "^^Text|Phonetic^^",
      desc: "Shows how to say the word.",
      sample: "The ^^Aorta|ay-OR-tah^^ is large.",
    },
    {
      id: "deep_dive",
      label: "Deep Dive",
      syntax: "**Text|Detail**",
      desc: "Bold text with a popup detail.",
      sample: "The **Bundle|Detail** transmits.",
    },
    {
      id: "find_error",
      label: "Find Error",
      syntax: "!!FindError|...!!",
      desc: "Interactive error finding game.",
      sample: "!!FindError|4|3|Heart has 4!!",
    },
    {
      id: "voice",
      label: "Voice Record",
      syntax: "(((Record|Phrase)))",
      desc: "Practice speaking the phrase.",
      sample: "Say: (((Record|Heart)))",
    },
    {
      id: "matcher",
      label: "Matcher",
      syntax: "[[Match|A:1|B:2]]",
      desc: "Drag and drop matching game.",
      sample: "[[Match|Heart:Pump|Lungs:Air]]",
    },
  ];

  const applyTemplate = (template: string) => {
    if (template === "medical") {
      setTypes((prev) => ({
        ...prev,
        heading: true,
        paragraph: true,
        clinical_correlation: true,
        high_yield: true,
        flashcard: true,
      }));
      setSyntaxes((prev) => ({
        ...prev,
        tooltips: true,
        reveal: true,
        explanation: true,
        photo: true,
        deep_dive: true,
      }));
    } else if (template === "language") {
      setTypes((prev) => ({
        ...prev,
        heading: true,
        paragraph: true,
        vocabulary: true,
        dialogue: true,
        flashcard: true,
      }));
      setSyntaxes((prev) => ({
        ...prev,
        translation: true,
        pronunciation: true,
        voice: true,
        matcher: true,
      }));
    } else if (template === "quiz") {
      setTypes((prev) => ({
        ...prev,
        heading: true,
        flashcard: true,
      }));
      setSyntaxes((prev) => ({
        ...prev,
        quiz: true,
        reveal: true,
        find_error: true,
        matcher: true,
      }));
    }
  };

  const handleCopy = () => {
    let prompt = `Act as an expert content creator. Generate a ${targetMode === "presentation" ? "presentation-optimized" : "structured"} document in ${format.toUpperCase()} format.\n\n`;

    if (targetMode === "presentation") {
      prompt += `PRESENTATION OPTIMIZATION RULES:\n`;
      prompt += `- Each block will be rendered as a SINGLE SLIDE.\n`;
      prompt += `- Content per slide should be "fitting": not just one sentence, but not a wall of text either. Aim for 3-5 key points or a well-structured paragraph.\n`;
      prompt += `- Use "heading" blocks for title slides or section breaks.\n`;
      prompt += `- Use "high_yield", "warning", and "summary" blocks for high-impact visual slides.\n`;
      prompt += `- Break complex topics into a sequence of slides rather than cramming one slide.\n`;
      prompt += `- Ensure a logical flow from one slide (block) to the next.\n\n`;
    }

    if (format === "json") {
      prompt += `The output MUST be an array of objects, where each object represents a document.\n`;
      prompt += `Document Structure:\n[\n  {\n    "group": "Category Name (Optional)",\n    "title": "Document Title",\n    "blocks": [\n`;
      prompt += `      // Blocks go here\n    ]\n  }\n]\n\n`;
    } else {
      prompt += `The output MUST be a CSV with the following columns: Group, DocumentTitle, BlockType, Content, Items, Language, Term, Definition, Columns, Rows, ImageUrl, ImageCaption.\n`;
      prompt += `Use JSON strings for arrays in CSV columns like Items, Columns, and Rows.\n\n`;
    }

    prompt += `Available Block Types (use ONLY these):\n`;

    if (types.heading)
      prompt += `- "heading": Main titles. Example: {"type": "heading", "content": "Anatomy of the Heart"}\n`;
    if (types.subheading)
      prompt += `- "subheading": Targeted sub-headers for sections. Example: {"type": "subheading", "content": "Valves and Vessels"}\n`;
    if (types.paragraph)
      prompt += `- "paragraph": Standard text. Example: {"type": "paragraph", "content": "The heart is a muscular organ..."}\n`;
    if (types.high_yield)
      prompt += `- "high_yield": Critical facts. Example: {"type": "high_yield", "content": "The left ventricle is the thickest chamber."}\n`;
    if (types.note)
      prompt += `- "note": Supplementary info. Example: {"type": "note", "content": "The heart beats about 100,000 times a day."}\n`;
    if (types.warning)
      prompt += `- "warning": Alerts/pitfalls. Example: {"type": "warning", "content": "Do not confuse the atrium with the ventricle."}\n`;
    if (types.summary)
      prompt += `- "summary": Executive summaries. Example: {"type": "summary", "content": "In summary, the heart pumps blood through two circuits."}\n`;
    if (types.example)
      prompt += `- "example": Illustrative examples. Example: {"type": "example", "content": "Consider a pump in a water system..."}\n`;
    if (types.explanation)
      prompt += `- "explanation": Detailed breakdowns. Example: {"type": "explanation", "content": "The process of depolarization begins at the SA node..."}\n`;
    if (types.clinical_correlation)
      prompt += `- "clinical_correlation": Medical/practical links. Example: {"type": "clinical_correlation", "content": "Atrial fibrillation increases stroke risk."}\n`;
    if (types.tip)
      prompt += `- "tip": Helpful hints. Example: {"type": "tip", "content": "Remember 'A' for Artery (Away from heart)."}\n`;
    if (types.reference)
      prompt += `- "reference": Citations/sources. Example: {"type": "reference", "content": "Guyton and Hall, Textbook of Medical Physiology"}\n`;
    if (types.dialogue)
      prompt += `- "dialogue": Quotes or conversations. Example: {"type": "dialogue", "content": "Patient: 'I feel a fluttering in my chest.'"}\n`;
    if (types.flashcard)
      prompt += `- "flashcard": A 3D flip card for self-testing. Example: {"type": "flashcard", "front": "What is X?", "back": "X is..."}\n`;
    if (types.code)
      prompt += `- "code": Code snippets. Example: {"type": "code", "content": "print('Heart rate: 72')", "language": "python"}\n`;
    if (types.quote)
      prompt += `- "quote": Famous quotes. Example: {"type": "quote", "content": "The heart has its reasons..."}\n`;
    if (types.list)
      prompt += `- "list": Bullet points. Example: {"type": "list", "items": ["Atria", "Ventricles"]}\n`;
    if (types.step)
      prompt += `- "step": Sequential steps. Example: {"type": "step", "items": ["Deoxygenated blood enters...", "Right atrium contracts..."]}\n`;
    if (types.vocabulary)
      prompt += `- "vocabulary": Terms/Defs. Example: {"type": "vocabulary", "term": "Systole", "definition": "Contraction phase"}\n`;
    if (types.table)
      prompt += `- "table": Data grids. Example: {"type": "table", "columns": ["Chamber", "Function"], "rows": [["RA", "Receives blood"], ["RV", "Pumps blood"]]}\n`;
    if (types.image)
      prompt += `- "image": Visuals. Example: {"type": "image", "imageUrl": "url", "imageCaption": "Heart diagram"}\n`;
    if (types.disease) {
      const diseaseActiveMap: Record<string, string> = {
        definition: "Definition",
        classification: "Classification",
        etiology: "Etiology",
        clinicalFeatures: "Clinical Features",
        signs: "Signs",
        symptoms: "Symptoms",
        diagnosis: "Diagnosis",
        differentialDiagnosis: "Differential Diagnosis",
        management: "Management",
        treatment: "Treatment",
        complications: "Complications",
        riskFactors: "Risk Factors",
        traps: "Exam Traps & Keys"
      };
      const activeDiseaseList = Object.entries(diseaseSubtypes)
        .filter(([_, isEnabled]) => isEnabled)
        .map(([key]) => diseaseActiveMap[key] || key)
        .join(", ");
      
      const exampleChildren = Object.entries(diseaseSubtypes)
        .filter(([_, isEnabled]) => isEnabled)
        .map(([key]) => `{"type": "text", "subType": "${key}", "content": "..."}`)
        .join(", ");

      prompt += `- "disease": Comprehensive disease overviews. Works as a container for specific sub-types. Set the title of the disease on "title". Depending on the provided text, extract the information and generate child blocks ONLY for the following allowed sections: ${activeDiseaseList || 'None'}. YOU MUST ADD A SEPARATE CHILD BLOCK FOR EACH SECTION. Each child block must have "type" as "text" (or "list", "paragraph", etc.) AND "subType" property set exactly to the raw key of the section (e.g. "definition", "etiology", "clinicalFeatures", "traps"). Example: {"type": "disease", "title": "Pneumonia", "children": [${exampleChildren}]}. Note: The "traps" section should focus on the most important high-yield facts, common exam pitfalls, and a summary of critical "must-know" information.\n`;
    }

    prompt += `\nMARKDOWN INSTRUCTIONS:\n`;
    prompt += `You MUST use Markdown formatting inside "content", "definition", "items", and table cells to enhance readability.\n`;
    prompt += `- Use **bold** for emphasis.\n`;
    prompt += `- Use *italics* for secondary emphasis.\n`;
    prompt += `- Use \`inline code\` for technical terms.\n`;

    prompt += `\nINTERACTIVE SYNTAX (CRITICAL):\n`;
    prompt += `You MUST use these special syntaxes frequently to make the document interactive:\n`;
    if (syntaxes.tooltips)
      prompt += `- **Term Tooltips**: {{Term|Definition}} or [[Term|Definition]]. Example: "The {{Myocardium|The muscular tissue of the heart}} is thick."\n`;
    if (syntaxes.reveal)
      prompt += `- **Reveal**: !!Label|Hidden Content!!. Example: "Answer: !!Click to see|The SA Node!!" \n`;
    if (syntaxes.expandable)
      prompt += `- **Expandable**: >>Title|Content<<. Example: ">>Detailed ECG Analysis|The P-wave represents atrial depolarization...<<" \n`;
    if (syntaxes.badges)
      prompt += `- **Badges**: ((Type|Content)). Types: Star, Info, Check, Zap, Heart. Example: "((Star|High Yield)) Focus on this."\n`;
    if (syntaxes.quiz)
      prompt += `- **Quiz**: ??Question|Option1|Option2|...|CorrectIndex??. Example: "??What is 2+2?|3|4|5|1??" (CorrectIndex is 0-indexed)\n`;
    if (syntaxes.explanation)
      prompt += `- **Explanation**: ??Text|Detailed Explanation??. Example: "The ??Cardiac Cycle|The sequence of events...?? is complex."\n`;
    if (syntaxes.photo)
      prompt += `- **Interactive Photo**: @@Text|Detailed Info@@. Example: "See the @@Mitral Valve|A dual-flap valve...@@ in action."\n`;
    if (syntaxes.translation)
      prompt += `- **Translation**: %%Text|Translation%%. Example: "The heart (%%Cor|Latin for heart%%) is vital."\n`;
    if (syntaxes.correction)
      prompt += `- **Correction**: ~~Incorrect Text|Corrected Text~~. Example: "The heart has ~~three|four~~ chambers."\n`;
    if (syntaxes.pronunciation)
      prompt += `- **Pronunciation**: ^^Text|Pronunciation^^. Example: "The ^^Aorta|ay-OR-tah^^ is the largest artery."\n`;
    if (syntaxes.deep_dive)
      prompt += `- **Deep Dive**: **Text|Detail**. Example: "The **Bundle of His|A collection of heart muscle cells...** transmits impulses."\n`;
    if (syntaxes.find_error)
      prompt += `- **Find the Error**: !!FindError|Correct Text|The Error|Explanation!!. Example: "The heart has !!FindError|four|three|The human heart has 4 chambers!! chambers."\n`;
    if (syntaxes.voice)
      prompt += `- **Voice Record**: (((Record|Target Phrase))). Example: "Practice saying: (((Record|Mitochondria)))"\n`;
    if (syntaxes.matcher)
      prompt += `- **Matcher**: [[Match|Term1:Def1|Term2:Def2|...]]. Example: "[[Match|Heart:Pumps blood|Lungs:Gas exchange]]"\n`;

    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <OverlayPortal>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
        onClick={onClose}
      >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 my-8 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight italic">
              AI Prompt Builder
            </h3>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">
              Select blocks & format
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-8">
          {/* Quick Templates */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
              0. Quick Templates
            </h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => applyTemplate("medical")}
                className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                Medical Case Study
              </button>
              <button
                onClick={() => applyTemplate("language")}
                className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-800 hover:bg-blue-100 transition-colors"
              >
                Language Learning
              </button>
              <button
                onClick={() => applyTemplate("quiz")}
                className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100 dark:border-amber-800 hover:bg-amber-100 transition-colors"
              >
                Interactive Quiz
              </button>
            </div>
          </div>

          {/* Target Experience Selection */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
              1. Target Experience
            </h4>
            <div className="flex gap-4">
              <button
                onClick={() => setTargetMode("document")}
                className={`flex-1 py-3 rounded-xl font-bold uppercase text-sm border-2 transition-all flex items-center justify-center gap-2 ${targetMode === "document" ? "border-indigo-600 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"}`}
              >
                <FileText className="w-4 h-4" /> Document
              </button>
              <button
                onClick={() => setTargetMode("presentation")}
                className={`flex-1 py-3 rounded-xl font-bold uppercase text-sm border-2 transition-all flex items-center justify-center gap-2 ${targetMode === "presentation" ? "border-indigo-600 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"}`}
              >
                <PlayCircle className="w-4 h-4" /> Presentation
              </button>
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
              2. Output Format
            </h4>
            <div className="flex gap-4">
              <button
                onClick={() => setFormat("json")}
                className={`flex-1 py-3 rounded-xl font-bold uppercase text-sm border-2 transition-all ${format === "json" ? "border-indigo-600 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"}`}
              >
                JSON
              </button>
              <button
                onClick={() => setFormat("csv")}
                className={`flex-1 py-3 rounded-xl font-bold uppercase text-sm border-2 transition-all ${format === "csv" ? "border-indigo-600 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400"}`}
              >
                CSV
              </button>
            </div>
          </div>

          {/* Block Types */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
              3. Enable Block Types
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(types).map(([key, isEnabled]) => (
                <button
                  key={key}
                  onClick={() => toggleType(key)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${isEnabled ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 dark:border-indigo-500" : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"}`}
                >
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${isEnabled ? "bg-indigo-600 text-white" : "bg-slate-200 dark:bg-slate-700"}`}
                  >
                    {isEnabled && <Check className="w-3 h-3" />}
                  </div>
                  <span
                    className={`font-bold text-sm capitalize ${isEnabled ? "text-indigo-900 dark:text-indigo-100" : "text-slate-600 dark:text-slate-200"}`}
                  >
                    {key.replace("_", " ")}
                  </span>
                </button>
              ))}
            </div>
            {types.disease && (
              <div className="mt-8 p-4 md:p-6 rounded-2xl border-2 border-rose-100 bg-rose-50/30 dark:border-rose-900/40 dark:bg-rose-900/10 space-y-4">
                <h4 className="flex items-center gap-2 font-black uppercase text-sm tracking-wider text-slate-800 dark:text-white">
                  <Syringe className="w-4 h-4 text-rose-500" />
                  Disease Subtypes Configuration
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {Object.entries(diseaseSubtypes).map(([key, isEnabled]) => (
                    <button
                      key={key}
                      onClick={() => toggleDiseaseSubtype(key)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${isEnabled ? "border-rose-500 bg-rose-50/50 dark:bg-rose-900/20 dark:border-rose-500" : "border-rose-100 dark:border-slate-800 hover:border-rose-200 dark:hover:border-slate-700"}`}
                    >
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${isEnabled ? "bg-rose-600 text-white" : "bg-slate-200 dark:bg-slate-700"}`}
                      >
                        {isEnabled && <Check className="w-3 h-3" />}
                      </div>
                      <span
                        className={`font-bold text-sm capitalize ${isEnabled ? "text-rose-900 dark:text-rose-100" : "text-slate-600 dark:text-slate-200"}`}
                      >
                         {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Syntaxes */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">
              4. Interactive Syntaxes
            </h4>
            <div className="grid grid-cols-1 gap-3">
              {interactiveSyntaxData.map((item) => {
                const isEnabled = syntaxes[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleSyntax(item.id)}
                    className={`flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${isEnabled ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 dark:border-indigo-500" : "border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700"}`}
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${isEnabled ? "bg-indigo-600 text-white" : "bg-slate-200 dark:bg-slate-700"}`}
                      >
                        {isEnabled && <Check className="w-4 h-4" />}
                      </div>
                      <div className="flex flex-col">
                        <span
                          className={`font-black text-sm ${isEnabled ? "text-indigo-900 dark:text-indigo-100" : "text-slate-900 dark:text-white"}`}
                        >
                          {item.label}
                        </span>
                        <code className="text-[10px] font-mono text-indigo-500 font-bold">
                          {item.syntax}
                        </code>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-slate-500 font-medium leading-tight mb-1">
                        {item.desc}
                      </p>
                      <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                        <p className="text-[9px] font-mono text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">
                          Sample: {item.sample}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 border-t border-slate-100 dark:border-slate-800 shrink-0">
          <button
            onClick={handleCopy}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" /> Copied to Clipboard!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5" /> Copy AI Instructions
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  </OverlayPortal>
);
};

const TableOfContents = ({
  documents,
  pdfTheme,
  themeColor,
  onClose,
  customTheme,
}: {
  documents: PdfDocument[];
  pdfTheme: PdfTheme;
  themeColor: ThemeColor;
  onClose: () => void;
  customTheme?: PdfCustomTheme;
}) => {
  const activeColorThemes = colorThemes;
  const theme = activeColorThemes[themeColor];

  const headings = documents.flatMap((doc) =>
    doc.blocks
      .filter((b) => b.type === "heading")
      .map((b) => ({
        title: doc.title,
        content: b.content,
        id: `heading-${cleanText(b.content).toLowerCase().replace(/\s+/g, "-")}`,
      })),
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      className={`fixed left-0 top-0 h-full w-80 z-[200] ${false ? "bg-white border-r-8 border-black p-8" : false ? "bg-slate-950/90 backdrop-blur-2xl border-r-2 border-indigo-500/30 p-8" : "bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border-r border-slate-100 dark:border-slate-800 p-8"} shadow-2xl overflow-y-auto custom-scrollbar group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:border-r group-[.visual-liquid-glass]/liquid-glass:border-white/10 group-[.visual-liquid-glass]/liquid-glass:p-10 group-[.visual-liquid-glass]/liquid-glass:shadow-none`}
      style={
        customTheme?.enabled
          ? {
              backgroundColor: customTheme.backgroundColor,
              borderRightColor: customTheme.primaryColor,
              fontFamily: customTheme.bodyFont,
            }
          : {}
      }
    >
      <div className="flex justify-between items-center mb-8">
        <h2
          className={`text-2xl font-black uppercase tracking-tighter ${false ? "text-white" : "text-slate-900 dark:text-white"}`}
          style={
            customTheme?.enabled
              ? {
                  color: customTheme.primaryColor,
                  fontFamily: customTheme.headingFont,
                }
              : {}
          }
        >
          Contents
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
        >
          <X
            className="w-6 h-6"
            style={customTheme?.enabled ? { color: customTheme.textColor } : {}}
          />
        </button>
      </div>
      <div className="space-y-6">
        {headings.length === 0 ? (
          <p
            className="text-slate-500 text-sm italic"
            style={
              customTheme?.enabled
                ? { color: customTheme.textColor + "88" }
                : {}
            }
          >
            No headings found in document.
          </p>
        ) : (
          headings.map((h, i) => (
            <button
              key={i}
              onClick={() => scrollTo(h.id)}
              className={`w-full text-left group transition-all`}
            >
              <p
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1"
                style={
                  customTheme?.enabled
                    ? { color: customTheme.primaryColor + "88" }
                    : {}
                }
              >
                {h.title}
              </p>
              <p
                className={`text-sm font-bold ${false ? "text-indigo-200 group-hover:text-white" : "text-slate-700 dark:text-slate-300 group-hover:text-indigo-600"} transition-colors`}
                style={
                  customTheme?.enabled ? { color: customTheme.textColor } : {}
                }
              >
                {cleanText(h.content)}
              </p>
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
};

const ThemeBuilderModal = ({
  theme,
  onUpdate,
  onClose,
  pdfTheme,
}: {
  theme: PdfCustomTheme;
  onUpdate: (theme: PdfCustomTheme) => void;
  onClose: () => void;
  pdfTheme: PdfTheme;
}) => {
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdate({ ...theme, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar ${false ? "bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] p-8" : false ? "bg-slate-950 border-2 border-indigo-500/30 rounded-[2.5rem] p-10" : "bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-slate-100 dark:border-slate-800"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2
              className={`text-3xl font-black uppercase tracking-tighter ${false ? "text-white" : "text-slate-900 dark:text-white"}`}
            >
              Theme Builder
            </h2>
            <p className="text-slate-500 font-medium">
              Customize your document's visual identity
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8">
          {/* Logo Upload */}
          <div className="space-y-4">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">
              Custom Logo
            </label>
            <div className="flex items-center gap-6">
              <div
                className={`w-24 h-24 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-800/50`}
              >
                {theme.logo ? (
                  <img
                    src={theme.logo}
                    className="w-full h-full object-contain"
                    alt="Logo preview"
                  />
                ) : (
                  <Upload className="w-8 h-8 text-slate-300" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm cursor-pointer hover:bg-indigo-700 transition-colors"
                >
                  Upload Logo
                </label>
                {theme.logo && (
                  <button
                    onClick={() => onUpdate({ ...theme, logo: undefined })}
                    className="block text-xs font-bold text-rose-500 hover:text-rose-600"
                  >
                    Remove Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Font Pairs */}
          <div className="space-y-4">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">
              Font Pairing
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fontPairs.map((pair) => (
                <button
                  key={pair.name}
                  onClick={() =>
                    onUpdate({
                      ...theme,
                      headingFont: pair.heading,
                      bodyFont: pair.body,
                    })
                  }
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${theme.headingFont === pair.heading ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20" : "border-slate-100 dark:border-slate-800 hover:border-slate-200"}`}
                >
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                    {pair.name}
                  </p>
                  <p
                    className="text-lg font-bold text-slate-900 dark:text-white"
                    style={{ fontFamily: pair.heading }}
                  >
                    Heading Font
                  </p>
                  <p
                    className="text-sm text-slate-500"
                    style={{ fontFamily: pair.body }}
                  >
                    Body text preview
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-4">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">
              Color Palette
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Primary
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) =>
                      onUpdate({ ...theme, primaryColor: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {theme.primaryColor}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Secondary
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.secondaryColor}
                    onChange={(e) =>
                      onUpdate({ ...theme, secondaryColor: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {theme.secondaryColor}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Accent
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.accentColor}
                    onChange={(e) =>
                      onUpdate({ ...theme, accentColor: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {theme.accentColor}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Background
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.backgroundColor}
                    onChange={(e) =>
                      onUpdate({ ...theme, backgroundColor: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {theme.backgroundColor}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Text
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.textColor}
                    onChange={(e) =>
                      onUpdate({ ...theme, textColor: e.target.value })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold">
                    {theme.textColor}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Typography */}
          <div className="space-y-6">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">
              Advanced Typography
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Font Weight
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {theme.fontWeight}
                  </span>
                </div>
                <select
                  value={theme.fontWeight}
                  onChange={(e) =>
                    onUpdate({ ...theme, fontWeight: e.target.value })
                  }
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold"
                >
                  <option value="300">Light (300)</option>
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500)</option>
                  <option value="600">Semibold (600)</option>
                  <option value="700">Bold (700)</option>
                  <option value="800">Extra Bold (800)</option>
                  <option value="900">Black (900)</option>
                </select>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Line Height
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {theme.lineHeight}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.1"
                  value={theme.lineHeight}
                  onChange={(e) =>
                    onUpdate({
                      ...theme,
                      lineHeight: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Letter Spacing
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {theme.letterSpacing}px
                  </span>
                </div>
                <input
                  type="range"
                  min="-1"
                  max="5"
                  step="0.5"
                  value={theme.letterSpacing}
                  onChange={(e) =>
                    onUpdate({
                      ...theme,
                      letterSpacing: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          {/* Layout & Spacing */}
          <div className="space-y-6">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400">
              Layout & Spacing
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Page Margins
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {theme.margins}px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="4"
                  value={theme.margins}
                  onChange={(e) =>
                    onUpdate({ ...theme, margins: parseInt(e.target.value) })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Content Gap
                  </p>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {theme.contentGap}px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  step="4"
                  value={theme.contentGap}
                  onChange={(e) =>
                    onUpdate({ ...theme, contentGap: parseInt(e.target.value) })
                  }
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <button
              onClick={() => onUpdate({ ...theme, enabled: !theme.enabled })}
              className={`px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${theme.enabled ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/40" : "bg-slate-100 text-slate-400 hover:bg-slate-200"}`}
            >
              {theme.enabled ? "Custom Theme Active" : "Enable Custom Theme"}
            </button>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-105 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const optimizePdfBlocks = (blocks: PdfBlock[]): PdfBlock[] => {
  return blocks;
};

export const PdfViewer = ({
  documents: initialDocuments,
  onBack,
  setDarkMode,
  pdfTheme,
  setPdfTheme,
  isPhotoModeEnabled,
  setIsPhotoModeEnabled,
  onSavePdf,
  appTheme,
  onOpenGlobalThemes,
}: {
  documents: PdfDocument[];
  onBack: () => void;
  setDarkMode?: (dark: boolean) => void;
  pdfTheme: PdfTheme;
  setPdfTheme: (theme: PdfTheme) => void;
  isPhotoModeEnabled: boolean;
  setIsPhotoModeEnabled: (val: boolean) => void;
  onSavePdf?: (docs: PdfDocument[]) => void;
  appTheme?: string;
  onOpenGlobalThemes?: () => void;
}) => {
  const isOverlayMode = appTheme === 'arcane' || appTheme === 'liquid-glass' || appTheme === 'fluid' || appTheme === 'hollow-knight';

  const [documents, setDocuments] = useState(() =>
    initialDocuments.map((doc) => ({
      ...doc,
      blocks: optimizePdfBlocks(doc.blocks),
    })),
  );
  const [showMenu, setShowMenu] = useState(false);
  const [isPhotoModeOpen, setIsPhotoModeOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<PdfBlock | null>(null);
  const [targetInsert, setTargetInsert] = useState<{ docIndex: number; blockIndex: number } | null>(null);

  const [showToc, setShowToc] = useState(false);
  const [includeToc, setIncludeToc] = useState(() => {
    const saved = localStorage.getItem("pdfIncludeToc");
    return saved ? JSON.parse(saved) === true : true;
  });
  const [includeCover, setIncludeCover] = useState(() => {
    const saved = localStorage.getItem("pdfIncludeCover");
    return saved ? JSON.parse(saved) === true : true;
  });
  const [exportStyle, setExportStyle] = useState<'standard'|'drastic'|'fancy'|'theme'>(() => {
    const saved = localStorage.getItem("pdfExportStyle");
    return (saved as 'standard'|'drastic'|'fancy'|'theme') || 'standard';
  });
  const [enableGradients, setEnableGradients] = useState(() => {
    const saved = localStorage.getItem("pdfEnableGradients");
    return saved ? JSON.parse(saved) === true : false;
  });

  useEffect(() => {
    localStorage.setItem("pdfIncludeToc", JSON.stringify(includeToc));
  }, [includeToc]);

  useEffect(() => {
    localStorage.setItem("pdfIncludeCover", JSON.stringify(includeCover));
  }, [includeCover]);

  useEffect(() => {
    localStorage.setItem("pdfExportStyle", exportStyle);
  }, [exportStyle]);

  useEffect(() => {
    localStorage.setItem("pdfEnableGradients", JSON.stringify(enableGradients));
  }, [enableGradients]);
  const [customTheme, setCustomTheme] = useState<PdfCustomTheme>(() => {
    const saved = localStorage.getItem("pdfCustomTheme");
    return saved
      ? JSON.parse(saved)
      : {
          enabled: false,
          headingFont: "Inter",
          bodyFont: "Inter",
          primaryColor: "#4f46e5",
          secondaryColor: "#6366f1",
          accentColor: "#818cf8",
          backgroundColor: "#f8fafc",
          textColor: "#0f172a",
          fontWeight: "400",
          lineHeight: 1.6,
          letterSpacing: 0,
          margins: 40,
          contentGap: 24,
        };
  });

  const [uploadedPdfFont, setUploadedPdfFont] = useState<{name: string, dataUrl: string, fontFamilyName: string} | null>(() => {
    const saved = localStorage.getItem("uploadedPdfFont");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (uploadedPdfFont) {
        localStorage.setItem("uploadedPdfFont", JSON.stringify(uploadedPdfFont));
    } else {
        localStorage.removeItem("uploadedPdfFont");
    }
  }, [uploadedPdfFont]);

  useEffect(() => {
    if (uploadedPdfFont) {
      const style = document.createElement("style");
      style.innerHTML = `
        @font-face {
          font-family: '${uploadedPdfFont.fontFamilyName}';
          src: url('${uploadedPdfFont.dataUrl}');
        }
      `;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, [uploadedPdfFont]);

  useEffect(() => {
    localStorage.setItem("pdfCustomTheme", JSON.stringify(customTheme));
    if (customTheme.enabled) {
      if (customTheme.customUploadedFont && customTheme.headingFont === customTheme.customUploadedFont.fontFamilyName) {
        const style = document.createElement("style");
        style.innerHTML = `
          @font-face {
            font-family: '${customTheme.customUploadedFont.fontFamilyName}';
            src: url('${customTheme.customUploadedFont.dataUrl}');
          }
        `;
        document.head.appendChild(style);
        return () => {
          document.head.removeChild(style);
        };
      } else {
        const fonts = [customTheme.headingFont, customTheme.bodyFont];
        const link = document.createElement("link");
        link.href = `https://fonts.googleapis.com/css2?family=${fonts.map((f) => f.replace(/\s+/g, "+")).join("&family=")}&display=swap`;
        link.rel = "stylesheet";
        document.head.appendChild(link);
        return () => {
          document.head.removeChild(link);
        };
      }
    }
  }, [customTheme]);

  const [zoom, setZoom] = useState(() => {
    const saved = localStorage.getItem("pdfZoom");
    return saved ? parseInt(saved, 10) : 100;
  });

  useEffect(() => {
    localStorage.setItem("pdfZoom", zoom.toString());
  }, [zoom]);

  useEffect(() => {
    if (false && setDarkMode) {
      setDarkMode(true);
    }
  }, [pdfTheme, setDarkMode]);

  const [colorSequence, setColorSequence] = useState<ThemeColor[]>(() => {
    const saved = localStorage.getItem("pdfColorSequence");
    return saved ? JSON.parse(saved) : ["indigo", "emerald", "rose"];
  });

  const [customColorPool, setCustomColorPool] = useState<string[]>(() => {
    const saved = localStorage.getItem("pdfCustomColorPool");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("pdfCustomColorPool", JSON.stringify(customColorPool));
  }, [customColorPool]);

  useEffect(() => {
    localStorage.setItem("pdfColorSequence", JSON.stringify(colorSequence));
  }, [colorSequence]);

  const availableColors: ThemeColor[] = [
    "indigo", "blue", "emerald", "rose", "amber", "purple", "teal", "pink", "cyan", "fuchsia", "violet", "sky", "lime", "orange", "zinc", "slate", "red", "yellow", "mint", "lavender", "crimson", "forest", "midnight", "gold", "coral", "aqua", "plum"
  ];
  const viewerRef = useRef<HTMLDivElement>(null);

  const activeColorThemes =
    pdfTheme === "brutalist"
        ? brutalistColorThemes
        : colorThemes;

  const addColorToSequence = (color: ThemeColor) => {
    setColorSequence((prev) => [...prev, color]);
  };

  const removeColorFromSequence = (index: number) => {
    setColorSequence((prev) => {
      if (prev.length <= 1) return prev;
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = async () => {
    if (!viewerRef.current) return;

    const clone = viewerRef.current.cloneNode(true) as HTMLElement;

    // Remove UI elements not meant for the exported document
    const elementsToRemove = clone.querySelectorAll(".export-remove");
    elementsToRemove.forEach((el) => el.remove());

    // Fix the menu dropdown state for export
    const menuDropdown = clone.querySelector("#export-menu-dropdown");
    if (menuDropdown) {
      menuDropdown.removeAttribute("style");
      menuDropdown.classList.add("hidden");
    }

    // Gather all styles to make it work offline
    let styles = "";
    const styleElements = document.querySelectorAll("style");
    styleElements.forEach((style) => {
      styles += style.innerHTML + "\n";
    });

    const linkElements = document.querySelectorAll('link[rel="stylesheet"]');
    for (let i = 0; i < linkElements.length; i++) {
      try {
        const href = (linkElements[i] as HTMLLinkElement).href;
        if (href) {
          const response = await fetch(href);
          const css = await response.text();
          styles += css + "\n";
        }
      } catch (e) {
        console.warn("Could not fetch stylesheet", linkElements[i]);
      }
    }

    const scriptContent = `
      window.pdfTheme = ${JSON.stringify(pdfTheme)};
      window.allColorThemes = {
        modern: ${JSON.stringify(colorThemesBase)},
        brutalist: ${JSON.stringify(brutalistColorThemesBase)},
      };
      const customProxyHandler = {
        get(target, prop) {
          if (prop && prop.startsWith('custom-')) {
            const hex = '#' + prop.replace('custom-', '');
            if (window.pdfTheme === 'brutalist') {
              return {
                text: "text-black dark:text-white",
                bg: \`bg-\${prop}\`,
                bgLight: \`bg-\${prop}-light\`,
                bgMedium: \`bg-\${prop}-medium\`,
                accent: \`bg-\${prop}-accent\`,
                secondary: \`bg-\${prop}-secondary\`,
                border: "border-black dark:border-white",
                borderLight: "border-black/40 dark:border-white/40",
                highlight: \`bg-\${prop}-highlight\`,
                gradient: \`from-\${prop}-start to-\${prop}-end\`,
                shadow: "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]",
                swatch: \`bg-\${prop}\`,
              };
            }
            return {
              text: \`text-\${prop}\`,
              bg: \`bg-\${prop}\`,
              bgLight: \`bg-\${prop}-light\`,
              border: \`border-\${prop}\`,
              borderLight: \`border-\${prop}-light\`,
              highlight: \`bg-\${prop}-highlight\`,
              gradient: \`from-\${prop}-start to-\${prop}-end\`,
              shadow: \`shadow-\${prop}\`,
              swatch: \`bg-\${prop}\`,
            };
          }
          return target[prop] || target['indigo'];
        }
      };
      window.allColorThemes.modern = new Proxy(window.allColorThemes.modern, customProxyHandler);
      window.allColorThemes.brutalist = new Proxy(window.allColorThemes.brutalist, customProxyHandler);

      window.colorSequence = ${JSON.stringify(colorSequence)};
      window.jsonData = ${JSON.stringify(documents).replace(/</g, "\\u003c")};
      window.customTheme = ${JSON.stringify(customTheme)};
      window.enableGradients = ${JSON.stringify(enableGradients)};

      window.getGradientPair = (colors, index) => {
        if (colors.length === 0) return ['indigo', 'indigo'];
        if (colors.length === 1) return [colors[0], colors[0]];
        const startIdx = (index * 2) % colors.length;
        let endIdx = (startIdx + 1) % colors.length;
        return [colors[startIdx], colors[endIdx]];
      };

      document.addEventListener('DOMContentLoaded', () => {
        const menuBtn = document.getElementById('export-menu-btn');
        const menuDropdown = document.getElementById('export-menu-dropdown');
        const zoomSlider = document.getElementById('export-zoom-slider');
        const zoomText = document.getElementById('export-zoom-text');
        const printBtn = document.getElementById('export-print-btn');
        const copyJsonBtn = document.getElementById('export-copy-json-btn');
        const colorBtns = document.querySelectorAll('.export-color-btn');
        const docContent = document.getElementById('export-document-content');
        const theme = window.pdfTheme;
        const colorThemes = window.allColorThemes[theme];

        if (menuBtn && menuDropdown) {
          menuBtn.addEventListener('click', () => {
            menuDropdown.classList.toggle('hidden');
          });
        }

        if (zoomSlider && zoomText && docContent) {
          zoomSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            zoomText.innerText = val + '%';
            docContent.style.zoom = val / 100;
            docContent.style.width = val > 100 ? (10000 / val) + '%' : '100%';
            docContent.style.maxWidth = (64 * (100 / val)) + 'rem';
          });
        }

        if (printBtn) {
          printBtn.addEventListener('click', () => {
            window.print();
          });
        }

        if (copyJsonBtn) {
          copyJsonBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(JSON.stringify(window.jsonData, null, 2)).then(() => {
              alert('Document JSON copied to clipboard!');
            });
          });
        }

        function updateColors() {
          const groups = document.querySelectorAll('.export-group');
          groups.forEach((group, gIdx) => {
            const oldThemeName = group.getAttribute('data-current-theme');
            const newThemeName = window.colorSequence[gIdx % window.colorSequence.length] || 'indigo';

            // Always update if gradients are enabled or if theme changed (because sequence might have shifted)
            let oldTheme = { ...colorThemes[oldThemeName] };
            let newTheme = { ...colorThemes[newThemeName] };

            if (window.enableGradients && window.colorSequence.length > 1 && !window.customTheme.enabled) {
              const [startColor, endColor] = window.getGradientPair(window.colorSequence, gIdx);
              const startT = colorThemes[startColor];
              const endT = colorThemes[endColor];
              
              const fromClass = (startT.gradient || \`from-\${startColor}-500\`).split(' ')[0];
              const toClass = (endT.gradient || \`to-\${endColor}-600\`).split(' ')[1];

              newTheme = {
                ...startT,
                bg: \`bg-gradient-to-br \${fromClass} \${toClass}\`,
                text: startT.text,
                gradientText: \`text-transparent bg-clip-text bg-gradient-to-br \${fromClass} \${toClass}\`,
              };
            }

            // Since gradients mean dynamically generated classes, simple diff won't work perfectly between two changing gradients
            // if we just relied on oldThemeName !== newThemeName. 
            // So we instead replace class list based on the oldTheme property values.
            const oldThemeForDiff = window.enableGradients && !window.customTheme.enabled ? 
              (function(){
                // We must reconstruct what WAS applied based on the sequence BEFORE the DOM mutation
                // But this runs AFTER the color sequence was pushed.
                // It's too complex to reconstruct the *previous* gradient pair. 
                // Alternatively, we could just read the current sequence...
                // The easiest way to swap colors is using classList.replace or standard string replacement.
              })() : oldTheme;

            // Wait, since we are doing offline HTML, if they click a color it appends to sequence and calls updateColors.
            // But if it's gradients, we need the exact OLD classes to remove them.
            // Let's store the applied classes directly in a data attribute!


            const oldThemeJson = group.getAttribute('data-applied-theme-json');
            let oldThemeParams = null;
            try { 
              if (oldThemeJson) oldThemeParams = JSON.parse(oldThemeJson); 
            } catch(e){}
            if (!oldThemeParams) oldThemeParams = colorThemes[oldThemeName];

            const elements = [group, ...group.querySelectorAll('*')];
            elements.forEach(el => {
              Object.keys(oldThemeParams).forEach(key => {
                const oldClasses = oldThemeParams[key].split(' ').filter(c => c);
                const newClasses = newTheme[key] ? newTheme[key].split(' ').filter(c => c) : [];

                let hasAll = true;
                for (let c of oldClasses) {
                  if (!el.classList.contains(c)) { hasAll = false; break; }
                }
                if (hasAll) {
                  for (let c of oldClasses) el.classList.remove(c);
                  for (let c of newClasses) el.classList.add(c);
                }
              });
            });
             group.setAttribute('data-current-theme', newThemeName);
            group.setAttribute('data-applied-theme-json', JSON.stringify(newTheme));
          });

          colorBtns.forEach(btn => {
            const color = btn.getAttribute('data-color');
            const colorOccurrences = window.colorSequence.filter(c => c === color).length;
            const isSelected = colorOccurrences > 0;

            if (isSelected) {
              btn.classList.add('scale-110', 'ring-2', 'ring-offset-2', 'ring-slate-400', 'dark:ring-slate-600');
              btn.classList.remove('opacity-50', 'hover:opacity-100');
              btn.innerText = colorOccurrences;
            } else {
              btn.classList.remove('scale-110', 'ring-2', 'ring-offset-2', 'ring-slate-400', 'dark:ring-slate-600');
              btn.classList.add('opacity-50', 'hover:opacity-100');
              btn.innerText = '';
            }
          });
        }

        colorBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            const color = btn.getAttribute('data-color');
            window.colorSequence.push(color);
            updateColors();
          });
        });

        const colorList = document.getElementById('export-color-list');
        if (colorList) {
          function updateColorList() {
            const currentThemes = window.allColorThemes[window.pdfTheme];
            colorList.innerHTML = window.colorSequence.map((color, idx) => \`
              <div class="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-lg group">
                <div class="w-4 h-4 rounded-full \${currentThemes[color]?.swatch || ''}"></div>
                <span class="text-[10px] font-bold uppercase text-slate-500">\${color}</span>
                <button onclick="window.removeColorFromSequence(\${idx})" class="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                   <svg class="w-3 h-3 text-slate-400 hover:text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            \`).join('');
          }
          window.removeColorFromSequence = (idx) => {
            if (window.colorSequence.length > 1) {
              window.colorSequence.splice(idx, 1);
              updateColors();
              updateColorList();
            }
          };
          // Patch updateColors to also refresh this list
          const originalUpdateColors = updateColors;
          updateColors = () => {
            originalUpdateColors();
            updateColorList();
          };
          updateColorList();
        }

        // Create Main Modal
        const createMainModal = () => {
          const modal = document.createElement('div');
          modal.id = 'interactive-modal';
          modal.className = 'fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md hidden';
          
                    const isBrutalist = theme === 'brutalist';
          
          const containerClass = isBrutalist 
            ? 'bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]' 
            : 'bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800';
          
          const headerClass = 'p-6 sm:p-8 text-white relative overflow-hidden shrink-0';
          const closeBtnClass = isBrutalist ? 'bg-white border-4 border-black text-black' : 'bg-black/10 hover:bg-black/20 rounded-full';
          
          modal.innerHTML = \`
            <div class="\${containerClass} w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div id="interactive-modal-header" class="\${headerClass}">
                <div class="relative z-10">
                  <div class="flex items-center gap-3 mb-2">
                    <div class="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl flex items-center justify-center">
                      <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                    </div>
                    <span id="interactive-modal-label" class="font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs opacity-80">Information</span>
                  </div>
                  <h3 id="interactive-modal-title" class="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words"></h3>
                </div>
                <button id="interactive-modal-close-x" class="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 \${closeBtnClass} flex items-center justify-center transition-colors">
                  <svg class="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
              <div class="p-6 sm:p-10 overflow-y-auto">
                <div id="interactive-modal-content" class="prose \${'text-slate-600'} max-w-none font-medium leading-relaxed text-sm sm:text-base"></div>
                <div class="pt-4 sm:pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end mt-6">
                  <button id="interactive-modal-close-btn" class="w-full sm:w-auto px-8 py-3 text-white font-black uppercase tracking-widest rounded-xl sm:rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all text-sm sm:text-base">
                    Got it!
                  </button>
                </div>
              </div>
            </div>
          \`;
          document.body.appendChild(modal);
          
          const close = () => modal.classList.add('hidden');
          document.getElementById('interactive-modal-close-x').addEventListener('click', close);
          document.getElementById('interactive-modal-close-btn').addEventListener('click', close);
          modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
        };
        
        createMainModal();

        function showModal(title, content, themeColor = 'indigo', label = 'Information') {
          const modal = document.getElementById('interactive-modal');
          const modalTitle = document.getElementById('interactive-modal-title');
          const modalContent = document.getElementById('interactive-modal-content');
          const modalHeader = document.getElementById('interactive-modal-header');
          const modalLabel = document.getElementById('interactive-modal-label');
          const modalCloseBtn = document.getElementById('interactive-modal-close-btn');
          
          const t = colorThemes[themeColor] || colorThemes.indigo;
          
          if (modalTitle) modalTitle.innerText = title;
          if (modalContent) modalContent.innerHTML = content;
          if (modalLabel) modalLabel.innerText = label;
          
          if (modalHeader) {
            modalHeader.className = modalHeader.className.replace(/bg-\S+/g, '');
            modalHeader.classList.add(t.bg);
          }
          
          if (modalCloseBtn) {
            modalCloseBtn.className = modalCloseBtn.className.replace(/bg-\S+/g, '');
            modalCloseBtn.classList.add(t.bg);
          }

          modal.classList.remove('hidden');
        }

        // Initialize Matchers
        document.querySelectorAll('[data-interactive="matcher"]').forEach(matcher => {
          const pairs = JSON.parse(matcher.getAttribute('data-pairs'));
          const terms = pairs.map((p, i) => ({ id: i, text: p.term })).sort(() => Math.random() - 0.5);
          const defs = pairs.map((p, i) => ({ id: i, text: p.def })).sort(() => Math.random() - 0.5);
          
          const termsContainer = matcher.querySelector('.grid > div:first-child');
          const defsContainer = matcher.querySelector('.grid > div:last-child');
          
          if (termsContainer && defsContainer) {
            termsContainer.innerHTML = terms.map(t => \`
              <button class="w-full p-4 rounded-xl font-bold text-sm transition-all border-2 text-left bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300" data-id="\${t.id}">\${t.text}</button>
            \`).join('');
            defsContainer.innerHTML = defs.map(d => \`
              <button class="w-full p-4 rounded-xl font-bold text-sm transition-all border-2 text-left bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300" data-id="\${d.id}">\${d.text}</button>
            \`).join('');
          }
        });

        // Global Event Listener for Interactivity
        document.addEventListener('click', (e) => {
          const trigger = e.target.closest('[data-interactive]');
          
          // Special case for Expandable which has its own header button
          const expandableHeader = e.target.closest('.expandable-header');
          if (expandableHeader) {
            e.preventDefault();
            e.stopPropagation();
            const container = expandableHeader.closest('.expandable-container');
            const content = container ? container.querySelector('.expandable-content') : null;
            const icon = expandableHeader.querySelector('svg');
            if (content) {
              const isHidden = content.classList.contains('max-h-0') || content.style.maxHeight === '0px';
              if (isHidden) {
                content.classList.remove('max-h-0', 'opacity-0');
                content.style.maxHeight = '10000px';
                content.style.opacity = '1';
                if (icon) icon.style.transform = 'rotate(180deg)';
              } else {
                content.classList.add('max-h-0', 'opacity-0');
                content.style.maxHeight = '0px';
                content.style.opacity = '0';
                if (icon) icon.style.transform = 'rotate(0deg)';
              }
            }
            return;
          }

          if (!trigger) return;

          const type = trigger.getAttribute('data-interactive');
          const themeColor = trigger.getAttribute('data-theme') || 'indigo';
          const t = colorThemes[themeColor] || colorThemes.indigo;

          if (type === 'reveal') {
            const isRevealed = trigger.getAttribute('data-revealed') === 'true';
            const label = trigger.querySelector('.reveal-label');
            const secret = trigger.querySelector('.reveal-secret');
            const revealedClasses = (trigger.getAttribute('data-revealed-classes') || '').split(' ');
            const unrevealedClasses = (trigger.getAttribute('data-unrevealed-classes') || '').split(' ');
            
            if (isRevealed) {
              trigger.setAttribute('data-revealed', 'false');
              if (label) label.classList.remove('hidden');
              if (secret) secret.classList.add('hidden');
              revealedClasses.forEach(c => c && trigger.classList.remove(c));
              unrevealedClasses.forEach(c => c && trigger.classList.add(c));
            } else {
              trigger.setAttribute('data-revealed', 'true');
              if (label) label.classList.add('hidden');
              if (secret) secret.classList.remove('hidden');
              unrevealedClasses.forEach(c => c && trigger.classList.remove(c));
              revealedClasses.forEach(c => c && trigger.classList.add(c));
            }
          } else if (type === 'flashcard') {
            const inner = trigger.querySelector('.preserve-3d');
            if (inner) {
              const isFlipped = inner.style.transform === 'rotateY(180deg)';
              inner.style.transform = isFlipped ? 'rotateY(0deg)' : 'rotateY(180deg)';
            }
          } else if (type === 'find-error') {
            const status = trigger.getAttribute('data-status') || 'idle';
            if (status === 'idle') {
              trigger.setAttribute('data-status', 'correct');
              const textSpan = trigger.querySelector('span');
              const explanationDiv = trigger.querySelector('div');
              if (textSpan) {
                textSpan.innerText = trigger.getAttribute('data-correct');
                textSpan.classList.add('bg-emerald-500', 'text-white', 'shadow-lg');
                textSpan.classList.remove('hover:bg-slate-100', 'dark:hover:bg-slate-800');
              }
              if (explanationDiv) {
                explanationDiv.classList.remove('hidden');
                explanationDiv.style.height = 'auto';
                explanationDiv.style.opacity = '1';
              }
            }
          } else if (type === 'voice-record') {
            const btn = e.target.closest('button');
            if (!btn) return;
            const phrase = trigger.getAttribute('data-phrase');
            
            if (btn.title === 'Listen to AI') {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(phrase);
                window.speechSynthesis.speak(utterance);
              }
            } else {
              // Simulation
              if (btn.classList.contains('bg-rose-500')) {
                btn.classList.remove('bg-rose-500', 'animate-pulse');
                btn.classList.add('bg-slate-200', 'dark:bg-slate-700');
                btn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>';
              } else {
                btn.classList.add('bg-rose-500', 'animate-pulse');
                btn.classList.remove('bg-slate-200', 'dark:bg-slate-700');
                btn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>';
              }
            }
          } else if (type === 'matcher') {
            const btn = e.target.closest('button');
            if (!btn || btn.disabled) return;
            
            const isTerm = btn.closest('.grid > div:first-child');
            const id = parseInt(btn.getAttribute('data-id'));
            
            if (isTerm) {
              const prevSelected = trigger.querySelector('.term-selected');
              if (prevSelected) prevSelected.classList.remove('term-selected', 'ring-4', 'ring-indigo-500', 'scale-105');
              btn.classList.add('term-selected', 'ring-4', 'ring-indigo-500', 'scale-105');
              trigger.setAttribute('data-selected-term', id);
            } else {
              const prevSelected = trigger.querySelector('.def-selected');
              if (prevSelected) prevSelected.classList.remove('def-selected', 'ring-4', 'ring-indigo-500', 'scale-105');
              btn.classList.add('def-selected', 'ring-4', 'ring-indigo-500', 'scale-105');
              trigger.setAttribute('data-selected-def', id);
            }
            
            const termId = trigger.getAttribute('data-selected-term');
            const defId = trigger.getAttribute('data-selected-def');
            
            if (termId !== null && defId !== null) {
              const termBtn = trigger.querySelector('.term-selected');
              const defBtn = trigger.querySelector('.def-selected');
              
              if (termId === defId) {
                [termBtn, defBtn].forEach(b => {
                  b.classList.remove('term-selected', 'def-selected', 'ring-4', 'ring-indigo-500', 'scale-105', 'bg-white', 'dark:bg-slate-800');
                  b.classList.add('bg-emerald-500', 'border-emerald-600', 'text-white', 'opacity-50');
                  b.disabled = true;
                });
                const matches = (parseInt(trigger.getAttribute('data-matches') || '0')) + 1;
                trigger.setAttribute('data-matches', matches);
                const total = JSON.parse(trigger.getAttribute('data-pairs')).length;
                if (matches === total) {
                  const winMsg = document.createElement('div');
                  winMsg.className = 'mt-6 text-center text-emerald-500 font-black uppercase tracking-widest flex items-center justify-center gap-2';
                  winMsg.innerHTML = '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> All Matched!';
                  trigger.appendChild(winMsg);
                }
              } else {
                [termBtn, defBtn].forEach(b => {
                  b.classList.add('bg-rose-500', 'border-rose-600', 'text-white');
                });
                setTimeout(() => {
                  [termBtn, defBtn].forEach(b => {
                    b.classList.remove('bg-rose-500', 'border-rose-600', 'text-white', 'term-selected', 'def-selected', 'ring-4', 'ring-indigo-500', 'scale-105');
                  });
                }, 1000);
              }
              trigger.removeAttribute('data-selected-term');
              trigger.removeAttribute('data-selected-def');
            }
          } else if (type === 'quiz') {
            const question = trigger.getAttribute('data-question');
            const options = JSON.parse(trigger.getAttribute('data-options'));
            const correctIndex = parseInt(trigger.getAttribute('data-correct-index'));
            
            let quizHtml = \`
              <div class="space-y-6">
                <div class="text-xl font-black text-slate-900 dark:text-white mb-6">\${question}</div>
                <div class="space-y-3">
                  \${options.map((opt, i) => \`
                    <button class="quiz-option w-full p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-left font-bold hover:border-indigo-500 transition-all" data-index="\${i}">
                      \${opt}
                    </button>
                  \`).join('')}
                </div>
                <div id="quiz-feedback" class="hidden p-4 rounded-xl font-black text-center uppercase tracking-widest text-sm"></div>
              </div>
            \`;
            
            showModal('Quick Quiz', quizHtml, themeColor, 'Quick Quiz');
            
            const modal = document.getElementById('interactive-modal');
            const optionBtns = modal.querySelectorAll('.quiz-option');
            const feedback = document.getElementById('quiz-feedback');
            
            optionBtns.forEach(btn => {
              btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                optionBtns.forEach(b => b.disabled = true);
                
                if (idx === correctIndex) {
                  btn.classList.add('bg-emerald-500', 'border-emerald-600', 'text-white');
                  feedback.innerText = '✨ Correct! Well Done! ✨';
                  feedback.classList.add('bg-emerald-50', 'text-emerald-700', 'border-2', 'border-emerald-200');
                } else {
                  btn.classList.add('bg-rose-500', 'border-rose-600', 'text-white');
                  optionBtns[correctIndex].classList.add('bg-emerald-500', 'border-emerald-600', 'text-white');
                  feedback.innerText = '❌ Incorrect. Try again!';
                  feedback.classList.add('bg-rose-50', 'text-rose-700', 'border-2', 'border-rose-200');
                }
                feedback.classList.remove('hidden');
              });
            });
          } else if (type === 'photo-upload') {
             const text = trigger.getAttribute('data-text');
             const explanation = trigger.getAttribute('data-explanation');
             const photoUrl = trigger.getAttribute('data-photo');
             
             let photoHtml = \`
               <div class="space-y-6">
                 \${photoUrl ? \`
                   <div class="relative rounded-2xl overflow-hidden border-2 border-slate-100 bg-slate-50 p-2">
                     <img src="\${photoUrl}" class="w-full max-h-64 object-contain rounded-xl" />
                   </div>
                 \` : \`
                   <div class="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
                     <svg class="w-12 h-12 text-slate-400 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                     <p class="text-slate-500 font-medium">No photo uploaded yet</p>
                   </div>
                 \`}
                 <div class="prose dark:prose-invert text-slate-600 max-w-none font-medium leading-relaxed">\${explanation}</div>
               </div>
             \`;
             showModal(text, photoHtml, themeColor, 'Interactive Photo');
          } else {
            // Standard Overlays
            const title = trigger.getAttribute('data-term') || trigger.getAttribute('data-text') || trigger.getAttribute('data-type') || 'Information';
            const content = trigger.getAttribute('data-definition') || trigger.getAttribute('data-explanation') || trigger.getAttribute('data-content') || trigger.getAttribute('data-translation') || trigger.getAttribute('data-pronunciation') || trigger.getAttribute('data-correction') || trigger.getAttribute('data-detail');
            
            let label = 'Information';
            if (type === 'term') label = 'Terminology';
            if (type === 'explanation') label = "Teacher's Insight";
            if (type === 'translation') label = 'Translation';
            if (type === 'pronunciation') label = 'Pronunciation';
            if (type === 'correction') label = 'Correction';
            if (type === 'detail') label = 'Deep Dive';
            if (type === 'badge') label = trigger.getAttribute('data-type').toUpperCase();

            showModal(title, content, themeColor, label);
          }
        });
      });
    `;

    const customThemeStyles = customTheme.enabled
      ? `
    :root {
      --custom-primary: ${customTheme.primaryColor};
      --custom-secondary: ${customTheme.secondaryColor};
      --custom-accent: ${customTheme.accentColor};
      --custom-bg: ${customTheme.backgroundColor};
      --custom-text: ${customTheme.textColor};
      --custom-font-heading: '${customTheme.headingFont}', sans-serif;
      --custom-font-body: '${customTheme.bodyFont}', sans-serif;
      --custom-font-weight: ${customTheme.fontWeight};
      --custom-line-height: ${customTheme.lineHeight};
      --custom-letter-spacing: ${customTheme.letterSpacing}px;
    }
    body {
      background-color: var(--custom-bg) !important;
      color: var(--custom-text) !important;
      font-family: var(--custom-font-body) !important;
      font-weight: var(--custom-font-weight) !important;
      line-height: var(--custom-line-height) !important;
      letter-spacing: var(--custom-letter-spacing) !important;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: var(--custom-font-heading) !important;
    }
    .export-group, .export-group > div {
      background-color: var(--custom-bg) !important;
      color: var(--custom-text) !important;
      border-color: var(--custom-primary) !important;
    }
    /* Override tailwind classes that might interfere */
    .tracking-tighter, .tracking-tight, .tracking-normal, .tracking-wide, .tracking-wider, .tracking-widest {
      letter-spacing: var(--custom-letter-spacing) !important;
    }
    .leading-none, .leading-tight, .leading-snug, .leading-normal, .leading-relaxed, .leading-loose {
      line-height: var(--custom-line-height) !important;
    }
    .font-thin, .font-extralight, .font-light, .font-normal, .font-medium, .font-semibold, .font-bold, .font-extrabold, .font-black {
      font-weight: var(--custom-font-weight) !important;
    }
    `
      : "";

    const uploadedFontStyle = uploadedPdfFont
      ? `
      @font-face {
        font-family: '${uploadedPdfFont.fontFamilyName}';
        src: url('${uploadedPdfFont.dataUrl}');
      }
      body, .export-group, .export-group div, .export-group p, h1, h2, h3, h4, h5, h6, span {
         font-family: '${uploadedPdfFont.fontFamilyName}', sans-serif !important;
      }
      `
      : "";

    const fontLink = customTheme.enabled
      ? `<link href="https://fonts.googleapis.com/css2?family=${[customTheme.headingFont, customTheme.bodyFont].map((f) => f.replace(/\s+/g, "+")).join("&family=")}&display=swap" rel="stylesheet">`
      : "";

    const htmlContent = `<!DOCTYPE html>
<html lang="en" class="${false ? "dark" : "light"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Document</title>
  ${fontLink}
  <style>
    ${styles}
    ${customThemeStyles}
    ${uploadedFontStyle}
    body { 
      background-color: ${false ? "#030303" : "#f8fafc"}; 
      font-family: system-ui, -apple-system, sans-serif; 
      margin: 0;
      padding: 0;
      min-height: 100vh;
    }
    
    ${
      false
        ? `
    body::before {
      content: '';
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: radial-gradient(circle at center, #111 0%, #030303 100%);
      z-index: -1;
    }
    @keyframes float {
      0% { transform: translateY(0) translateX(0); opacity: 0; }
      50% { opacity: 0.3; }
      100% { transform: translateY(-100vh) translateX(20px); opacity: 0; }
    }
    .particle {
      position: fixed;
      width: 2px;
      height: 2px;
      background: #6366f1;
      border-radius: 50%;
      pointer-events: none;
      z-index: -1;
      animation: float 15s infinite linear;
    }
    `
        : ""
    }

    .explanation-trigger { border-bottom: 2px dashed currentColor; cursor: help; padding: 0 2px; font-weight: 700; }
    .explanation-trigger:hover { background-color: rgba(0,0,0,0.05); }
    
    .hidden { display: none !important; }
    
    @media print {
      body { padding: 0; background-color: white !important; }
      body::before { display: none; }
      .particle { display: none; }
      .print\\:break-inside-avoid { break-inside: avoid; }
      .print\\:break-before-page { break-before: page; }
      .print\\:break-after-avoid { break-after: avoid; }
      .print\\:shadow-none { box-shadow: none !important; }
      .print\\:border-none { border: none !important; }
      .print\\:p-0 { padding: 0 !important; }
      .print\\:m-0 { margin: 0 !important; }
      .print\\:hidden { display: none !important; }
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, 0.2); border-radius: 10px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 0.4); }
  </style>
</head>
<body class="${false ? "bg-[#050510] text-indigo-100" : "bg-slate-50 text-slate-900"}">
  ${
    false
      ? Array(20)
          .fill(0)
          .map(
            () =>
              `<div class="particle" style="left: ${Math.random() * 100}%; top: ${Math.random() * 100}%; animation-delay: ${Math.random() * 15}s; animation-duration: ${10 + Math.random() * 10}s;"></div>`,
          )
          .join("")
      : ""
  }
  ${clone.outerHTML}
  <script>${scriptContent}</script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exported-document.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(documents, null, 2));
    alert("Document JSON copied to clipboard!");
    setShowMenu(false);
  };

  const handleAddPhoto = (docIndex: number, block: PdfBlock, insertIndex?: number) => {
    setDocuments((prev) => {
      const newDocs = [...prev];
      if (insertIndex !== undefined) {
        const newBlocks = [...newDocs[docIndex].blocks];
        newBlocks.splice(insertIndex + 1, 0, block);
        newDocs[docIndex] = {
          ...newDocs[docIndex],
          blocks: newBlocks,
        };
      } else {
        newDocs[docIndex] = {
          ...newDocs[docIndex],
          blocks: [...newDocs[docIndex].blocks, block],
        };
      }
      return newDocs;
    });
  };

  const handleUpdatePhoto = (docIndex: number, blockIndex: number, block: PdfBlock) => {
    setDocuments((prev) => {
      const newDocs = [...prev];
      const newBlocks = [...newDocs[docIndex].blocks];
      newBlocks[blockIndex] = block;
      newDocs[docIndex] = {
        ...newDocs[docIndex],
        blocks: newBlocks,
      };
      return newDocs;
    });
  };

  const handleDeleteBlock = (docTitle: string, blockIndex: number) => {
    setDocuments((prev) => {
      return prev.map((doc) => {
        if (doc.title === docTitle) {
          const newBlocks = [...doc.blocks];
          newBlocks.splice(blockIndex, 1);
          return { ...doc, blocks: newBlocks };
        }
        return doc;
      });
    });
  };

  const groupedDocs: Record<string, PdfDocument[]> = documents.reduce(
    (acc, doc) => {
      const group = doc.group || "Ungrouped";
      if (!acc[group]) acc[group] = [];
      acc[group].push(doc);
      return acc;
    },
    {} as Record<string, PdfDocument[]>,
  );

  return (
    <div
      className={`pdf-viewer-container fixed inset-0 overflow-y-auto z-[200] transition-colors duration-500 ${false ? "bg-[#f0f0f0] font-mono" : false ? "bg-[#030303] bg-[radial-gradient(circle_at_center,_#111_0%,_#030303_100%)]" : "bg-slate-50 dark:bg-slate-950"}`}
    >
      <style>{`
        @media print {
          body {
            background: white !important;
            -webkit-print-color-adjust: exact;
          }
          /* Hide UI elements specifically instead of blanket hiding parents */
          nav, .action-bar, .export-remove, .particle, .global-settings-btn, [class*="fixed"]:not(.pdf-viewer-container), [class*="absolute"]:not(.export-group *) {
            display: none !important;
          }
          .pdf-viewer-container {
            position: static !important;
            overflow: visible !important;
            height: auto !important;
            width: 100% !important;
            background: white !important;
            z-index: auto !important;
            padding: 0 !important;
          }
          .export-document-content-container {
            zoom: 1 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            display: block !important;
          }
          .export-group {
            margin-top: 0 !important;
            padding-top: 0 !important;
            page-break-before: auto !important;
          }
          .export-group:not(:first-child) {
            page-break-before: always !important;
          }
          .min-h-screen {
            min-height: auto !important;
            height: auto !important;
            position: static !important;
            overflow: visible !important;
          }
          .max-w-5xl {
            max-width: none !important;
            width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          /* Font size adjustments for print */
          .export-document-content-container h3,
          .export-document-content-container h4,
          .export-document-content-container [class*="text-4xl"],
          .export-document-content-container [class*="text-5xl"],
          .export-document-content-container [class*="text-6xl"],
          .export-document-content-container [class*="text-7xl"],
          .export-document-content-container [class*="text-8xl"],
          .export-document-content-container [class*="text-9xl"] {
            font-size: 22pt !important;
            line-height: 1.1 !important;
            margin-top: 12pt !important;
            margin-bottom: 8pt !important;
          }
          .export-document-content-container p,
          .export-document-content-container li,
          .export-document-content-container td,
          .export-document-content-container th,
          .export-document-content-container .text-lg,
          .export-document-content-container .text-xl,
          .export-document-content-container .text-2xl,
          .export-document-content-container .text-3xl,
          .export-document-content-container .text-4xl:not(h3):not(h4) {
            font-size: 11pt !important;
            line-height: 1.4 !important;
          }
          .export-document-content-container .text-sm,
          .export-document-content-container .text-xs {
            font-size: 9pt !important;
          }
          .export-document-content-container .mt-32,
          .export-document-content-container .mt-24,
          .export-document-content-container .mt-20 {
            margin-top: 18pt !important;
          }
          .export-document-content-container .mb-24,
          .export-document-content-container .mb-16,
          .export-document-content-container .mb-12,
          .export-document-content-container .mb-10 {
            margin-bottom: 12pt !important;
          }
          .export-document-content-container .p-16,
          .export-document-content-container .p-20,
          .export-document-content-container .p-12,
          .export-document-content-container .p-10,
          .export-document-content-container .p-8 {
            padding: 12pt !important;
          }
          .export-document-content-container .space-y-12,
          .export-document-content-container .space-y-16,
          .export-document-content-container .space-y-8 {
            gap: 8pt !important;
          }
          /* Ensure tables fit */
          .export-document-content-container table {
            width: 100% !important;
            table-layout: fixed !important;
            border-collapse: collapse !important;
          }
          .export-document-content-container th, 
          .export-document-content-container td {
            word-wrap: break-word !important;
            padding: 6pt !important;
          }
        }
      `}</style>
      {customTheme.enabled && (
        <>
          <link
            href={`https://fonts.googleapis.com/css2?family=${[customTheme.headingFont, customTheme.bodyFont].map((f) => f.replace(/\s+/g, "+")).join("&family=")}&display=swap`}
            rel="stylesheet"
          />
          <style>{`
            .export-document-content-container {
              --custom-primary: ${customTheme.primaryColor};
              --custom-secondary: ${customTheme.secondaryColor};
              --custom-accent: ${customTheme.accentColor};
              --custom-bg: ${customTheme.backgroundColor};
              --custom-text: ${customTheme.textColor};
              --custom-font-heading: '${customTheme.headingFont}', sans-serif;
              --custom-font-body: '${customTheme.bodyFont}', sans-serif;
              --custom-font-weight: ${customTheme.fontWeight};
              --custom-line-height: ${customTheme.lineHeight};
              --custom-letter-spacing: ${customTheme.letterSpacing}px;
            }
            .export-document-content-container {
              font-family: var(--custom-font-body) !important;
              font-weight: var(--custom-font-weight) !important;
              line-height: var(--custom-line-height) !important;
              letter-spacing: var(--custom-letter-spacing) !important;
              color: var(--custom-text) !important;
            }
            .export-document-content-container h1, 
            .export-document-content-container h2, 
            .export-document-content-container h3, 
            .export-document-content-container h4, 
            .export-document-content-container h5, 
            .export-document-content-container h6 {
              font-family: var(--custom-font-heading) !important;
            }
            .export-document-content-container .tracking-tighter, 
            .export-document-content-container .tracking-tight, 
            .export-document-content-container .tracking-normal, 
            .export-document-content-container .tracking-wide, 
            .export-document-content-container .tracking-wider, 
            .export-document-content-container .tracking-widest {
              letter-spacing: var(--custom-letter-spacing) !important;
            }
            .export-document-content-container .leading-none, 
            .export-document-content-container .leading-tight, 
            .export-document-content-container .leading-snug, 
            .export-document-content-container .leading-normal, 
            .export-document-content-container .leading-relaxed, 
            .export-document-content-container .leading-loose {
              line-height: var(--custom-line-height) !important;
            }
            .export-document-content-container .font-thin, 
            .export-document-content-container .font-extralight, 
            .export-document-content-container .font-light, 
            .export-document-content-container .font-normal, 
            .export-document-content-container .font-medium, 
            .export-document-content-container .font-semibold, 
            .export-document-content-container .font-bold, 
            .export-document-content-container .font-extrabold, 
            .export-document-content-container .font-black {
              font-weight: var(--custom-font-weight) !important;
            }
          `}</style>
        </>
      )}
      <CustomColorStyles colors={customColorPool} />
      {false && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: Math.random() * 100 + "%",
                top: Math.random() * 100 + "%",
                animationDelay: `${Math.random() * 15}s`,
                animationDuration: `${15 + Math.random() * 15}s`,
              }}
            />
          ))}
        </div>
      )}
      <div
        className="w-full max-w-7xl mx-auto py-4 sm:py-8 px-2 sm:px-4 space-y-8 relative pb-32"
        ref={viewerRef}
      >
        {customTheme.enabled && customTheme.logo && (
          <div className="flex justify-center mb-12">
            <img
              src={customTheme.logo}
              alt="Logo"
              className="max-h-32 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
        {/* Top Bar */}
        <div
          className={`flex justify-between items-center action-bar print:hidden sticky top-0 z-[100] ${false ? "bg-white border-4 border-black p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]" : "bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl p-4 rounded-b-3xl border-b border-slate-100 dark:border-slate-800 shadow-xl"} group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-b group-[.visual-liquid-glass]/liquid-glass:!border-white/10 group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:!rounded-none`}
          style={
            customTheme.enabled
              ? {
                  backgroundColor: customTheme.backgroundColor,
                  borderColor: customTheme.primaryColor + "33",
                }
              : {}
          }
        >
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className={`export-remove flex items-center gap-2 ${false ? "text-black font-black border-2 border-black px-4 py-2 hover:bg-black hover:text-white" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"} transition-colors uppercase text-xs tracking-wider`}
              style={
                customTheme.enabled ? { color: customTheme.textColor } : {}
              }
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={() => setShowToc(true)}
              className={`p-3 ${false ? "bg-white border-2 border-black hover:bg-black hover:text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl hover:scale-105"} transition-all`}
              style={
                customTheme.enabled
                  ? {
                      backgroundColor: customTheme.primaryColor + "22",
                      color: customTheme.primaryColor,
                    }
                  : {}
              }
            >
              <List className="w-5 h-5" />
            </button>
          </div>

          <div className="relative ml-auto">
            <button
              id="export-menu-btn"
              onClick={() => setShowMenu(!showMenu)}
              className={`p-3 ${false ? "bg-black text-white border-2 border-black hover:bg-white hover:text-black" : "bg-indigo-600 text-white rounded-2xl shadow-lg hover:scale-105"} transition-all group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-white/20`}
              style={
                customTheme.enabled
                  ? { backgroundColor: customTheme.primaryColor }
                  : {}
              }
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {(() => {
              const menuContent = (
                <motion.div
                  key="export-menu-dropdown-motion"
                  id="export-menu-dropdown"
                  initial={isOverlayMode ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
                  animate={isOverlayMode ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                  exit={isOverlayMode ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
                  onClick={(e) => {
                    if (isOverlayMode && e.target === e.currentTarget) setShowMenu(false);
                  }}
                  className={isOverlayMode 
                    ? `fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-8 ${
                        appTheme === 'arcane' ? 'bg-[#020617]/95 backdrop-blur-xl' : 
                        appTheme === 'liquid-glass' ? 'bg-slate-900/40 dark:bg-black/60 backdrop-blur-md' :
                        appTheme === 'fluid' ? 'bg-indigo-950/60 backdrop-blur-2xl' :
                        appTheme === 'hollow-knight' ? 'bg-black/90 backdrop-blur-sm' :
                        'bg-slate-900/40 dark:bg-black/60 backdrop-blur-md'
                      } transition-all duration-500 ease-out` 
                    : "absolute right-0 sm:-right-4 mt-2 w-[calc(100vw-3rem)] sm:w-80 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 py-6 z-[250] overflow-y-auto max-h-[75vh] origin-top-right custom-scrollbar group-[.visual-liquid-glass]/liquid-glass:!bg-slate-900/60 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:border-white/20 group-[.visual-liquid-glass]/liquid-glass:shadow-[0_40px_100px_rgba(0,0,0,0.6)]"
                  }
                >
                  {isOverlayMode ? (
                    <motion.div 
                      className={
                        appTheme === 'arcane' 
                        ? "w-full max-w-2xl bg-[#0f172a] border-2 border-[#fbbf24]/50 shadow-[0_0_100px_rgba(56,189,248,0.2)] rounded-[32px] sm:rounded-[48px] relative overflow-hidden flex flex-col max-h-[90vh] transition-all border-glow-arcane" 
                        : appTheme === 'liquid-glass'
                        ? "w-full max-w-lg bg-white/20 dark:bg-slate-900/60 backdrop-blur-3xl border border-white/20 shadow-[0_40px_100px_rgba(0,0,0,0.6)] rounded-[32px] relative overflow-hidden flex flex-col max-h-[90vh] py-6 transition-all"
                        : appTheme === 'fluid'
                        ? "w-full max-w-lg bg-white/10 dark:bg-indigo-950/40 backdrop-blur-2xl border border-indigo-400/30 shadow-[0_30px_80px_rgba(79,70,229,0.4)] rounded-[40px] relative overflow-hidden flex flex-col max-h-[90vh] py-6 transition-all ring-1 ring-white/20"
                        : appTheme === 'hollow-knight'
                        ? "w-full max-w-lg bg-[#0a0a0a] border border-[#d4d4d8]/30 shadow-[0_0_80px_rgba(255,255,255,0.1)] rounded-[24px] relative overflow-hidden flex flex-col max-h-[90vh] py-6 transition-all font-serif ring-1 ring-white/10"
                        : "w-full max-w-lg bg-white/10 backdrop-blur-3xl border border-white/20 shadow-2xl rounded-[32px] relative overflow-hidden flex flex-col max-h-[90vh] py-6 transition-all"
                      }
                      initial={{ scale: 0.9, opacity: 0, y: 20 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.9, opacity: 0, y: 20 }}
                      transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    >
                      <div className={`flex items-center justify-between px-6 sm:px-8 ${appTheme === 'arcane' ? 'py-6 border-b border-[#334155]/50 bg-[#1e293b]/30' : 'pb-4 border-b border-white/10 mb-2'}`}>
                        <div className="flex items-center gap-4">
                          {appTheme === 'arcane' && (
                            <div className="w-12 h-12 rounded-2xl bg-[#38bdf8]/10 flex items-center justify-center border border-[#38bdf8]/30 relative overflow-hidden group">
                              <div className="absolute inset-0 bg-gradient-to-tr from-[#38bdf8]/20 to-transparent animate-pulse" />
                              <Settings className="w-6 h-6 text-[#38bdf8] relative z-10 animate-spin-slow" />
                            </div>
                          )}
                          <div>
                            {appTheme === 'arcane' ? (
                              <h3 className="text-base font-black text-[#fbbf24] uppercase tracking-[0.3em] font-mono leading-none mb-1">Hexcore Protocols</h3>
                            ) : appTheme === 'fluid' ? (
                              <h3 className="text-lg font-black text-white uppercase tracking-widest bg-gradient-to-r from-indigo-300 to-white bg-clip-text text-transparent">Configuration</h3>
                            ) : appTheme === 'hollow-knight' ? (
                              <h3 className="text-xl font-normal text-[#d4d4d8] tracking-[0.15em] font-serif">Charms & Relics</h3>
                            ) : (
                              <h3 className="text-sm font-black text-white uppercase tracking-widest">Settings</h3>
                            )}
                          </div>
                        </div>
                        <button 
                          onClick={() => setShowMenu(false)}
                          className={appTheme === 'arcane' 
                            ? "w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-rose-500/10 text-[#475569] hover:text-rose-400 transition-all border border-[#334155] hover:border-rose-500/30 group" 
                            : "p-2 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors group"
                          }
                        >
                          <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                        </button>
                      </div>

                      <div className="overflow-y-auto custom-scrollbar flex-1 p-6 sm:p-8 space-y-6">
                        
                        {/* THEME SPECIFIC STYLES LIST (COLOR SETTINGS) */}
                        <div className="space-y-3">
                          <p className={`text-[10px] font-black uppercase tracking-widest ${
                            appTheme === 'arcane' ? 'text-[#38bdf8] font-mono' :
                            appTheme === 'hollow-knight' ? 'text-[#a1a1aa] font-serif tracking-widest' :
                            'text-white/40'
                          }`}>
                            Selected Sequence
                          </p>
                          <div className="flex flex-wrap gap-2 sm:gap-3">
                            {colorSequence.map((color, idx) => (
                              <div key={`${color}-${idx}`} className="relative group/color">
                                <button 
                                  onClick={() => removeColorFromSequence(idx)}
                                  className={`w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-md transition-transform hover:scale-110 active:scale-95 ${activeColorThemes[color].swatch} ${appTheme === 'hollow-knight' ? 'ring-1 ring-white/10' : 'ring-1 ring-white/20'}`}
                                  title="Click to remove"
                                >
                                  {idx + 1}
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover/color:opacity-100 transition-opacity">
                                    <X className="w-4 h-4 text-white" />
                                  </div>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className={`text-[10px] font-black uppercase tracking-widest ${
                            appTheme === 'arcane' ? 'text-[#38bdf8] font-mono' :
                            appTheme === 'hollow-knight' ? 'text-[#a1a1aa] font-serif tracking-widest' :
                            'text-white/40'
                          }`}>
                            Export Theme
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(["modern", "brutalist"] as PdfTheme[]).map((t) => (
                              <button
                                key={t}
                                onClick={() => setPdfTheme && setPdfTheme(t)}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                  pdfTheme === t 
                                    ? (appTheme === 'arcane' ? "bg-[#38bdf8] text-[#0f172a]" : "bg-white text-indigo-900 shadow-xl")
                                    : (appTheme === 'arcane' ? "bg-[#1e293b] text-[#94a3b8] hover:bg-[#334155]" : "bg-white/5 text-white/60 hover:bg-white/10 border border-white/10")
                                }`}
                              >
                                {t}
                              </button>
                            ))}
                            {onOpenGlobalThemes && (
                              <button
                                onClick={onOpenGlobalThemes}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                  appTheme === 'arcane' ? "bg-[#1e293b] text-[#38bdf8] border border-[#38bdf8]/30 hover:bg-[#38bdf8]/10" : "bg-white/5 text-indigo-300 border border-indigo-500/30 hover:bg-white/10 hover:text-indigo-200"
                                }`}
                              >
                                <Palette className="w-3 h-3" /> App Theme
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p className={`text-[10px] font-black uppercase tracking-widest ${
                            appTheme === 'arcane' ? 'text-[#38bdf8] font-mono' :
                            appTheme === 'hollow-knight' ? 'text-[#a1a1aa] font-serif tracking-widest' :
                            'text-white/40'
                          }`}>
                            Add Color
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {availableColors.map((color) => (
                              <button
                                key={color}
                                onClick={() => addColorToSequence(color)}
                                className={`w-8 h-8 rounded-full transition-all hover:scale-110 hover:ring-2 hover:ring-offset-2 hover:ring-offset-transparent hover:ring-white/50 ${activeColorThemes[color].swatch}`}
                                title={`Add ${color}`}
                              />
                            ))}
                            {customColorPool.map((color) => {
                              const hex = color.replace('custom-', '#');
                              return (
                                <button
                                  key={color}
                                  onClick={() => addColorToSequence(color)}
                                  className={`w-8 h-8 rounded-full transition-all hover:scale-110 hover:ring-2 hover:ring-offset-2 hover:ring-offset-transparent hover:ring-white/50`}
                                  style={{ backgroundColor: hex }}
                                  title={`Add custom color ${hex}`}
                                />
                              );
                            })}
                            <label className="w-8 h-8 rounded-full transition-all hover:scale-110 border-2 border-dashed border-white/30 flex items-center justify-center cursor-pointer overflow-hidden relative" title="Add new custom color">
                                <Plus className="w-4 h-4 text-white/50" />
                                <input type="color" className="absolute opacity-0 w-[200%] h-[200%] z-10 cursor-pointer" onChange={(e) => {
                                  const newHex = e.target.value.substring(1);
                                  const cName = `custom-${newHex}`;
                                  if (!customColorPool.includes(cName)) {
                                    setCustomColorPool(p => [...p, cName]);
                                  }
                                  addColorToSequence(cName);
                                }} />
                            </label>
                          </div>
                        </div>

                        {appTheme === 'arcane' && (
                          <div className="space-y-4 pt-4 border-t border-[#334155]/50">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-[#cbd5e1] font-mono">Zoom Matrix</span>
                              <span className="text-xs font-black text-[#fbbf24] font-mono">{zoom}%</span>
                            </div>
                            <input
                              type="range" min="25" max="400" value={zoom}
                              onChange={(e) => setZoom(parseInt(e.target.value))}
                              className="w-full h-2 bg-[#1e293b] rounded-none appearance-none cursor-pointer accent-[#fbbf24] border border-[#475569]"
                            />
                            
                            <div className="flex flex-col pt-3 border-t border-[#334155]">
                              <span className="text-xs font-bold text-[#cbd5e1] font-mono">Override Font</span>
                              <div className="flex items-center gap-2 mt-2">
                                  <input
                                    type="file" accept=".ttf,.otf,.woff,.woff2" className="hidden" id="doc-font-upload-overlay"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => setUploadedPdfFont({ name: file.name.split('.')[0], dataUrl: reader.result as string, fontFamilyName: `CustomFont_${Date.now()}` });
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                  <label htmlFor="doc-font-upload-overlay" className="flex-1 text-center py-2 bg-[#fbbf24]/10 text-[#fbbf24] border border-[#fbbf24]/50 rounded-none font-bold text-[10px] uppercase tracking-wider cursor-pointer hover:bg-[#fbbf24]/20 transition-colors">
                                    Upload Font
                                  </label>
                                  {uploadedPdfFont && (
                                    <button onClick={() => setUploadedPdfFont(null)} className="p-2 text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 rounded-none transition-colors">
                                      <X className="w-4 h-4" />
                                    </button>
                                  )}
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-3 border-t border-[#334155]">
                              <span className="text-xs font-bold text-[#cbd5e1] font-mono">Shielding (Cover)</span>
                              <button onClick={() => setIncludeCover(!includeCover)} className={`w-8 h-4 rounded-none transition-colors relative border ${includeCover ? 'bg-[#fbbf24]/20 border-[#fbbf24]' : 'bg-[#0f172a] border-[#475569]'}`}>
                                <motion.div animate={{ x: includeCover ? 18 : 2 }} className={`absolute top-0.5 w-2.5 h-2.5 rounded-none shadow-[0_0_5px_rgba(251,191,36,0.5)] ${includeCover ? 'bg-[#fbbf24]' : 'bg-[#475569]'}`} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#334155]">
                              <span className="text-xs font-bold text-[#cbd5e1] font-mono">Gradient Mode</span>
                              <button onClick={() => setEnableGradients(!enableGradients)} className={`w-8 h-4 rounded-none transition-colors relative border ${enableGradients ? 'bg-[#38bdf8]/20 border-[#38bdf8]' : 'bg-[#0f172a] border-[#475569]'}`}>
                                <motion.div animate={{ x: enableGradients ? 18 : 2 }} className={`absolute top-0.5 w-2.5 h-2.5 rounded-none shadow-[0_0_5px_rgba(56,189,248,0.5)] ${enableGradients ? 'bg-[#38bdf8]' : 'bg-[#475569]'}`} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#334155]">
                              <span className="text-xs font-bold text-[#cbd5e1] font-mono">Export Protocol</span>
                              <select value={exportStyle} onChange={(e) => setExportStyle(e.target.value as 'standard'|'drastic'|'fancy'|'theme')} className="bg-[#1e293b] border border-[#475569] text-xs font-mono font-bold px-2 py-1 rounded-none outline-none text-[#fbbf24] shadow-[0_0_10px_rgba(56,189,248,0.1)]">
                                <option value="standard">Standard</option>
                                <option value="drastic">Drastic</option>
                                <option value="fancy">Fancy</option>
                                <option value="theme">Arcane</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {appTheme !== 'arcane' && (
                          <div className="space-y-4 pt-4 border-t border-white/10">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-white/80">Zoom Level</span>
                              <span className="text-xs font-black text-white">{zoom}%</span>
                            </div>
                            <input
                              type="range" min="25" max="400" value={zoom}
                              onChange={(e) => setZoom(parseInt(e.target.value))}
                              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                            />
                            
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-xs font-bold text-white/80">Include TOC</span>
                              <button onClick={() => setIncludeToc(!includeToc)} className={`w-10 h-6 rounded-full transition-colors relative ${includeToc ? 'bg-emerald-500' : 'bg-white/10'}`}>
                                <motion.div animate={{ x: includeToc ? 20 : 4 }} className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <span className="text-xs font-bold text-white/80">Include Cover</span>
                              <button onClick={() => setIncludeCover(!includeCover)} className={`w-10 h-6 rounded-full transition-colors relative ${includeCover ? 'bg-emerald-500' : 'bg-white/10'}`}>
                                <motion.div animate={{ x: includeCover ? 20 : 4 }} className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                              </button>
                            </div>
                            
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-xs font-bold text-white/80">Gradient Mode</span>
                              <button onClick={() => setEnableGradients(!enableGradients)} className={`w-10 h-6 rounded-full transition-colors relative ${enableGradients ? 'bg-indigo-500' : 'bg-white/10'}`}>
                                <motion.div animate={{ x: enableGradients ? 20 : 4 }} className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-white/10">
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-white/80">Export Style</span>
                              </div>
                              <select value={exportStyle} onChange={(e) => setExportStyle(e.target.value as 'standard'|'drastic'|'fancy'|'theme')} className="bg-black/20 text-xs font-bold px-2 py-1 rounded-md outline-none text-white border border-white/10">
                                <option value="standard">Standard</option>
                                <option value="drastic">Drastic</option>
                                <option value="fancy">Fancy</option>
                                <option value="theme">Theme Based</option>
                              </select>
                            </div>
                            
                            <div className="flex flex-col pt-2 border-t border-white/10">
                              <span className="text-xs font-bold text-white/80">Custom Font</span>
                              <div className="flex items-center gap-2 mt-2">
                                  <input
                                    type="file" accept=".ttf,.otf,.woff,.woff2" className="hidden" id="doc-font-upload-overlay2"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => setUploadedPdfFont({ name: file.name.split('.')[0], dataUrl: reader.result as string, fontFamilyName: `CustomFont_${Date.now()}` });
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                  <label htmlFor="doc-font-upload-overlay2" className="flex-1 text-center py-3 bg-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-wider cursor-pointer hover:bg-white/20 transition-colors">
                                    Upload Custom Font
                                  </label>
                                  {uploadedPdfFont && (
                                    <button onClick={() => setUploadedPdfFont(null)} className="p-3 text-white bg-rose-500/50 hover:bg-rose-500/80 rounded-xl transition-colors">
                                      <X className="w-4 h-4" />
                                    </button>
                                  )}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className={`pt-4 border-t ${appTheme === 'arcane' ? 'border-[#334155]/50' : 'border-white/10'}`}>
                          <PdfNativeExportButton 
                            documents={documents}
                            themeColor={colorSequence[0]}
                            includeToc={includeToc}
                            includeCover={includeCover}
                            customTheme={customTheme}
                            colorSequence={colorSequence}
                            enableGradients={enableGradients}
                            exportStyle={exportStyle}
                            appTheme={appTheme}
                            className={`w-full flex items-center justify-center gap-2 py-4 mb-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${
                              appTheme === 'arcane' ? 'bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/50 hover:bg-[#38bdf8]/20' :
                              appTheme === 'hollow-knight' ? 'bg-white/10 text-[#d4d4d8] border border-[#d4d4d8]/30 hover:bg-white/20 font-serif' :
                              'bg-indigo-500 text-white shadow-lg hover:bg-indigo-600 hover:scale-[1.02]'
                            }`}
                          >
                            {(isGenerating) => (
                              <>
                                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
                                {isGenerating ? 'Generating...' : 'Download PDF'}
                              </>
                            )}
                          </PdfNativeExportButton>

                          <button
                            onClick={handleDownloadHtml}
                            className={`w-full flex items-center justify-center gap-2 py-4 mb-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${
                              appTheme === 'arcane' ? 'bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/50 hover:bg-[#38bdf8]/20' :
                              appTheme === 'hollow-knight' ? 'bg-white/10 text-[#d4d4d8] border border-[#d4d4d8]/30 hover:bg-white/20 font-serif' :
                              'bg-purple-500 text-white shadow-lg hover:bg-purple-600 hover:scale-[1.02]'
                            }`}
                          >
                            <Code className="w-4 h-4" /> Export HTML
                          </button>

                          <button
                            onClick={() => onSavePdf && onSavePdf(documents)}
                            className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all ${
                              appTheme === 'arcane' ? 'bg-[#38bdf8]/10 text-[#38bdf8] border border-[#38bdf8]/50 hover:bg-[#38bdf8]/20' :
                              appTheme === 'hollow-knight' ? 'bg-white/10 text-[#d4d4d8] border border-[#d4d4d8]/30 hover:bg-white/20 font-serif' :
                              'bg-indigo-500 text-white shadow-lg hover:bg-indigo-600 hover:scale-[1.02]'
                            }`}
                          >
                            <Save className="w-4 h-4" /> Save PDF to Library
                          </button>
                          
                          <button
                            onClick={onBack}
                            className={`w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider ${
                              appTheme === 'arcane' ? 'text-rose-400 hover:bg-rose-500/10' :
                              'text-white/60 hover:text-rose-400 hover:bg-white/5'
                            } transition-colors`}
                          >
                            <RotateCcw className="w-4 h-4" /> Reset Parser
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="contents">
                      {/* STANDARD DROPDOWN MODE CONTENT */}
                      <div className="px-6 py-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          Selected Sequence
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {colorSequence.map((color, idx) => (
                            <div key={`${color}-${idx}`} className="relative group/color">
                              <button 
                                onClick={() => removeColorFromSequence(idx)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-sm transition-transform hover:scale-110 active:scale-95 ${activeColorThemes[color].swatch}`}
                              >
                                {idx + 1}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover/color:opacity-100 transition-opacity">
                                  <X className="w-3 h-3 text-white" />
                                </div>
                              </button>
                            </div>
                          ))}
                        </div>
                        
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          Export Theme
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {(["modern", "brutalist"] as PdfTheme[]).map((t) => (
                            <button
                              key={t}
                              onClick={() => setPdfTheme && setPdfTheme(t)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${pdfTheme === t ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"}`}
                            >
                              {t}
                            </button>
                          ))}
                          {onOpenGlobalThemes && (
                            <button
                              onClick={onOpenGlobalThemes}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all bg-indigo-100 text-indigo-600 hover:bg-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
                            >
                              <Palette className="w-3 h-3" /> App Theme
                            </button>
                          )}
                        </div>

                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          Add Color
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {availableColors.map((color) => (
                            <button
                              key={color}
                              onClick={() => addColorToSequence(color)}
                              className={`w-6 h-6 rounded-full transition-all hover:scale-110 hover:ring-2 hover:ring-offset-1 hover:ring-slate-300 dark:hover:ring-slate-700 ${activeColorThemes[color].swatch}`}
                            />
                          ))}
                          <label className="w-6 h-6 rounded-full transition-all hover:scale-110 border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center cursor-pointer overflow-hidden relative">
                              <Plus className="w-3 h-3 text-slate-400" />
                              <input type="color" className="absolute opacity-0 w-[200%] h-[200%] z-10 cursor-pointer" onChange={(e) => {
                                const newHex = e.target.value.substring(1);
                                const cName = `custom-${newHex}`;
                                if (!customColorPool.includes(cName)) {
                                  setCustomColorPool(p => [...p, cName]);
                                }
                                addColorToSequence(cName);
                              }} />
                          </label>
                        </div>
                      </div>

                      <div className="px-6 py-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                           Document Settings
                         </p>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Zoom Level</span>
                            <span className="text-xs font-black text-indigo-600">{zoom}%</span>
                          </div>
                          <input
                            type="range" min="25" max="400" value={zoom}
                            onChange={(e) => setZoom(parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                          />
                          
                          <div className="flex items-center justify-between pt-2">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Include TOC</span>
                            <button 
                              onClick={() => setIncludeToc(!includeToc)}
                              className={`w-8 h-4 rounded-full transition-colors relative ${includeToc ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                            >
                              <motion.div animate={{ x: includeToc ? 18 : 2 }} className="absolute top-1 w-2 h-2 rounded-full bg-white shadow-sm" />
                            </button>
                          </div>
                          
                          <div className="flex items-center justify-between pt-2">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Include Cover</span>
                            <button 
                              onClick={() => setIncludeCover(!includeCover)}
                              className={`w-8 h-4 rounded-full transition-colors relative ${includeCover ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                            >
                              <motion.div animate={{ x: includeCover ? 18 : 2 }} className="absolute top-1 w-2 h-2 rounded-full bg-white shadow-sm" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Gradient Mode</span>
                            <button 
                              onClick={() => setEnableGradients(!enableGradients)}
                              className={`w-8 h-4 rounded-full transition-colors relative ${enableGradients ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                            >
                              <motion.div animate={{ x: enableGradients ? 18 : 2 }} className="absolute top-1 w-2 h-2 rounded-full bg-white shadow-sm" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Export Style</span>
                            </div>
                            <select value={exportStyle} onChange={(e) => setExportStyle(e.target.value as 'standard'|'drastic'|'fancy'|'theme')} className="bg-slate-100 dark:bg-slate-800 text-xs font-bold px-2 py-1 rounded-md outline-none text-slate-700 dark:text-slate-300">
                              <option value="standard">Standard</option>
                              <option value="drastic">Drastic</option>
                              <option value="fancy">Fancy</option>
                              <option value="theme">Theme Based</option>
                            </select>
                          </div>

                          <div className="flex flex-col pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Custom Font</span>
                            <div className="flex items-center gap-2 mt-2">
                                <input
                                  type="file" accept=".ttf,.otf,.woff,.woff2" className="hidden" id="doc-font-upload-standard"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => setUploadedPdfFont({ name: file.name.split('.')[0], dataUrl: reader.result as string, fontFamilyName: `CustomFont_${Date.now()}` });
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                                <label htmlFor="doc-font-upload-standard" className="flex-1 text-center py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                                  Upload Font
                                </label>
                                {uploadedPdfFont && (
                                  <button onClick={() => setUploadedPdfFont(null)} className="p-2 text-rose-500 bg-rose-50 dark:bg-rose-900/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg transition-colors">
                                    <X className="w-4 h-4" />
                                  </button>
                                )}
                            </div>
                            {uploadedPdfFont && (
                              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-2 truncate">
                                Active: {uploadedPdfFont.name}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="px-6 py-4 space-y-3">
                        <PdfNativeExportButton 
                            documents={documents}
                            themeColor={colorSequence[0]}
                            includeToc={includeToc}
                            includeCover={includeCover}
                            customTheme={customTheme}
                            colorSequence={colorSequence}
                            enableGradients={enableGradients}
                            exportStyle={exportStyle}
                            appTheme={appTheme}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-[0_4px_0_var(--color-indigo-900)] hover:translate-y-0.5 active:shadow-none transition-all"
                        >
                            {(isGenerating) => (
                              <>
                                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
                                {isGenerating ? 'Generating...' : 'Download PDF'}
                              </>
                            )}
                        </PdfNativeExportButton>

                        <button
                          onClick={handleDownloadHtml}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-purple-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-[0_4px_0_rgb(88,28,135)] hover:translate-y-0.5 active:shadow-none transition-all"
                        >
                          <Code className="w-4 h-4" /> Export HTML
                        </button>

                        <button
                          onClick={() => onSavePdf && onSavePdf(documents)}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest shadow-[0_4px_0_rgb(5,150,105)] hover:translate-y-0.5 active:shadow-none transition-all"
                        >
                          <Save className="w-4 h-4" /> Save PDF
                        </button>
                        
                        <button
                          onClick={onBack}
                          className="w-full flex items-center justify-center gap-2 py-2 text-sm font-bold text-rose-500 hover:text-rose-600 transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" /> Reset Parser
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
              return isOverlayMode 
                ? <OverlayPortal><AnimatePresence>{showMenu && menuContent}</AnimatePresence></OverlayPortal>
                : <AnimatePresence>{showMenu && menuContent}</AnimatePresence>;
            })()}
          </div>
        </div>

        <AnimatePresence>
          {isPhotoModeOpen && (
            <PhotoModeModal
              documents={documents}
              onAdd={handleAddPhoto}
              onUpdate={handleUpdatePhoto}
              onDelete={(dIdx, bIdx) => {
                const doc = documents[dIdx];
                if (doc) {
                  handleDeleteBlock(doc.title, bIdx);
                }
              }}
              initialTarget={targetInsert}
              initialBlock={editingBlock}
              onClose={() => {
                setIsPhotoModeOpen(false);
                setTargetInsert(null);
                setEditingBlock(null);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          
        </AnimatePresence>

        <AnimatePresence>
          {showToc && (
            <TableOfContents
              documents={documents}
              pdfTheme={pdfTheme}
              themeColor={colorSequence[0] || "indigo"}
              onClose={() => setShowToc(false)}
              customTheme={customTheme}
            />
          )}
        </AnimatePresence>

        <div className="overflow-x-auto custom-scrollbar pb-12">
          <div
            id="export-document-content"
            className="export-document-content-container transition-all duration-200 ease-out space-y-12 w-full group-[.visual-liquid-glass]/liquid-glass:!p-12"
            style={{
              zoom: zoom / 100,
              width: zoom > 100 ? `${10000 / zoom}%` : "100%",
              maxWidth: zoom > 100 ? "none" : "100%",
              margin: "0 auto",
            }}
          >
            {Object.entries(groupedDocs).map(([groupName, docs], gIdx) => {
              const baseTheme = colorSequence[gIdx % colorSequence.length] || "indigo";
              const activeColorThemes = pdfTheme === "brutalist" ? brutalistColorThemes : colorThemes;
              let t = { ...activeColorThemes[baseTheme] };

              if (enableGradients && colorSequence.length > 1 && !customTheme.enabled) {
                const [startColor, endColor] = getGradientPair(colorSequence, gIdx);
                const startT = activeColorThemes[startColor];
                const endT = activeColorThemes[endColor];
                
                const fromClass = (startT.gradient || `from-${startColor}-500`).split(' ')[0];
                const toClass = (endT.gradient || `to-${endColor}-600`).split(' ')[1];

                t = {
                  ...startT,
                  bg: `bg-gradient-to-br ${fromClass} ${toClass}`,
                  text: startT.text,
                  gradientText: `text-transparent bg-clip-text bg-gradient-to-br ${fromClass} ${toClass}`,
                };
              }


              // Apply custom theme overrides if enabled
              const customStyles = customTheme.enabled
                ? {
                    primaryColor: customTheme.primaryColor,
                    secondaryColor: customTheme.secondaryColor,
                    accentColor: customTheme.accentColor,
                    bg: customTheme.backgroundColor,
                    textColor: customTheme.textColor,
                    headingFont: customTheme.headingFont,
                    bodyFont: customTheme.bodyFont,
                    fontWeight: customTheme.fontWeight,
                    lineHeight: customTheme.lineHeight,
                    letterSpacing: customTheme.letterSpacing,
                    margins: customTheme.margins,
                    contentGap: customTheme.contentGap,
                  }
                : null;

              return (
                <div
                  key={groupName}
                  data-current-theme={baseTheme}
                  data-applied-theme-json={JSON.stringify(t)}
                  className={`export-group space-y-12 ${gIdx > 0 ? "print:break-before-page mt-32" : ""} relative group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none`}
                  style={
                    customStyles
                      ? {
                          fontFamily: customStyles.bodyFont,
                          lineHeight: customStyles.lineHeight,
                          letterSpacing: customStyles.letterSpacing + "px",
                          fontWeight: customStyles.fontWeight,
                        }
                      : {}
                  }
                >
                  {false && !customTheme.enabled && (
                    <div
                      className={`absolute inset-0 ${t.bg} opacity-10 blur-[120px] pointer-events-none -z-10`}
                    />
                  )}
                  {groupName !== "Ungrouped" && (
                    <div
                      className={`relative mb-24 overflow-hidden ${false ? `border-[12px] border-black ${t.bgLight} p-16 shadow-[24px_24px_0px_0px_rgba(0,0,0,1)] transform -rotate-1` : false ? `border-2 ${t.border} bg-slate-950/80 p-20 rounded-[4rem] shadow-[0_0_50px_rgba(0,0,0,0.5)]` : ""}`}
                      style={
                        customStyles
                          ? {
                              borderColor: customStyles.primaryColor,
                              backgroundColor: customStyles.bg,
                            }
                          : {}
                      }
                    >
                      {true && (
                        <div
                          className={`absolute -left-10 top-1/2 -translate-y-1/2 text-[15rem] font-black ${false ? "text-white/5" : "text-slate-100 dark:text-slate-800/30"} select-none pointer-events-none uppercase tracking-tighter leading-none`}
                          style={
                            customStyles
                              ? { color: customStyles.primaryColor + "11" }
                              : {}
                          }
                        >
                          {groupName.slice(0, 3)}
                        </div>
                      )}
                      {false && !customTheme.enabled && (
                        <>
                          <div
                            className="absolute inset-0 opacity-10 pointer-events-none"
                            style={{ backgroundImage: t.bgPattern }}
                          />
                          <MysticBorder t={t} />
                        </>
                      )}
                      <div
                        className={`relative z-10 flex items-end gap-10 ${false ? "border-b-[12px] border-black pb-10" : false ? "border-b-4 " + t.border + " pb-12 group" : "border-b-[12px] " + t.border + " pb-8 group"}`}
                        style={
                          customStyles
                            ? { borderBottomColor: customStyles.primaryColor }
                            : {}
                        }
                      >
                        <div
                          className={`${false ? `w-32 h-32 ${t.bg} text-white flex items-center justify-center text-7xl font-black border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transform rotate-3` : false ? "w-32 h-32 " + t.bg + " flex items-center justify-center text-white text-6xl font-black rounded-[2.5rem] shadow-[0_0_30px_rgba(var(--color-accent),0.4)] group-hover:rotate-[360deg] transition-transform duration-1000" : "w-24 h-24 " + t.bg + " flex items-center justify-center text-white text-5xl font-black rounded-3xl shadow-2xl " + t.shadow + " group-hover:rotate-12 transition-transform duration-500"} group-[.visual-liquid-glass]/liquid-glass:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-xl group-[.visual-liquid-glass]/liquid-glass:!border group-[.visual-liquid-glass]/liquid-glass:!border-white/40 group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:font-majestic`}
                          style={
                            customStyles
                              ? { backgroundColor: customStyles.primaryColor }
                              : {}
                          }
                        >
                          {false && !customTheme.enabled ? (
                            <RuneDecoration
                              className="text-4xl"
                              color="white"
                            />
                          ) : (
                            gIdx + 1
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-6 mb-4">
                            <div
                              className={`h-1 w-20 ${t.bg} ${false ? t.glow : "border-2 border-black"} group-[.visual-liquid-glass]/liquid-glass:!bg-white group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:!w-12 group-[.visual-liquid-glass]/liquid-glass:!h-px`}
                              style={
                                customStyles
                                  ? {
                                      backgroundColor:
                                        customStyles.primaryColor,
                                    }
                                  : {}
                              }
                            />
                            <p
                              className={`text-sm font-black ${t.gradientText || t.text} uppercase tracking-[0.6em] ${false ? "drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" : ""} group-[.visual-liquid-glass]/liquid-glass:!italic group-[.visual-liquid-glass]/liquid-glass:font-majestic group-[.visual-liquid-glass]/liquid-glass:tracking-[0.8em] group-[.visual-liquid-glass]/liquid-glass:!text-white/60`}
                              style={
                                customStyles
                                  ? { color: customStyles.primaryColor }
                                  : {}
                              }
                            >
                              Module {String(gIdx + 1).padStart(2, "0")}
                            </p>
                          </div>
                          <h1
                            className={`text-7xl sm:text-9xl font-black ${false ? "text-black" : false ? "text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]" : "text-slate-900 dark:text-white"} uppercase tracking-tighter leading-[0.8] break-words ${true ? "group-hover:translate-x-4 transition-transform duration-500" : "italic"} group-[.visual-liquid-glass]/liquid-glass:font-majestic group-[.visual-liquid-glass]/liquid-glass:font-normal group-[.visual-liquid-glass]/liquid-glass:capitalize group-[.visual-liquid-glass]/liquid-glass:tracking-tight group-[.visual-liquid-glass]/liquid-glass:text-9xl group-[.visual-liquid-glass]/liquid-glass:leading-[0.9] group-[.visual-liquid-glass]/liquid-glass:italic group-[.visual-liquid-glass]/liquid-glass:drop-shadow-[0_10px_30px_rgba(0,0,0,0.3)]`}
                            style={
                              customStyles
                                ? {
                                    color: customStyles.textColor,
                                    fontFamily: customStyles.headingFont,
                                  }
                                : {}
                            }
                          >
                            {groupName}
                          </h1>
                        </div>
                      </div>
                      {false && (
                        <div
                          className={`absolute top-0 right-0 w-32 h-32 ${t.accent} border-b-8 border-l-8 border-black transform translate-x-16 -translate-y-16 rotate-45`}
                          style={
                            customStyles
                              ? { backgroundColor: customStyles.accentColor }
                              : {}
                          }
                        />
                      )}
                    </div>
                  )}
                  {docs.map((doc, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={`${false ? `bg-white border-8 border-black p-12 sm:p-24 shadow-[32px_32px_0px_0px_rgba(0,0,0,1)] space-y-20 relative overflow-hidden` : false ? `bg-slate-950/40 backdrop-blur-xl rounded-[4rem] p-12 sm:p-20 shadow-[0_0_50px_rgba(0,0,0,0.8)] border-2 ${t.border} space-y-16 relative overflow-hidden` : "bg-white dark:bg-slate-900 rounded-[3rem] p-10 sm:p-16 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-12"} print:shadow-none print:border-none print:p-0 print:m-0 group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border group-[.visual-liquid-glass]/liquid-glass:!border-white/10 group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item`}
                      style={
                        customStyles
                          ? {
                              backgroundColor: customStyles.bg,
                              borderColor: customStyles.primaryColor + "44",
                              padding: customStyles.margins + "px",
                            }
                          : {}
                      }
                    >
                      {false && (
                        <div
                          className={`absolute top-0 left-0 w-full h-4 ${t.bg}`}
                          style={
                            customStyles
                              ? { backgroundColor: customStyles.primaryColor }
                              : {}
                          }
                        />
                      )}
                      {false && !customTheme.enabled && (
                        <>
                          <div
                            className="absolute inset-0 opacity-5 pointer-events-none"
                            style={{ backgroundImage: t.bgPattern }}
                          />
                          <MysticBorder t={t} />
                        </>
                      )}
                      <div
                        className={`space-y-6 ${false ? "border-b-[12px] border-black pb-12" : false ? "border-b-4 " + t.border + " pb-12" : "border-b-8 border-slate-900 dark:border-white pb-8"} print:break-after-avoid`}
                        style={
                          customStyles
                            ? { borderBottomColor: customStyles.primaryColor }
                            : {}
                        }
                      >
                        <div className="flex justify-between items-start gap-8">
                          <h2
                            className={`text-6xl sm:text-8xl font-black ${false ? "text-black" : false ? "text-white font-serif drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "text-slate-900 dark:text-white"} tracking-tighter leading-[0.85] break-words uppercase italic flex-1 group-[.visual-liquid-glass]/liquid-glass:font-majestic group-[.visual-liquid-glass]/liquid-glass:font-normal group-[.visual-liquid-glass]/liquid-glass:capitalize group-[.visual-liquid-glass]/liquid-glass:tracking-tight group-[.visual-liquid-glass]/liquid-glass:text-8xl group-[.visual-liquid-glass]/liquid-glass:leading-[0.9] group-[.visual-liquid-glass]/liquid-glass:italic group-[.visual-liquid-glass]/liquid-glass:drop-shadow-[0_10px_30px_rgba(0,0,0,0.3)] group-[.visual-liquid-glass]/liquid-glass:text-white`}
                            dir="auto"
                            style={
                              customStyles
                                ? {
                                    color: customStyles.textColor,
                                    fontFamily: customStyles.headingFont,
                                  }
                                : {}
                            }
                          >
                            {doc.title}
                          </h2>
                          {customTheme.enabled && customTheme.logo && (
                            <img
                              src={customTheme.logo}
                              className="h-24 w-auto object-contain"
                              alt="Custom Logo"
                            />
                          )}
                        </div>
                        <div
                          className={`flex items-center gap-8 ${false ? "text-black" : false ? "text-indigo-400" : "text-slate-400 dark:text-slate-100"} font-black uppercase text-sm tracking-[0.4em]`}
                          style={
                            customStyles
                              ? { color: customStyles.primaryColor }
                              : {}
                          }
                        >
                          <span className="flex items-center gap-3">
                            <div
                              className={`w-4 h-4 ${false ? t.bg + " border-2 border-black" : false ? "rounded-full " + t.bg + " " + t.glow : "rounded-full " + t.bg}`}
                              style={
                                customStyles
                                  ? {
                                      backgroundColor:
                                        customStyles.primaryColor,
                                    }
                                  : {}
                              }
                            />{" "}
                            {customTheme.enabled
                              ? "CUSTOM THEME"
                              : "PDF ENGINE"}
                          </span>
                          <span
                            className={`w-2 h-2 ${false ? "bg-black" : "bg-slate-300 dark:bg-slate-700 rounded-full"}`}
                            style={
                              customStyles
                                ? {
                                    backgroundColor:
                                      customStyles.primaryColor + "44",
                                  }
                                : {}
                            }
                          />
                          <span>{new Date().toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div
                        className="space-y-12"
                        style={
                          customStyles
                            ? {
                                gap: customStyles.contentGap + "px",
                                display: "flex",
                                flexDirection: "column",
                              }
                            : {}
                        }
                      >
                        {doc.blocks.map((block, bIdx) => {
                          // Extract keywords from the document's vocabulary blocks
                          const keywords: Record<string, string> = {};
                          doc.blocks.forEach((b) => {
                            if (
                              b.type === "vocabulary" &&
                              b.term &&
                              b.definition
                            ) {
                              keywords[b.term] = b.definition;
                            }
                          });

                          return (
                            <div
                              key={bIdx}
                              className="print:break-inside-avoid"
                            >
                              <PdfBlockRenderer
                                block={block}
                                theme={JSON.stringify(t) as any as ThemeColor}
                                keywords={keywords}
                                pdfTheme={pdfTheme}
                                customTheme={
                                  customTheme.enabled ? customTheme : undefined
                                }
                                onDelete={
                                  block.type === "image"
                                    ? () => handleDeleteBlock(doc.title, bIdx)
                                    : undefined
                                }
                                onUpdate={(newBlock) => {
                                  setDocuments((prev) => {
                                    const newDocs = [...prev];
                                    const docIndex = newDocs.findIndex(
                                      (d) => d.title === doc.title,
                                    );
                                    if (docIndex !== -1) {
                                      const newBlocks = [
                                        ...newDocs[docIndex].blocks,
                                      ];
                                      newBlocks[bIdx] = newBlock;
                                      newDocs[docIndex] = {
                                        ...newDocs[docIndex],
                                        blocks: newBlocks,
                                      };
                                    }
                                    return newDocs;
                                  });
                                }}
                                onSettings={() => {
                                  const dIdx = documents.findIndex(d => d.title === doc.title);
                                  setTargetInsert({ docIndex: dIdx, blockIndex: bIdx });
                                  setEditingBlock(block);
                                  setIsPhotoModeOpen(true);
                                }}
                                isEditMode={isPhotoModeEnabled}
                              />
                              {isPhotoModeEnabled && (
                                <div className="flex justify-center -mb-8 mt-4 relative z-10 print:hidden">
                                   <button
                                     onClick={() => {
                                       const dIdx = documents.findIndex(d => d.title === doc.title);
                                       setTargetInsert({ docIndex: dIdx, blockIndex: bIdx });
                                       setIsPhotoModeOpen(true);
                                     }}
                                     className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:scale-125 hover:rotate-90 active:scale-95 transition-all group"
                                     title="Add photo block here"
                                   >
                                     <Plus className="w-5 h-5 transition-transform group-hover:scale-110" />
                                     <div className="absolute top-full mt-2 bg-indigo-600 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap uppercase tracking-widest shadow-xl">
                                       Add Block
                                     </div>
                                   </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

const ExplanationOverlay = ({
  text,
  explanation,
  theme,
  pdfTheme = "modern",
}: {
  text: string;
  explanation: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`explanation-trigger inline-flex items-center cursor-help border-b-4 ${t.border} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors px-2 py-0.5 rounded-none font-black text-slate-900 dark:text-white mx-1 ${pdfTheme === 'brutalist' ? "bg-white dark:bg-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]" : pdfTheme === 'liquid-glass' ? "bg-slate-900/50 text-indigo-100 border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.2)]" : ""} group-[.visual-liquid-glass]/liquid-glass:!border-b group-[.visual-liquid-glass]/liquid-glass:!border-white/40 group-[.visual-liquid-glass]/liquid-glass:!font-majestic group-[.visual-liquid-glass]/liquid-glass:!font-normal group-[.visual-liquid-glass]/liquid-glass:!italic group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:hover:!bg-white/10`}
        data-interactive="explanation"
        data-text={text}
        data-explanation={explanation}
        data-theme={theme}
      >
        {text}
        <Sparkles
          className={`w-4 h-4 ml-2 ${t.text} ${pdfTheme === 'liquid-glass' ? "animate-pulse" : ""}`}
        />
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`${false ? "bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]" : false ? "bg-slate-950 border-2 border-indigo-500/30 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2.5rem]" : "bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800"} w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`p-6 sm:p-8 ${t.bg} text-white relative overflow-hidden shrink-0`}
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
                  <BookOpen className="w-24 h-24 sm:w-32 sm:h-32" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`${pdfTheme === 'brutalist' ? "w-10 h-10 bg-white border-4 border-black text-black" : pdfTheme === 'liquid-glass' ? "w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-white" : "w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl text-white"} flex items-center justify-center`}
                    >
                      <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs text-white/80">
                      Teacher's Insight
                    </span>
                  </div>
                  <h3
                    className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words !text-white"
                    dir="auto"
                  >
                    {text}
                  </h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 ${false ? "bg-white border-4 border-black text-black" : false ? "bg-white/10 hover:bg-white/20 rounded-full border border-white/10" : "bg-black/10 hover:bg-black/20 rounded-full"} flex items-center justify-center transition-colors`}
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
              <div className="p-6 sm:p-10 space-y-6 overflow-y-auto">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`w-1 h-full min-h-[3rem] sm:min-h-[4rem] ${t.bg} rounded-full opacity-20`}
                  />
                  <div
                    className={`prose dark:prose-invert max-w-none ${false ? "text-black font-black" : false ? "text-indigo-100 font-medium" : "text-slate-600 dark:text-slate-300 font-medium"} leading-relaxed text-sm sm:text-base`}
                  >
                    <MarkdownRenderer
                      content={explanation}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />
                  </div>
                </div>
                <div className="pt-4 sm:pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    onClick={() => setIsOpen(false)}
                    className={`w-full sm:w-auto px-8 py-3 ${pdfTheme === 'brutalist' ? "bg-black text-white border-4 border-black hover:bg-white hover:text-black" : pdfTheme === 'liquid-glass' ? "bg-indigo-600 text-white rounded-2xl shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:scale-105 active:scale-95" : t.bg + " text-white rounded-xl sm:rounded-2xl shadow-lg hover:scale-105 active:scale-95"} transition-all text-sm sm:text-base font-black uppercase tracking-widest`}
                  >
                    Got it, Teacher!
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const PhotoModeModal = ({
  documents,
  onAdd,
  onUpdate,
  onDelete,
  onClose,
  initialTarget,
  initialBlock,
}: {
  documents: PdfDocument[];
  onAdd: (docIndex: number, block: PdfBlock, insertIndex?: number) => void;
  onUpdate?: (docIndex: number, blockIndex: number, block: PdfBlock) => void;
  onDelete?: (docIndex: number, blockIndex: number) => void;
  onClose: () => void;
  initialTarget?: { docIndex: number; blockIndex: number } | null;
  initialBlock?: PdfBlock | null;
}) => {
  const [selectedDocIndex, setSelectedDocIndex] = useState(initialTarget?.docIndex ?? 0);
  const [imageUrl, setImageUrl] = useState(initialBlock?.imageUrl || "");
  const [caption, setCaption] = useState(initialBlock?.imageCaption || initialBlock?.content || "");
  const [width, setWidth] = useState(initialBlock?.imageWidth || 100);
  const [alignment, setAlignment] = useState<"left" | "center" | "right">(
    initialBlock?.imageAlignment || "center",
  );
  const [pushedBlocks, setPushedBlocks] = useState(initialBlock?.imageBlocks ?? 2);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialTarget) {
      setSelectedDocIndex(initialTarget.docIndex);
    }
  }, [initialTarget]);

  useEffect(() => {
    if (initialBlock) {
      setImageUrl(initialBlock.imageUrl || "");
      setCaption(initialBlock.imageCaption || initialBlock.content || "");
      setWidth(initialBlock.imageWidth || 100);
      setAlignment(initialBlock.imageAlignment || "center");
      setPushedBlocks(initialBlock.imageBlocks ?? 2);
    }
  }, [initialBlock]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!imageUrl) return;
    const blockData: PdfBlock = {
      type: "image",
      content: caption,
      imageUrl,
      imageWidth: width,
      imageAlignment: alignment,
      imageCaption: caption,
      imageBlocks: pushedBlocks,
    };

    if (initialBlock && initialTarget && onUpdate) {
      onUpdate(initialTarget.docIndex, initialTarget.blockIndex, blockData);
    } else {
      onAdd(selectedDocIndex, blockData, initialTarget?.blockIndex);
    }
    onClose();
  };

  return (
    <OverlayPortal>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
        onClick={onClose}
      >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 bg-indigo-600 text-white relative overflow-hidden shrink-0">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                <ImagePlus className="w-6 h-6" />
              </div>
              <span className="font-black uppercase tracking-[0.2em] text-xs opacity-80">
                Photo Mode
              </span>
            </div>
            <h3 className="text-3xl font-black tracking-tight uppercase italic">
              {initialBlock ? "Edit Photo" : "Add a Photo"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 bg-black/10 hover:bg-black/20 rounded-full flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto max-h-[70vh]">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Target Document
            </label>
            <select
              value={selectedDocIndex}
              onChange={(e) => setSelectedDocIndex(parseInt(e.target.value))}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 transition-all"
            >
              {documents.map((doc, i) => (
                <option key={i} value={i}>
                  {doc.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Image Source
            </label>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Paste URL or upload file..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 p-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 transition-all"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-4 bg-indigo-600 text-white rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <Upload className="w-6 h-6" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {imageUrl && (
            <div className="relative rounded-2xl overflow-hidden border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4">
              <img
                src={imageUrl}
                alt="Preview"
                className="max-h-48 mx-auto rounded-lg shadow-md"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setImageUrl("")}
                className="absolute top-2 right-2 p-2 bg-rose-500 text-white rounded-full shadow-lg hover:scale-110 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Width ({width}%)
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Alignment
              </label>
              <div className="flex gap-2">
                {(["left", "center", "right"] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() => setAlignment(align)}
                    className={`flex-1 py-2 rounded-xl font-bold uppercase text-[10px] border-2 transition-all ${alignment === align ? "border-indigo-600 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" : "border-slate-100 text-slate-400 dark:border-slate-800"}`}
                  >
                    {align}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Pushed Blocks ({pushedBlocks})
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={pushedBlocks}
                  onChange={(e) => setPushedBlocks(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 min-w-[20px] text-center">
                  {pushedBlocks}
                </span>
              </div>
            </div>
            <div className="space-y-2 flex flex-col justify-center">
              <p className="text-[10px] text-slate-400 font-medium leading-tight">
                Adjusts how many text blocks are pulled alongside the photo in the Standard PDF layout.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
              Caption (Optional)
            </label>
            <input
              type="text"
              placeholder="Add a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold text-slate-700 dark:text-slate-200 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex gap-4">
            {initialBlock && initialTarget && onDelete && (
              <button
                onClick={() => {
                  onDelete(initialTarget.docIndex, initialTarget.blockIndex);
                  onClose();
                }}
                className="px-6 py-4 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl font-black uppercase tracking-widest transition-all hover:bg-rose-100 dark:hover:bg-rose-900/50 flex items-center gap-2"
              >
                <Trash2 className="w-5 h-5" /> Delete
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={!imageUrl}
              className={`flex-1 py-4 rounded-2xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-xl ${imageUrl ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}
            >
              <Sparkles className="w-5 h-5" /> {initialBlock ? "Save Changes" : "Insert Photo"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </OverlayPortal>
);
};

const RevealOverlay = ({
  label,
  secret,
  theme,
  pdfTheme = "modern",
}: {
  label: string;
  secret: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  const revealedClasses =
    pdfTheme === 'brutalist'
      ? `bg-white border-4 border-black text-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transform -rotate-1`
      : pdfTheme === 'liquid-glass'
        ? `bg-slate-900/80 ${t.text} ring-1 ${t.border} shadow-[0_0_15px_rgba(var(--color-accent),0.3)]`
        : `${t.bgLight} ${t.text} ring-2 ${t.border}`;

  const unrevealedClasses =
    pdfTheme === 'brutalist'
      ? `bg-white border-4 border-black text-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:scale-105 hover:bg-yellow-300 transition-all`
      : pdfTheme === 'liquid-glass'
        ? "bg-slate-950 text-indigo-400/50 border border-indigo-500/20 shadow-[inset_0_0_20px_rgba(79,70,229,0.1)]"
        : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-300 dark:border-slate-700";

  return (
    <span
      onClick={() => setIsRevealed(!isRevealed)}
      className={`reveal-trigger inline-flex items-center cursor-pointer px-4 py-1.5 rounded-xl transition-all duration-500 font-black mx-1 group relative overflow-hidden ${
        isRevealed ? revealedClasses : unrevealedClasses
      }`}
      data-interactive="reveal"
      data-label={label}
      data-secret={secret}
      data-theme={theme}
      data-revealed-classes={revealedClasses}
      data-unrevealed-classes={unrevealedClasses}
    >
      {!isRevealed && true && (
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:4px_4px]" />
      )}
      <span
        className={`reveal-label flex items-center gap-3 ${isRevealed ? "hidden" : ""}`}
      >
        <span
          className="uppercase tracking-widest text-[10px] sm:text-xs"
          dir="auto"
        >
          {label}
        </span>
        <div
          className={`p-1 rounded-full ${pdfTheme === 'brutalist' ? "bg-white text-black" : "bg-white/10"}`}
        >
          <Eye className="w-3 h-3 sm:w-4 sm:h-4 animate-pulse" />
        </div>
      </span>
      <span
        className={`reveal-secret flex items-center gap-3 ${isRevealed ? "" : "hidden"}`}
      >
        <div className="prose-sm dark:prose-invert">
          <MarkdownRenderer
            content={secret}
            theme={theme}
            pdfTheme={pdfTheme}
          />
        </div>
        <div
          className={`p-1 rounded-full ${pdfTheme === 'brutalist' ? "bg-black text-white" : "bg-black/10"}`}
        >
          <EyeOff className="w-3 h-3 sm:w-4 sm:h-4" />
        </div>
      </span>
    </span>
  );
};

const ExpandableOverlay = ({
  title,
  content,
  theme,
  pdfTheme = "modern",
}: {
  title: string;
  content: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <div
      className={`expandable-container my-8 ${
        pdfTheme === 'brutalist'
          ? `border-8 border-black bg-white shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transform rotate-1`
          : pdfTheme === 'liquid-glass'
            ? `border-2 ${t.border} bg-[#0a0a1a]/60 backdrop-blur-md rounded-[2rem] shadow-[0_0_30px_rgba(0,0,0,0.3)]`
            : "border-2 " + t.borderLight + " " + t.bgLight + " rounded-3xl"
      } overflow-hidden transition-all duration-500`}
      data-interactive="expandable"
      data-title={title}
      data-content={content}
      data-theme={theme}
    >
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsExpanded(!isExpanded);
        }}
        className={`expandable-header w-full flex items-center justify-between p-6 sm:p-10 ${pdfTheme === 'brutalist' ? "bg-black text-white" : pdfTheme === 'liquid-glass' ? "bg-white/5 hover:bg-white/10" : "hover:bg-white/50 dark:hover:bg-slate-800/50"} transition-colors`}
      >
        <div className="flex items-center gap-6">
          <div
            className={`${false ? `w-14 h-14 ${t.bg} border-4 border-white text-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]` : false ? `w-12 h-12 rounded-xl border-2 ${t.border} ${t.bg} text-white shadow-[0_0_15px_rgba(var(--color-accent),0.5)]` : "w-10 h-10 rounded-2xl " + t.bg + " text-white shadow-lg"} flex items-center justify-center shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`}
          >
            {isExpanded ? (
              <ChevronUp className="w-8 h-8" />
            ) : (
              <ChevronDown className="w-8 h-8" />
            )}
          </div>
          <span
            className={`text-2xl sm:text-4xl font-black tracking-tighter uppercase italic text-left ${false ? "text-white" : false ? t.text + " font-serif" : "text-slate-900 dark:text-white"}`}
            dir="auto"
          >
            {title}
          </span>
        </div>
        <div
          className={`px-4 py-2 ${false ? `${t.accent} text-black border-4 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]` : false ? `border ${t.border} ${t.text} bg-white/5` : t.bg + " text-white"} text-xs font-black rounded-none uppercase tracking-[0.3em] hidden sm:block`}
        >
          {false ? "PDF_EXP" : "INTERACTIVE"}
        </div>
      </button>

      <div
        className={`expandable-content transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? "max-h-[5000px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        <div
          className={`p-8 sm:p-12 border-t-8 ${false ? "border-black bg-white" : false ? `border-t-2 ${t.border} bg-slate-900/40` : t.borderLight + " bg-white/50 dark:bg-slate-900/50"}`}
        >
          <div
            className={`prose dark:prose-invert max-w-none ${pdfTheme === 'brutalist' ? "text-black font-black text-xl leading-tight" : pdfTheme === 'liquid-glass' ? "text-indigo-100 font-medium font-serif" : "text-slate-600 dark:text-slate-100 font-medium"} leading-relaxed text-base sm:text-lg group-[.visual-liquid-glass]/liquid-glass:!text-white`}
          >
            <MarkdownRenderer
              content={content}
              theme={theme}
              pdfTheme={pdfTheme}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const BadgeOverlay = ({
  type,
  content,
  theme,
  pdfTheme = "modern",
}: {
  type: string;
  content: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];
  const getIcon = () => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes("star") || lowerType.includes("important"))
      return <Star className="w-3 h-3" />;
    if (lowerType.includes("info")) return <Info className="w-3 h-3" />;
    if (lowerType.includes("check") || lowerType.includes("done"))
      return <CheckCircle className="w-3 h-3" />;
    if (lowerType.includes("zap") || lowerType.includes("fast"))
      return <Zap className="w-3 h-3" />;
    if (lowerType.includes("heart")) return <Heart className="w-3 h-3" />;
    return <Sparkles className="w-3 h-3" />;
  };

  return (
    <span
      className={`badge-overlay inline-flex items-center gap-3 px-4 py-1.5 ${
        pdfTheme === 'brutalist'
          ? `bg-black text-white border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transform rotate-2`
          : pdfTheme === 'liquid-glass'
            ? `bg-slate-900/80 ${t.text} border ${t.border} rounded-lg shadow-[0_0_10px_rgba(var(--color-accent),0.3)]`
            : t.bg + " text-white rounded-full shadow-lg"
      } font-black text-[11px] uppercase tracking-[0.2em] mx-1 transform hover:scale-110 transition-transform cursor-default group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-xl group-[.visual-liquid-glass]/liquid-glass:border group-[.visual-liquid-glass]/liquid-glass:border-white/20 group-[.visual-liquid-glass]/liquid-glass:!shadow-[0_8px_32px_rgba(0,0,0,0.2)] group-[.visual-liquid-glass]/liquid-glass:!rounded-xl`}
      data-interactive="badge"
      data-type={type}
      data-content={content}
      data-theme={theme}
    >
      <div
        className={
          false
            ? `p-1 ${t.bg} border-2 border-white`
            : false
              ? `animate-pulse`
              : ""
        }
      >
        {getIcon()}
      </div>
      <MarkdownRenderer content={content} theme={theme} pdfTheme={pdfTheme} />
    </span>
  );
};

const TermOverlay = ({
  term,
  definition,
  theme,
  pdfTheme = "modern",
}: {
  term: string;
  definition?: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`term-trigger inline-flex items-center cursor-pointer border-b-4 ${t.border} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors px-2 py-0.5 rounded-none font-black text-slate-900 dark:text-white mx-1 ${pdfTheme === 'brutalist' ? "bg-white dark:bg-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]" : pdfTheme === 'liquid-glass' ? "bg-slate-900/50 text-indigo-100 border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.2)]" : ""} group-[.visual-liquid-glass]/liquid-glass:!border-b group-[.visual-liquid-glass]/liquid-glass:!border-white/40 group-[.visual-liquid-glass]/liquid-glass:!font-majestic group-[.visual-liquid-glass]/liquid-glass:!font-normal group-[.visual-liquid-glass]/liquid-glass:!italic group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:hover:!bg-white/10`}
        data-interactive="term"
        data-term={term}
        data-definition={definition}
        data-theme={theme}
      >
        {term}
        <Info
          className={`w-4 h-4 ml-2 ${t.text} ${pdfTheme === 'liquid-glass' ? "animate-pulse" : ""}`}
        />
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
                <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`${pdfTheme === 'brutalist' ? "bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]" : pdfTheme === 'liquid-glass' ? "bg-slate-950 border-2 border-indigo-500/30 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2.5rem]" : "bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800"} w-full max-w-lg overflow-hidden flex flex-col group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`p-6 sm:p-8 ${t.bg} text-white relative overflow-hidden shrink-0`}
              >
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`${pdfTheme === 'brutalist' ? "w-10 h-10 bg-white border-4 border-black text-black" : pdfTheme === 'liquid-glass' ? "w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-white" : "w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl text-white"} flex items-center justify-center`}
                    >
                      <Info className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs text-white/80">
                      Terminology
                    </span>
                  </div>
                  <h3
                    className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words !text-white"
                    dir="auto"
                  >
                    {term}
                  </h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 ${false ? "bg-white border-4 border-black text-black" : false ? "bg-white/10 hover:bg-white/20 rounded-full border border-white/10" : "bg-black/10 hover:bg-black/20 rounded-full"} flex items-center justify-center transition-colors`}
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
              <div className="p-6 sm:p-10">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`w-1 h-full min-h-[3rem] sm:min-h-[4rem] ${t.bg} rounded-full opacity-20`}
                  />
                  <div
                    className={`prose dark:prose-invert max-w-none ${false ? "text-black font-black" : false ? "text-indigo-100 font-medium" : "text-slate-600 dark:text-slate-300 font-medium"} leading-relaxed text-sm sm:text-base`}
                  >
                    <MarkdownRenderer
                      content={definition || "No definition available."}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const PhotoUploadOverlay = ({
  text,
  explanation,
  initialPhotoUrl,
  originalMarkup,
  theme,
  onPhotoUpdate,
  pdfTheme = "modern",
}: {
  text: string;
  explanation: string;
  initialPhotoUrl?: string | null;
  originalMarkup: string;
  theme: ThemeColor;
  onPhotoUpdate?: (url: string | null) => void;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(
    initialPhotoUrl || null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  useEffect(() => {
    if (initialPhotoUrl !== undefined) {
      setPhotoUrl(initialPhotoUrl);
    }
  }, [initialPhotoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setPhotoUrl(url);
        if (onPhotoUpdate) onPhotoUpdate(url);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    setPhotoUrl(null);
    if (onPhotoUpdate) onPhotoUpdate(null);
  };

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`photo-upload-trigger inline-flex items-center cursor-pointer border-b-4 ${t.border} hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors px-2 py-0.5 rounded-none font-black text-slate-900 dark:text-white mx-1 ${pdfTheme === 'brutalist' ? "bg-white dark:bg-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]" : pdfTheme === 'liquid-glass' ? "bg-slate-900/50 text-indigo-100 border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.2)]" : ""}`}
        data-interactive="photo-upload"
        data-text={text}
        data-explanation={explanation}
        data-photo={photoUrl || ""}
        data-original-markup={originalMarkup}
      >
        {text}
        <ImagePlus
          className={`w-4 h-4 ml-2 ${t.text} ${false ? "animate-pulse" : ""}`}
        />
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`${false ? "bg-white border-8 border-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]" : false ? "bg-slate-950 border-2 border-indigo-500/30 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2.5rem]" : "bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800"} w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`p-6 sm:p-8 ${t.bg} text-white relative overflow-hidden shrink-0`}
              >
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`${pdfTheme === 'brutalist' ? "w-10 h-10 bg-white border-4 border-black text-black" : pdfTheme === 'liquid-glass' ? "w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 text-white" : "w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-md rounded-lg sm:rounded-xl text-white"} flex items-center justify-center`}
                    >
                      <ImagePlus className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className="font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs text-white/80">
                      Interactive Photo
                    </span>
                  </div>
                  <h3
                    className="text-xl sm:text-3xl font-black tracking-tight uppercase italic break-words !text-white"
                    dir="auto"
                  >
                    {text}
                  </h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 ${false ? "bg-white border-4 border-black text-black" : false ? "bg-white/10 hover:bg-white/20 rounded-full border border-white/10" : "bg-black/10 hover:bg-black/20 rounded-full"} flex items-center justify-center transition-colors`}
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
              <div className="p-6 sm:p-10 space-y-6 overflow-y-auto">
                {!photoUrl ? (
                  <div
                    className={`flex flex-col items-center justify-center py-12 border-2 border-dashed ${false ? "border-black bg-[#f0f0f0]" : false ? "border-indigo-500/30 bg-slate-900/50" : "border-slate-200 dark:border-slate-700"} rounded-2xl`}
                  >
                    <ImagePlus
                      className={`w-12 h-12 ${false ? "text-black" : false ? "text-indigo-400" : "text-slate-400"} mb-4`}
                    />
                    <p
                      className={`${false ? "text-black font-black" : false ? "text-indigo-100 font-black" : "text-slate-500 font-medium"} mb-4`}
                    >
                      Upload a photo for "{text}"
                    </p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className={`px-6 py-3 ${false ? "bg-black text-white border-2 border-black hover:bg-white hover:text-black" : false ? "bg-indigo-600 text-white rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:scale-105" : t.bg + " text-white rounded-xl shadow-lg hover:scale-105"} active:scale-95 transition-all text-sm font-black uppercase tracking-widest`}
                    >
                      Choose Photo
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div
                      className={`relative rounded-2xl overflow-hidden border-2 ${false ? "border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]" : "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50"} p-2`}
                    >
                      <img
                        src={photoUrl}
                        alt={text}
                        className={`w-full max-h-64 object-contain rounded-xl ${false ? "grayscale" : ""}`}
                      />
                      <button
                        onClick={handleRemove}
                        className={`absolute top-4 right-4 p-2 ${false ? "bg-[#FF0000] text-white border-2 border-black" : "bg-white/90 dark:bg-slate-800/90 text-rose-500 rounded-full backdrop-blur-sm"} shadow-lg hover:scale-110 transition-all`}
                        title="Remove Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div
                        className={`w-1 h-full min-h-[3rem] sm:min-h-[4rem] ${t.bg} rounded-full opacity-20`}
                      />
                      <div
                        className={`prose dark:prose-invert max-w-none ${pdfTheme === 'brutalist' ? "text-black font-black" : pdfTheme === 'liquid-glass' ? "text-indigo-100 font-medium" : "text-slate-600 dark:text-slate-300 font-medium"} leading-relaxed text-sm sm:text-base group-[.visual-liquid-glass]/liquid-glass:!text-white`}
                      >
                        <MarkdownRenderer
                          content={explanation}
                          theme={theme}
                          pdfTheme={pdfTheme}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const TranslationOverlay = ({
  text,
  translation,
  theme,
  pdfTheme = "modern",
}: {
  text: string;
  translation: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  const handleSpeak = (content: string) => {
    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(content);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center cursor-pointer border-b-2 border-dashed ${t.border} hover:bg-slate-100 dark:hover:bg-slate-800 transition-all px-2 py-0.5 rounded-lg font-bold text-slate-800 dark:text-slate-200 mx-1 group group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:!border-white/40 group-[.visual-liquid-glass]/liquid-glass:hover:!bg-white/10`}
        data-interactive="translation"
        data-text={text}
        data-translation={translation}
        data-theme={theme}
      >
        <Languages
          className={`w-3 h-3 mr-1.5 opacity-50 group-hover:opacity-100 transition-opacity ${t.text}`}
        />
        {text}
        <span
          className={`ml-1.5 text-[9px] font-black uppercase tracking-[0.2em] px-1.5 py-0.5 rounded-md ${t.bg} text-white shadow-sm`}
        >
          TR
        </span>
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.9, y: 20, rotate: 2 }}
              className={`bg-white dark:bg-slate-900 p-8 max-w-lg w-full rounded-[2.5rem] shadow-2xl border-4 ${t.border} relative overflow-hidden group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 ${t.bg} opacity-5 rounded-full -mr-16 -mt-16`}
              />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-3 rounded-2xl ${t.bg} text-white shadow-lg`}
                  >
                    <Languages className="w-6 h-6" />
                  </div>
                  <div>
                    <div
                      className={`text-[10px] font-black uppercase tracking-[0.3em] ${t.text}`}
                    >
                      Translation
                    </div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Cross-Language Insight
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="group/item">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      Original
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSpeak(text);
                      }}
                      className={`p-1.5 rounded-lg ${t.bgLight} ${t.text} opacity-0 group-hover/item:opacity-100 transition-all hover:scale-110 active:scale-95`}
                      title="Listen to original"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight italic">
                    {text}
                  </div>
                </div>
                <div className={`h-1 w-12 ${t.bg} rounded-full opacity-30`} />
                <div className="group/item">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      Translated
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSpeak(translation);
                      }}
                      className={`p-1.5 rounded-lg ${t.bgLight} ${t.text} opacity-0 group-hover/item:opacity-100 transition-all hover:scale-110 active:scale-95`}
                      title="Listen to translation"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div
                    className={`text-2xl font-bold ${t.text} leading-relaxed italic`}
                  >
                    {translation}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const CorrectionOverlay = ({
  text,
  correction,
  theme,
  pdfTheme = "modern",
}: {
  text: string;
  correction: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center cursor-pointer line-through decoration-red-500/50 decoration-2 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all px-2 py-0.5 rounded-lg font-bold text-slate-500 dark:text-slate-200 mx-1 group group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:hover:!bg-white/10`}
        data-interactive="correction"
        data-text={text}
        data-correction={correction}
        data-theme={theme}
      >
        <AlertCircle className="w-3 h-3 mr-1.5 text-red-500 opacity-50 group-hover:opacity-100 transition-opacity" />
        {text}
        <span className="ml-1.5 text-[9px] font-black uppercase tracking-[0.2em] px-1.5 py-0.5 rounded-md bg-red-500 text-white shadow-sm">
          FIX
        </span>
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`bg-white dark:bg-slate-900 p-8 max-w-lg w-full rounded-[2.5rem] shadow-2xl border-4 border-emerald-500 relative overflow-hidden group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-5 rounded-full -mr-16 -mt-16" />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-emerald-500 text-white shadow-lg">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400">
                      Correction
                    </div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Accuracy Improved
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="opacity-50">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">
                    Incorrect
                  </div>
                  <div className="text-2xl font-black text-slate-400 dark:text-slate-600 line-through tracking-tight italic">
                    {text}
                  </div>
                </div>
                <div className="h-1 w-12 bg-emerald-500 rounded-full opacity-30" />
                <div>
                  <div className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-1">
                    Corrected
                  </div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight italic">
                    {correction}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const PronunciationOverlay = ({
  text,
  pronunciation,
  theme,
  pdfTheme = "modern",
}: {
  text: string;
  pronunciation: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  const handleSpeak = (content: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(content);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center cursor-pointer border-b-2 ${t.border} hover:bg-slate-100 dark:hover:bg-slate-800 transition-all px-2 py-0.5 rounded-lg font-bold text-slate-800 dark:text-slate-200 mx-1 group group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:!border-white/40 group-[.visual-liquid-glass]/liquid-glass:hover:!bg-white/10`}
        data-interactive="pronunciation"
        data-text={text}
        data-pronunciation={pronunciation}
        data-theme={theme}
      >
        <Volume2
          className={`w-3 h-3 mr-1.5 opacity-50 group-hover:opacity-100 transition-opacity ${t.text}`}
        />
        {text}
        <span
          className={`ml-1.5 text-[9px] font-black uppercase tracking-[0.2em] px-1.5 py-0.5 rounded-md ${t.bg} text-white shadow-sm`}
        >
          PR
        </span>
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`bg-white dark:bg-slate-900 p-8 max-w-lg w-full rounded-[2.5rem] shadow-2xl border-4 ${t.border} relative overflow-hidden group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 ${t.bg} opacity-5 rounded-full -mr-16 -mt-16`}
              />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-3 rounded-2xl ${t.bg} text-white shadow-lg`}
                  >
                    <Volume2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div
                      className={`text-[10px] font-black uppercase tracking-[0.3em] ${t.text}`}
                    >
                      Pronunciation
                    </div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Phonetic Guide
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="group/item flex items-center justify-between">
                  <div>
                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">
                      Word
                    </div>
                    <div className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic">
                      {text}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSpeak(text);
                    }}
                    className={`p-3 rounded-2xl ${t.bgLight} ${t.text} hover:scale-110 active:scale-95 transition-all shadow-sm`}
                    title="Listen to word"
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>
                <div className={`h-1 w-12 ${t.bg} rounded-full opacity-30`} />
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 relative group/guide">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                    Phonetic
                  </div>
                  <div
                    className={`text-3xl font-mono ${t.text} tracking-widest`}
                  >
                    /{pronunciation}/
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSpeak(pronunciation);
                    }}
                    className={`absolute bottom-4 right-4 p-2 rounded-xl ${t.bg} text-white opacity-0 group-hover/guide:opacity-100 transition-all hover:scale-110 active:scale-95 shadow-lg`}
                    title="Listen to pronunciation guide"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const DetailOverlay = ({
  text,
  detail,
  theme,
  pdfTheme = "modern",
}: {
  text: string;
  detail: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        className={`inline-flex items-center cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all px-2 py-1 rounded-xl font-black ${t.text} mx-1 group border-b-2 ${t.border}`}
        data-interactive="detail"
        data-text={text}
        data-detail={detail}
        data-theme={theme}
      >
        <Search className="w-3 h-3 mr-1.5 opacity-50 group-hover:opacity-100 transition-opacity" />
        {text}
        <span
          className={`ml-1.5 text-[9px] font-black uppercase tracking-[0.2em] px-1.5 py-0.5 rounded-md ${t.bg} text-white shadow-sm`}
        >
          DIVE
        </span>
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`bg-white dark:bg-slate-900 p-8 max-w-2xl w-full rounded-[3rem] shadow-2xl border-4 ${t.border} relative overflow-hidden flex flex-col max-h-[85vh] group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`absolute top-0 right-0 w-64 h-64 ${t.bg} opacity-5 rounded-full -mr-32 -mt-32`}
              />
              <div className="flex justify-between items-start mb-8 relative z-10 shrink-0">
                <div className="flex items-center gap-4">
                  <div
                    className={`p-4 rounded-[1.5rem] ${t.bg} text-white shadow-xl ${t.shadow}`}
                  >
                    <Search className="w-8 h-8" />
                  </div>
                  <div>
                    <div
                      className={`text-xs font-black uppercase tracking-[0.4em] ${t.text}`}
                    >
                      Deep Dive
                    </div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Advanced Technical Analysis
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-8 h-8 text-slate-400" />
                </button>
              </div>

              <div className="relative z-10 overflow-hidden flex flex-col flex-1">
                <div className="text-3xl font-black text-slate-900 dark:text-white mb-6 border-b-4 border-slate-100 dark:border-slate-800 pb-6 tracking-tight italic shrink-0">
                  {text}
                </div>
                <div className="overflow-y-auto pr-4 custom-scrollbar">
                  <div className="text-lg leading-relaxed text-slate-600 dark:text-slate-300 font-medium group-[.visual-liquid-glass]/liquid-glass:!text-white">
                    <MarkdownRenderer
                      content={detail}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />
                  </div>
                </div>
              </div>

              <div
                className={`mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0`}
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Comprehensive Study Material
                </div>
                <div className={t.text}>PDF Engine v2.0</div>
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const FindErrorOverlay = ({
  correct,
  error,
  explanation,
  theme,
  pdfTheme = "modern",
}: {
  correct: string;
  error: string;
  explanation: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [status, setStatus] = useState<"idle" | "wrong" | "correct">("idle");
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <span
      className="inline-flex flex-col items-center mx-1 align-middle"
      data-interactive="find-error"
      data-correct={correct}
      data-error={error}
      data-explanation={explanation}
      data-theme={theme}
    >
      <motion.span
        animate={status === "wrong" ? { x: [-5, 5, -5, 5, 0] } : {}}
        onClick={() => {
          if (status === "idle") setStatus("correct");
        }}
        className={`cursor-pointer px-2 py-0.5 rounded-lg transition-all duration-300 font-bold ${
          status === "correct"
            ? "bg-emerald-500 text-white shadow-lg"
            : status === "wrong"
              ? "bg-rose-500 text-white"
              : "hover:bg-slate-100 dark:hover:bg-slate-800 border-b-2 border-transparent hover:border-slate-300"
        }`}
      >
        {status === "correct" ? correct : error}
      </motion.span>
      <AnimatePresence>
        {status === "correct" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className={`text-[10px] mt-1 font-medium ${t.text} max-w-[200px] text-center leading-tight`}
          >
            {explanation}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};

const VoiceRecordOverlay = ({
  phrase,
  theme,
  pdfTheme = "modern",
}: {
  phrase: string;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      }
    }
  };

  const playOriginal = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      window.speechSynthesis.speak(utterance);
    }
  };

  const playRecorded = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 ${t.border} ${t.bgLight} mx-1 align-middle group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-md group-[.visual-liquid-glass]/liquid-glass:!border-white/20`}
      data-interactive="voice-record"
      data-phrase={phrase}
      data-theme={theme}
    >
      <button
        onClick={playOriginal}
        className={`p-1.5 rounded-lg ${t.bg} text-white hover:scale-110 transition-transform group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:ring-1 group-[.visual-liquid-glass]/liquid-glass:ring-white/20`}
        title="Listen to AI"
      >
        <Volume2 className="w-4 h-4" />
      </button>
      <div className="w-[1px] h-4 bg-slate-300 dark:bg-slate-700 group-[.visual-liquid-glass]/liquid-glass:!bg-white/20" />
      <button
        onClick={isRecording ? stopRecording : startRecording}
        className={`p-1.5 rounded-lg ${isRecording ? "bg-rose-500 animate-pulse" : "bg-slate-200 dark:bg-slate-700"} text-slate-700 dark:text-slate-200 hover:scale-110 transition-transform group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:!text-white group-[.visual-liquid-glass]/liquid-glass:ring-1 group-[.visual-liquid-glass]/liquid-glass:ring-white/10`}
      >
        {isRecording ? (
          <Square className="w-4 h-4" />
        ) : (
          <Mic className="w-4 h-4" />
        )}
      </button>
      {audioUrl && (
        <button
          onClick={playRecorded}
          className={`p-1.5 rounded-lg bg-emerald-500 text-white hover:scale-110 transition-transform group-[.visual-liquid-glass]/liquid-glass:!bg-emerald-500/40 group-[.visual-liquid-glass]/liquid-glass:ring-1 group-[.visual-liquid-glass]/liquid-glass:ring-emerald-400/30`}
        >
          <Play className="w-4 h-4" />
        </button>
      )}
      <span className="text-[10px] font-black uppercase tracking-widest opacity-50 ml-1 group-[.visual-liquid-glass]/liquid-glass:!text-white">
        Record
      </span>
    </span>
  );
};

const MatcherOverlay = ({
  pairs,
  theme,
  pdfTheme = "modern",
}: {
  pairs: { term: string; def: string }[];
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [shuffledTerms, setShuffledTerms] = useState<
    { id: number; text: string }[]
  >([]);
  const [shuffledDefs, setShuffledDefs] = useState<
    { id: number; text: string }[]
  >([]);
  const [selectedTerm, setSelectedTerm] = useState<number | null>(null);
  const [selectedDef, setSelectedDef] = useState<number | null>(null);
  const [matches, setMatches] = useState<number[]>([]);
  const [wrongMatch, setWrongMatch] = useState<[number, number] | null>(null);

  useEffect(() => {
    const terms = pairs.map((p, i) => ({ id: i, text: p.term }));
    const defs = pairs.map((p, i) => ({ id: i, text: p.def }));
    setShuffledTerms([...terms].sort(() => Math.random() - 0.5));
    setShuffledDefs([...defs].sort(() => Math.random() - 0.5));
  }, [pairs]);

  useEffect(() => {
    if (selectedTerm !== null && selectedDef !== null) {
      if (selectedTerm === selectedDef) {
        setMatches((prev) => [...prev, selectedTerm]);
        setSelectedTerm(null);
        setSelectedDef(null);
      } else {
        setWrongMatch([selectedTerm, selectedDef]);
        setTimeout(() => {
          setWrongMatch(null);
          setSelectedTerm(null);
          setSelectedDef(null);
        }, 1000);
      }
    }
  }, [selectedTerm, selectedDef]);

  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  return (
    <div
      className={`my-8 p-6 rounded-[2rem] border-4 ${t.border} ${t.bgLight} shadow-xl group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-white/20`}
      data-interactive="matcher"
      data-pairs={JSON.stringify(pairs)}
      data-theme={theme}
    >
      <div className="flex items-center gap-3 mb-6">
        <Trophy className={`w-6 h-6 ${t.text}`} />
        <h4 className="text-xl font-black uppercase tracking-tighter italic text-slate-800 dark:text-white">
          Match the Terms
        </h4>
      </div>
      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-3">
          {shuffledTerms.map((term) => {
            const isMatched = matches.includes(term.id);
            const isSelected = selectedTerm === term.id;
            const isWrong = wrongMatch?.[0] === term.id;
            const matchIndex = matches.indexOf(term.id) + 1;
            return (
              <button
                key={term.id}
                disabled={isMatched}
                onClick={() => setSelectedTerm(term.id)}
                className={`w-full p-4 rounded-xl font-bold text-sm transition-all border-2 text-left flex items-center justify-between gap-3 ${
                  isMatched
                    ? "bg-emerald-500 border-emerald-600 text-white opacity-80 shadow-inner"
                    : isWrong
                      ? "bg-rose-500 border-rose-600 text-white animate-shake"
                      : isSelected
                        ? `border-${t.bg.split("-")[1]}-500 bg-white dark:bg-slate-800 shadow-md scale-[1.02] text-slate-800 dark:text-white ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-${t.bg.split("-")[1]}-400 group-[.visual-liquid-glass]/liquid-glass:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:!text-white`
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-100 group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:!text-white/80 group-[.visual-liquid-glass]/liquid-glass:!border-white/10"
                }`}
              >
                <span className="flex-1">{term.text}</span>
                {isMatched && (
                  <span className="bg-white/25 px-2 py-0.5 rounded text-[10px] font-black min-w-[20px] text-center shrink-0">
                    {matchIndex}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          {shuffledDefs.map((def) => {
            const isMatched = matches.includes(def.id);
            const isSelected = selectedDef === def.id;
            const isWrong = wrongMatch?.[1] === def.id;
            const matchIndex = matches.indexOf(def.id) + 1;
            return (
              <button
                key={def.id}
                disabled={isMatched}
                onClick={() => setSelectedDef(def.id)}
                className={`w-full p-4 rounded-xl font-bold text-sm transition-all border-2 text-left flex items-center justify-between gap-3 ${
                  isMatched
                    ? "bg-emerald-500 border-emerald-600 text-white opacity-80 shadow-inner"
                    : isWrong
                      ? "bg-rose-500 border-rose-600 text-white animate-shake"
                      : isSelected
                        ? `border-${t.bg.split("-")[1]}-500 bg-white dark:bg-slate-800 shadow-md scale-[1.02] text-slate-800 dark:text-white ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-${t.bg.split("-")[1]}-400 group-[.visual-liquid-glass]/liquid-glass:!bg-white/20 group-[.visual-liquid-glass]/liquid-glass:!text-white`
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-100 group-[.visual-liquid-glass]/liquid-glass:!bg-white/5 group-[.visual-liquid-glass]/liquid-glass:!text-white/80 group-[.visual-liquid-glass]/liquid-glass:!border-white/10"
                }`}
              >
                <span className="flex-1">{def.text}</span>
                {isMatched && (
                  <span className="bg-white/25 px-2 py-0.5 rounded text-[10px] font-black min-w-[20px] text-center shrink-0">
                    {matchIndex}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {matches.length === pairs.length && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="mt-6 text-center text-emerald-500 font-black uppercase tracking-widest flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" /> All Matched!
        </motion.div>
      )}
    </div>
  );
};

const QuizOverlay = ({
  question,
  options,
  correctIndex,
  theme,
  pdfTheme = "modern",
}: {
  question: string;
  options: string[];
  correctIndex: number;
  theme: ThemeColor;
  pdfTheme?: PdfTheme;
  key?: any;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const activeColorThemes = colorThemes;
  const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setIsCorrect(index === correctIndex);
  };

  const resetQuiz = () => {
    setSelectedOption(null);
    setIsCorrect(null);
  };

  return (
    <>
      <span
        onClick={() => {
          setIsOpen(true);
          resetQuiz();
        }}
        className={`inline-flex items-center cursor-pointer border-2 ${t.border} bg-white dark:bg-slate-900 hover:scale-105 transition-all px-2 py-1 rounded-xl font-black text-xs mx-1 group shadow-sm`}
        data-interactive="quiz"
        data-question={question}
        data-options={JSON.stringify(options)}
        data-correct-index={correctIndex}
        data-theme={theme}
      >
        <HelpCircle className={`w-3 h-3 mr-1.5 ${t.text}`} />
        <span className={t.text}>QUIZ</span>
      </span>

      <AnimatePresence>
        {isOpen && (
          <OverlayPortal>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`bg-white dark:bg-slate-900 p-8 max-w-lg w-full rounded-[2.5rem] shadow-2xl border-4 ${t.border} relative overflow-hidden group-[.visual-liquid-glass]/liquid-glass:!bg-transparent group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-3xl group-[.visual-liquid-glass]/liquid-glass:!border-none group-[.visual-liquid-glass]/liquid-glass:!shadow-none group-[.visual-liquid-glass]/liquid-glass:liquid-glass-modal`}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 ${t.bg} opacity-5 rounded-full -mr-16 -mt-16`}
              />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-3 rounded-2xl ${t.bg} text-white shadow-lg`}
                  >
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <div
                      className={`text-[10px] font-black uppercase tracking-[0.3em] ${t.text}`}
                    >
                      Quick Quiz
                    </div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Test Your Knowledge
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="space-y-6 relative z-10">
                <div className="text-2xl font-black text-slate-900 dark:text-white leading-tight tracking-tight italic">
                  {question}
                </div>

                <div className="space-y-3">
                  {options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrectOption = index === correctIndex;
                    let bgColor = "bg-slate-50 dark:bg-slate-800";
                    let borderColor = "border-slate-200 dark:border-slate-700";
                    let textColor = "text-slate-700 dark:text-slate-100 group-[.visual-liquid-glass]/liquid-glass:!text-white";

                    if (selectedOption !== null) {
                      if (isCorrectOption) {
                        bgColor = "bg-emerald-50 dark:bg-emerald-900/20";
                        borderColor = "border-emerald-500";
                        textColor = "text-emerald-600 dark:text-emerald-400";
                      } else if (isSelected) {
                        bgColor = "bg-rose-50 dark:bg-rose-900/20";
                        borderColor = "border-rose-500";
                        textColor = "text-rose-600 dark:text-rose-400";
                      }
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => handleOptionClick(index)}
                        disabled={selectedOption !== null}
                        className={`w-full text-left p-4 rounded-2xl border-2 ${borderColor} ${bgColor} ${textColor} font-bold transition-all flex items-center justify-between group`}
                      >
                        <span>{option}</span>
                        {selectedOption !== null && isCorrectOption && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        )}
                        {selectedOption !== null &&
                          isSelected &&
                          !isCorrectOption && (
                            <XCircle className="w-5 h-5 text-rose-500" />
                          )}
                      </button>
                    );
                  })}
                </div>

                {isCorrect !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl border-2 ${isCorrect ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"} font-black text-center uppercase tracking-widest text-sm`}
                  >
                    {isCorrect
                      ? "✨ Correct! Well Done! ✨"
                      : "❌ Incorrect. Try again next time!"}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </>
  );
};

const MarkdownRenderer = memo(
  ({
    content,
    theme,
    pdfTheme = "modern",
    keywords = {},
    onUpdate,
    customTheme,
  }: {
    content: string;
    theme: ThemeColor;
    pdfTheme?: PdfTheme;
    keywords?: Record<string, string>;
    onUpdate?: (newContent: string) => void;
    customTheme?: PdfCustomTheme;
  }) => {
  const activeColorThemes = colorThemes;
    const t = (typeof theme === 'string' && theme.startsWith('{')) 
      ? JSON.parse(theme as string) 
      : activeColorThemes[theme as keyof typeof activeColorThemes];

    // More robust theme name detection for the CSS variable class
    let activeThemeName = (typeof theme === 'string' && !theme.startsWith('{') && !theme.startsWith('#') && !theme.startsWith('text-')) 
      ? theme 
      : '';
      
    if (!activeThemeName && t && t.swatch && typeof t.swatch === 'string') {
      const match = t.swatch.match(/bg-([a-z-]+)-500/);
      if (match) activeThemeName = match[1];
    }

    const themeClass = activeThemeName ? `theme-${activeThemeName}` : '';

    // Extract a fallback color for SSR/unstyled elements
    const fallbackColor = (t as any).swatch ? (t as any).swatch.replace('bg-', '') : 'indigo-600';

    // Prevent Markdown from treating >> as blockquotes which breaks the Expandable syntax
    const safeContent = useMemo(
      () => content.replace(/>>/g, "\\>\\>"),
      [content],
    );

    const processText = useCallback(
      (text: string) => {
        // Handle highlights ==text==
        const highlightParts = text.split(/(==[\s\S]*?==)/g);
        const withHighlights = highlightParts.map((part, i) => {
          if (part.startsWith("==") && part.endsWith("==")) {
            return (
              <mark
                key={`h-${i}`}
                className={`px-2 py-0.5 rounded-lg font-black shadow-sm inline-block mx-0.5 ${t.highlight} ${t.text} border border-current/30`}
              >
                {part.slice(2, -2)}
              </mark>
            );
          }
          return part;
        });

        // Handle terms [[term]] or [[term|definition]] or {{term|definition}}
        const finalParts: (string | React.ReactNode)[] = [];
        withHighlights.forEach((part) => {
          if (typeof part === "string") {
            // Updated regex to handle all interactive syntaxes across newlines
            // !!Label|Secret!! -> Reveal
            // >>Title|Content<< -> Expandable
            // ((Type|Content)) -> Badge
            // [[Term|Def]] or {{Term|Def}} -> Term
            // ??Text|Explanation?? -> Explanation
            // @@Text|Explanation@@ -> PhotoUpload
            // %%Text|Translation%% -> Translation
            // ^^Text|Pronunciation^^ -> Pronunciation
            const termParts = part.split(
              /(\[\[[\s\S]*?\]\]|\{\{[\s\S]*?\}\}|!![\s\S]*?!!|>>[\s\S]*?<<|\(\(\([\s\S]*?\)\)\)|\(\([\s\S]*?\)\)|\?\?[\s\S]*?\?\?|@@(?:[^@]|@(?!@))*@@|%%[\s\S]*?%%|\^\^[\s\S]*?\^\^)/g,
            );
            termParts.forEach((tPart, j) => {
              if (tPart.startsWith("[[") && tPart.endsWith("]]")) {
                const inner = tPart.slice(2, -2);
                if (inner.startsWith("Match|")) {
                  const pairs = inner
                    .slice(6)
                    .split("|")
                    .map((p) => {
                      const [term, def] = p.split(":");
                      return { term, def };
                    });
                  finalParts.push(
                    <MatcherOverlay
                      key={`m-${j}`}
                      pairs={pairs}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                } else {
                  const [term, ...defParts] = inner.split("|");
                  finalParts.push(
                    <TermOverlay
                      key={`t-${j}`}
                      term={term}
                      definition={defParts.join("|")}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                }
              } else if (tPart.startsWith("{{") && tPart.endsWith("}}")) {
                const inner = tPart.slice(2, -2);
                const [term, ...defParts] = inner.split("|");
                finalParts.push(
                  <TermOverlay
                    key={`t-${j}`}
                    term={term}
                    definition={defParts.join("|")}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith("!!") && tPart.endsWith("!!")) {
                const inner = tPart.slice(2, -2);
                if (inner.startsWith("FindError|")) {
                  const parts = inner.split("|");
                  const correct = parts[1] || "";
                  const error = parts[2] || "";
                  const explanation = parts[3] || "";
                  finalParts.push(
                    <FindErrorOverlay
                      key={`fe-${j}`}
                      correct={correct}
                      error={error}
                      explanation={explanation}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                } else {
                  const [label, ...secretParts] = inner.split("|");
                  finalParts.push(
                    <RevealOverlay
                      key={`r-${j}`}
                      label={label}
                      secret={secretParts.join("|") || label}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                }
              } else if (tPart.startsWith("(((") && tPart.endsWith(")))")) {
                const inner = tPart.slice(3, -3);
                const parts = inner.split("|");
                const phrase = parts.length > 1 ? parts[1] : parts[0];
                finalParts.push(
                  <VoiceRecordOverlay
                    key={`vr-${j}`}
                    phrase={phrase}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith(">>") && tPart.endsWith("<<")) {
                const inner = tPart.slice(2, -2);
                const [title, ...contentParts] = inner.split("|");
                finalParts.push(
                  <ExpandableOverlay
                    key={`e-${j}`}
                    title={title}
                    content={contentParts.join("|") || ""}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith("((") && tPart.endsWith("))")) {
                const inner = tPart.slice(2, -2);
                const [type, ...contentParts] = inner.split("|");
                finalParts.push(
                  <BadgeOverlay
                    key={`b-${j}`}
                    type={type}
                    content={contentParts.join("|") || type}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith("??") && tPart.endsWith("??")) {
                const inner = tPart.slice(2, -2);
                const parts = inner.split("|");
                if (parts.length > 2) {
                  // Quiz: Question|Option1|Option2|...|CorrectIndex
                  const question = parts[0];
                  const correctIndex = parseInt(parts[parts.length - 1]);
                  const options = parts.slice(1, -1);
                  finalParts.push(
                    <QuizOverlay
                      key={`qz-${j}`}
                      question={question}
                      options={options}
                      correctIndex={correctIndex}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                } else {
                  // Explanation: Text|Explanation
                  const [text, ...explanationParts] = parts;
                  finalParts.push(
                    <ExplanationOverlay
                      key={`ex-${j}`}
                      text={text}
                      explanation={explanationParts.join("|") || ""}
                      theme={theme}
                      pdfTheme={pdfTheme}
                    />,
                  );
                }
              } else if (tPart.startsWith("%%") && tPart.endsWith("%%")) {
                const inner = tPart.slice(2, -2);
                const [text, ...translationParts] = inner.split("|");
                finalParts.push(
                  <TranslationOverlay
                    key={`tr-${j}`}
                    text={text}
                    translation={translationParts.join("|") || ""}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith("^^") && tPart.endsWith("^^")) {
                const inner = tPart.slice(2, -2);
                const [text, ...pronunciationParts] = inner.split("|");
                finalParts.push(
                  <PronunciationOverlay
                    key={`pr-${j}`}
                    text={text}
                    pronunciation={pronunciationParts.join("|") || ""}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />,
                );
              } else if (tPart.startsWith("@@") && tPart.endsWith("@@")) {
                const inner = tPart.slice(2, -2);
                const parts = inner.split("|");
                const text = parts[0];
                const explanation = parts[1] || "";
                const photoUrl = parts[2] || null;
                finalParts.push(
                  <PhotoUploadOverlay
                    key={`pu-${j}`}
                    text={text}
                    explanation={explanation}
                    initialPhotoUrl={photoUrl}
                    originalMarkup={tPart}
                    theme={theme}
                    pdfTheme={pdfTheme}
                    onPhotoUpdate={(newUrl) => {
                      if (onUpdate) {
                        const newPart = newUrl
                          ? `@@${text}|${explanation}|${newUrl}@@`
                          : `@@${text}|${explanation}@@`;
                        onUpdate(content.replace(tPart, newPart));
                      }
                    }}
                  />,
                );
              } else {
                // Check for known keywords in the remaining text
                if (Object.keys(keywords).length > 0) {
                  const escapedKeywords = Object.keys(keywords).map((k) =>
                    k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                  );
                  const keywordRegex = new RegExp(
                    `\\b(${escapedKeywords.join("|")})\\b`,
                    "gi",
                  );

                  const kwParts = tPart.split(keywordRegex);
                  kwParts.forEach((kwPart, k) => {
                    const lowerKwPart = kwPart.toLowerCase();
                    const matchedKeyword = Object.keys(keywords).find(
                      (k) => k.toLowerCase() === lowerKwPart,
                    );
                    if (matchedKeyword) {
                      finalParts.push(
                        <TermOverlay
                          key={`kw-${j}-${k}`}
                          term={kwPart}
                          definition={keywords[matchedKeyword]}
                          theme={theme}
                          pdfTheme={pdfTheme}
                        />,
                      );
                    } else {
                      finalParts.push(kwPart);
                    }
                  });
                } else {
                  finalParts.push(tPart);
                }
              }
            });
          } else {
            finalParts.push(part);
          }
        });

        return finalParts;
      },
      [t.highlight, theme, pdfTheme],
    );

    return (
      <div 
        className={`markdown-content ${themeClass}`} 
        dir="auto"
        style={{
          '--accent-color': (typeof theme === 'string' && theme.startsWith('#')) ? theme : 
                            (t && t.bg && typeof t.bg === 'string' && t.bg.startsWith('bg-[#')) ? t.bg.slice(4, -1) : 
                            (t && t.swatch && typeof t.swatch === 'string' && t.swatch.startsWith('bg-[#')) ? t.swatch.slice(4, -1) :
                            undefined
        } as any}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            strong: ({ children }) => {
              const text = React.Children.toArray(children).join("");
              if (text.includes("|")) {
                const [tName, ...d] = text.split("|");
                return (
                  <DetailOverlay
                    text={tName}
                    detail={d.join("|")}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />
                );
              }
              return (
                <strong
                  className={`font-black decoration-2 underline-offset-2 decoration-current/30 ${t.text}`}
                  style={customTheme ? { color: customTheme.textColor } : {}}
                >
                  {children}
                </strong>
              );
            },
            del: ({ children }) => {
              const text = React.Children.toArray(children).join("");
              if (text.includes("|")) {
                const [t, ...c] = text.split("|");
                return (
                  <CorrectionOverlay
                    text={t}
                    correction={c.join("|")}
                    theme={theme}
                    pdfTheme={pdfTheme}
                  />
                );
              }
              return (
                <del
                  className="opacity-50 line-through"
                  style={
                    customTheme ? { color: customTheme.textColor + "88" } : {}
                  }
                >
                  {children}
                </del>
              );
            },
            p: ({ children }) => {
              const processedChildren = React.Children.map(
                children,
                (child) => {
                  if (typeof child === "string") {
                    return processText(child);
                  }
                  return child;
                },
              );
              return (
                <div
                  className="leading-relaxed break-words mb-4 last:mb-0 text-slate-800 dark:text-slate-100"
                  dir="auto"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.bodyFont,
                        }
                      : {}
                  }
                >
                  {processedChildren}
                </div>
              );
            },
            li: ({ children }) => {
              const processedChildren = React.Children.map(
                children,
                (child) => {
                  if (typeof child === "string") {
                    return processText(child);
                  }
                  return child;
                },
              );
              return (
                <li
                  className="leading-relaxed break-words"
                  dir="auto"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.bodyFont,
                        }
                      : {}
                  }
                >
                  {processedChildren}
                </li>
              );
            },
            em: ({ children }) => (
              <em
                className={`italic font-bold ${t.text}`}
                dir="auto"
                style={customTheme ? { color: customTheme.primaryColor } : { opacity: 0.9 }}
              >
                {children}
              </em>
            ),
            mark: ({ children }) => (
              <mark 
                className={`px-2 py-0.5 rounded-lg font-black shadow-sm inline-block mx-0.5 ${t.highlight} ${t.text} border border-current/30`}
              >
                {children}
              </mark>
            ),
          }}
        >
          {safeContent}
        </ReactMarkdown>
      </div>
    );
  },
);

const RuneDecoration = ({
  className,
  color,
}: {
  className?: string;
  color?: string;
}) => {
  return (
    <motion.span
      className={`inline-flex items-center justify-center ${className}`}
      animate={{ opacity: [0.6, 1, 0.6], scale: [0.95, 1.05, 0.95] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      style={{
        color: color,
        filter: `drop-shadow(0 0 8px ${color || "currentColor"})`,
      }}
    >
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="none"
      >
        <path d="M12 2L12.9 8.1L19 9L12.9 9.9L12 16L11.1 9.9L5 9L11.1 8.1L12 2Z" />
      </svg>
    </motion.span>
  );
};

const MysticBorder = ({ t }: { t: any }) => {
  const glowColor = t.borderGlow
    ? t.borderGlow.match(/rgba\([^)]+\)/)?.[0] || "rgba(255,255,255,0.5)"
    : "rgba(255,255,255,0.5)";
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit] z-0"
      style={{
        boxShadow: `inset 0 0 40px ${glowColor.replace(/0\.[0-9]+\)/, "0.15)")}, 0 0 25px ${glowColor}`,
      }}
    >
      <div
        className={`absolute inset-0 border-2 ${t.border} rounded-[inherit] mix-blend-screen opacity-80`}
      />
      <motion.div
        className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
        animate={{ x: ["-100%", "100%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
        animate={{ x: ["100%", "-100%"] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
      <div
        className={`absolute -top-12 -left-12 w-32 h-32 rounded-full ${t.highlight} blur-[50px] opacity-70`}
      />
      <div
        className={`absolute -bottom-12 -right-12 w-32 h-32 rounded-full ${t.highlight} blur-[50px] opacity-70`}
      />
    </div>
  );
};

const FlashcardBlock = memo(
  ({
    block,
    theme,
    pdfTheme = "modern",
    customTheme,
    keywords = {},
  }: {
    block: PdfBlock;
    theme: ThemeColor;
    pdfTheme?: PdfTheme;
    customTheme?: PdfCustomTheme;
    keywords?: Record<string, string>;
  }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    const activeColorThemes = colorThemes;
    const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

    const frontContent = block.front || block.content || "";
    const backContent = block.back || block.definition || "";

    return (
      <div
        className="perspective-1000 w-full my-12 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
        data-interactive="flashcard"
        data-front={frontContent}
        data-back={backContent}
        data-theme={theme}
        data-theme-bg={t.bg}
        data-theme-border={t.border}
      >
        <motion.div
          className="relative w-full transition-all duration-500 preserve-3d grid grid-cols-1 grid-rows-1 items-stretch"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          {/* Front */}
          <div
            className={`col-start-1 row-start-1 backface-hidden rounded-[2.5rem] border-4 ${t.border} bg-white dark:bg-slate-900 flex flex-col p-10 text-center shadow-xl min-h-[280px] relative overflow-hidden`}
            style={
              customTheme
                ? {
                    borderColor: customTheme.primaryColor,
                    backgroundColor: customTheme.backgroundColor,
                  }
                : {}
            }
          >
            <div
              className={`text-[10px] font-black uppercase tracking-[0.4em] ${t.text} mb-8 shrink-0`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            >
              Question
            </div>
            <div
              className="flex-1 flex items-center justify-center w-full"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <div className="w-full text-2xl font-black text-slate-900 dark:text-white italic leading-tight markdown-body prose dark:prose-invert max-w-none">
                <MarkdownRenderer
                  content={frontContent}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  keywords={keywords}
                />
              </div>
            </div>
            <div
              className="mt-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2 shrink-0"
              style={customTheme ? { color: customTheme.textColor + "88" } : {}}
            >
              <RefreshCw className="w-3 h-3" /> Click to flip
            </div>
          </div>

          {/* Back */}
          <div
            className={`col-start-1 row-start-1 backface-hidden rounded-[2.5rem] border-4 ${t.border} ${t.bg} flex flex-col p-10 text-center shadow-xl rotate-y-180 min-h-[280px] relative overflow-hidden`}
            style={
              customTheme
                ? {
                    borderColor: customTheme.primaryColor,
                    backgroundColor: customTheme.secondaryColor,
                  }
                : {}
            }
          >
            <div
              className="text-[10px] font-black uppercase tracking-[0.4em] text-white/50 mb-8 shrink-0"
              style={customTheme ? { color: customTheme.textColor + "88" } : {}}
            >
              Answer
            </div>
            <div
              className="flex-1 flex items-center justify-center w-full"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <div className="w-full text-2xl font-black text-white italic leading-tight markdown-body prose-invert max-w-none">
                <MarkdownRenderer
                  content={backContent}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  keywords={keywords}
                />
              </div>
            </div>
            <div
              className="mt-8 text-[10px] font-bold text-white/50 uppercase tracking-widest flex items-center justify-center gap-2 shrink-0"
              style={customTheme ? { color: customTheme.textColor + "88" } : {}}
            >
              <RefreshCw className="w-3 h-3" /> Click to flip back
            </div>
          </div>
        </motion.div>
      </div>
    );
  },
);

const BentoGridBlock = memo(
  ({
    block,
    theme,
    pdfTheme = "modern",
    keywords,
    customTheme,
  }: {
    block: PdfBlock;
    theme: ThemeColor;
    pdfTheme?: PdfTheme;
    keywords?: Record<string, string>;
    customTheme?: PdfCustomTheme;
  }) => {
  const activeColorThemes = colorThemes;
    const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

    return (
      <div className="flex flex-col gap-6 my-12 w-full">
        {block.blocks?.map((subBlock, idx) => (
          <div key={idx} className="w-full">
            <PdfBlockRenderer
              block={subBlock}
              theme={theme}
              pdfTheme={pdfTheme}
              keywords={keywords}
              customTheme={customTheme}
            />
          </div>
        ))}
      </div>
    );
  },
);

const PdfBlockRenderer = memo(
  ({
    block,
    theme,
    keywords = {},
    onDelete,
    onUpdate,
    onSettings,
    pdfTheme = "modern",
    customTheme,
    isEditMode = false,
  }: {
    block: PdfBlock;
    theme: ThemeColor;
    keywords?: Record<string, string>;
    onDelete?: () => void;
    onUpdate?: (newBlock: PdfBlock) => void;
    onSettings?: () => void;
    pdfTheme?: PdfTheme;
    customTheme?: PdfCustomTheme;
    isEditMode?: boolean;
  }) => {
  const activeColorThemes = colorThemes;
    const t = (typeof theme === 'string' && theme.startsWith('{')) ? JSON.parse(theme as string) : activeColorThemes[theme as keyof typeof activeColorThemes];

    const headingId =
      block.type === "heading" || block.type === "subheading"
        ? `heading-${cleanText(block.content || "").toLowerCase().replace(/\s+/g, "-")}`
        : undefined;

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && onUpdate) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onUpdate({
            ...block,
            imageUrl: event.target?.result as string,
          });
        };
        reader.readAsDataURL(file);
      }
    };

    if (block.type === "container") {
      return (
        <div className="flex flex-col gap-6 w-full my-8">
          <div className="flex flex-col gap-6">
            {block.children?.map((child, idx) => (
              <PdfBlockRenderer
                key={idx}
                block={child}
                theme={theme}
                keywords={keywords}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
              />
            ))}
          </div>
        </div>
      );
    }

    if (block.type === "disease") {
      return (
        <div 
          className="relative my-12 overflow-hidden print:overflow-visible rounded-[2rem] border-[6px] border-slate-200 dark:border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] bg-white dark:bg-slate-900"
          style={customTheme ? { borderColor: customTheme.primaryColor, backgroundColor: customTheme.backgroundColor } : {}}
        >
          <div className="absolute top-0 right-0 -m-12 opacity-[0.03] dark:opacity-10 pointer-events-none">
            <Activity size={350} strokeWidth={1} />
          </div>
          
          <div className="p-8 sm:p-10 border-b-[6px] border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center gap-6 relative z-10"
               style={customTheme ? { borderColor: customTheme.primaryColor, backgroundColor: customTheme.primaryColor + '10' } : {}}>
             <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 shadow-lg shrink-0">
               <Stethoscope className="w-12 h-12 text-rose-500" style={customTheme ? { color: customTheme.primaryColor } : {}} />
             </div>
             <div className="flex-1">
                 <div className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] mb-2 dark:text-slate-500" style={customTheme ? { color: customTheme.accentColor } : {}}>Disease Overview</div>
                 <h2 className="text-4xl sm:text-5xl font-black text-slate-800 dark:text-white uppercase tracking-tight break-words">
                   <MarkdownRenderer content={block.title || block.content || "Disease Overview"} theme={theme} pdfTheme={pdfTheme} customTheme={customTheme} />
                 </h2>
             </div>
          </div>
          
          <div className="p-6 sm:p-10 flex flex-col gap-6 relative z-10">
            {[...(block.children || [])].sort((a, b) => {
              const getRank = (c: PdfBlock) => {
                const s = (c.subType || c.title || c.content || "").toLowerCase();
                if (s.includes("definition")) return 0;
                if (s.includes("etiology") || s.includes("cause")) return 1;
                if (s.includes("classification")) return 2;
                if (s.includes("risk")) return 3;
                if (s.includes("clinical") || s.includes("feature")) return 4;
                if (s.includes("signs")) return 5;
                if (s.includes("symptom")) return 6;
                if (s.includes("diagnosis") || s.includes("investigation")) return 7;
                if (s.includes("differential")) return 8;
                if (s.includes("complication")) return 9;
                if (s.includes("management")) return 10;
                if (s.includes("treatment")) return 11;
                if (s.includes("traps") || s.includes("trap")) return 12;
                return 100;
              };
              return getRank(a) - getRank(b);
            }).map((child, idx) => {
              const subTypeStr = (child.subType || child.title || child.content || "").toLowerCase();
              let Icon = CheckCircle2;
              let styleClasses = "border-slate-200 bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700/50";
              let titleColor = "text-slate-800 dark:text-white";
              let iconBg = "bg-white dark:bg-slate-800";
              let iconColor = "text-slate-400 dark:text-slate-500";
              let iconBorder = "border border-slate-100 dark:border-slate-700";
              
              if (subTypeStr.includes("definition")) { Icon = BookOpen; styleClasses = "border-sky-200 bg-sky-50 dark:bg-sky-900/20 dark:border-sky-800/50"; iconColor = "text-sky-500"; iconBg = "bg-sky-100 dark:bg-sky-900"; iconBorder = "border-sky-200 dark:border-sky-700"; }
              else if (subTypeStr.includes("classification")) { Icon = Layers; styleClasses = "border-indigo-200 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-800/50"; iconColor = "text-indigo-500"; iconBg = "bg-indigo-100 dark:bg-indigo-900"; iconBorder = "border-indigo-200 dark:border-indigo-700"; }
              else if (subTypeStr.includes("etiology") || subTypeStr.includes("cause")) { Icon = Dna; styleClasses = "border-purple-200 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-800/50"; iconColor = "text-purple-500"; iconBg = "bg-purple-100 dark:bg-purple-900"; iconBorder = "border-purple-200 dark:border-purple-700"; }
              else if (subTypeStr.includes("clinical") || subTypeStr.includes("feature")) { Icon = Activity; styleClasses = "border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800/50"; iconColor = "text-amber-500"; iconBg = "bg-amber-100 dark:bg-amber-900"; iconBorder = "border-amber-200 dark:border-amber-700"; }
              else if (subTypeStr.includes("signs")) { Icon = Eye; styleClasses = "border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800/50"; iconColor = "text-orange-500"; iconBg = "bg-orange-100 dark:bg-orange-900"; iconBorder = "border-orange-200 dark:border-orange-700"; }
              else if (subTypeStr.includes("symptom")) { Icon = AlertCircle; styleClasses = "border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800/50"; iconColor = "text-yellow-600 dark:text-yellow-400"; iconBg = "bg-yellow-100 dark:bg-yellow-900/50"; iconBorder = "border-yellow-200 dark:border-yellow-700"; }
              else if (subTypeStr.includes("differential")) { Icon = Microscope; styleClasses = "border-teal-200 bg-teal-50 dark:bg-teal-900/20 dark:border-teal-800/50"; iconColor = "text-teal-500"; iconBg = "bg-teal-100 dark:bg-teal-900"; iconBorder = "border-teal-200 dark:border-teal-700"; }
              else if (subTypeStr.includes("diagnosis") || subTypeStr.includes("investigation")) { Icon = Stethoscope; styleClasses = "border-cyan-200 bg-cyan-50 dark:bg-cyan-900/20 dark:border-cyan-800/50"; iconColor = "text-cyan-500"; iconBg = "bg-cyan-100 dark:bg-cyan-900"; iconBorder = "border-cyan-200 dark:border-cyan-700"; }
              else if (subTypeStr.includes("management")) { Icon = ShieldAlert; styleClasses = "border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-800/50"; iconColor = "text-emerald-500"; iconBg = "bg-emerald-100 dark:bg-emerald-900"; iconBorder = "border-emerald-200 dark:border-emerald-700"; }
              else if (subTypeStr.includes("treatment")) { Icon = Pill; styleClasses = "border-green-300 bg-green-50 dark:bg-green-900/20 dark:border-green-800/50"; iconColor = "text-green-600 dark:text-green-400"; iconBg = "bg-green-100 dark:bg-green-900"; iconBorder = "border-green-200 dark:border-green-700"; }
              else if (subTypeStr.includes("complication")) { Icon = AlertTriangle; styleClasses = "border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800/50"; iconColor = "text-red-500"; iconBg = "bg-red-100 dark:bg-red-900"; iconBorder = "border-red-200 dark:border-red-700"; }
              else if (subTypeStr.includes("risk")) { Icon = Syringe; styleClasses = "border-rose-200 bg-rose-50 dark:bg-rose-900/20 dark:border-rose-800/50"; iconColor = "text-rose-500"; iconBg = "bg-rose-100 dark:bg-rose-900"; iconBorder = "border-rose-200 dark:border-rose-700"; }
              else if (subTypeStr.includes("traps") || subTypeStr.includes("trap")) { Icon = Skull; styleClasses = "border-rose-600 bg-rose-600 text-white dark:border-rose-600 dark:bg-rose-600 shadow-[0_5px_20px_rgba(225,29,72,0.4)]"; titleColor = "text-white"; iconColor = "text-rose-600"; iconBg = "bg-white"; iconBorder = "border-white/50"; }

              // For non-matched subTypes we use the default fallback block rendering.
              // IF it matched, process the content
              return (
                <div key={idx} className={`relative flex flex-col sm:flex-row gap-5 p-6 rounded-[1.5rem] border-2 ${styleClasses} transition-all hover:-translate-y-1 hover:shadow-xl duration-300 print:break-inside-avoid print:shadow-none print:transform-none`}>
                   <div className={`flex-shrink-0 flex items-center justify-center p-3 rounded-2xl shadow-sm w-16 h-16 self-start ${iconBg} ${iconBorder}`}>
                     <Icon className={`w-8 h-8 ${iconColor}`} />
                   </div>
                   <div className="flex-1 space-y-3 pt-1">
                     <h3 className={`text-xl sm:text-2xl font-bold uppercase tracking-wider ${titleColor} opacity-90 block`}>
                       {child.subType || child.title || "Section"}
                     </h3>
                     <div className={`prose dark:prose-invert max-w-none prose-lg font-medium ${subTypeStr.includes('trap') ? '!prose-p:text-white !prose-strong:text-white !prose-li:text-white border-l-4 border-white/50 pl-4' : ''}`}>
                       <MarkdownRenderer
                         content={child.content || ""}
                         theme={theme}
                         keywords={keywords}
                         pdfTheme={pdfTheme}
                         customTheme={customTheme}
                       />
                     </div>
                   </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (pdfTheme === "brutalist") {
      switch (block.type) {
        case "heading":
          return (
            <div className={`relative mt-32 mb-16 group`} id={headingId}>
              <div
                className={`absolute -inset-4 ${t.bg} opacity-20 transform skew-x-12 -rotate-1 group-hover:skew-x-0 group-hover:rotate-0 transition-transform duration-500`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor + "33" }
                    : {}
                }
              />
              <div
                className={`relative border-l-[24px] ${t.border} pl-10 py-8 ${t.accent} ${t.shadow} transform -rotate-1 hover:rotate-0 transition-transform`}
                style={
                  customTheme
                    ? {
                        borderLeftColor: customTheme.primaryColor,
                        backgroundColor: customTheme.accentColor,
                      }
                    : {}
                }
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-black opacity-10" />
                <h3
                  className="text-4xl sm:text-6xl font-black text-black tracking-tighter uppercase italic leading-none break-words"
                  dir="auto"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.headingFont,
                        }
                      : {}
                  }
                >
                  <MarkdownRenderer
                    content={block.content || ""}
                    theme={theme}
                    pdfTheme={pdfTheme}
                    customTheme={customTheme}
                    onUpdate={
                      onUpdate
                        ? (newContent) =>
                            onUpdate({ ...block, content: newContent })
                        : undefined
                    }
                  />
                </h3>
                <div
                  className={`absolute -top-6 -right-6 w-16 h-16 ${t.bg} border-8 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
                  style={
                    customTheme
                      ? { backgroundColor: customTheme.primaryColor }
                      : {}
                  }
                >
                  <div className="w-4 h-4 bg-white rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          );
        case "subheading":
          return (
            <div className={`relative mt-16 mb-8 group`}>
              <div
                className={`absolute -inset-y-2 -inset-x-4 ${t.bg} opacity-10 transform -rotate-1 group-hover:rotate-0 transition-transform rounded-sm`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor + "1a" }
                    : {}
                }
              />
              <div
                className={`relative border-l-8 ${t.border} pl-6 py-4 transform hover:translate-x-1 transition-transform bg-white/40 backdrop-blur-sm shadow-sm`}
                style={
                  customTheme
                    ? { borderLeftColor: customTheme.primaryColor }
                    : {}
                }
              >
                <h4
                  className="text-2xl sm:text-4xl font-black text-black tracking-tight uppercase leading-tight break-words flex items-center gap-3"
                  dir="auto"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.headingFont,
                        }
                      : {}
                  }
                >
                  <span className={`${t.text}`}>▶</span>
                  <MarkdownRenderer
                    content={block.content || ""}
                    theme={theme}
                    pdfTheme={pdfTheme}
                    customTheme={customTheme}
                    onUpdate={
                      onUpdate
                        ? (newContent) =>
                            onUpdate({ ...block, content: newContent })
                        : undefined
                    }
                  />
                </h4>
              </div>
            </div>
          );
        case "example":
          return (
            <div
              className={`relative mb-10 group border-4 border-black p-6 bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.backgroundColor,
                      boxShadow: `8px 8px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className={`text-xs font-black uppercase tracking-widest ${t.text} mb-2`}
                style={customTheme ? { color: customTheme.primaryColor } : {}}
              >
                Example
              </div>
              <div
                className={`text-black leading-relaxed text-lg sm:text-xl font-bold tracking-tight`}
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "explanation":
          return (
            <div
              className={`relative mb-10 group border-l-8 border-dashed border-black pl-6 py-2`}
              style={
                customTheme ? { borderLeftColor: customTheme.primaryColor } : {}
              }
            >
              <div
                className={`text-xs font-black uppercase tracking-widest text-slate-500 mb-2`}
              >
                Explanation
              </div>
              <div
                className={`text-slate-800 leading-relaxed text-lg sm:text-xl font-medium tracking-tight`}
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "clinical_correlation":
          return (
            <div
              className={`relative mb-10 group border-4 border-black p-6 ${t.bgLight} shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `8px 8px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div className={`flex items-center gap-2 mb-3`}>
                <div
                  className="w-4 h-4 bg-red-500 border-2 border-black"
                  style={
                    customTheme ? { borderColor: customTheme.primaryColor } : {}
                  }
                />
                <div
                  className={`text-sm font-black uppercase tracking-widest text-black`}
                  style={customTheme ? { color: customTheme.textColor } : {}}
                >
                  Clinical Correlation
                </div>
              </div>
              <div
                className={`text-black leading-relaxed text-lg sm:text-xl font-bold tracking-tight`}
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "tip":
          return (
            <div
              className={`relative mb-10 group border-b-8 border-black pb-4`}
              style={
                customTheme
                  ? { borderBottomColor: customTheme.primaryColor }
                  : {}
              }
            >
              <div
                className={`text-xs font-black uppercase tracking-widest ${t.text} mb-2`}
                style={customTheme ? { color: customTheme.primaryColor } : {}}
              >
                Tip
              </div>
              <div
                className={`text-black leading-relaxed text-lg sm:text-xl font-bold tracking-tight italic`}
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "reference":
          return (
            <div className={`relative mb-10 group text-right`}>
              <div
                className={`text-slate-500 leading-[1.2] text-sm font-mono font-bold tracking-widest uppercase`}
                style={
                  customTheme ? { color: customTheme.textColor + "88" } : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "dialogue":
          return (
            <div
              className={`relative mb-10 group pl-8 border-l-8 border-black`}
              style={
                customTheme ? { borderLeftColor: customTheme.primaryColor } : {}
              }
            >
              <div
                className={`text-black leading-relaxed text-lg sm:text-xl font-bold tracking-tight font-mono`}
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "bento":
          return (
            <BentoGridBlock
              block={block}
              theme={theme}
              pdfTheme={pdfTheme}
              keywords={keywords}
              customTheme={customTheme}
            />
          );
        case "flashcard":
          return (
            <FlashcardBlock
              block={block}
              theme={theme}
              pdfTheme={pdfTheme}
              customTheme={customTheme}
              keywords={keywords}
            />
          );
        case "expandable":
        case "reveal":
        case "paragraph":
        case "text":
        case "plain":
          return (
            <div className={`relative mb-10 group`}>
              <div
                className={`absolute left-0 top-0 bottom-0 w-2 ${t.bg} opacity-0 group-hover:opacity-100 transition-opacity`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              />
              <div
                className={`text-black leading-relaxed text-lg sm:text-xl font-black tracking-tight border-l-8 ${t.border} pl-8 py-4 bg-white/50 hover:bg-white transition-colors`}
                style={
                  customTheme
                    ? {
                        borderLeftColor: customTheme.primaryColor,
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <div
                  className={`w-6 h-6 ${t.bg} mb-4 border-4 border-black`}
                  style={
                    customTheme
                      ? {
                          backgroundColor: customTheme.primaryColor,
                          borderColor: customTheme.primaryColor,
                        }
                      : {}
                  }
                />
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "subtitle":
          return (
            <div className={`relative inline-block mb-10 group`}>
              <div
                className={`absolute inset-0 ${t.secondary} transform translate-x-2 translate-y-2 border-4 border-black`}
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.secondaryColor,
                        borderColor: customTheme.primaryColor,
                      }
                    : {}
                }
              />
              <div
                className={`relative ${t.bg} text-white p-8 border-4 border-black ${t.shadow} transform hover:-translate-y-1 hover:-translate-x-1 transition-transform`}
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.primaryColor,
                        borderColor: customTheme.primaryColor,
                        boxShadow: `8px 8px 0px 0px ${customTheme.primaryColor}`,
                      }
                    : {}
                }
              >
                <div className="text-4xl font-black tracking-tighter leading-none break-words uppercase italic flex items-center gap-4">
                  <div className="w-3 h-12 bg-white/30" />
                  <MarkdownRenderer
                    content={block.content}
                    theme={theme}
                    pdfTheme={pdfTheme}
                    customTheme={customTheme}
                    onUpdate={
                      onUpdate
                        ? (newContent) =>
                            onUpdate({ ...block, content: newContent })
                        : undefined
                    }
                  />
                </div>
              </div>
            </div>
          );
        case "caption":
          return (
            <div
              className={`text-sm font-black text-black uppercase tracking-[0.2em] border-4 border-black ${t.bgLight} p-4 inline-block shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      color: customTheme.textColor,
                      boxShadow: `4px 4px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          );
        case "high_yield":
          return (
            <div
              className={`relative border-[12px] border-black p-16 ${t.bg} ${t.shadow} transform rotate-1 my-20 overflow-hidden group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.primaryColor,
                      boxShadow: `32px 32px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #000 25%, transparent 25%, transparent 50%, #000 50%, #000 75%, transparent 75%, transparent)",
                  backgroundSize: "60px 60px",
                }}
              />
              <div className="absolute top-0 left-0 w-full h-4 bg-black/20" />
              <div
                className={`absolute -top-10 -left-10 ${t.accent} border-8 border-black p-6 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] z-10 transform -rotate-12 group-hover:rotate-0 transition-transform duration-500`}
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.accentColor,
                        borderColor: customTheme.primaryColor,
                        boxShadow: `12px 12px 0px 0px ${customTheme.primaryColor}`,
                      }
                    : {}
                }
              >
                <div className="flex flex-col items-center gap-2">
                  <Sparkles
                    className="w-12 h-12 text-black"
                    style={customTheme ? { color: customTheme.textColor } : {}}
                  />
                  <span
                    className="text-2xl font-black uppercase tracking-[0.3em] text-black leading-none"
                    style={customTheme ? { color: customTheme.textColor } : {}}
                  >
                    VITAL
                  </span>
                </div>
              </div>
              <div
                className="relative z-10 text-white font-black text-4xl sm:text-6xl leading-[0.8] uppercase italic tracking-tighter mt-8"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.headingFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
              <div className="absolute bottom-4 right-4 text-white/20 font-black text-8xl select-none pointer-events-none">
                01
              </div>
            </div>
          );
        case "note":
          return (
            <div
              className={`border-8 border-black p-12 ${t.bgLight} shadow-[20px_20px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden my-12 group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `20px 20px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className={`absolute top-0 right-0 w-48 h-48 ${t.bg} opacity-10 transform rotate-45 translate-x-24 -translate-y-24 group-hover:translate-x-20 group-hover:-translate-y-20 transition-transform`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              />
              <div
                className="flex items-center justify-between mb-10 border-b-8 border-black pb-6"
                style={
                  customTheme
                    ? { borderBottomColor: customTheme.primaryColor }
                    : {}
                }
              >
                <div
                  className="flex items-center gap-6 text-black font-black text-xl uppercase tracking-[0.5em]"
                  style={customTheme ? { color: customTheme.textColor } : {}}
                >
                  <FileText className="w-12 h-12" /> DATA POINT
                </div>
                <div
                  className={`w-8 h-8 ${t.bg} border-4 border-black`}
                  style={
                    customTheme
                      ? {
                          backgroundColor: customTheme.primaryColor,
                          borderColor: customTheme.primaryColor,
                        }
                      : {}
                  }
                />
              </div>
              <div
                className="text-black font-black text-xl sm:text-2xl leading-tight uppercase tracking-tighter italic"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "warning":
          return (
            <div
              className={`border-[16px] border-black p-16 ${t.accent} text-black shadow-[32px_32px_0px_0px_rgba(0,0,0,1)] transform -rotate-1 my-20 relative overflow-hidden group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.accentColor,
                      boxShadow: `32px 32px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, #000, #000 20px, transparent 20px, transparent 40px)",
                }}
              />
              <div className="absolute top-0 left-0 w-full h-8 bg-black group-hover:h-4 transition-all" />
              <div
                className="relative z-10 flex items-center gap-10 font-black text-4xl uppercase tracking-[0.6em] mb-12 border-b-[12px] border-black pb-10"
                style={
                  customTheme
                    ? {
                        borderBottomColor: customTheme.primaryColor,
                        color: customTheme.textColor,
                      }
                    : {}
                }
              >
                <AlertTriangle className="w-24 h-24 animate-pulse" /> ALERT
              </div>
              <div
                className="relative z-10 font-black text-4xl sm:text-7xl leading-[0.75] uppercase italic tracking-tighter"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.headingFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "summary":
          return (
            <div
              className={`${t.bgMedium} p-20 border-[12px] border-black ${t.shadow} my-20 relative overflow-hidden group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `32px 32px 0px 0px ${customTheme.primaryColor}`,
                      color: "#ffffff" // Ensure white text for high contrast on dark bg
                    }
                  : {}
              }
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #000 4px, transparent 4px)",
                  backgroundSize: "30px 30px",
                }}
              />
              <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
              <div
                className={`relative z-10 flex items-center justify-between mb-16`}
              >
                <div
                  className="flex items-center gap-8 text-white font-black text-4xl uppercase tracking-[0.8em]"
                  style={customTheme ? { color: customTheme.textColor } : {}}
                >
                  <CheckCircle className="w-20 h-20" /> RECAP
                </div>
                <div className="flex gap-4">
                  <div
                    className="w-6 h-6 bg-white border-4 border-black"
                    style={
                      customTheme
                        ? { borderColor: customTheme.primaryColor }
                        : {}
                    }
                  />
                  <div
                    className="w-6 h-6 bg-white border-4 border-black opacity-50"
                    style={
                      customTheme
                        ? { borderColor: customTheme.primaryColor }
                        : {}
                    }
                  />
                  <div
                    className="w-6 h-6 bg-white border-4 border-black opacity-20"
                    style={
                      customTheme
                        ? { borderColor: customTheme.primaryColor }
                        : {}
                    }
                  />
                </div>
              </div>
              <div
                className="relative z-10 text-white font-black text-4xl sm:text-6xl leading-[0.85] uppercase italic tracking-tighter border-l-[12px] border-white pl-12"
                style={
                  customTheme
                    ? {
                        borderLeftColor: customTheme.textColor,
                        color: customTheme.textColor,
                        fontFamily: customTheme.headingFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  keywords={keywords}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "code":
          return (
            <div
              className={`border-[12px] border-black ${t.bgLight} shadow-[24px_24px_0px_0px_rgba(0,0,0,1)] overflow-hidden my-12 relative group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `24px 24px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 transform rotate-45 translate-x-16 -translate-y-16" />
              <div
                className="bg-black px-10 py-6 flex justify-between items-center border-b-[12px] border-black"
                style={
                  customTheme
                    ? { borderBottomColor: customTheme.primaryColor }
                    : {}
                }
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-4 h-12 ${t.bg}`}
                    style={
                      customTheme
                        ? { backgroundColor: customTheme.primaryColor }
                        : {}
                    }
                  />
                  <div
                    className={`text-xl font-black ${t.text} uppercase tracking-[0.5em]`}
                    style={
                      customTheme ? { color: customTheme.primaryColor } : {}
                    }
                  >
                    {block.language || "SYS_LOG"}
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 bg-red-500 border-4 border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
                  <div className="w-6 h-6 bg-yellow-500 border-4 border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
                  <div className="w-6 h-6 bg-green-500 border-4 border-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
                </div>
              </div>
              <pre
                className="p-12 font-mono text-lg sm:text-xl font-black leading-tight text-black overflow-x-auto selection:bg-black selection:text-white"
                style={customTheme ? { color: customTheme.textColor } : {}}
              >
                <code>{block.content}</code>
              </pre>
              <div className="absolute bottom-4 right-4 text-black/10 font-mono text-xs uppercase tracking-widest">
                END_OF_FILE
              </div>
            </div>
          );
        case "quote":
          return (
            <div
              className={`relative py-32 px-20 border-[12px] border-black text-center ${t.secondary} shadow-[32px_32px_0px_0px_rgba(0,0,0,1)] my-24 transform rotate-1 group`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `32px 32px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, #000, #000 1px, transparent 1px, transparent 10px)",
                }}
              />
              <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                <div
                  className={`p-6 ${t.bg} border-8 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}
                  style={
                    customTheme
                      ? {
                          backgroundColor: customTheme.primaryColor,
                          borderColor: customTheme.primaryColor,
                          boxShadow: `8px 8px 0px 0px ${customTheme.primaryColor}`,
                        }
                      : {}
                  }
                >
                  <Quote
                    className="w-16 h-16 text-white"
                    style={
                      customTheme ? { color: customTheme.backgroundColor } : {}
                    }
                  />
                </div>
              </div>
              <div
                className="relative z-10 text-4xl sm:text-7xl font-black text-black uppercase leading-[0.75] tracking-tighter break-words italic selection:bg-black selection:text-white"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.headingFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  keywords={keywords}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
              <div
                className={`absolute -bottom-12 -right-12 w-32 h-32 ${t.bg} border-[12px] border-black flex items-center justify-center transform rotate-12 group-hover:rotate-0 transition-transform`}
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.primaryColor,
                        borderColor: customTheme.primaryColor,
                      }
                    : {}
                }
              >
                <div className="w-12 h-12 bg-white border-4 border-black" />
              </div>
            </div>
          );
        case "list":
          return (
            <div className="space-y-8 my-12">
              {block.items?.map((item, i) => (
                <div
                  key={i}
                  className={`relative flex gap-10 items-center ${t.bgLight} border-8 border-black p-10 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transform ${i % 2 === 0 ? "rotate-1" : "-rotate-1"} hover:rotate-0 transition-transform group`}
                  style={
                    customTheme
                      ? {
                          borderColor: customTheme.primaryColor,
                          backgroundColor: customTheme.secondaryColor,
                          boxShadow: `12px 12px 0px 0px ${customTheme.primaryColor}`,
                        }
                      : {}
                  }
                >
                  <div
                    className={`w-16 h-16 ${t.bg} border-[10px] border-black shrink-0 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center group-hover:scale-110 transition-transform`}
                    style={
                      customTheme
                        ? {
                            backgroundColor: customTheme.primaryColor,
                            borderColor: customTheme.primaryColor,
                            boxShadow: `6px 6px 0px 0px ${customTheme.primaryColor}`,
                          }
                        : {}
                    }
                  >
                    <div
                      className="w-4 h-4 bg-white border-2 border-black"
                      style={
                        customTheme
                          ? { borderColor: customTheme.primaryColor }
                          : {}
                      }
                    />
                  </div>
                  <div
                    className="text-black font-black text-xl sm:text-2xl tracking-tighter uppercase leading-tight selection:bg-black selection:text-white"
                    style={
                      customTheme
                        ? {
                            color: customTheme.textColor,
                            fontFamily: customTheme.bodyFont,
                          }
                        : {}
                    }
                  >
                    <MarkdownRenderer
                      content={item}
                      theme={theme}
                      keywords={keywords}
                      pdfTheme={pdfTheme}
                      customTheme={customTheme}
                      onUpdate={
                        onUpdate
                          ? (newContent) => {
                              const newItems = [...(block.items || [])];
                              newItems[i] = newContent;
                              onUpdate({ ...block, items: newItems });
                            }
                          : undefined
                      }
                    />
                  </div>
                  <div className="absolute top-2 right-2 text-[10px] font-black opacity-20">
                    ITEM_{i + 1}
                  </div>
                </div>
              ))}
            </div>
          );
        case "step":
          return (
            <div className="space-y-8 my-8">
              {block.items?.map((item, i) => (
                <div key={i} className="flex gap-6 items-start group">
                  <div className="relative shrink-0">
                    <div
                      className={`absolute inset-0 ${t.bg} border-4 border-black transform translate-x-2 translate-y-2`}
                      style={
                        customTheme
                          ? {
                              backgroundColor: customTheme.primaryColor,
                              borderColor: customTheme.primaryColor,
                            }
                          : {}
                      }
                    />
                    <div
                      className={`relative w-16 h-16 bg-black text-white flex items-center justify-center font-black text-3xl border-4 border-black group-hover:-translate-y-1 group-hover:-translate-x-1 transition-transform`}
                      style={
                        customTheme
                          ? {
                              borderColor: customTheme.primaryColor,
                              backgroundColor: customTheme.backgroundColor,
                              color: customTheme.textColor,
                            }
                          : {}
                      }
                    >
                      {i + 1}
                    </div>
                  </div>
                  <div
                    className={`flex-1 pt-3 text-black font-black text-xl sm:text-2xl tracking-tighter uppercase italic border-b-[6px] ${t.border} pb-6 relative`}
                    style={
                      customTheme
                        ? {
                            borderBottomColor: customTheme.primaryColor,
                            color: customTheme.textColor,
                            fontFamily: customTheme.headingFont,
                          }
                        : {}
                    }
                  >
                    <div
                      className={`absolute -left-3 top-0 w-1.5 h-full ${t.bg} opacity-20`}
                      style={
                        customTheme
                          ? { backgroundColor: customTheme.primaryColor }
                          : {}
                      }
                    />
                    <MarkdownRenderer
                      content={item}
                      theme={theme}
                      keywords={keywords}
                      pdfTheme={pdfTheme}
                      customTheme={customTheme}
                      onUpdate={
                        onUpdate
                          ? (newContent) => {
                              const newItems = [...(block.items || [])];
                              newItems[i] = newContent;
                              onUpdate({ ...block, items: newItems });
                            }
                          : undefined
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          );
        case "vocabulary":
          return (
            <div
              className={`border-[12px] border-black ${t.bgLight} shadow-[32px_32px_0px_0px_rgba(0,0,0,1)] p-16 my-16 relative group overflow-hidden`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `32px 32px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div
                className="absolute inset-0 opacity-5"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #000, #000 2px, transparent 2px, transparent 20px)",
                }}
              />
              <div
                className={`relative z-10 text-7xl sm:text-9xl font-black text-black uppercase italic tracking-tighter leading-[0.7] mb-12 border-b-[12px] border-black pb-10 ${t.gradientText || t.text} selection:bg-black selection:text-white`}
                dir="auto"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        borderBottomColor: customTheme.primaryColor,
                        fontFamily: customTheme.headingFont,
                      }
                    : {}
                }
              >
                {block.term}
              </div>
              <div
                className={`absolute top-4 right-4 px-6 py-2 ${t.bg} text-white font-black text-xs uppercase tracking-[0.4em] border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`}
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.primaryColor,
                        borderColor: customTheme.primaryColor,
                        boxShadow: `4px 4px 0px 0px ${customTheme.primaryColor}`,
                      }
                    : {}
                }
              >
                DEF_ID: {Math.floor(Math.random() * 10000)}
              </div>
              <div
                className="relative z-10 text-black font-black text-2xl sm:text-4xl leading-tight uppercase tracking-tighter border-l-[12px] border-black pl-10"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        borderLeftColor: customTheme.primaryColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.definition || ""}
                  theme={theme}
                  keywords={keywords}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, definition: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          );
        case "table":
          return (
            <div
              className={`border-[12px] border-black shadow-[40px_40px_0px_0px_rgba(0,0,0,1)] overflow-x-auto ${t.bgLight} my-16 relative`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor,
                      backgroundColor: customTheme.secondaryColor,
                      boxShadow: `40px 40px 0px 0px ${customTheme.primaryColor}`,
                    }
                  : {}
              }
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-black opacity-20" />
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`${t.bg} text-white border-b-[12px] border-black`}
                    style={
                      customTheme
                        ? {
                            backgroundColor: customTheme.primaryColor,
                            borderBottomColor: customTheme.primaryColor,
                          }
                        : {}
                    }
                  >
                    {block.columns?.map((col, i) => (
                      <th
                        key={i}
                        className="p-10 text-xl sm:text-2xl font-black uppercase tracking-[0.4em] border-r-[12px] border-black last:border-0 relative"
                        style={
                          customTheme
                            ? {
                                borderRightColor: customTheme.primaryColor,
                                color: customTheme.backgroundColor,
                                fontFamily: customTheme.headingFont,
                              }
                            : {}
                        }
                      >
                        <div className="absolute top-2 left-2 w-2 h-2 bg-white/30" />
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows?.map((row, i) => (
                    <tr
                      key={i}
                      className={`border-b-[12px] border-black last:border-0 ${i % 2 === 0 ? "bg-white" : t.bgLight} hover:bg-black hover:text-white transition-colors group`}
                      style={
                        customTheme
                          ? { borderBottomColor: customTheme.primaryColor }
                          : {}
                      }
                    >
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          className="p-10 text-xl sm:text-2xl font-black border-r-[12px] border-black last:border-0 relative"
                          style={
                            customTheme
                              ? {
                                  borderRightColor: customTheme.primaryColor,
                                  color: customTheme.textColor,
                                  fontFamily: customTheme.bodyFont,
                                }
                              : {}
                          }
                        >
                          <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-black opacity-20 group-hover:border-white" />
                          <MarkdownRenderer
                            content={cell}
                            theme={theme}
                            keywords={keywords}
                            pdfTheme={pdfTheme}
                            customTheme={customTheme}
                            onUpdate={
                              onUpdate
                                ? (newContent) => {
                                    const newRows = [...(block.rows || [])];
                                    newRows[i] = [...newRows[i]];
                                    newRows[i][j] = newContent;
                                    onUpdate({ ...block, rows: newRows });
                                  }
                                : undefined
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        case "image":
          return (
            <div
              className={`flex flex-col items-${block.imageAlignment === "left" ? "start" : block.imageAlignment === "right" ? "end" : "center"} gap-12 my-24 relative group/image`}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              <div
                className={`relative group border-[16px] border-black bg-white shadow-[48px_48px_0px_0px_rgba(0,0,0,1)] overflow-hidden transform hover:scale-[1.02] transition-all duration-500 cursor-pointer min-h-[200px] flex flex-col`}
                onClick={(e) => {
                  if (isEditMode && onSettings) {
                    e.stopPropagation();
                    onSettings();
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                style={
                  customTheme
                    ? {
                        width: `${block.imageWidth || 100}%`,
                        borderColor: customTheme.primaryColor,
                        backgroundColor: customTheme.backgroundColor,
                        boxShadow: `48px 48px 0px 0px ${customTheme.primaryColor}`,
                      }
                    : { width: `${block.imageWidth || 100}%` }
                }
              >
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10">
                  <div className="absolute top-8 left-8 w-12 h-12 border-t-8 border-l-8 border-white opacity-50" />
                  <div className="absolute top-8 right-8 w-12 h-12 border-t-8 border-r-8 border-white opacity-50" />
                  <div className="absolute bottom-8 left-8 w-12 h-12 border-b-8 border-l-8 border-white opacity-50" />
                  <div className="absolute bottom-8 right-8 w-12 h-12 border-b-8 border-r-8 border-white opacity-50" />
                </div>
                {block.imageUrl ? (
                  <img
                    src={block.imageUrl}
                    alt={block.imageCaption || "Document image"}
                    className="w-full h-auto grayscale hover:grayscale-0 transition-all duration-1000 contrast-150 brightness-90 hover:brightness-100"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-20 text-slate-300 gap-6">
                    <ImageIcon className="w-32 h-32 opacity-20" />
                    <div className="text-3xl font-black uppercase tracking-widest opacity-40">
                      Empty Photo Slot
                    </div>
                    <button className="px-12 py-6 bg-black text-white font-black uppercase tracking-widest text-xl shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                      Click to Upload
                    </button>
                  </div>
                )}
                {block.imageCaption && (
                  <div
                    className={`p-10 bg-black text-white font-black uppercase text-3xl text-center border-t-[12px] border-black relative overflow-hidden`}
                    style={
                      customTheme
                        ? {
                            backgroundColor: customTheme.primaryColor,
                            borderTopColor: customTheme.primaryColor,
                          }
                        : {}
                    }
                  >
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(45deg, #fff, #fff 2px, transparent 2px, transparent 10px)",
                      }}
                    />
                    <span
                      className="relative z-10 tracking-[0.2em] italic"
                      style={
                        customTheme
                          ? {
                              color: customTheme.backgroundColor,
                              fontFamily: customTheme.bodyFont,
                            }
                          : {}
                      }
                    >
                      {block.imageCaption}
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  <div className="flex flex-col items-center gap-4 text-white">
                    <Upload className="w-16 h-16 animate-bounce" />
                    <span className="text-2xl font-black uppercase tracking-widest">
                      Change Artifact
                    </span>
                  </div>
                </div>

                {onDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete();
                    }}
                    className={`export-remove absolute top-8 right-8 p-8 ${t.accent} text-black border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100 transition-opacity z-30 hover:scale-110 hover:rotate-12`}
                    title="Remove Photo"
                    style={
                      customTheme
                        ? {
                            backgroundColor: customTheme.accentColor,
                            borderColor: customTheme.primaryColor,
                            boxShadow: `12px 12px 0px 0px ${customTheme.primaryColor}`,
                          }
                        : {}
                    }
                  >
                    <Trash2 className="w-12 h-12" />
                  </button>
                )}
              </div>
            </div>
          );
        default:
          return null;
      }
    }

    

    switch (block.type) {
      case "heading":
        return (
          <div className="relative mt-16 mb-8" id={headingId}>
            <div
              className={`absolute -left-12 top-1/2 -translate-y-1/2 w-8 h-1 ${t.bg} hidden sm:block`}
              style={
                customTheme ? { backgroundColor: customTheme.primaryColor } : {}
              }
            />
            <h3
              className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic flex items-center gap-4 leading-tight break-words"
              dir="auto"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.headingFont,
                    }
                  : {}
              }
            >
              <span
                className={t.text}
                style={customTheme ? { color: customTheme.primaryColor } : {}}
              >
                #
              </span>{" "}
              <MarkdownRenderer
                content={block.content || ""}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </h3>
            <div
              className={`h-1 w-24 ${t.bg} opacity-20 mt-2 rounded-full`}
              style={
                customTheme
                  ? { backgroundColor: customTheme.primaryColor + "33" }
                  : {}
              }
            />
          </div>
        );
      case "subheading":
        return (
          <div className="relative mt-12 mb-6 group">
            <div
              className={`absolute -inset-1 ${t.bg} opacity-5 rounded-lg group-hover:opacity-10 transition-opacity`}
              style={
                customTheme
                  ? { backgroundColor: customTheme.primaryColor + "0d" }
                  : {}
              }
            />
            <h4
              className="relative text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight uppercase flex items-center gap-3 leading-tight break-words py-2 px-3"
              dir="auto"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.headingFont,
                    }
                  : {}
              }
            >
              <div
                className={`w-1.5 h-6 ${t.bg} rounded-full`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              />
              <MarkdownRenderer
                content={block.content || ""}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </h4>
          </div>
        );

      case "example":
        return (
          <div
            className="relative mb-8 pl-6 border-l-4 border-slate-200 dark:border-slate-800"
            style={
              customTheme ? { borderLeftColor: customTheme.primaryColor } : {}
            }
          >
            <div
              className={`text-xs font-bold uppercase tracking-widest ${t.text} mb-2`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            >
              Example
            </div>
            <div
              className="text-slate-700 dark:text-slate-100 leading-relaxed text-lg font-medium"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "explanation":
        return (
          <div
            className="relative mb-8 pl-6 border-l-4 border-dashed border-slate-300 dark:border-slate-700"
            style={
              customTheme
                ? { borderLeftColor: customTheme.primaryColor + "66" }
                : {}
            }
          >
            <div
              className={`text-xs font-bold uppercase tracking-widest text-slate-500 mb-2`}
            >
              Explanation
            </div>
            <div
              className="text-slate-600 dark:text-slate-100 leading-relaxed text-lg font-medium"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor + "cc",
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "clinical_correlation":
        return (
          <div
            className="relative mb-8 p-6 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/30"
            style={
              customTheme
                ? {
                    borderColor: customTheme.primaryColor + "44",
                    backgroundColor: customTheme.secondaryColor + "22",
                  }
                : {}
            }
          >
            <div className={`flex items-center gap-2 mb-3`}>
              <div
                className="w-2 h-2 rounded-full bg-red-500"
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              />
              <div
                className={`text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400`}
                style={customTheme ? { color: customTheme.primaryColor } : {}}
              >
                Clinical Correlation
              </div>
            </div>
            <div
              className="text-slate-800 dark:text-slate-200 leading-relaxed text-lg font-medium"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "tip":
        return (
          <div
            className="relative mb-8 pl-6 border-l-4 border-blue-200 dark:border-blue-800"
            style={
              customTheme ? { borderLeftColor: customTheme.primaryColor } : {}
            }
          >
            <div
              className={`text-xs font-bold uppercase tracking-widest text-blue-500 mb-2 flex items-center gap-2`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            >
              <Sparkles className="w-3 h-3" /> Tip
            </div>
            <div
              className="text-slate-700 dark:text-slate-100 leading-relaxed text-lg font-medium italic"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "reference":
        return (
          <div className="relative mb-8 text-right">
            <div
              className="text-slate-400 dark:text-slate-500 leading-relaxed text-sm font-mono tracking-widest uppercase"
              style={customTheme ? { color: customTheme.textColor + "88" } : {}}
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "dialogue":
        return (
          <div
            className="relative mb-8 pl-6 border-l-2 border-slate-300 dark:border-slate-700"
            style={
              customTheme
                ? { borderLeftColor: customTheme.primaryColor + "44" }
                : {}
            }
          >
            <div
              className="text-slate-700 dark:text-slate-100 leading-relaxed text-lg font-medium font-serif italic"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );
      case "bento":
        return (
          <BentoGridBlock
            block={block}
            theme={theme}
            pdfTheme={pdfTheme}
            keywords={keywords}
            customTheme={customTheme}
          />
        );
      case "flashcard":
        return (
          <FlashcardBlock
            block={block}
            theme={theme}
            pdfTheme={pdfTheme}
            customTheme={customTheme}
            keywords={keywords}
          />
        );
      case "expandable":
      case "reveal":
      case "paragraph":
      case "text":
      case "plain":
        return (
          <div
            className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-100 leading-relaxed text-lg sm:text-xl font-medium tracking-tight"
            style={
              customTheme
                ? {
                    color: customTheme.textColor,
                    fontFamily: customTheme.bodyFont,
                  }
                : {}
            }
          >
            <MarkdownRenderer
              content={block.content}
              theme={theme}
              pdfTheme={pdfTheme}
              customTheme={customTheme}
              onUpdate={
                onUpdate
                  ? (newContent) => onUpdate({ ...block, content: newContent })
                  : undefined
              }
            />
          </div>
        );

      case "subtitle":
        return (
          <div
            className={`text-2xl font-bold ${t.text} tracking-tight leading-tight break-words`}
            style={
              customTheme
                ? {
                    color: customTheme.primaryColor,
                    fontFamily: customTheme.headingFont,
                  }
                : {}
            }
          >
            <MarkdownRenderer
              content={block.content}
              theme={theme}
              pdfTheme={pdfTheme}
              customTheme={customTheme}
              onUpdate={
                onUpdate
                  ? (newContent) => onUpdate({ ...block, content: newContent })
                  : undefined
              }
            />
          </div>
        );

      case "caption":
        return (
          <div
            className="text-sm font-medium text-slate-500 dark:text-slate-400 italic text-center leading-relaxed break-words"
            style={
              customTheme
                ? {
                    color: customTheme.textColor + "88",
                    fontFamily: customTheme.bodyFont,
                  }
                : {}
            }
          >
            <MarkdownRenderer
              content={block.content}
              theme={theme}
              pdfTheme={pdfTheme}
              customTheme={customTheme}
              onUpdate={
                onUpdate
                  ? (newContent) => onUpdate({ ...block, content: newContent })
                  : undefined
              }
            />
          </div>
        );

      case "high_yield":
        return (
          <motion.div whileHover={{ scale: 1.01 }} className="relative group">
            <div
              className={`absolute -inset-1 bg-gradient-to-r ${t.gradient} rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200`}
              style={
                customTheme
                  ? {
                      backgroundImage: `linear-gradient(to right, ${customTheme.primaryColor}, ${customTheme.secondaryColor})`,
                    }
                  : {}
              }
            />
            <div
              className={`relative bg-white dark:bg-slate-900 border-2 ${t.borderLight} p-8 rounded-[2rem] shadow-xl`}
              style={
                customTheme
                  ? {
                      borderColor: customTheme.primaryColor + "44",
                      backgroundColor: customTheme.backgroundColor,
                    }
                  : {}
              }
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`flex items-center gap-3 ${t.text} font-black text-xs uppercase tracking-[0.3em]`}
                  style={customTheme ? { color: customTheme.primaryColor } : {}}
                >
                  <Sparkles className="w-6 h-6 animate-pulse" /> HIGH YIELD
                  INSIGHT
                </div>
                <div
                  className={`px-3 py-1 ${t.bg} text-white text-[10px] font-black rounded-full uppercase tracking-widest`}
                  style={
                    customTheme
                      ? { backgroundColor: customTheme.primaryColor }
                      : {}
                  }
                >
                  Priority
                </div>
              </div>
              <div
                className="text-slate-800 dark:text-slate-100 font-bold text-2xl leading-tight italic"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.content}
                  theme={theme}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, content: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          </motion.div>
        );

      case "note":
        return (
          <div
            className={`${t.bgLight} border-2 ${t.borderLight} p-8 rounded-[2.5rem] relative overflow-hidden group`}
            style={
              customTheme
                ? {
                    backgroundColor: customTheme.secondaryColor,
                    borderColor: customTheme.primaryColor + "44",
                  }
                : {}
            }
          >
            <div
              className={`absolute top-0 right-0 w-32 h-32 ${t.bg} opacity-5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700`}
              style={
                customTheme ? { backgroundColor: customTheme.primaryColor } : {}
              }
            />
            <div
              className={`flex items-center gap-4 ${t.text} font-black text-xs uppercase tracking-[0.3em] mb-4`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            >
              <div
                className={`w-10 h-10 rounded-2xl ${t.bg} text-white flex items-center justify-center shadow-lg ${t.shadow}`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              >
                <FileText className="w-5 h-5" />
              </div>
              CLINICAL NOTE
            </div>
            <div
              className="text-slate-700 dark:text-slate-200 font-bold text-xl leading-relaxed relative z-10"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );

      case "warning":
        return (
          <div
            className={`${t.bgLight} border-4 ${t.border} p-8 rounded-[2rem] relative overflow-hidden`}
            style={
              customTheme
                ? {
                    backgroundColor: customTheme.secondaryColor,
                    borderColor: customTheme.primaryColor,
                  }
                : {}
            }
          >
            <div
              className={`flex items-center gap-4 ${t.text} font-black text-xs uppercase tracking-[0.3em] mb-4 relative z-10`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            >
              <div
                className={`w-12 h-12 rounded-full ${t.bg} text-white flex items-center justify-center animate-bounce shadow-xl ${t.shadow}`}
                style={
                  customTheme
                    ? { backgroundColor: customTheme.primaryColor }
                    : {}
                }
              >
                <AlertTriangle className="w-6 h-6" />
              </div>
              CRITICAL WARNING
            </div>
            <div
              className={`text-slate-900 dark:text-white font-black text-2xl leading-tight relative z-10`}
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.headingFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );

      case "summary":
        return (
          <div
            className={`bg-slate-900 dark:bg-slate-950 p-10 rounded-[3rem] shadow-2xl border-b-8 ${t.border} relative overflow-hidden dark`}
            style={
              customTheme
                ? {
                    backgroundColor: customTheme.backgroundColor,
                    borderBottomColor: customTheme.primaryColor,
                  }
                : {}
            }
          >
            <div
              className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-50 ${t.text}`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            />
            <div
              className={`flex items-center gap-4 text-white font-black text-xs uppercase tracking-[0.4em] mb-6`}
              style={customTheme ? { color: "#ffffff" } : {}}
            >
              <CheckCircle
                className={`w-8 h-8 text-white`}
                style={customTheme ? { color: "#ffffff" } : {}}
              />{" "}
              EXECUTIVE SUMMARY
            </div>
            <div
              className="text-white dark:text-white font-bold text-xl leading-relaxed italic tracking-tight"
              style={
                customTheme
                  ? {
                      color: "#ffffff", // Force white for high contrast in dark summary block
                      fontFamily: customTheme.bodyFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                keywords={keywords}
                pdfTheme={pdfTheme}
                customTheme={customTheme ? { ...customTheme, textColor: "#ffffff" } : undefined}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
          </div>
        );

      case "code":
        return (
          <div
            className={`relative group rounded-[2rem] overflow-hidden shadow-2xl border-2 ${t.borderLight}`}
            style={
              customTheme
                ? { borderColor: customTheme.primaryColor + "44" }
                : {}
            }
          >
            <div
              className="bg-slate-800 px-6 py-3 flex justify-between items-center"
              style={
                customTheme
                  ? { backgroundColor: customTheme.backgroundColor }
                  : {}
              }
            >
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <div
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest"
                style={
                  customTheme ? { color: customTheme.textColor + "88" } : {}
                }
              >
                {block.language || "source code"}
              </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <pre
                className="bg-slate-900 text-slate-300 p-8 font-mono text-sm leading-relaxed min-w-full w-max"
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.backgroundColor,
                        color: customTheme.textColor,
                      }
                    : {}
                }
              >
                <code>{block.content}</code>
              </pre>
            </div>
          </div>
        );

      case "quote":
        return (
          <div className="relative py-12 px-16 text-center group">
            <div
              className={`absolute top-0 left-1/2 -translate-x-1/2 w-1 h-12 ${t.bg} opacity-20`}
              style={
                customTheme ? { backgroundColor: customTheme.primaryColor } : {}
              }
            />
            <Quote
              className={`mx-auto w-16 h-16 ${t.text} opacity-30 mb-6 group-hover:scale-110 transition-transform`}
              style={customTheme ? { color: customTheme.primaryColor } : {}}
            />
            <div
              className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white italic leading-tight tracking-tighter break-words"
              style={
                customTheme
                  ? {
                      color: customTheme.textColor,
                      fontFamily: customTheme.headingFont,
                    }
                  : {}
              }
            >
              <MarkdownRenderer
                content={block.content}
                theme={theme}
                keywords={keywords}
                pdfTheme={pdfTheme}
                customTheme={customTheme}
                onUpdate={
                  onUpdate
                    ? (newContent) =>
                        onUpdate({ ...block, content: newContent })
                    : undefined
                }
              />
            </div>
            <div
              className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-12 ${t.bg} opacity-20`}
              style={
                customTheme ? { backgroundColor: customTheme.primaryColor } : {}
              }
            />
          </div>
        );

      case "list":
        return (
          <ul className="space-y-6 ml-4">
            {block.items?.map((item, i) => (
              <li key={i} className="flex gap-6 group items-start">
                <div
                  className={`mt-2 w-4 h-4 rounded-lg ${t.bg} rotate-45 group-hover:rotate-90 transition-transform shadow-lg ${t.shadow} shrink-0`}
                  style={
                    customTheme
                      ? { backgroundColor: customTheme.primaryColor }
                      : {}
                  }
                />
                <div
                  className="text-slate-700 dark:text-slate-100 font-bold text-lg sm:text-xl tracking-tight"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.bodyFont,
                        }
                      : {}
                  }
                >
                  <MarkdownRenderer
                    content={item}
                    theme={theme}
                    keywords={keywords}
                    pdfTheme={pdfTheme}
                    customTheme={customTheme}
                    onUpdate={
                      onUpdate
                        ? (newContent) => {
                            const newItems = [...(block.items || [])];
                            newItems[i] = newContent;
                            onUpdate({ ...block, items: newItems });
                          }
                        : undefined
                    }
                  />
                </div>
              </li>
            ))}
          </ul>
        );

      case "step":
        return (
          <div className="space-y-12 relative ml-8">
            <div
              className={`absolute left-[23px] top-8 bottom-8 w-1.5 ${t.bg} opacity-10 rounded-full`}
              style={
                customTheme ? { backgroundColor: customTheme.primaryColor } : {}
              }
            />
            {block.items?.map((item, i) => (
              <div key={i} className="flex gap-10 relative group">
                <div
                  className={`w-12 h-12 rounded-2xl ${t.bg} text-white flex items-center justify-center font-black text-xl z-10 shadow-xl ${t.shadow} group-hover:scale-110 transition-transform`}
                  style={
                    customTheme
                      ? { backgroundColor: customTheme.primaryColor }
                      : {}
                  }
                >
                  {i + 1}
                </div>
                <div
                  className="flex-1 pt-1 text-slate-800 dark:text-slate-200 font-black text-xl sm:text-2xl tracking-tighter uppercase italic"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.headingFont,
                        }
                      : {}
                  }
                >
                  <MarkdownRenderer
                    content={item}
                    theme={theme}
                    keywords={keywords}
                    pdfTheme={pdfTheme}
                    customTheme={customTheme}
                    onUpdate={
                      onUpdate
                        ? (newContent) => {
                            const newItems = [...(block.items || [])];
                            newItems[i] = newContent;
                            onUpdate({ ...block, items: newItems });
                          }
                        : undefined
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        );

      case "vocabulary":
        return (
          <div className="overflow-x-auto custom-scrollbar rounded-[2.5rem]">
            <div
              className={`flex flex-col sm:flex-row gap-8 p-10 bg-white dark:bg-slate-900 border-2 ${t.borderLight} hover:${t.border} shadow-xl group transition-all duration-500 min-w-full w-max sm:w-full`}
              style={
                customTheme
                  ? {
                      backgroundColor: customTheme.backgroundColor,
                      borderColor: customTheme.primaryColor + "44",
                    }
                  : {}
              }
            >
              <div
                className={`sm:w-1/3 border-r-4 ${t.border} pr-8 shrink-0`}
                style={
                  customTheme
                    ? { borderRightColor: customTheme.primaryColor }
                    : {}
                }
              >
                <div
                  className={`text-[10px] font-black ${t.text} uppercase tracking-[0.3em] mb-2`}
                  style={customTheme ? { color: customTheme.primaryColor } : {}}
                >
                  Definition
                </div>
                <div
                  className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-tight break-words"
                  dir="auto"
                  style={
                    customTheme
                      ? {
                          color: customTheme.textColor,
                          fontFamily: customTheme.headingFont,
                        }
                      : {}
                  }
                >
                  {block.term}
                </div>
              </div>
              <div
                className="flex-1 text-slate-600 dark:text-slate-100 font-bold text-lg sm:text-xl leading-relaxed"
                style={
                  customTheme
                    ? {
                        color: customTheme.textColor,
                        fontFamily: customTheme.bodyFont,
                      }
                    : {}
                }
              >
                <MarkdownRenderer
                  content={block.definition || ""}
                  theme={theme}
                  keywords={keywords}
                  pdfTheme={pdfTheme}
                  customTheme={customTheme}
                  onUpdate={
                    onUpdate
                      ? (newContent) =>
                          onUpdate({ ...block, definition: newContent })
                      : undefined
                  }
                />
              </div>
            </div>
          </div>
        );

      case "table":
        return (
          <div
            className={`overflow-x-auto custom-scrollbar rounded-[2.5rem] border-2 ${t.borderLight} shadow-2xl`}
            style={
              customTheme
                ? { borderColor: customTheme.primaryColor + "44" }
                : {}
            }
          >
            <table className="w-full text-left border-collapse min-w-[600px] sm:min-w-[800px]">
              <thead>
                <tr
                  className={`${t.bg} text-white`}
                  style={
                    customTheme
                      ? { backgroundColor: customTheme.primaryColor }
                      : {}
                  }
                >
                  {block.columns?.map((col, i) => (
                    <th
                      key={i}
                      className="p-8 text-xs font-black uppercase tracking-[0.4em] border-r border-white/20 last:border-0"
                      style={
                        customTheme
                          ? { fontFamily: customTheme.headingFont }
                          : {}
                      }
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows?.map((row, i) => (
                  <tr
                    key={i}
                    className={`group hover:${t.bgLight} transition-colors`}
                    style={
                      customTheme
                        ? {
                            backgroundColor:
                              i % 2 === 0
                                ? customTheme.backgroundColor
                                : customTheme.secondaryColor,
                          }
                        : {}
                    }
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className="p-8 text-lg font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/50 border-r border-slate-100 dark:border-slate-800/50 last:border-r-0"
                        style={
                          customTheme
                            ? {
                                color: customTheme.textColor,
                                fontFamily: customTheme.bodyFont,
                              }
                            : {}
                        }
                      >
                        <MarkdownRenderer
                          content={cell}
                          theme={theme}
                          keywords={keywords}
                          pdfTheme={pdfTheme}
                          customTheme={customTheme}
                          onUpdate={
                            onUpdate
                              ? (newContent) => {
                                  const newRows = [...(block.rows || [])];
                                  newRows[i] = [...newRows[i]];
                                  newRows[i][j] = newContent;
                                  onUpdate({ ...block, rows: newRows });
                                }
                              : undefined
                          }
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "image":
        return (
          <div
            className={`flex flex-col items-${block.imageAlignment === "left" ? "start" : block.imageAlignment === "right" ? "end" : "center"} gap-4 my-8 relative group/image`}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            {isEditMode && block.imageUrl && (
              <div className="flex items-center gap-2 mb-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-xl opacity-0 group-hover/image:opacity-100 transition-opacity print:hidden">
                <button 
                  onClick={() => onUpdate?.({ ...block, imageAlignment: 'left' })}
                  className={`p-1.5 rounded-lg transition-colors ${block.imageAlignment === 'left' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                  title="Align Left"
                >
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onUpdate?.({ ...block, imageAlignment: 'center' })}
                  className={`p-1.5 rounded-lg transition-colors ${block.imageAlignment === 'center' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                  title="Align Center"
                >
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onUpdate?.({ ...block, imageAlignment: 'right' })}
                  className={`p-1.5 rounded-lg transition-colors ${block.imageAlignment === 'right' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                  title="Align Right"
                >
                  <AlignRight className="w-4 h-4" />
                </button>
                <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-1" />
                <div className="flex items-center gap-2 px-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Width</span>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    step="5"
                    value={block.imageWidth || 100}
                    onChange={(e) => onUpdate?.({ ...block, imageWidth: parseInt(e.target.value) })}
                    className="w-24 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <span className="text-[10px] font-bold text-indigo-600 w-8">{block.imageWidth || 100}%</span>
                </div>
              </div>
            )}
            <div
              className={`relative group overflow-hidden rounded-[2rem] shadow-2xl border-4 border-white dark:border-slate-800 cursor-pointer ${!block.imageUrl ? "bg-slate-50 dark:bg-slate-800 border-dashed" : ""}`}
              onClick={(e) => {
                if (isEditMode && onSettings) {
                  e.stopPropagation();
                  onSettings();
                } else {
                  fileInputRef.current?.click();
                }
              }}
              style={
                customTheme
                  ? {
                      width: `${block.imageWidth || 100}%`,
                      borderColor: customTheme.primaryColor,
                    }
                  : { width: `${block.imageWidth || 100}%` }
              }
            >
              {block.imageUrl ? (
                <>
                  <img
                    src={block.imageUrl}
                    alt={block.imageCaption || "Document image"}
                    className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  {!isEditMode && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="p-4 bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white flex items-center gap-3 scale-90 group-hover:scale-100 transition-all duration-300">
                        <ImageIcon className="w-6 h-6" />
                        <span className="font-bold text-sm uppercase tracking-wider pr-2">
                          Change Photo
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full min-h-[300px] flex flex-col items-center justify-center p-12 text-slate-400 gap-4 group-hover:bg-slate-100 dark:group-hover:bg-slate-700 transition-colors">
                  <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                  <div className="text-center">
                    <p className="font-black uppercase tracking-widest text-xs mb-1 text-slate-500">
                      No Image Set
                    </p>
                    <p className="text-sm font-medium opacity-60">
                      Click to upload a photo
                    </p>
                  </div>
                  <button className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30">
                    Choose File
                  </button>
                </div>
              )}
              {isEditMode && block.imageUrl ? (
                <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 print:hidden">
                   <input
                     type="text"
                     placeholder="Add a caption..."
                     value={block.imageCaption || ""}
                     onClick={(e) => e.stopPropagation()}
                     onChange={(e) => onUpdate?.({ ...block, imageCaption: e.target.value })}
                     className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:border-indigo-500 outline-none transition-all"
                   />
                </div>
              ) : block.imageCaption && (
                <div
                  className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white text-sm font-bold italic"
                  style={
                    customTheme
                      ? {
                          color: customTheme.backgroundColor,
                          fontFamily: customTheme.bodyFont,
                        }
                      : {}
                  }
                >
                  {block.imageCaption}
                </div>
              )}

              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="export-remove absolute top-4 right-4 p-2 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:scale-110 z-20"
                  title="Remove Photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  },
);

export const PdfAugmenter = ({
  onComplete,
  onBack,
}: {
  onComplete: (doc: PdfAugmentedDocument) => void;
  onBack: () => void;
}) => {
  const [step, setStep] = useState(1);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string>("");
  const [extractedText, setExtractedText] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState("");

  const [showPromptConfig, setShowPromptConfig] = useState(false);
  const [promptSyntaxes, setPromptSyntaxes] = useState<Record<string, boolean>>(
    {
      explanation: true,
      photo: true,
      exam: true,
      teacher: true,
      warning: true,
      flashcard: true,
      lab: true,
      mechanism: true,
      root: true,
      highlight: true,
      underline: true,
    },
  );
  const [customAiInstructions, setCustomAiInstructions] = useState("");

  useEffect(() => {
    // Pre-warm the PDF worker to ensure it's loaded and cached
    // This helps with offline usage if the user has visited this screen while online
    const warmWorker = async () => {
      try {
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(0) });
        await loadingTask.promise;
      } catch (e) {
        // Expected to fail with empty data, but triggers worker initialization
      }
    };
    warmWorker();
  }, []);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfFile(file);
    setPdfUrl(URL.createObjectURL(file));
    setIsExtracting(true);
    setError("");
    try {
      const text = await extractPdfText(file);
      if (!text || text.trim().length < 10) {
        throw new Error(
          "No readable text found in this PDF. It might be an image-only scan.",
        );
      }
      setExtractedText(text);
      setStep(2);
    } catch (err: any) {
      console.error("PDF Extraction Error:", err);
      setError(err.message || "Failed to extract text from PDF.");
    } finally {
      setIsExtracting(false);
    }
  };

  const extractPdfText = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();

    // Create a loading task with better options for local files
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      disableRange: true,
      disableStream: true,
      // Use local standard fonts
      standardFontDataUrl: "/pdfjs/standard_fonts/",
    });

    // Add a timeout to the promise (30 seconds)
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error(
              "PDF processing timed out. This can happen if the file is very large or if the browser is blocking the PDF worker.",
            ),
          ),
        30000,
      ),
    );

    const pdf = (await Promise.race([
      loadingTask.promise,
      timeoutPromise,
    ])) as any;

    let fullText = "";
    const maxPages = Math.min(pdf.numPages, 100); // Limit to 100 pages for performance

    for (let i = 1; i <= maxPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;
      } catch (pageErr) {
        console.warn(`Failed to extract text from page ${i}:`, pageErr);
        fullText += `--- Page ${i} ---\n[Error extracting text from this page]\n\n`;
      }
    }

    if (pdf.numPages > 100) {
      fullText += `\n\n--- Note: Only first 100 pages were processed ---`;
    }

    return fullText;
  };

  const generateAndCopyPrompt = () => {
    const activeTypes = Object.entries(promptSyntaxes)
      .filter(([_, v]) => v)
      .map(([k]) => k);
    if (activeTypes.length === 0) {
      alert("Please select at least one syntax to include.");
      return;
    }

    let prompt = `You are a technical document analyst. Your task is to analyze the provided text from a PDF and identify key technical terms, concepts, or entities that would benefit from interactive overlays or static formatting.

### CRITICAL RULES FOR "term":
1. The "term" MUST be an EXACT, CASE-SENSITIVE substring found verbatim in the provided text. 
2. DO NOT add prefixes like "Photo:" or "Description:". 
3. If a term is not found exactly in the text, the highlight will FAIL.

### SYNTAX RULES:
1. Return ONLY a valid JSON array of objects.
2. Each object MUST have:
   - "term": The EXACT word/phrase from text.
   - "occurrenceIndex": The 1-based index (e.g. 1, 2, 3) of the word's occurrence on the page. If a term appears 3 times on the page and you only want to highlight the 3rd one, set this to 3. If you want the 1st one, set it to 1. If omitted, the first occurrence is used.
   - "type": One of ${activeTypes.map((t) => `"${t}"`).join(", ")}.
   - "page": The page number (integer) where this appears.
   - "value": Standard description/title string (required for most types).
`;

    prompt += `\n### OVERLAY TYPES & PROPERTIES:\n`;
    if (promptSyntaxes.explanation)
      prompt += `- **explanation**: Standard definitions.\n`;
    if (promptSyntaxes.photo) prompt += `- **photo**: Image placeholders.\n`;
    if (promptSyntaxes.exam)
      prompt += `- **exam**: Mini-quizzes (requires "questions" array of objects with "question", "type" (only "mcq", "true_false"), "options" (array of strings), "correctAnswer", and "explanation" (brief reason why it's correct)). ALWAYS generate a minimum of 8 questions per exam on this page.\n`;
    if (promptSyntaxes.teacher)
      prompt += `- **teacher**: For major conceptual blocks. Use first 5-8 words of text as term.\n  - Required properties: "teacherScript", "teacherClinicalCase", "teacherMiniQuiz", "teacherMnemonics".\n`;
    if (promptSyntaxes.warning)
      prompt += `- **warning**: Emphasize contraindications, red flags, or severe side effects.\n  - Required properties: "warningError" (the heavily blurred underlying danger or reason).\n`;
    if (promptSyntaxes.flashcard)
      prompt += `- **flashcard**: Active recall testing directly over a specific term.\n  - Required properties: "flashcardFront" (the question), "flashcardBack" (the answer).\n`;
    if (promptSyntaxes.lab)
      prompt += `- **lab**: Highlight physiological or chemical ranges (e.g. Sodium level, HbA1c).\n  - Required properties: "labNormalRange" (e.g. "3.5 - 5.0"), "labUnit" (e.g. "mEq/L"), "labHypo" (disease state if low), "labHyper" (disease state if high).\n`;
    if (promptSyntaxes.mechanism)
      prompt += `- **mechanism**: Explains biological or chemical mechanisms at 3 progressive levels of depth.\n  - Required properties: "mechanismLevels" (object with "level1" [surface], "level2" [medical], "level3" [PhD]).\n`;
    if (promptSyntaxes.root)
      prompt += `- **root**: Breaks down complex medical terms into their etymological roots.\n  - Required properties: "rootSlices" (array of objects with "prefix" [the part], "meaning" [definition], "color" [hex color]).\n`;
    if (promptSyntaxes.highlight)
      prompt += `- **highlight**: Static, non-interactive text highlight. Required properties: "color" (Hex code or valid CSS color, e.g. "rgb(254 240 138 / 0.5)").\n`;
    if (promptSyntaxes.underline)
      prompt += `- **underline**: Static, non-interactive text underline. Required properties: "color" (Hex code or valid CSS color).\n`;

    prompt += `\n### SAMPLE JSON OUTPUT:\n[\n`;

    const samples = [];
    if (promptSyntaxes.explanation)
      samples.push(
        `  {\n    "term": "Neural Network",\n    "type": "explanation",\n    "value": "A computational model...",\n    "page": 1\n  }`,
      );
    if (promptSyntaxes.warning)
      samples.push(
        `  {\n    "term": "Succinylcholine",\n    "type": "warning",\n    "value": "Contraindicated in severe burns",\n    "warningError": "Risk of severe, life-threatening hyperkalemia leading to cardiac arrest.",\n    "page": 2\n  }`,
      );
    if (promptSyntaxes.lab)
      samples.push(
        `  {\n    "term": "Potassium",\n    "type": "lab",\n    "value": "Potassium levels are critical.",\n    "labNormalRange": "3.5 - 5.0",\n    "labUnit": "mEq/L",\n    "labHypo": "Hypokalemia (U waves)",\n    "labHyper": "Hyperkalemia (Peaked T waves)",\n    "page": 3\n  }`,
      );
    if (promptSyntaxes.flashcard)
      samples.push(
        `  {\n    "term": "Virchow's Triad",\n    "type": "flashcard",\n    "value": "Key triad for thrombosis.",\n    "flashcardFront": "What are the 3 components of Virchow's Triad?",\n    "flashcardBack": "1. Stasis\\n2. Hypercoagulability\\n3. Endothelial injury",\n    "page": 4\n  }`,
      );
    if (promptSyntaxes.exam)
      samples.push(
        `  {\n    "term": "Section 1 Review",\n    "type": "exam",\n    "value": "Assessment covering hardware and basic models.",\n    "page": 5,\n    "questions": [{"id": "q1", "type": "mcq", "question": "...", "options": ["A", "B"], "correctAnswer": "A"}]\n  }`,
      );
    if (promptSyntaxes.mechanism)
      samples.push(
        `  {\n    "term": "Aspirin",\n    "type": "mechanism",\n    "value": "Mechanism of Action",\n    "page": 6,\n    "mechanismLevels": {\n      "level1": "Aspirin stops pain and inflammation.",\n      "level2": "Aspirin irreversibly inhibits COX-1 and COX-2 enzymes.",\n      "level3": "Aspirin acetylates a serine residue (Ser530) in the active site..."\n    }\n  }`,
      );
    if (promptSyntaxes.root)
      samples.push(
        `  {\n    "term": "Pheochromocytoma",\n    "type": "root",\n    "value": "Word Breakdown",\n    "page": 7,\n    "rootSlices": [\n      {"prefix": "Pheo", "meaning": "Dusky", "color": "#475569"},\n      {"prefix": "Chromo", "meaning": "Color", "color": "#2563eb"},\n      {"prefix": "Cyt", "meaning": "Cell", "color": "#16a34a"},\n      {"prefix": "Oma", "meaning": "Tumor", "color": "#dc2626"}\n    ]\n  }`,
      );
    if (promptSyntaxes.highlight)
      samples.push(
        `  {\n    "term": "Important Sentence",\n    "occurrenceIndex": 2,\n    "type": "highlight",\n    "value": "Static Highlight",\n    "color": "rgb(253 224 71 / 0.4)",\n    "page": 8\n  }`,
      );
    if (promptSyntaxes.underline)
      samples.push(
        `  {\n    "term": "Key Concept",\n    "occurrenceIndex": 1,\n    "type": "underline",\n    "value": "Static Underline",\n    "color": "#eab308",\n    "page": 9\n  }`,
      );

    if (samples.length === 0) {
      // fallback generic example if only teacher/photo selected
      samples.push(
        `  {\n    "term": "Example",\n    "type": "${activeTypes[0]}",\n    "value": "Generic example",\n    "page": 1\n  }`,
      );
    }

    prompt += samples.join(",\n");
    prompt += `\n]\n\n### TEXT TO ANALYZE:\n${extractedText}`;

    navigator.clipboard.writeText(prompt);
    setShowPromptConfig(false);
  };

  const handleFinalize = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) throw new Error("Must be an array");
      onComplete({
        pdfUrl,
        name: pdfFile?.name || "Augmented Document",
        augmentations: parsed,
      });
    } catch (err) {
      setError(
        "Invalid JSON format. Please ensure it is a valid array of objects.",
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 space-y-8">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold uppercase text-xs tracking-widest transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Home
        </button>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`w-3 h-3 rounded-full ${step >= s ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                Upload Source PDF
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Select the document you want to augment with interactive layers.
              </p>
            </div>
            <label className="block">
              <div className="relative group cursor-pointer">
                <div className="absolute -inset-4 bg-emerald-500/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] p-20 hover:border-emerald-500/50 transition-colors flex flex-col items-center gap-6">
                  <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-3xl flex items-center justify-center text-emerald-600">
                    {isExtracting ? (
                      <RefreshCw className="w-10 h-10 animate-spin" />
                    ) : (
                      <Upload className="w-10 h-10" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="text-xl font-black uppercase tracking-tight">
                      {isExtracting
                        ? "Extracting Text..."
                        : "Drop PDF here or click to browse"}
                    </div>
                    <div className="text-sm text-slate-400 font-medium uppercase tracking-widest">
                      Standard PDF files only
                    </div>
                  </div>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </div>
            </label>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                Syntax Guide
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Understand how to structure your augmentation data.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600">
                    <Info className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    Explanation
                  </h3>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Use this for technical terms that need a text-based deep dive.
                  Supports Markdown.
                </p>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-mono text-[10px] text-slate-400">
                  {`{ "type": "explanation", ... }`}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    Photo
                  </h3>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Use this for visual entities. You provide the term, and the
                  app lets you upload an image.
                </p>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-mono text-[10px] text-slate-400">
                  {`{ "type": "photo", ... }`}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center text-amber-600">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    Exam
                  </h3>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Interactive assessments with MCQ, Essay, and Matching. Placed
                  in top right of slides.
                </p>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl font-mono text-[10px] text-slate-400">
                  {`{ "type": "exam", "questions": [...] }`}
                </div>
              </div>
            </div>

            <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] p-8 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-[0.3em] opacity-50">
                JSON Structure Sample
              </h4>
              <pre className="text-[10px] font-mono leading-relaxed overflow-x-auto custom-scrollbar">
                {`[
  {
    "term": "Neural Network",
    "type": "explanation",
    "value": "A computational model inspired by biological neurons...",
    "page": 1
  },
  {
    "term": "GPU",
    "type": "photo",
    "value": "placeholder",
    "page": 3
  }
]`}
              </pre>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setStep(3)}
                className="px-12 py-5 bg-emerald-600 text-white font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:scale-105 transition-transform shadow-xl"
              >
                Got it, configure AI
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                AI Configuration
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Copy the extracted text and prompt instructions for your
                external AI.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-emerald-500">
                    1. Source Text
                  </h3>
                  <button
                    onClick={() => navigator.clipboard.writeText(extractedText)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-emerald-500"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-48 overflow-y-auto text-xs font-mono text-slate-400 leading-relaxed custom-scrollbar">
                  {extractedText}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500">
                    2. AI Instructions
                  </h3>
                  <button
                    onClick={() => setShowPromptConfig(true)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-indigo-500"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Open the powerful syntax picker to configure your custom
                    prompt and instructions to paste into your AI.
                  </p>

                  <button
                    onClick={() => setShowPromptConfig(true)}
                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl shadow-indigo-500/20 hover:scale-[1.02] transition-transform"
                  >
                    <Settings className="w-4 h-4" /> Configure Prompt Generator
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setStep(4)}
                className="px-12 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:scale-105 transition-transform shadow-xl"
              >
                I have the JSON, let's proceed
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic">
                Inject Overlay Data
              </h2>
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Paste the JSON array generated by the AI below.
              </p>
            </div>

            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[2.5rem] blur-xl opacity-10 group-hover:opacity-20 transition-opacity" />
              <div className="relative bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[2rem] p-1 overflow-hidden">
                <textarea
                  value={jsonInput}
                  onChange={(e) => {
                    setJsonInput(e.target.value);
                    setError("");
                  }}
                  placeholder={`[{"term": "...", "type": "explanation", "value": "..."}]`}
                  className="w-full h-64 p-8 bg-transparent border-none focus:ring-0 font-mono text-sm leading-relaxed custom-scrollbar"
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/40 rounded-xl flex items-center gap-3 text-rose-600 dark:text-rose-400 text-sm font-bold">
                <AlertCircle className="w-5 h-5" /> {error}
              </div>
            )}

            <div className="flex justify-center">
              <button
                onClick={handleFinalize}
                className="px-16 py-6 bg-emerald-600 text-white font-black uppercase text-sm tracking-[0.3em] rounded-[2rem] shadow-[0_8px_0_#064e3b] hover:shadow-[0_4px_0_#064e3b] hover:translate-y-[4px] active:shadow-none active:translate-y-[8px] transition-all"
              >
                Launch Augmented Viewer
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPromptConfig && (
          <OverlayPortal>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPromptConfig(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-8 pb-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    AI Prompt Configurator
                  </h3>
                  <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
                    Select Syntaxes to Include
                  </p>
                </div>
                <button
                  onClick={() => setShowPromptConfig(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar space-y-8 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: "explanation",
                      label: "Technical Explanations",
                      icon: Info,
                      color: "text-emerald-500",
                      bg: "bg-emerald-50 dark:bg-emerald-900/20",
                      border: "border-emerald-100 dark:border-emerald-800",
                    },
                    {
                      id: "photo",
                      label: "Image Placeholders",
                      icon: ImageIcon,
                      color: "text-indigo-500",
                      bg: "bg-indigo-50 dark:bg-indigo-900/20",
                      border: "border-indigo-100 dark:border-indigo-800",
                    },
                    {
                      id: "exam",
                      label: "Pop Quizzes",
                      icon: Trophy,
                      color: "text-amber-500",
                      bg: "bg-amber-50 dark:bg-amber-900/20",
                      border: "border-amber-100 dark:border-amber-800",
                    },
                    {
                      id: "teacher",
                      label: "Teacher Breakdowns",
                      icon: GraduationCap,
                      color: "text-amber-600",
                      bg: "bg-amber-100/50 dark:bg-amber-900/30",
                      border: "border-amber-200 dark:border-amber-700",
                    },
                    {
                      id: "warning",
                      label: "Clinical Traps (Warning)",
                      icon: AlertTriangle,
                      color: "text-rose-500",
                      bg: "bg-rose-50 dark:bg-rose-900/20",
                      border: "border-rose-100 dark:border-rose-800",
                    },
                    {
                      id: "flashcard",
                      label: "Active Recall Flashcards",
                      icon: Layers,
                      color: "text-violet-500",
                      bg: "bg-violet-50 dark:bg-violet-900/20",
                      border: "border-violet-100 dark:border-violet-800",
                    },
                    {
                      id: "lab",
                      label: "Clinical Lab Values",
                      icon: Activity,
                      color: "text-sky-500",
                      bg: "bg-sky-50 dark:bg-sky-900/20",
                      border: "border-sky-100 dark:border-sky-800",
                    },
                    {
                      id: "mechanism",
                      label: "Mechanism Rabbit Hole",
                      icon: Microscope,
                      color: "text-blue-600",
                      bg: "bg-blue-50 dark:bg-blue-900/20",
                      border: "border-blue-100 dark:border-blue-800",
                    },
                    {
                      id: "root",
                      label: "Etymology Slicer",
                      icon: Scissors,
                      color: "text-fuchsia-500",
                      bg: "bg-fuchsia-50 dark:bg-fuchsia-900/20",
                      border: "border-fuchsia-100 dark:border-fuchsia-800",
                    },
                    {
                      id: "highlight",
                      label: "Static Highlight",
                      icon: Highlighter,
                      color: "text-yellow-500",
                      bg: "bg-yellow-50 dark:bg-yellow-900/20",
                      border: "border-yellow-200 dark:border-yellow-800",
                    },
                    {
                      id: "underline",
                      label: "Static Underline",
                      icon: UnderlineIcon,
                      color: "text-stone-500",
                      bg: "bg-stone-50 dark:bg-stone-900/20",
                      border: "border-stone-200 dark:border-stone-800",
                    },
                  ].map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() =>
                        setPromptSyntaxes((prev) => ({
                          ...prev,
                          [opt.id]: !prev[opt.id],
                        }))
                      }
                      className={`flex flex-col p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        promptSyntaxes[opt.id]
                          ? `${opt.bg} ${opt.border} opacity-100`
                          : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 opacity-50 hover:opacity-100 grayscale"
                      }`}
                    >
                      <div className="flex items-center justify-between pointer-events-none">
                        <div className="flex items-center gap-3">
                          <opt.icon className={`w-5 h-5 ${opt.color}`} />
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            {opt.label}
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${promptSyntaxes[opt.id] ? "bg-indigo-500 border-indigo-500" : "border-slate-300"}`}
                        >
                          {promptSyntaxes[opt.id] && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-500" /> Personal
                      AI Instructions
                    </h4>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      These will be pushed as absolute high-priority inside the
                      prompt.
                    </p>
                  </div>
                  <textarea
                    value={customAiInstructions}
                    onChange={(e) => setCustomAiInstructions(e.target.value)}
                    placeholder="e.g. Focus exclusively on Cardiovascular topics. Only generate flashcards for pharmaceuticals. Do not create any lab values."
                    className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4">
                <button
                  onClick={() => setShowPromptConfig(false)}
                  className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={generateAndCopyPrompt}
                  className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-500/20 hover:scale-105 transition-transform"
                >
                  <Copy className="w-4 h-4" /> Generate & Copy
                </button>
              </div>
            </motion.div>
          </div>
        </OverlayPortal>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ExamModal = ({
  exam,
  onClose,
}: {
  exam: PdfAugmentation;
  onClose: () => void;
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showFeedback, setShowFeedback] = useState<Record<string, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);
  const questions = exam.questions || [];
  const currentQuestion = questions[currentIdx];

  const handleAnswer = (val: any) => {
    if (showFeedback[currentQuestion.id]) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
  };

  const checkAnswer = () => {
    setShowFeedback((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q) => {
      const ans = answers[q.id];
      if (q.type === "mcq" && ans === q.correctAnswer) correct++;
      else if (q.type === "true_false" && ans === q.correctAnswer) correct++;
      else if (q.type === "multi_select") {
        const correctSet = new Set(q.correctAnswers || []);
        const ansSet = new Set(ans || []);
        if (
          correctSet.size === ansSet.size &&
          [...correctSet].every((x) => ansSet.has(x))
        )
          correct++;
      }
    });
    return correct;
  };

  if (isFinished) {
    const score = calculateScore();
    return (
      <OverlayPortal>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
        >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800"
        >
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
              <Trophy className="w-10 h-10 text-emerald-500" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black uppercase tracking-tighter italic">
                Exam Complete!
              </h2>
              <p className="text-slate-500 font-medium">
                You've finished the assessment for this section.
              </p>
            </div>
            <div className="py-8 border-y border-slate-100 dark:border-slate-800">
              <div className="text-5xl font-black text-emerald-500">
                {score} / {questions.length}
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">
                Final Score
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-[1.02] transition-transform"
            >
              Back to Document
            </button>
          </div>
        </motion.div>
      </motion.div>
    </OverlayPortal>
  );
}

  return (
    <OverlayPortal>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
      >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 rounded-xl text-white">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">
                Knowledge Check
              </div>
              <div className="text-sm font-black uppercase tracking-tight">
                {exam.term}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Question {currentIdx + 1} of {questions.length}
              </div>
              <div className="h-1.5 w-32 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${((currentIdx + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>
            <h3 className="text-xl font-black leading-tight">
              {currentQuestion.question}
            </h3>
          </div>

          <div className="space-y-3">
            {(currentQuestion.type === "mcq" || currentQuestion.type === "true_false") &&
              currentQuestion.options?.map((opt, i) => {
                const isSelected = answers[currentQuestion.id] === opt;
                const isCorrect = opt === currentQuestion.correctAnswer;
                const feedbackActive = showFeedback[currentQuestion.id];

                let borderClass =
                  "border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-500/30";
                let bgClass = "";
                if (isSelected) {
                  borderClass =
                    "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10";
                }
                if (feedbackActive) {
                  if (isCorrect) {
                    borderClass =
                      "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20";
                  } else if (isSelected) {
                    borderClass =
                      "border-rose-500 bg-rose-50 dark:bg-rose-500/20";
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(opt)}
                    disabled={feedbackActive}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between group ${borderClass} ${bgClass}`}
                  >
                    <span
                      className={`font-bold ${isSelected ? "text-emerald-600 dark:text-emerald-400" : ""} ${feedbackActive && isCorrect ? "text-emerald-600 dark:text-emerald-400" : ""}`}
                    >
                      {opt}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500"
                          : "border-slate-200 dark:border-slate-700"
                      } ${feedbackActive && isCorrect ? "border-emerald-500 bg-emerald-500" : ""} ${feedbackActive && isSelected && !isCorrect ? "border-rose-500 bg-rose-500" : ""}`}
                    >
                      {isSelected && !feedbackActive && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                      {feedbackActive && isCorrect && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                      {feedbackActive && isSelected && !isCorrect && (
                        <X className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </button>
                );
              })}
          </div>

          {/* Feedback Explanation */}
          <AnimatePresence>
            {showFeedback[currentQuestion.id] && currentQuestion.explanation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm font-medium leading-relaxed"
              >
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
                  <p>{currentQuestion.explanation}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <button
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(currentIdx - 1)}
            className="px-6 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30"
          >
            <ChevronLeft className="w-3 h-3" />
            Previous
          </button>

          <div className="flex items-center gap-3">
            {!showFeedback[currentQuestion.id] && (
                <button
                  onClick={checkAnswer}
                  disabled={!answers[currentQuestion.id]}
                  className="px-8 py-3 border-2 border-emerald-500 text-emerald-500 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-30"
                >
                  Check Answer
                </button>
              )}

            {currentIdx === questions.length - 1 ? (
              <button
                onClick={() => setIsFinished(true)}
                className="px-8 py-3 bg-emerald-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform flex items-center gap-2"
              >
                Finish Exam
                <CheckCircle className="w-3 h-3" />
              </button>
            ) : (
              <button
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center gap-2 hover:scale-105 transition-transform"
              >
                Next Question
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  </OverlayPortal>
);
};

export const PdfAugmentedViewer = ({
  document,
  onBack,
  onSaveAugmentation,
}: {
  document: PdfAugmentedDocument;
  onBack: () => void;
  onSaveAugmentation?: (doc: PdfAugmentedDocument) => void;
}) => {
  const [pageLayout, setPageLayout] = useState<"single" | "continuous">(() => {
    const saved = localStorage.getItem("pdfAugmentPageLayout");
    return (saved as "single" | "continuous") || "continuous";
  });
  const [currentSinglePage, setCurrentSinglePage] = useState(1);
  const [numPages, setNumPages] = useState<number>(0);
  const [pdf, setPdf] = useState<any>(null);
  const [scale, setScale] = useState(1.0);
  const [containerWidth, setContainerWidth] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeGroup, setActiveGroup] = useState<{
    augmentations: PdfAugmentation[];
    currentIndex: number;
  } | null>(null);
  const [activeExam, setActiveExam] = useState<PdfAugmentation | null>(null);
  const [overlaySettings, setOverlaySettings] = useState<OverlaySettings>(() => {
    const saved = localStorage.getItem("pdfAugmentOverlaySettings");
    return saved ? JSON.parse(saved) : {
      showIcons: true,
      lineOpacity: 0.6,
      lineHeight: 2,
      readerMode: false,
      enableTools: true,
    };
  });

  useEffect(() => {
    localStorage.setItem("pdfAugmentPageLayout", pageLayout);
  }, [pageLayout]);

  useEffect(() => {
    localStorage.setItem("pdfAugmentOverlaySettings", JSON.stringify(overlaySettings));
  }, [overlaySettings]);
  const [readingState, setReadingState] = useState<{
    isPlaying: boolean;
    currentPage: number;
    itemIndex: number;
    textItems: any[];
  }>({
    isPlaying: false,
    currentPage: 1,
    itemIndex: -1,
    textItems: [],
  });
  const [showSettings, setShowSettings] = useState(false);
  const [isTeacherSpeaking, setIsTeacherSpeaking] = useState(false);
  const [teacherTab, setTeacherTab] = useState<
    "script" | "case" | "quiz" | "memory" | "visuals"
  >("script");
  const [showQuizAnswer, setShowQuizAnswer] = useState(false);
  const [isWarningRevealed, setIsWarningRevealed] = useState(false);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState(false);
  const [mechanismLevel, setMechanismLevel] = useState(1);

  // Custom Tools State
  const [toolMode, setToolMode] = useState<ToolMode>("none");
  const [penColor, setPenColor] = useState("#2563eb");
  const [penSize, setPenSize] = useState(3);
  const [highlightColor, setHighlightColor] = useState(
    "rgba(250, 204, 21, 0.4)",
  );
  const [drawings, setDrawings] = useState<DrawingPath[]>([]);
  const [highlights, setHighlights] = useState<HighlightInfo[]>([]);
  const [userNotes, setUserNotes] = useState<PdfAugmentation[]>([]);
  const [showDrawings, setShowDrawings] = useState(true);
  const [showHighlights, setShowHighlights] = useState(true);

  // Derive all augmentations
  const allAugmentations = useMemo(() => {
    return [...document.augmentations, ...userNotes];
  }, [document.augmentations, userNotes]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const readingStateRef = useRef(readingState);

  useEffect(() => {
    readingStateRef.current = readingState;
  }, [readingState]);

  useEffect(() => {
    // Auto-fit scale on mount and resize
    const updateScale = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth - 32;
        const viewportWidth = 600; // Base typical PDF width at scale 1
        if (w < viewportWidth) {
          setScale(Math.max(0.3, w / viewportWidth));
        } else if (w >= viewportWidth && w < 800) {
          setScale(1.0);
        }
      }
    };

    const timer = setTimeout(updateScale, 100);
    window.addEventListener("resize", updateScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  useEffect(() => {
    setTeacherTab("script");
    setShowQuizAnswer(false);
    setIsWarningRevealed(false);
    setIsFlashcardFlipped(false);
    setMechanismLevel(1);
    window.speechSynthesis.cancel();
    setIsTeacherSpeaking(false);
  }, [activeGroup?.currentIndex]);

  const stopReading = useCallback(() => {
    window.speechSynthesis.cancel();
    setReadingState((prev) => ({ ...prev, isPlaying: false }));
  }, []);

  const handleTeacherSpeak = useCallback(
    (text: string) => {
      window.speechSynthesis.cancel();
      if (isTeacherSpeaking) {
        setIsTeacherSpeaking(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.onstart = () => setIsTeacherSpeaking(true);
      utterance.onend = () => setIsTeacherSpeaking(false);
      utterance.onerror = () => setIsTeacherSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [isTeacherSpeaking],
  );

  const startReading = useCallback(
    async (pageIndex: number, itemIdx: number) => {
      if (!pdf) return;

      let items = readingStateRef.current.textItems;
      let currentPage = pageIndex;
      let currentItemIdx = itemIdx;

      try {
        if (
          items.length === 0 ||
          currentPage !== readingStateRef.current.currentPage
        ) {
          const page = await pdf.getPage(currentPage);
          const textContent = await page.getTextContent();
          const rawItems = textContent.items.filter(
            (item: any) => item.str.trim().length > 0,
          );

          // Group into lines for natural flow
          const sorted = [...rawItems].sort(
            (a, b) =>
              b.transform[5] - a.transform[5] ||
              a.transform[4] - b.transform[4],
          );
          const lines: any[] = [];
          let currentLine: any[] = [];
          let lastY = -1;
          sorted.forEach((item) => {
            if (lastY === -1 || Math.abs(item.transform[5] - lastY) < 5) {
              currentLine.push(item);
            } else {
              lines.push(currentLine);
              currentLine = [item];
            }
            lastY = item.transform[5];
          });
          if (currentLine.length > 0) lines.push(currentLine);

          items = lines
            .map((line) => {
              const rawStr = line.map((i) => i.str).join(" ");
              // Clean text for natural reading (skip hashtags, multiple dots, etc)
              const cleanedStr = rawStr
                .replace(/[#*_~]/g, "")
                .replace(/\.{2,}/g, " ")
                .replace(/\s+/g, " ")
                .trim();

              return {
                str: cleanedStr,
                originalStr: rawStr,
                transform: line[0].transform,
                width: line.reduce((acc, i) => acc + i.width, 0),
                height: Math.max(...line.map((i) => i.height)),
                items: line,
              };
            })
            .filter((l) => l.str.length > 0 && /[a-zA-Z0-9]/.test(l.str));
        }

        if (currentItemIdx >= items.length) {
          if (currentPage < numPages) {
            startReading(currentPage + 1, 0);
          } else {
            stopReading();
          }
          return;
        }

        window.speechSynthesis.cancel();
        const textToRead = items[currentItemIdx].str;
        const utterance = new SpeechSynthesisUtterance(textToRead);
        utteranceRef.current = utterance;

        utterance.onend = () => {
          const nextIdx = currentItemIdx + 1;
          if (nextIdx < items.length) {
            startReading(currentPage, nextIdx);
          } else if (currentPage < numPages) {
            startReading(currentPage + 1, 0);
          } else {
            stopReading();
          }
        };

        setReadingState({
          isPlaying: true,
          currentPage,
          itemIndex: currentItemIdx,
          textItems: items,
        });
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error("Reader Error:", err);
        stopReading();
      }
    },
    [pdf, numPages, stopReading],
  );

  const toggleReader = () => {
    if (readingState.isPlaying) {
      stopReading();
    } else {
      startReading(
        readingState.currentPage,
        Math.max(0, readingState.itemIndex),
      );
    }
  };

  const skipForward = () => {
    const nextIdx = readingState.itemIndex + 1;
    if (nextIdx < readingState.textItems.length) {
      startReading(readingState.currentPage, nextIdx);
    } else if (readingState.currentPage < numPages) {
      startReading(readingState.currentPage + 1, 0);
    }
  };

  const skipBackward = () => {
    const prevIdx = readingState.itemIndex - 1;
    if (prevIdx >= 0) {
      startReading(readingState.currentPage, prevIdx);
    } else if (readingState.currentPage > 1) {
      startReading(readingState.currentPage - 1, 0);
    }
  };

  const skipToNextPage = () => {
    if (readingState.currentPage < numPages) {
      startReading(readingState.currentPage + 1, 0);
    }
  };

  const skipToPrevPage = () => {
    if (readingState.currentPage > 1) {
      startReading(readingState.currentPage - 1, 0);
    }
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    let timeoutId: any = null;
    const updateWidth = () => {
      if (containerRef.current) {
        const padding = window.innerWidth < 640 ? 32 : 64;
        setContainerWidth(containerRef.current.offsetWidth - padding);
      }
    };

    const debouncedUpdate = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateWidth, 150);
    };

    updateWidth();
    window.addEventListener("resize", debouncedUpdate);
    return () => {
      window.removeEventListener("resize", debouncedUpdate);
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const loadPdf = async () => {
      const loadingTask = pdfjsLib.getDocument(document.pdfUrl);
      const pdfDoc = await loadingTask.promise;
      setPdf(pdfDoc);
      setNumPages(pdfDoc.numPages);
    };
    loadPdf();
  }, [document.pdfUrl]);

  useEffect(() => {
    const autoScale = async () => {
      if (pdf && containerWidth > 0) {
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1 });
        const fitScale = containerWidth / viewport.width;
        setScale(Math.min(fitScale, 1.5));
      }
    };
    autoScale();
  }, [pdf, containerWidth]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeGroup) return;
    const currentAug = activeGroup.augmentations[activeGroup.currentIndex];
    if (currentAug.type !== "photo") return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      document.augmentations = document.augmentations.map((aug) =>
        aug.term === currentAug.term && aug.type === "photo"
          ? { ...aug, localImage: dataUrl }
          : aug,
      );

      const newAugs = [...activeGroup.augmentations];
      newAugs[activeGroup.currentIndex] = {
        ...currentAug,
        localImage: dataUrl,
      };
      setActiveGroup({ ...activeGroup, augmentations: newAugs });
    };
    reader.readAsDataURL(file);
  };

  const downloadOfflineVersion = async () => {
    try {
      // Fetch the PDF and convert to base64
      const pdfResponse = await fetch(document.pdfUrl);
      const pdfBlob = await pdfResponse.blob();
      const pdfBase64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(pdfBlob);
      });

      // Convert any blob URLs in augmentations to base64 for offline use
      const processedAugmentations = await Promise.all(
        allAugmentations.map(async (aug) => {
          if (
            aug.type === "photo" &&
            aug.localImage &&
            aug.localImage.startsWith("blob:")
          ) {
            try {
              const res = await fetch(aug.localImage);
              const blob = await res.blob();
              const base64 = await new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
              });
              return { ...aug, localImage: base64 };
            } catch (e) {
              console.warn("Failed to convert local image to base64", e);
              return aug;
            }
          }
          return aug;
        }),
      );

      const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${document.name || "Document"} - Offline Augmented PDF</title>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs" type="module"></script>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <style>
        body { background: #f5f2ed; font-family: 'Montserrat', system-ui, -apple-system, sans-serif; margin: 0; padding: 0; color: #1a1a1a; }
        .pdf-container { display: flex; flex-direction: column; align-items: center; gap: 2rem; padding: 2rem 1rem; width: 100%; box-sizing: border-box; }
        .page-wrapper { position: relative; background: white; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border-radius: 12px; overflow: hidden; transform-origin: top center; transition: transform 0.2s; }
        .overlay { position: absolute; pointer-events: auto; cursor: pointer; }
        .overlay-line { position: absolute; bottom: 0; left: 0; right: 0; border-radius: 9999px; }
        .overlay-icon { position: absolute; top: -8px; right: -8px; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); transition: transform 0.2s; }
        .overlay:hover .overlay-icon { transform: scale(1.1); }
        .modal { display: none; position: fixed; inset: 0; z-index: 100; align-items: center; justify-content: center; padding: 1rem; background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(8px); opacity: 0; transition: opacity 0.3s; }
        .modal.active { display: flex; opacity: 1; }
        .modal-content { background: #fff; width: 100%; max-width: 32rem; border-radius: 24px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); transform: translateY(20px); transition: transform 0.3s; }
        .modal.active .modal-content { transform: translateY(0); }
        .exam-modal-content { background: #fff; width: 100%; max-width: 42rem; border-radius: 24px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); display: flex; flex-direction: column; max-height: 90vh; }
        canvas { display: block; width: 100%; height: auto; }
        .reader-controls { position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%); z-index: 70; background: white; border-radius: 9999px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1); border: 1px solid rgba(0,0,0,0.05); padding: 0.5rem; display: none; align-items: center; gap: 0.5rem; }
        .reader-controls.active { display: flex; }
        .highlight { position: absolute; background: rgba(16, 185, 129, 0.2); border: 2px solid rgb(16 185 129); border-radius: 4px; z-index: 10; pointer-events: none; transition: all 0.2s ease; }
        .serif { font-family: 'Cormorant Garamond', serif; }
        
        .markdown-body p { margin-bottom: 0.75em; }
        .markdown-body ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 0.75em; }
        .markdown-body ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 0.75em; }
        .markdown-body strong { font-weight: 700; }
        .markdown-body em { font-style: italic; }
        .markdown-body h1, .markdown-body h2, .markdown-body h3 { font-weight: 700; margin-top: 1em; margin-bottom: 0.5em; }
        
        /* Error state layer */
        #error-overlay { display: none; margin-top: 4rem; text-align: center; }
    </style>
</head>
<body>
    <div class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
        <div class="min-w-0 flex-1">
            <h1 class="text-sm tracking-[0.1em] uppercase font-bold text-slate-800 truncate w-full">${document.name || "Document"}</h1>
            <div class="text-[10px] font-bold text-amber-600 uppercase tracking-[0.15em] mt-1 flex items-center gap-2 truncate w-full">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0"></span> <span class="truncate">Offline Mode</span>
            </div>
        </div>
        <div class="flex items-center gap-4 shrink-0">
            <div class="flex items-center gap-3">
               <label class="hidden sm:block text-[10px] font-black uppercase tracking-tight text-slate-500">Single Page</label>
               <button id="layout-toggle-btn" onclick="window.togglePageLayout()" class="w-10 h-6 shrink-0 rounded-full transition-colors relative bg-slate-200">
                  <div class="absolute top-[2px] w-5 h-5 bg-white rounded-full transition-all left-[2px] shadow-sm"></div>
               </button>
            </div>
        </div>
    </div>

    <!-- Error message display if render fails -->
    <div id="error-overlay" class="p-8 max-w-md mx-auto">
      <div class="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 shadow-sm">
        <h3 class="font-bold uppercase tracking-widest text-xs mb-2">Render Error</h3>
        <p class="text-sm">We couldn't load the offline PDF viewer. Please ensure you are viewing this file in a modern browser.</p>
        <p id="error-details" class="text-xs opacity-70 mt-4 font-mono"></p>
      </div>
    </div>

    <div id="pdf-viewer" class="pdf-container">
       <div class="animate-pulse flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
          <div class="w-8 h-8 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin"></div>
          <p class="uppercase tracking-widest text-xs font-bold">Loading Document</p>
       </div>
    </div>

    <div id="reader-controls" class="reader-controls">
        <button onclick="window.skipToPrevPage()" title="Previous Page" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-lg">⏮</button>
        <button onclick="window.skipBackward()" title="Previous Sentence" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-lg">⏪</button>
        <button id="play-pause" onclick="window.toggleReader()" class="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform text-xl">▶</button>
        <button onclick="window.skipForward()" title="Next Sentence" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-lg">⏩</button>
        <button onclick="window.skipToNextPage()" title="Next Page" class="p-2 hover:bg-slate-100 rounded-full transition-colors text-lg">⏭</button>
        <div class="h-8 w-[1px] bg-slate-100 mx-2"></div>
        <div class="pr-6 pl-2">
            <div class="text-[8px] font-black uppercase tracking-widest text-slate-400">Reading Page</div>
            <div id="reader-page-info" class="text-xs font-black text-emerald-500">1 / 1</div>
        </div>
    </div>

    <!-- Single Page Fixed Paginator for Mobile & PC -->
    <div id="single-page-pagination" style="display: none;" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[65] flex items-center bg-white/95 backdrop-blur-md rounded-full shadow-2xl border border-slate-200 p-2 gap-2 sm:gap-4">
        <button id="btn-prev-page" onclick="window.prevSinglePage()" class="p-3 hover:bg-slate-100 rounded-full transition-colors font-black text-xs uppercase tracking-widest flex items-center gap-2">
           <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
           <span class="hidden sm:inline">Prev</span>
        </button>
        <div class="text-[11px] font-black px-2 text-slate-800 tracking-[0.1em]"><span id="single-page-info">1 / 1</span></div>
        <button id="btn-next-page" onclick="window.nextSinglePage()" class="p-3 hover:bg-slate-100 rounded-full transition-colors font-black text-xs uppercase tracking-widest flex items-center gap-2">
           <span class="hidden sm:inline">Next</span>
           <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
    </div>

    <div id="group-modal" class="modal" onclick="closeModal('group-modal')">
        <div class="modal-content flex flex-col max-h-[90vh]" onclick="event.stopPropagation()">
            <div class="p-6 sm:p-8 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
                <div id="group-type-label" class="text-[10px] font-bold uppercase tracking-[0.2em]">Technical Explanation</div>
                <button onclick="closeModal('group-modal')" class="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-800">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
            </div>
            <div class="p-6 sm:p-8 space-y-4 overflow-y-auto flex-1 bg-white">
                <h2 id="group-term" class="serif text-3xl font-light tracking-tight leading-tight text-slate-900"></h2>
                <div id="group-content-area" class="text-slate-600 text-[15px] leading-relaxed pb-8"></div>
            </div>
        </div>
    </div>

    <div id="exam-modal" class="modal" onclick="closeModal('exam-modal')">
        <div class="exam-modal-content" onclick="event.stopPropagation()">
            <div class="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                <div class="flex items-center gap-4">
                    <div class="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                    </div>
                    <div>
                        <div class="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">Knowledge Check</div>
                        <div id="exam-title" class="text-sm font-bold text-slate-800"></div>
                    </div>
                </div>
                <button onclick="closeModal('exam-modal')" class="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-800">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
            </div>
            <div id="exam-body" class="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30"></div>
            <div id="exam-footer" class="p-6 border-t border-slate-100 flex items-center justify-between bg-white"></div>
        </div>
    </div>

    <script type="module">
        import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs';
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';

        const pdfData = "${pdfBase64}";
        const augmentations = ${JSON.stringify(processedAugmentations)};
        const settings = ${JSON.stringify(overlaySettings)};

        let readingState = { isPlaying: false, currentPage: 1, itemIndex: -1, textItems: [] };
        let currentHighlightEl = null;
        let pdf = null;
        let wrappers = [];
        window.pageLayout = 'continuous';
        window.currentSinglePage = 1;

        const transform = (m1, m2) => [
            m1[0] * m2[0] + m1[2] * m2[1],
            m1[1] * m2[0] + m1[3] * m2[1],
            m1[0] * m2[2] + m1[2] * m2[3],
            m1[1] * m2[2] + m1[3] * m2[3],
            m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
            m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
        ];

        window.closeModal = (id) => document.getElementById(id).classList.remove('active');

        window.openAugmentation = (aug) => {
            document.getElementById('group-term').innerText = aug.term;
            const typeLabel = document.getElementById('group-type-label');
            const contentArea = document.getElementById('group-content-area');
            
            const typeInfo = {
                'explanation': { label: 'Technical Explanation', color: 'text-emerald-500' },
                'teacher': { label: 'Teacher Breakdown', color: 'text-amber-500' },
                'note': { label: 'Personal Note', color: 'text-teal-500' },
                'warning': { label: 'Red Flag / Clinical Trap', color: 'text-rose-500' },
                'flashcard': { label: 'Active Recall Flashcard', color: 'text-violet-500' },
                'lab': { label: 'Clinical Lab Value', color: 'text-sky-500' },
                'mechanism': { label: 'Mechanism Rabbit Hole', color: 'text-blue-600' },
                'root': { label: 'Etymology Slicer', color: 'text-fuchsia-500' },
                'photo': { label: 'Media Attachment', color: 'text-indigo-500' }
            };
            
            const info = typeInfo[aug.type] || { label: 'Augmentation', color: 'text-slate-500' };
            typeLabel.className = \`text-[10px] font-bold uppercase tracking-[0.2em] \${info.color}\`;
            typeLabel.innerText = info.label;
            
            let html = '';
            
            if (aug.type === 'photo') {
                const imgSrc = aug.localImage || '';
                html = \`
                    <div class="aspect-video bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center">
                        \${imgSrc ? \`<img src="\${imgSrc}" class="w-full h-full object-cover">\` : \`
                        <div class="text-center text-slate-400 text-xs font-bold uppercase tracking-widest flex flex-col items-center gap-2">
                           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                           No image attached
                        </div>
                        \`}
                    </div>
                \`;
            } else if (aug.type === 'teacher') {
                const mnemonics = Array.isArray(aug.teacherMnemonics) ? aug.teacherMnemonics : (typeof aug.teacherMnemonics === 'string' ? [aug.teacherMnemonics] : []);
                html = \`
                    <div class="space-y-4">
                        <div class="markdown-body">\${marked.parse(aug.teacherScript || aug.value || '')}</div>
                        \${aug.teacherClinicalCase ? \`<div class="p-4 bg-slate-50 border border-slate-200 rounded-xl mt-4"><h4 class="font-bold mb-2 uppercase text-[10px] tracking-widest text-slate-500">Clinical Case</h4><div class="markdown-body">\${marked.parse(aug.teacherClinicalCase)}</div></div>\` : ''}
                        \${mnemonics.length ? \`
                            <div class="mt-4"><h4 class="font-bold mb-2 uppercase text-[10px] tracking-widest text-amber-500">Mnemonics / Memory Hooks</h4>
                            <div class="flex flex-col gap-2">
                                \${mnemonics.map(m => \`<div class="p-3 bg-amber-50 rounded-lg text-amber-900 italic font-medium">"\${m}"</div>\`).join('')}
                            </div></div>
                        \` : ''}
                    </div>
                \`;
            } else if (aug.type === 'flashcard') {
                html = \`
                    <div class="p-8 bg-slate-100 rounded-2xl cursor-pointer text-center group transition-all hover:bg-slate-200" onclick="this.innerHTML = this.innerHTML.includes('Click to reveal') ? \${JSON.stringify('<div class=\\'text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4\\'>Answer</div><div class=\\'markdown-body text-lg\\'>' + marked.parse(aug.flashcardBack || '').replace(/\\n/g, '<br/>') + '</div>').replace(/"/g, '&quot;')} : \${JSON.stringify('<div class=\\'text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4\\'>Question</div><div class=\\'markdown-body text-lg\\'>' + marked.parse(aug.flashcardFront || '').replace(/\\n/g, '<br/>') + '</div><div class=\\'text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-8 flex items-center justify-center gap-2 group-hover:text-slate-500\\'><svg width=\\'16\\' height=\\'16\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'><path d=\\'m21 16-4 4-4-4\\'/><path d=\\'M17 20V4\\'/><path d=\\'m3 8 4-4 4 4\\'/><path d=\\'M7 4v16\\'/></svg> Click to flip</div>').replace(/"/g, '&quot;')}">
                        <div class="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Question</div>
                        <div class="markdown-body text-lg">\${marked.parse(aug.flashcardFront || '')}</div>
                        <div class="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center mt-8 gap-2 group-hover:text-slate-500">
                           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg> Click to flip
                        </div>
                    </div>
                \`;
            } else if (aug.type === 'lab') {
                html = \`
                    <div class="markdown-body">\${marked.parse(aug.value || '')}</div>
                    <div class="mt-6 grid grid-cols-2 gap-4">
                       <div class="p-4 bg-sky-50 rounded-xl"><div class="text-[10px] text-sky-600 font-bold uppercase tracking-widest mb-1">Normal Range</div><div class="font-medium">\${aug.labNormalRange || 'N/A'} \${aug.labUnit || ''}</div></div>
                       \${aug.labHypo ? \`<div class="p-4 bg-rose-50 rounded-xl"><div class="text-[10px] text-rose-600 font-bold uppercase tracking-widest mb-1">Low (Hypo)</div><div class="font-medium">\${aug.labHypo}</div></div>\` : ''}
                       \${aug.labHyper ? \`<div class="p-4 bg-rose-50 rounded-xl"><div class="text-[10px] text-rose-600 font-bold uppercase tracking-widest mb-1">High (Hyper)</div><div class="font-medium">\${aug.labHyper}</div></div>\` : ''}
                    </div>
                \`;
            } else if (aug.type === 'mechanism') {
                html = \`
                    <div class="p-5 bg-slate-50 border-l-4 border-blue-500 rounded-r-xl mb-4 shadow-sm">
                       <div class="font-black tracking-widest uppercase text-[10px] text-blue-500 mb-2">Level 1 (Fundamental)</div>
                       <div class="markdown-body">\${marked.parse(aug.mechanismLevels?.level1 || aug.value || '')}</div>
                    </div>
                    \${aug.mechanismLevels?.level2 ? \`
                    <div class="p-5 bg-slate-50 border-l-4 border-indigo-500 rounded-r-xl mb-4 shadow-sm">
                       <div class="font-black tracking-widest uppercase text-[10px] text-indigo-500 mb-2">Level 2 (Advanced)</div>
                       <div class="markdown-body">\${marked.parse(aug.mechanismLevels.level2)}</div>
                    </div>\` : ''}
                    \${aug.mechanismLevels?.level3 ? \`
                    <div class="p-5 bg-slate-50 border-l-4 border-purple-500 rounded-r-xl mb-4 shadow-sm">
                       <div class="font-black tracking-widest uppercase text-[10px] text-purple-500 mb-2">Level 3 (Expert)</div>
                       <div class="markdown-body">\${marked.parse(aug.mechanismLevels.level3)}</div>
                    </div>\` : ''}
                \`;
            } else if (aug.type === 'root') {
                html = \`
                    <div class="markdown-body mb-6">\${marked.parse(aug.value || '')}</div>
                    <div class="flex flex-wrap gap-2">
                        \${(aug.rootSlices || []).map(s => \`
                            <div class="px-4 py-2 \${s.color || 'bg-slate-100'} rounded-lg text-sm border shadow-sm">
                                <span class="font-bold">\${s.prefix}</span> <span class="opacity-50 mx-1">=</span> \${s.meaning}
                            </div>
                        \`).join('')}
                    </div>
                \`;
            } else {
                html = \`<div class="markdown-body">\${marked.parse(aug.value || '')}</div>\`;
            }
            
            contentArea.innerHTML = html;
            document.getElementById('group-modal').classList.add('active');
        };

        window.toggleReader = () => {
            if (readingState.isPlaying) window.stopReading();
            else window.startReading(readingState.currentPage, Math.max(0, readingState.itemIndex));
        };

        window.stopReading = () => {
            window.speechSynthesis.cancel();
            readingState.isPlaying = false;
            document.getElementById('play-pause').innerText = '▶';
            if (currentHighlightEl) currentHighlightEl.remove();
        };

        window.startReading = async (pageIdx, itemIdx) => {
            if (pageIdx > pdf.numPages) {
                window.stopReading();
                return;
            }

            if (readingState.currentPage !== pageIdx || readingState.textItems.length === 0) {
                const page = await pdf.getPage(pageIdx);
                const textContent = await page.getTextContent();
                const rawItems = textContent.items.filter(it => it.str.trim().length > 0);
                
                // Group into lines for natural flow
                const sorted = [...rawItems].sort((a, b) => b.transform[5] - a.transform[5] || a.transform[4] - b.transform[4]);
                const lines = [];
                let currentLine = [];
                let lastY = -1;
                sorted.forEach(item => {
                    if (lastY === -1 || Math.abs(item.transform[5] - lastY) < 5) {
                        currentLine.push(item);
                    } else {
                        lines.push(currentLine);
                        currentLine = [item];
                    }
                    lastY = item.transform[5];
                });
                if (currentLine.length > 0) lines.push(currentLine);
                
                readingState.textItems = lines.map(line => {
                    const rawStr = line.map(i => i.str).join(' ');
                    const cleanedStr = rawStr
                        .replace(/[#*_~]/g, '')
                        .replace(/\.{2,}/g, ' ')
                        .replace(/\s+/g, ' ')
                        .trim();
                        
                    return {
                        str: cleanedStr,
                        transform: line[0].transform,
                        width: line.reduce((acc, i) => acc + i.width, 0),
                        height: Math.max(...line.map(i => i.height))
                    };
                }).filter(l => l.str.length > 0 && /[a-zA-Z0-9]/.test(l.str));
                
                readingState.currentPage = pageIdx;
            }

            if (itemIdx < 0) {
                if (pageIdx > 1) window.startReading(pageIdx - 1, 0);
                else window.stopReading();
                return;
            }

            if (itemIdx >= readingState.textItems.length) {
                window.startReading(pageIdx + 1, 0);
                return;
            }

            window.speechSynthesis.cancel();
            readingState.isPlaying = true;
            readingState.itemIndex = itemIdx;
            document.getElementById('play-pause').innerText = '⏸';
            document.getElementById('reader-page-info').innerText = \`\${pageIdx} / \${pdf.numPages}\`;

            const item = readingState.textItems[itemIdx];
            const utterance = new SpeechSynthesisUtterance(item.str);
            utterance.onend = () => window.startReading(pageIdx, itemIdx + 1);
            
            const wrapper = wrappers[pageIdx - 1].wrapper;
            const page = await pdf.getPage(pageIdx);
            const viewport = page.getViewport({ scale: 1 }); // Use scale 1 for coordinate mapping
            const tx = transform(viewport.transform, item.transform);
            
            if (currentHighlightEl) currentHighlightEl.remove();
            currentHighlightEl = document.createElement('div');
            currentHighlightEl.className = 'highlight';
            currentHighlightEl.style.left = tx[4] + 'px';
            currentHighlightEl.style.top = (tx[5] - item.height + 2) + 'px';
            currentHighlightEl.style.width = item.width + 'px';
            currentHighlightEl.style.height = item.height + 'px';
            wrapper.appendChild(currentHighlightEl);
            
            wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
            window.speechSynthesis.speak(utterance);
        };

        window.skipForward = () => window.startReading(readingState.currentPage, readingState.itemIndex + 1);
        window.skipBackward = () => window.startReading(readingState.currentPage, readingState.itemIndex - 1);
        window.skipToNextPage = () => window.startReading(readingState.currentPage + 1, 0);
        window.skipToPrevPage = () => window.startReading(readingState.currentPage - 1, 0);

        let currentExam = null;
        let examAnswers = {};
        let examFeedback = {};
        let examIdx = 0;

        window.openExam = (aug) => {
            currentExam = aug;
            examAnswers = {};
            examFeedback = {};
            examIdx = 0;
            document.getElementById('exam-title').innerText = aug.term;
            renderExamQuestion();
            document.getElementById('exam-modal').classList.add('active');
        };

        function renderExamQuestion() {
            const body = document.getElementById('exam-body');
            const footer = document.getElementById('exam-footer');
            const q = currentExam.questions[examIdx];
            const feedbackActive = examFeedback[q.id];
            
            body.innerHTML = \`
                <div class="space-y-4">
                    <div class="flex items-center justify-between">
                        <div class="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">Question \${examIdx + 1} of \${currentExam.questions.length}</div>
                        <div class="h-1.5 w-32 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full bg-amber-500 rounded-full transition-all duration-300" style="width: \${((examIdx + 1) / currentExam.questions.length) * 100}%"></div>
                        </div>
                    </div>
                    <h3 class="serif text-2xl font-light leading-tight text-slate-900">\${q.question}</h3>
                </div>
                <div id="question-options" class="space-y-3"></div>
            \`;

            const optionsContainer = document.getElementById('question-options');
            if (q.type === 'mcq') {
                q.options.forEach(opt => {
                    const isSelected = examAnswers[q.id] === opt;
                    const isCorrect = opt === q.correctAnswer;
                    
                    let borderClass = 'border-slate-200 hover:border-amber-300 bg-white';
                    if (isSelected) borderClass = 'border-amber-500 bg-amber-50/50';
                    if (feedbackActive) {
                        if (isCorrect) borderClass = 'border-emerald-500 bg-emerald-50/50';
                        else if (isSelected) borderClass = 'border-rose-500 bg-rose-50/50';
                    }

                    const btn = document.createElement('button');
                    btn.className = \`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between group \${borderClass}\`;
                    btn.disabled = feedbackActive;
                    btn.innerHTML = \`
                        <span class="text-[15px] \${isSelected || (feedbackActive && isCorrect) ? 'font-medium text-slate-900' : 'text-slate-600'}">\${opt}</span>
                        <div class="w-5 h-5 rounded-full border flex items-center justify-center \${isSelected ? 'border-amber-500 bg-amber-500' : 'border-slate-200'} \${feedbackActive && isCorrect ? 'border-emerald-500 bg-emerald-500' : ''} \${feedbackActive && isSelected && !isCorrect ? 'border-rose-500 bg-rose-500' : ''} text-white font-bold text-[10px]">
                            \${feedbackActive && isCorrect ? '✓' : (feedbackActive && isSelected && !isCorrect ? '✕' : '')}
                        </div>
                    \`;
                    btn.onclick = () => {
                        examAnswers[q.id] = opt;
                        renderExamQuestion();
                    };
                    optionsContainer.appendChild(btn);
                });
            } else if (q.type === 'essay') {
                const area = document.createElement('textarea');
                area.className = 'w-full h-40 p-5 rounded-xl border border-slate-200 bg-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all text-[15px] resize-none';
                area.placeholder = 'Type your answer here...';
                area.value = examAnswers[q.id] || '';
                area.disabled = !!feedbackActive;
                area.oninput = (e) => examAnswers[q.id] = e.target.value;
                optionsContainer.appendChild(area);
            } else if (q.type === 'matching') {
                q.matchingPairs.forEach(pair => {
                    const currentAns = examAnswers[q.id]?.[pair.term];
                    const isCorrect = currentAns === pair.definition;
                    const div = document.createElement('div');
                    div.className = 'flex flex-col gap-2 relative';
                    div.innerHTML = \`
                        <div class="p-4 rounded-xl border flex items-center justify-between text-[15px] \${feedbackActive ? (isCorrect ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800') : 'bg-white border-slate-200'}">
                           <span class="font-medium">\${pair.term}</span>
                           \${feedbackActive ? (isCorrect ? '<span class="text-emerald-500 font-bold text-xs">✓ Correct</span>' : '<span class="text-rose-500 font-bold text-xs">✕ Incorrect</span>') : ''}
                        </div>
                        <select class="p-4 rounded-xl border outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-[14px] bg-white \${feedbackActive ? (isCorrect ? 'border-emerald-200' : 'border-rose-200') : 'border-slate-200'}" \${feedbackActive ? 'disabled' : ''}>
                            <option value="">Select match...</option>
                            \${q.matchingPairs.map(p => \`<option value="\${p.definition.replace(/"/g, '&quot;')}" \${currentAns === p.definition ? 'selected' : ''}>\${p.definition}</option>\`).join('')}
                            \${(q.matchingDistractors || []).map(d => \`<option value="\${d.replace(/"/g, '&quot;')}" \${currentAns === d ? 'selected' : ''}>\${d}</option>\`).join('')}
                        </select>
                    \`;
                    div.querySelector('select').onchange = (e) => {
                        if (!examAnswers[q.id]) examAnswers[q.id] = {};
                        examAnswers[q.id][pair.term] = e.target.value;
                    };
                    optionsContainer.appendChild(div);
                });
            }

            footer.innerHTML = \`
                <div class="flex items-center justify-between w-full">
                    <button onclick="window.prevQuestion()" \${examIdx === 0 ? 'disabled' : ''} class="px-5 py-2.5 rounded-full font-bold uppercase tracking-[0.1em] text-[10px] flex items-center gap-2 hover:bg-slate-50 transition-colors disabled:opacity-30 border border-transparent disabled:hover:bg-transparent">
                        ← Previous
                    </button>
                    <div class="flex items-center gap-3">
                        \${!feedbackActive && q.type !== 'essay' ? \`<button onclick="window.checkExamAnswer()" \${!examAnswers[q.id] ? 'disabled' : ''} class="px-6 py-2.5 border border-amber-500 text-amber-600 rounded-full font-bold uppercase tracking-[0.1em] text-[10px] hover:bg-amber-50 transition-colors disabled:opacity-30 disabled:hover:bg-transparent">Check Answer</button>\` : ''}
                        \${examIdx === currentExam.questions.length - 1 
                            ? \`<button onclick="window.finishExam()" class="px-6 py-2.5 bg-slate-900 text-white rounded-full font-bold uppercase tracking-[0.1em] text-[10px] shadow-sm hover:bg-slate-800 transition-colors flex items-center gap-2">Finish Exam ✓</button>\`
                            : \`<button onclick="window.nextQuestion()" class="px-6 py-2.5 bg-slate-900 text-white rounded-full font-bold uppercase tracking-[0.1em] text-[10px] flex items-center gap-2 hover:bg-slate-800 transition-colors">Next Question →</button>\`
                        }
                    </div>
                </div>
            \`;
        }

        window.checkExamAnswer = () => {
            const q = currentExam.questions[examIdx];
            examFeedback[q.id] = true;
            renderExamQuestion();
        };

        const applyLayout = () => {
            const paginator = document.getElementById('single-page-pagination');
            if (window.pageLayout === 'single') {
                paginator.style.display = 'flex';
                document.getElementById('single-page-info').innerText = \`\${window.currentSinglePage} / \${pdf.numPages}\`;
                wrappers.forEach((item, index) => {
                    item.wrapper.style.display = (index + 1 === window.currentSinglePage) ? 'block' : 'none';
                });
            } else {
                paginator.style.display = 'none';
                wrappers.forEach(item => item.wrapper.style.display = 'block');
            }
            // Trigger resize to update scaling for newly displayed elements
            window.dispatchEvent(new Event('resize'));
        };

        window.togglePageLayout = () => {
            window.pageLayout = window.pageLayout === 'continuous' ? 'single' : 'continuous';
            const btn = document.getElementById('layout-toggle-btn');
            const thumb = btn.querySelector('div');
            
            if (window.pageLayout === 'single') {
                btn.className = 'w-10 h-6 rounded-full transition-colors relative bg-amber-500';
                thumb.className = 'absolute top-[2px] w-5 h-5 bg-white rounded-full transition-all left-[22px] shadow-sm';
            } else {
                btn.className = 'w-10 h-6 rounded-full transition-colors relative bg-slate-200';
                thumb.className = 'absolute top-[2px] w-5 h-5 bg-white rounded-full transition-all left-[2px] shadow-sm';
            }
            if (pdf && pdf.numPages > 0) {
                 applyLayout();
            }
        };

        window.prevSinglePage = () => {
             if (window.currentSinglePage > 1) {
                 window.currentSinglePage--;
                 applyLayout();
             }
        };

        window.nextSinglePage = () => {
             if (pdf && window.currentSinglePage < pdf.numPages) {
                 window.currentSinglePage++;
                 applyLayout();
             }
        };

        window.nextQuestion = () => { examIdx++; renderExamQuestion(); };
        window.prevQuestion = () => { examIdx--; renderExamQuestion(); };
        window.finishExam = () => {
            let score = 0;
            currentExam.questions.forEach(q => {
                const ans = examAnswers[q.id];
                if (q.type === 'mcq' && ans === q.correctAnswer) score++;
                else if (q.type === 'matching') {
                    const isCorrect = q.matchingPairs.every(p => ans?.[p.term] === p.definition);
                    if (isCorrect) score++;
                }
            });

            const body = document.getElementById('exam-body');
            const footer = document.getElementById('exam-footer');
            body.innerHTML = \`
                <div class="p-8 text-center space-y-6">
                    <div class="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                    </div>
                    <div class="space-y-2">
                        <h2 class="serif text-3xl font-light">Exam Complete!</h2>
                        <p class="text-slate-500 text-[15px]">You've finished the assessment for this section.</p>
                    </div>
                    <div class="py-8 border-y border-slate-100">
                        <div class="text-5xl font-light text-slate-900">\${score} <span class="text-2xl text-slate-400">/ \${currentExam.questions.length}</span></div>
                        <div class="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 mt-3">Final Score</div>
                    </div>
                </div>
            \`;
            footer.innerHTML = \`<button onclick="closeModal('exam-modal')" class="w-full py-4 bg-slate-900 text-white rounded-full font-bold uppercase tracking-[0.1em] text-[11px] hover:bg-slate-800 transition-colors">Back to Document</button>\`;
        };

        async function init() {
            try {
                const loadingTask = pdfjsLib.getDocument(pdfData);
                pdf = await loadingTask.promise;
                const viewer = document.getElementById('pdf-viewer');
                
                if (settings.readerMode) {
                    document.getElementById('reader-controls').classList.add('active');
                    document.getElementById('reader-page-info').innerText = \`1 / \${pdf.numPages}\`;
                }

                const updateScaling = () => {
                    const containerWidth = viewer.clientWidth - 32;
                    wrappers.forEach(item => {
                        const { wrapper, originalWidth, originalHeight } = item;
                        const scale = containerWidth / originalWidth;
                        const finalScale = Math.min(scale, 1.5);
                        
                        wrapper.style.transform = \`scale(\${finalScale})\`;
                        wrapper.style.marginBottom = \`\${(originalHeight * (finalScale - 1)) + 32}px\`;
                    });
                };

                const renderPages = async () => {
                    viewer.innerHTML = '';
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const viewport = page.getViewport({ scale: 2 });
                        const originalWidth = viewport.width / 2;
                        const originalHeight = viewport.height / 2;
                        
                        const wrapper = document.createElement('div');
                        wrapper.className = 'page-wrapper';
                        wrapper.style.width = originalWidth + 'px';
                        wrapper.style.height = originalHeight + 'px';

                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        wrapper.appendChild(canvas);

                        // Render in background
                        await page.render({ canvasContext: context, viewport: viewport }).promise;

                        const textContent = await page.getTextContent();
                        
                        const augOccurrenceCounts = new Map();

                        textContent.items.forEach(item => {
                            augmentations.forEach(aug => {
                                if (aug.page !== undefined && aug.page !== i) return;
                                const term = aug.term.toLowerCase();
                                const str = item.str.toLowerCase();
                                let startIndex = 0;

                                while ((startIndex = str.indexOf(term, startIndex)) !== -1) {
                                    const currentCount = (augOccurrenceCounts.get(aug) || 0) + 1;
                                    augOccurrenceCounts.set(aug, currentCount);

                                    if (aug.occurrenceIndex && aug.occurrenceIndex !== currentCount) {
                                        startIndex += term.length;
                                        continue;
                                    }

                                    const tx = item.transform;
                                    const charWidth = item.width / item.str.length;
                                    const leftOffset = startIndex * charWidth;
                                    const termWidth = aug.term.length * charWidth;

                                    if (aug.type === 'exam') {
                                        startIndex += term.length;
                                        continue;
                                    }

                                    const isStatic = aug.type === 'highlight' || aug.type === 'underline';
                                    const overlay = document.createElement('div');
                                    overlay.className = isStatic ? 'overlay pointer-events-none' : 'overlay cursor-pointer';
                                    overlay.style.left = (tx[4] + leftOffset) + 'px';
                                    overlay.style.top = (page.view[3] - tx[5] - item.height + 2) + 'px';
                                    overlay.style.width = termWidth + 'px';
                                    overlay.style.height = item.height + 'px';
                                    overlay.style.zIndex = isStatic ? '10' : '20';

                                    if (aug.type === 'highlight') {
                                        overlay.style.backgroundColor = aug.color || 'rgb(253 224 71 / 0.4)';
                                        overlay.style.mixBlendMode = 'multiply';
                                    } else if (aug.type === 'underline') {
                                        overlay.style.borderBottom = \`3px solid \${aug.color || '#a8a29e'}\`;
                                    } else {
                                        const typeColors = {
                                            'explanation': 'rgb(16 185 129)',
                                            'teacher': 'rgb(245 158 11)',
                                            'note': 'rgb(20 184 166)',
                                            'warning': 'rgb(244 63 94)',
                                            'flashcard': 'rgb(139 92 246)',
                                            'lab': 'rgb(14 165 233)',
                                            'mechanism': 'rgb(37 99 235)',
                                            'root': 'rgb(217 70 239)',
                                            'photo': 'rgb(99 102 241)',
                                            'exam': 'rgb(245 158 11)'
                                        };
                                        const augColor = typeColors[aug.type] || 'rgb(99 102 241)';

                                        const line = document.createElement('div');
                                        line.className = 'overlay-line';
                                        line.style.height = (settings.lineHeight || 2) + 'px';
                                        line.style.background = augColor;
                                        line.style.opacity = settings.lineOpacity || 0.4;
                                        overlay.appendChild(line);

                                        if (settings.showIcons !== false) {
                                            const icon = document.createElement('div');
                                            icon.className = 'overlay-icon';
                                            icon.style.background = augColor;
                                            
                                            let svgIcon = '';
                                            if (aug.type === 'explanation') svgIcon = '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
                                            else if (aug.type === 'teacher') svgIcon = '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>';
                                            else if (aug.type === 'note') svgIcon = '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>';
                                            else if (aug.type === 'warning') svgIcon = '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>';
                                            else if (aug.type === 'flashcard') svgIcon = '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>';
                                            else if (aug.type === 'lab') svgIcon = '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>';
                                            else if (aug.type === 'mechanism') svgIcon = '<path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>';
                                            else if (aug.type === 'root') svgIcon = '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>';
                                            else svgIcon = '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>';
                                            
                                            icon.innerHTML = \`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\${svgIcon}</svg>\`;
                                            overlay.appendChild(icon);
                                        }

                                        overlay.onclick = () => window.openAugmentation(aug);
                                    }
                                    wrapper.appendChild(overlay);

                                    startIndex += term.length;
                                }
                            });
                        });

                        // Add Exam Button if present
                        const pageExam = augmentations.find(aug => aug.type === 'exam' && aug.page === i);
                        if (pageExam) {
                            const examBtn = document.createElement('button');
                            examBtn.className = 'absolute top-4 right-4 z-20 bg-amber-500 text-white px-4 py-2 rounded-full font-bold uppercase tracking-[0.1em] text-[10px] shadow-lg shadow-amber-500/20 transition-transform hover:scale-105 flex items-center gap-2 pointer-events-auto';
                            examBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg> Take Exam';
                            examBtn.onclick = () => window.openExam(pageExam);
                            wrapper.appendChild(examBtn);
                        }

                        viewer.appendChild(wrapper);
                        wrappers.push({ wrapper, originalWidth, originalHeight });
                    }
                    applyLayout();
                    updateScaling();
                };

                window.addEventListener('resize', updateScaling);
                await renderPages();
            } catch (err) {
                console.error("PDF Init Error:", err);
                document.getElementById('pdf-viewer').style.display = 'none';
                document.getElementById('error-overlay').style.display = 'block';
                document.getElementById('error-details').innerText = String(err.message || err);
            }
        }

        window.closeModal = (id) => document.getElementById(id).classList.remove('active');
        init();
    </script>
</body>
</html>`;

      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = window.document.createElement("a");
      a.href = url;
      a.download = `${document.name}_offline.html`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download offline version:", err);
      alert("Failed to generate offline version. Please try again.");
    }
  };

  return (
    <div className="min-h-[100dvh] min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-[100] bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <button
            onClick={onBack}
            className="p-2 shrink-0 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-black uppercase tracking-tight truncate w-full">
              {document.name}
            </h1>
            <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest truncate w-full">
              Augmented Mode Active
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="relative z-[110]">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl transition-all ${showSettings ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}
            >
              <Settings className="w-5 h-5" />
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="fixed right-4 left-4 sm:absolute sm:left-auto sm:right-0 mt-4 sm:w-72 bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 p-6 space-y-6 z-[110]"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Visual Settings
                      </div>
                      <button
                        onClick={() => setShowSettings(false)}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-tight">
                          Single Page Mode
                        </label>
                        <button
                          onClick={() => {
                            setPageLayout((s) =>
                              s === "single" ? "continuous" : "single",
                            );
                            setCurrentSinglePage(1);
                          }}
                          className={`w-10 h-6 rounded-full transition-colors relative ${pageLayout === "single" ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`}
                        >
                          <div
                            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${pageLayout === "single" ? "left-5" : "left-1"}`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-tight">
                          Enable Tools
                        </label>
                        <button
                          onClick={() => {
                            setOverlaySettings((s) => ({
                              ...s,
                              enableTools: !s.enableTools,
                            }));
                            if (overlaySettings.enableTools)
                              setToolMode("none");
                          }}
                          className={`w-10 h-6 rounded-full transition-colors relative ${overlaySettings.enableTools ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`}
                        >
                          <div
                            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${overlaySettings.enableTools ? "left-5" : "left-1"}`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-tight">
                          Reader Mode
                        </label>
                        <button
                          onClick={() => {
                            const newValue = !overlaySettings.readerMode;
                            setOverlaySettings((s) => ({
                              ...s,
                              readerMode: newValue,
                            }));
                            if (!newValue) stopReading();
                          }}
                          className={`w-10 h-6 rounded-full transition-colors relative ${overlaySettings.readerMode ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`}
                        >
                          <div
                            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${overlaySettings.readerMode ? "left-5" : "left-1"}`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-tight">
                          Show Icons
                        </label>
                        <button
                          onClick={() =>
                            setOverlaySettings((s) => ({
                              ...s,
                              showIcons: !s.showIcons,
                            }))
                          }
                          className={`w-10 h-6 rounded-full transition-colors relative ${overlaySettings.showIcons ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-800"}`}
                        >
                          <div
                            className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${overlaySettings.showIcons ? "left-5" : "left-1"}`}
                          />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase tracking-tight">
                            Line Opacity
                          </label>
                          <span className="text-[10px] font-mono text-slate-400">
                            {Math.round(overlaySettings.lineOpacity * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.1"
                          value={overlaySettings.lineOpacity}
                          onChange={(e) =>
                            setOverlaySettings((s) => ({
                              ...s,
                              lineOpacity: parseFloat(e.target.value),
                            }))
                          }
                          className="w-full accent-emerald-500"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase tracking-tight">
                            Line Height
                          </label>
                          <span className="text-[10px] font-mono text-slate-400">
                            {overlaySettings.lineHeight}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="6"
                          step="1"
                          value={overlaySettings.lineHeight}
                          onChange={(e) =>
                            setOverlaySettings((s) => ({
                              ...s,
                              lineHeight: parseInt(e.target.value),
                            }))
                          }
                          className="w-full accent-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <button
                      onClick={() => onSaveAugmentation && onSaveAugmentation(document)}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg shadow-emerald-500/20 hover:scale-105 transition-all"
                    >
                      <Save className="w-4 h-4" /> Save Augmentation
                    </button>
                    <button
                      onClick={downloadOfflineVersion}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl hover:scale-105 transition-transform shadow-lg"
                    >
                      <DownloadCloud className="w-4 h-4" /> Download Offline
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
              className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all shadow-sm"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <span className="px-4 text-xs font-black w-16 text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(3, s + 0.1))}
              className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all shadow-sm"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {overlaySettings.readerMode && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[70] bg-white dark:bg-slate-900 rounded-full shadow-2xl border border-slate-100 dark:border-slate-800 p-2 flex items-center gap-1 sm:gap-2">
          <button
            onClick={skipToPrevPage}
            title="Previous Page"
            className="p-2 sm:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <ChevronFirst className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={skipBackward}
            title="Previous Sentence"
            className="p-2 sm:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={toggleReader}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform"
          >
            {readingState.isPlaying ? (
              <Pause className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-1" />
            )}
          </button>
          <button
            onClick={skipForward}
            title="Next Sentence"
            className="p-2 sm:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={skipToNextPage}
            title="Next Page"
            className="p-2 sm:p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <ChevronLast className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div className="h-8 w-[1px] bg-slate-100 dark:bg-slate-800 mx-1 sm:mx-2" />
          <div className="pr-4 sm:pr-6 pl-1 sm:pl-2">
            <div className="text-[8px] font-black uppercase tracking-widest text-slate-400">
              Reading Page
            </div>
            <div className="text-[10px] sm:text-xs font-black text-emerald-500">
              {readingState.currentPage} / {numPages}
            </div>
          </div>
        </div>
      )}

      {/* Annotation Toolbar Area */}
      {overlaySettings.enableTools !== false && (
        <div className="fixed sm:absolute bottom-24 sm:top-24 sm:bottom-auto right-4 z-50 flex gap-4 pointer-events-auto">
          {/* Sub-tools for active mode */}
          <AnimatePresence>
            {toolMode === "pen" && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-slate-900 shadow-2xl p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col gap-3"
              >
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                  Pen
                </div>
                <div className="flex flex-col gap-2">
                  {["#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#000000"].map(
                    (c) => (
                      <button
                        key={c}
                        onClick={() => setPenColor(c)}
                        className={`w-6 h-6 rounded-full border-2 ${penColor === c ? "border-indigo-400 scale-110" : "border-transparent"} transition-transform`}
                        style={{ backgroundColor: c }}
                      />
                    ),
                  )}
                </div>
                <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-800" />
                <div className="flex flex-col items-center gap-2">
                  {[2, 4, 6].map((s) => (
                    <button
                      key={s}
                      onClick={() => setPenSize(s)}
                      className={`w-6 h-6 flex items-center justify-center rounded-full transition-colors ${penSize === s ? "bg-slate-200 dark:bg-slate-700" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}
                    >
                      <div
                        className="bg-slate-700 dark:bg-slate-300 rounded-full"
                        style={{ width: s * 1.5, height: s * 1.5 }}
                      />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {toolMode === "highlight" && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-slate-900 shadow-2xl p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col gap-3"
              >
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                  Highlight
                </div>
                <div className="flex flex-col gap-2">
                  {[
                    {
                      id: "yellow",
                      val: "rgba(250, 204, 21, 0.4)",
                      bg: "#fef08a",
                    },
                    {
                      id: "green",
                      val: "rgba(74, 222, 128, 0.4)",
                      bg: "#bbf7d0",
                    },
                    {
                      id: "blue",
                      val: "rgba(96, 165, 250, 0.4)",
                      bg: "#bfdbfe",
                    },
                    {
                      id: "pink",
                      val: "rgba(244, 114, 182, 0.4)",
                      bg: "#fbcfe8",
                    },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setHighlightColor(c.val)}
                      className={`w-6 h-6 rounded-full border-2 ${highlightColor === c.val ? "border-amber-400 scale-110" : "border-transparent"} transition-transform`}
                      style={{ backgroundColor: c.bg }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Toolbar */}
          <div className="flex flex-col gap-2 bg-white dark:bg-slate-900 shadow-2xl p-2 rounded-2xl border border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setToolMode(toolMode === "pen" ? "none" : "pen")}
              className={`p-3 rounded-xl transition-all ${toolMode === "pen" ? "bg-indigo-100 text-indigo-600" : "hover:bg-slate-100 text-slate-400"}`}
              title="Pen Tool"
            >
              <div className="w-5 h-5 flex items-center justify-center font-bold">
                ✎
              </div>
            </button>
            <button
              onClick={() =>
                setToolMode(toolMode === "highlight" ? "none" : "highlight")
              }
              className={`p-3 rounded-xl transition-all ${toolMode === "highlight" ? "bg-amber-100 text-amber-600" : "hover:bg-slate-100 text-slate-400"}`}
              title="Highlight Tool"
            >
              <div className="w-5 h-5 bg-amber-200 rounded-sm" />
            </button>
            <button
              onClick={() => setToolMode(toolMode === "note" ? "none" : "note")}
              className={`p-3 rounded-xl transition-all ${toolMode === "note" ? "bg-emerald-100 text-emerald-600" : "hover:bg-slate-100 text-slate-400"}`}
              title="Add Note Tool"
            >
              <FileText className="w-5 h-5" />
            </button>
            <button
              onClick={() =>
                setToolMode(toolMode === "eraser" ? "none" : "eraser")
              }
              className={`p-3 rounded-xl transition-all ${toolMode === "eraser" ? "bg-rose-100 text-rose-600" : "hover:bg-slate-100 text-slate-400"}`}
              title="Eraser Tool"
            >
              <div className="w-5 h-5 flex items-center justify-center font-bold">
                ⌫
              </div>
            </button>

            <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-800 my-1" />

            <button
              onClick={() => setShowDrawings(!showDrawings)}
              className={`p-3 rounded-xl transition-all ${showDrawings ? "text-indigo-600" : "text-slate-300"}`}
              title="Toggle Drawings"
            >
              {showDrawings ? (
                <Eye className="w-5 h-5" />
              ) : (
                <EyeOff className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={() => setShowHighlights(!showHighlights)}
              className={`p-3 rounded-xl transition-all ${showHighlights ? "text-amber-600" : "text-slate-300"}`}
              title="Toggle Highlights"
            >
              {showHighlights ? (
                <Zap className="w-5 h-5" />
              ) : (
                <EyeOff className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className="p-4 sm:p-8 flex flex-col items-center gap-8 overflow-x-hidden"
      >
        {Array.from({ length: numPages }, (_, i) => {
          if (pageLayout === "single" && currentSinglePage !== i + 1)
            return null;
          return (
            <div
              key={i}
              className="w-full flex justify-center overflow-x-auto custom-scrollbar pb-4 min-h-[400px]"
            >
              <PdfPageWithOverlays
                pdf={pdf}
                pageNumber={i + 1}
                scale={scale}
                augmentations={allAugmentations}
                settings={overlaySettings}
                readingState={readingState}
                onOpenGroup={(augs) =>
                  setActiveGroup({ augmentations: augs, currentIndex: 0 })
                }
                onExam={(exam) => setActiveExam(exam)}
                toolMode={toolMode}
                drawings={drawings}
                highlights={highlights}
                showDrawings={showDrawings}
                showHighlights={showHighlights}
                penColor={penColor}
                penSize={penSize}
                highlightColor={highlightColor}
                onDrawComplete={(path) =>
                  setDrawings((prev) => [...prev, path])
                }
                onEraser={(pathId) =>
                  setDrawings((prev) => prev.filter((d) => d.id !== pathId))
                }
                onHighlight={(hl) => setHighlights((prev) => [...prev, hl])}
                onEraseHighlight={(hlId) =>
                  setHighlights((prev) => prev.filter((h) => h.id !== hlId))
                }
                onMarkNote={(aug) => {
                  const noteValue = window.prompt(
                    `Add a note for "${aug.term}":`,
                  );
                  if (noteValue) {
                    setUserNotes((prev) => [
                      ...prev,
                      { ...aug, value: noteValue },
                    ]);
                  }
                }}
              />
            </div>
          );
        })}
      </div>

      {pageLayout === "single" && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[65] flex items-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full shadow-2xl border border-slate-200 dark:border-slate-800 p-2 gap-4">
          <button
            disabled={currentSinglePage === 1}
            onClick={() => {
              setCurrentSinglePage((p) => p - 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 rounded-full transition-colors font-black text-xs uppercase tracking-widest flex items-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-xs font-black px-2 text-slate-800 dark:text-slate-200">
            {currentSinglePage} / {numPages}
          </div>
          <button
            disabled={currentSinglePage === numPages}
            onClick={() => {
              setCurrentSinglePage((p) => p + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 rounded-full transition-colors font-black text-xs uppercase tracking-widest flex items-center gap-2"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {activeExam && (
          <ExamModal exam={activeExam} onClose={() => setActiveExam(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeGroup && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveGroup(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 100 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 100 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-t-[2rem] sm:rounded-[2.5rem] shadow-2xl border-t-2 sm:border-2 border-slate-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 sm:p-8 space-y-6 overflow-y-auto custom-scrollbar flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <div
                      className={`text-[10px] font-black uppercase tracking-[0.4em] ${
                        activeGroup.augmentations[activeGroup.currentIndex]
                          .type === "explanation"
                          ? "text-emerald-500"
                          : activeGroup.augmentations[activeGroup.currentIndex]
                                .type === "teacher"
                            ? "text-amber-500"
                            : activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].type === "note"
                              ? "text-teal-500"
                              : activeGroup.augmentations[
                                    activeGroup.currentIndex
                                  ].type === "warning"
                                ? "text-rose-500"
                                : activeGroup.augmentations[
                                      activeGroup.currentIndex
                                    ].type === "flashcard"
                                  ? "text-violet-500"
                                  : activeGroup.augmentations[
                                        activeGroup.currentIndex
                                      ].type === "lab"
                                    ? "text-sky-500"
                                    : activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].type === "mechanism"
                                      ? "text-blue-600"
                                      : activeGroup.augmentations[
                                            activeGroup.currentIndex
                                          ].type === "root"
                                        ? "text-fuchsia-500"
                                        : "text-indigo-500"
                      }`}
                    >
                      {activeGroup.augmentations[activeGroup.currentIndex]
                        .type === "explanation"
                        ? "Technical Explanation"
                        : activeGroup.augmentations[activeGroup.currentIndex]
                              .type === "teacher"
                          ? "Teacher Breakdown"
                          : activeGroup.augmentations[activeGroup.currentIndex]
                                .type === "note"
                            ? "Personal Note"
                            : activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].type === "warning"
                              ? "Red Flag / Clinical Trap"
                              : activeGroup.augmentations[
                                    activeGroup.currentIndex
                                  ].type === "flashcard"
                                ? "Active Recall Flashcard"
                                : activeGroup.augmentations[
                                      activeGroup.currentIndex
                                    ].type === "lab"
                                  ? "Clinical Lab Value"
                                  : activeGroup.augmentations[
                                        activeGroup.currentIndex
                                      ].type === "mechanism"
                                    ? "Mechanism Rabbit Hole"
                                    : activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].type === "root"
                                      ? "Etymology Slicer"
                                      : "Media Attachment"}
                    </div>
                    {activeGroup.augmentations.length > 1 && (
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Object {activeGroup.currentIndex + 1} of{" "}
                        {activeGroup.augmentations.length}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setActiveGroup(null)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase italic leading-tight">
                      {activeGroup.augmentations[activeGroup.currentIndex].term}
                    </h2>

                    {activeGroup.augmentations.length > 1 && (
                      <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 shrink-0">
                        <button
                          onClick={() =>
                            setActiveGroup((s) =>
                              s
                                ? {
                                    ...s,
                                    currentIndex:
                                      (s.currentIndex -
                                        1 +
                                        s.augmentations.length) %
                                      s.augmentations.length,
                                  }
                                : null,
                            )
                          }
                          className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all shadow-sm disabled:opacity-30"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-[10px] font-black w-10 text-center">
                          {activeGroup.currentIndex + 1} /{" "}
                          {activeGroup.augmentations.length}
                        </span>
                        <button
                          onClick={() =>
                            setActiveGroup((s) =>
                              s
                                ? {
                                    ...s,
                                    currentIndex:
                                      (s.currentIndex + 1) %
                                      s.augmentations.length,
                                  }
                                : null,
                            )
                          }
                          className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all shadow-sm disabled:opacity-30"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`h-[2px] w-20 transition-all duration-500 ${
                      activeGroup.augmentations[activeGroup.currentIndex]
                        .type === "explanation"
                        ? "bg-emerald-500"
                        : activeGroup.augmentations[activeGroup.currentIndex]
                              .type === "teacher"
                          ? "bg-amber-500 w-full"
                          : "bg-indigo-500"
                    }`}
                  />

                  {activeGroup.augmentations[activeGroup.currentIndex].type ===
                  "explanation" ? (
                    <p className="text-slate-600 dark:text-slate-100 text-base sm:text-lg leading-relaxed font-medium">
                      {
                        activeGroup.augmentations[activeGroup.currentIndex]
                          .value
                      }
                    </p>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "note" ? (
                    <div className="bg-teal-50 dark:bg-teal-900/20 p-6 rounded-2xl border border-teal-100 dark:border-teal-800">
                      <p className="text-slate-600 dark:text-slate-100 text-base sm:text-lg leading-relaxed font-medium whitespace-pre-wrap">
                        {
                          activeGroup.augmentations[activeGroup.currentIndex]
                            .value
                        }
                      </p>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "teacher" ? (
                    <div className="space-y-6">
                      {/* Teacher Tabs */}
                      <div className="flex p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl gap-1 overflow-x-auto custom-scrollbar">
                        {[
                          {
                            id: "script",
                            icon: GraduationCap,
                            label: "Lesson",
                            available: true,
                          },
                          {
                            id: "case",
                            icon: Stethoscope,
                            label: "Clinical",
                            available:
                              !!activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].teacherClinicalCase,
                          },
                          {
                            id: "memory",
                            icon: Lightbulb,
                            label: "Memory",
                            available:
                              !!activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].teacherMnemonics?.length,
                          },
                          {
                            id: "quiz",
                            icon: Brain,
                            label: "Recall",
                            available:
                              !!activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].teacherMiniQuiz,
                          },
                          {
                            id: "visuals",
                            icon: ImageIcon,
                            label: "Visuals",
                            available:
                              !!activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].teacherImage,
                          },
                        ]
                          .filter((t) => t.available)
                          .map((tab) => (
                            <button
                              key={tab.id}
                              onClick={() => {
                                setTeacherTab(tab.id as any);
                                setShowQuizAnswer(false);
                              }}
                              className={`flex-1 shrink-0 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
                                teacherTab === tab.id
                                  ? "bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-sm"
                                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                              }`}
                            >
                              <tab.icon className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">
                                {tab.label}
                              </span>
                            </button>
                          ))}
                      </div>

                      <AnimatePresence mode="wait">
                        {teacherTab === "script" && (
                          <motion.div
                            key="script"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-6"
                          >
                            <div className="flex items-start gap-4">
                              <div className="mt-1 bg-amber-100 dark:bg-amber-900/30 p-3 rounded-2xl shrink-0">
                                <GraduationCap className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                              </div>
                              <div className="flex-1 space-y-4">
                                <div className="relative bg-slate-50 dark:bg-slate-800 p-6 rounded-r-[2rem] rounded-bl-[2rem] border border-slate-100 dark:border-slate-700 shadow-sm transition-all duration-300">
                                  <div className="text-slate-700 dark:text-slate-200 text-base sm:text-lg leading-relaxed font-medium italic">
                                    <MarkdownRenderer
                                      theme={activeGroup.augmentations[activeGroup.currentIndex].color as any || "amber"}
                                      content={
                                        activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].teacherScript ||
                                        activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].value
                                      }
                                    />
                                  </div>
                                  <div className="absolute top-0 -left-2 w-0 h-0 border-t-[8px] border-t-transparent border-r-[8px] border-r-slate-50 dark:border-r-slate-800 border-b-[8px] border-b-transparent" />
                                </div>

                                <button
                                  onClick={() =>
                                    handleTeacherSpeak(
                                      activeGroup.augmentations[
                                        activeGroup.currentIndex
                                      ].teacherScript ||
                                        activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].value,
                                    )
                                  }
                                  className={`flex items-center gap-3 px-5 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                                    isTeacherSpeaking
                                      ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                                      : "bg-amber-500 text-white shadow-lg shadow-amber-500/20 hover:scale-105 active:scale-95"
                                  }`}
                                >
                                  {isTeacherSpeaking ? (
                                    <>
                                      <Square className="w-4 h-4 fill-current" />{" "}
                                      Stop Lesson
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 className="w-4 h-4" /> Start
                                      Lesson
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {teacherTab === "memory" &&
                          activeGroup.augmentations[activeGroup.currentIndex]
                            .teacherMnemonics && (
                            <motion.div
                              key="memory"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10 }}
                              className="space-y-4"
                            >
                              <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                                  <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                                    Memory Hooks
                                  </h4>
                                  <p className="text-[10px] text-slate-500 font-bold tracking-tight">
                                    Devices to help you remember
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(Array.isArray(
                                  activeGroup.augmentations[
                                    activeGroup.currentIndex
                                  ].teacherMnemonics,
                                )
                                  ? activeGroup.augmentations[
                                      activeGroup.currentIndex
                                    ].teacherMnemonics
                                  : typeof activeGroup.augmentations[
                                        activeGroup.currentIndex
                                      ].teacherMnemonics === "string"
                                    ? [
                                        activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].teacherMnemonics as unknown as string,
                                      ]
                                    : []
                                )?.map((m: string, i: number) => (
                                  <div
                                    key={i}
                                    className="relative p-5 bg-[#fef3c7] dark:bg-amber-900/40 rounded-2xl shadow-sm rotate-1 hover:rotate-0 transition-transform"
                                  >
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-rose-400/80 rounded-full shadow-inner shadow-rose-900/20 backdrop-blur-sm z-10" />
                                    <p className="text-amber-900 dark:text-amber-100 font-bold italic leading-relaxed text-center mt-2 relative z-0">
                                      "{m}"
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}

                        {teacherTab === "case" && (
                          <motion.div
                            key="case"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-4"
                          >
                            <div className="p-6 bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 shadow-xl overflow-hidden relative group">
                              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
                                <Stethoscope className="w-32 h-32" />
                              </div>

                              <div className="relative space-y-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                                    <RotateCcw className="w-5 h-5 text-amber-400" />
                                  </div>
                                  <div>
                                    <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                      Case Vignette
                                    </div>
                                    <div className="text-sm font-bold text-slate-300">
                                      Clinical Application
                                    </div>
                                  </div>
                                </div>

                                <blockquote className="text-base font-medium leading-relaxed italic border-l-4 border-amber-500 pl-4 py-2">
                                  {activeGroup.augmentations[
                                    activeGroup.currentIndex
                                  ].teacherClinicalCase ||
                                    "No clinical case study available for this segment."}
                                </blockquote>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {teacherTab === "quiz" && (
                          <motion.div
                            key="quiz"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                                <Brain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                              </div>
                              <div>
                                <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                                  Active Recall
                                </h4>
                                <p className="text-[10px] text-slate-500 font-bold tracking-tight">
                                  Reinforce the concept immediately
                                </p>
                              </div>
                            </div>

                            <div
                              onClick={() => setShowQuizAnswer(!showQuizAnswer)}
                              className="cursor-pointer group perspective-1000"
                            >
                              <div className="relative p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                                <div className="space-y-4">
                                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
                                    {activeGroup.augmentations[
                                      activeGroup.currentIndex
                                    ].teacherMiniQuiz?.question ||
                                      "Can you explain this concept in 10 words?"}
                                  </div>

                                  <div
                                    className={`transition-all duration-500 overflow-hidden ${showQuizAnswer ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}
                                  >
                                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700">
                                      <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-2">
                                        Detailed Answer
                                      </div>
                                      <div className="text-base font-medium text-slate-600 dark:text-slate-100 bg-indigo-50/30 dark:bg-indigo-900/10 p-4 rounded-xl">
                                        {activeGroup.augmentations[
                                          activeGroup.currentIndex
                                        ].teacherMiniQuiz?.answer ||
                                          "Explanation is found in the main lesson content."}
                                      </div>
                                    </div>
                                  </div>

                                  {!showQuizAnswer && (
                                    <div className="flex items-center justify-center gap-2 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-[11px] font-black uppercase tracking-[0.1em] text-slate-400">
                                      <Eye className="w-3.5 h-3.5" /> Reveal
                                      Answer
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                        {teacherTab === "visuals" && (
                          <motion.div
                            key="visuals"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className="space-y-4"
                          >
                            <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 rounded-3xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center">
                              {activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].teacherImage ? (
                                <img
                                  src={
                                    activeGroup.augmentations[
                                      activeGroup.currentIndex
                                    ].teacherImage
                                  }
                                  alt="Teacher Aid"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center space-y-4">
                                  <ImageIcon className="w-12 h-12 mx-auto text-slate-300" />
                                  <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                                    No media attached
                                  </p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Shared Footer High Yield Point */}
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-emerald-500" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                            Exam Performance Insight
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                          This conceptual segment usually appears as a{" "}
                          {teacherTab === "case"
                            ? "Clinical Scene"
                            : teacherTab === "quiz"
                              ? "Mechanistic Question"
                              : "High-Level Review"}{" "}
                          in board exams.
                        </p>
                      </div>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "warning" ? (
                    <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-3xl p-6 sm:p-8 space-y-4">
                      <div className="flex items-center gap-3 mb-2">
                        <AlertTriangle className="w-8 h-8 text-rose-500" />
                        <h3 className="text-xl font-black text-rose-700 dark:text-rose-400">
                          Clinical Trap
                        </h3>
                      </div>
                      <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                        Why is this dangerous?
                      </p>

                      <div
                        className="relative cursor-pointer group rounded-2xl overflow-hidden"
                        onClick={() => setIsWarningRevealed(true)}
                      >
                          <div className={`transition-all duration-700 ${!isWarningRevealed ? "blur-md opacity-40 select-none scale-95" : "blur-0 opacity-100 scale-100"} bg-white dark:bg-slate-800 p-6 shadow-sm text-base font-medium`}>
                            <MarkdownRenderer
                              theme={activeGroup.augmentations[activeGroup.currentIndex].color as any || "rose"}
                              content={
                                activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].warningError ||
                                activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].value
                              }
                            />
                          </div>

                        {!isWarningRevealed && (
                          <div className="absolute inset-0 flex items-center justify-center bg-slate-100/30 dark:bg-slate-900/40">
                            <span className="bg-rose-500 text-white px-5 py-3 rounded-full text-xs font-black uppercase tracking-widest shadow-xl flex items-center gap-2 group-hover:scale-105 transition-transform">
                              <Eye className="w-4 h-4" /> Tap to Reveal Risk
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "flashcard" ? (
                    <div
                      className="w-full relative min-h-[300px] cursor-pointer group"
                      style={{ perspective: "1200px" }}
                      onClick={() => setIsFlashcardFlipped(!isFlashcardFlipped)}
                    >
                      <motion.div
                        className="w-full h-full absolute transition-transform duration-700"
                        animate={{ rotateY: isFlashcardFlipped ? 180 : 0 }}
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {/* Front Face */}
                        <div
                          className="absolute inset-0 bg-violet-50 dark:bg-violet-900/20 border-2 border-violet-200 dark:border-violet-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-md group-[.visual-liquid-glass]/liquid-glass:!bg-white/10 group-[.visual-liquid-glass]/liquid-glass:backdrop-blur-2xl group-[.visual-liquid-glass]/liquid-glass:!border-white/20 group-[.visual-liquid-glass]/liquid-glass:liquid-glass-item"
                          style={{
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                        >
                          <div className="absolute top-6 left-6 flex items-center gap-2 text-violet-400">
                            <Layers className="w-4 h-4" />{" "}
                            <span className="text-[10px] font-black uppercase tracking-widest">
                              Question
                            </span>
                          </div>
                          <div className="text-xl sm:text-2xl font-bold text-violet-900 dark:text-violet-100 px-4">
                            {activeGroup.augmentations[activeGroup.currentIndex]
                              .flashcardFront ||
                              activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].term}
                          </div>
                          <div className="absolute bottom-6 text-[10px] font-black uppercase tracking-widest text-violet-400 flex items-center gap-2 group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                            Tap to Flip <Repeat className="w-3 h-3" />
                          </div>
                        </div>

                        {/* Back Face */}
                        <div
                          className="absolute inset-0 bg-white dark:bg-slate-800 border-2 border-emerald-100 dark:border-emerald-900/30 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
                          style={{
                            transform: "rotateY(180deg)",
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                        >
                          <div className="absolute top-6 left-6 flex items-center gap-2 text-emerald-500">
                            <CheckCircle className="w-4 h-4" />{" "}
                            <span className="text-[10px] font-black uppercase tracking-widest">
                              Answer
                            </span>
                          </div>
                          <div className="text-base sm:text-lg font-medium text-slate-700 dark:text-slate-200 whitespace-pre-wrap overflow-y-auto px-4 custom-scrollbar">
                            <MarkdownRenderer
                              theme={activeGroup.augmentations[activeGroup.currentIndex].color as any || "violet"}
                              content={
                                activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].flashcardBack ||
                                activeGroup.augmentations[
                                  activeGroup.currentIndex
                                ].value
                              }
                            />
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "lab" ? (
                    <div className="bg-sky-50 dark:bg-sky-900/10 border-2 border-sky-100 dark:border-sky-800/50 rounded-3xl p-6 sm:p-8 space-y-12">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-black text-sky-700 dark:text-sky-300 pr-4">
                          {
                            activeGroup.augmentations[activeGroup.currentIndex]
                              .term
                          }
                        </h3>
                        <div className="px-3 py-1.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 text-sm font-bold text-slate-600 dark:text-slate-300 shrink-0">
                          {activeGroup.augmentations[activeGroup.currentIndex]
                            .labNormalRange || "Normal"}{" "}
                          <span className="text-slate-400 ml-1">
                            {
                              activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].labUnit
                            }
                          </span>
                        </div>
                      </div>

                      {/* Horizontal Gauge */}
                      <div className="relative pt-6 pb-2">
                        <div className="absolute top-0 left-0 text-[10px] font-black uppercase tracking-widest text-indigo-400">
                          Low
                        </div>
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                          Range
                        </div>
                        <div className="absolute top-0 right-0 text-[10px] font-black uppercase tracking-widest text-rose-400">
                          High
                        </div>

                        <div className="h-8 w-full flex rounded-full overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700 relative z-10 bg-white dark:bg-slate-800">
                          <div className="w-1/3 bg-indigo-500/80 hover:bg-indigo-500 transition-colors" />
                          <div className="w-1/3 bg-emerald-400 hover:bg-emerald-500 transition-colors border-x-2 border-white dark:border-slate-800" />
                          <div className="w-1/3 bg-rose-400/80 hover:bg-rose-500 transition-colors" />
                        </div>

                        <div className="flex justify-between mt-4 gap-2">
                          <div className="w-1/3 text-xs text-indigo-600 dark:text-indigo-400 font-medium text-center">
                            {activeGroup.augmentations[activeGroup.currentIndex]
                              .labHypo || "Hypo-state"}
                          </div>
                          <div className="w-1/3 text-xs text-emerald-600 dark:text-emerald-400 font-bold text-center">
                            Target
                          </div>
                          <div className="w-1/3 text-xs text-rose-600 dark:text-rose-400 font-medium text-center">
                            {activeGroup.augmentations[activeGroup.currentIndex]
                              .labHyper || "Hyper-state"}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "mechanism" ? (
                    <div className="bg-blue-50 dark:bg-blue-900/10 border-2 border-blue-100 dark:border-blue-800/50 rounded-3xl p-6 sm:p-8 space-y-8">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                          <Microscope className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                            Mechanism Rabbit Hole
                          </h4>
                          <p className="text-[10px] text-slate-500 font-bold tracking-tight">
                            Control the depth of pathophysiological explanation
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between px-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <span
                            className={
                              mechanismLevel >= 1 ? "text-blue-500" : ""
                            }
                          >
                            Surface
                          </span>
                          <span
                            className={
                              mechanismLevel >= 2 ? "text-blue-500" : ""
                            }
                          >
                            Medical
                          </span>
                          <span
                            className={
                              mechanismLevel >= 3 ? "text-blue-500" : ""
                            }
                          >
                            PhD / Hardcore
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="3"
                          step="1"
                          value={mechanismLevel}
                          onChange={(e) =>
                            setMechanismLevel(parseInt(e.target.value))
                          }
                          className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
                        />
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={mechanismLevel}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm min-h-[120px] flex flex-col justify-center"
                        >
                          <div className="text-base sm:text-lg font-medium text-slate-700 dark:text-slate-200 leading-relaxed italic">
                            {mechanismLevel === 1 &&
                              (activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].mechanismLevels?.level1 ||
                                "Simple surface explanation.")}
                            {mechanismLevel === 2 &&
                              (activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].mechanismLevels?.level2 ||
                                "Clinical/Medical explanation.")}
                            {mechanismLevel === 3 &&
                              (activeGroup.augmentations[
                                activeGroup.currentIndex
                              ].mechanismLevels?.level3 ||
                                "In-depth mechanism explanation.")}
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  ) : activeGroup.augmentations[activeGroup.currentIndex]
                      .type === "root" ? (
                    <div className="bg-fuchsia-50 dark:bg-fuchsia-900/10 border-2 border-fuchsia-100 dark:border-fuchsia-800/50 rounded-3xl p-6 sm:p-8 space-y-8">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-fuchsia-100 dark:bg-fuchsia-900/30 rounded-xl">
                          <Scissors className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">
                            Etymology Slicer
                          </h4>
                          <p className="text-[10px] text-slate-500 font-bold tracking-tight">
                            Decoding scientific terminology into literal
                            meanings
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
                        {(
                          activeGroup.augmentations[activeGroup.currentIndex]
                            .rootSlices || []
                        ).map((slice, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ scale: 0.8, x: -20, opacity: 0 }}
                            animate={{ scale: 1, x: 0, opacity: 1 }}
                            transition={{ delay: idx * 0.1, type: "spring" }}
                            className="flex flex-col items-center"
                          >
                            <div
                              className="px-4 py-2 rounded-xl text-lg font-black text-white shadow-md mb-2"
                              style={{ backgroundColor: slice.color }}
                            >
                              {slice.prefix}
                            </div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                              {slice.meaning}
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      <div className="p-4 bg-fuchsia-50/50 dark:bg-fuchsia-900/20 rounded-xl text-xs font-bold text-center text-slate-600 dark:text-slate-300">
                        Result:{" "}
                        <span className="text-fuchsia-600 dark:text-fuchsia-400 ml-1">
                          {
                            activeGroup.augmentations[activeGroup.currentIndex]
                              .value
                          }
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center">
                      {activeGroup.augmentations[activeGroup.currentIndex]
                        .localImage ? (
                        <img
                          src={
                            activeGroup.augmentations[activeGroup.currentIndex]
                              .localImage
                          }
                          alt={
                            activeGroup.augmentations[activeGroup.currentIndex]
                              .term
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center space-y-4">
                          <ImageIcon className="w-12 h-12 mx-auto text-slate-300" />
                          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
                            No image attached
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 flex flex-col sm:flex-row gap-4 sm:justify-between items-center border-t border-slate-100 dark:border-slate-800">
                {activeGroup.augmentations[activeGroup.currentIndex].type ===
                  "photo" && (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-xl shadow-lg hover:scale-105 transition-transform"
                    >
                      <ImagePlus className="w-4 h-4" />
                      {activeGroup.augmentations[activeGroup.currentIndex]
                        .localImage
                        ? "Change Photo"
                        : "Upload Photo"}
                    </button>
                  </>
                )}
                <button
                  onClick={() => setActiveGroup(null)}
                  className="w-full sm:w-auto px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase text-xs tracking-widest rounded-xl ml-auto"
                >
                  {activeGroup.augmentations.length > 1 &&
                  activeGroup.currentIndex <
                    activeGroup.augmentations.length - 1
                    ? "Next"
                    : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface PdfPageWithOverlaysProps {
  key?: React.Key;
  pdf: any;
  pageNumber: number;
  scale: number;
  augmentations: PdfAugmentation[];
  settings: OverlaySettings;
  readingState: {
    isPlaying: boolean;
    currentPage: number;
    itemIndex: number;
    textItems: any[];
  };
  onOpenGroup: (augs: PdfAugmentation[]) => void;
  onExam: (exam: PdfAugmentation) => void;

  // Tool State
  toolMode: ToolMode;
  drawings: DrawingPath[];
  highlights: HighlightInfo[];
  showDrawings: boolean;
  showHighlights: boolean;
  penColor: string;
  penSize: number;
  highlightColor: string;

  // Tool Callbacks
  onDrawComplete: (path: DrawingPath) => void;
  onEraser: (pathId: string) => void;
  onHighlight: (hl: HighlightInfo) => void;
  onEraseHighlight: (hlId: string) => void;
  onMarkNote: (aug: PdfAugmentation) => void;
}

const PdfPageWithOverlays = ({
  pdf,
  pageNumber,
  scale,
  augmentations,
  settings,
  readingState,
  onOpenGroup,
  onExam,
  toolMode,
  drawings,
  highlights,
  showDrawings,
  showHighlights,
  penColor,
  penSize,
  highlightColor,
  onDrawComplete,
  onEraser,
  onHighlight,
  onEraseHighlight,
  onMarkNote,
}: PdfPageWithOverlaysProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewport, setViewport] = useState<any>(null);
  const [textItems, setTextItems] = useState<any[]>([]);

  // Tool Drawing State
  const [currentDragPath, setCurrentDragPath] = useState<
    { x: number; y: number }[] | null
  >(null);

  const getPointerCoords = (e: React.PointerEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (toolMode === "pen") {
      setCurrentDragPath([getPointerCoords(e)]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (toolMode === "pen" && currentDragPath) {
      setCurrentDragPath([...currentDragPath, getPointerCoords(e)]);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (toolMode === "pen" && currentDragPath && currentDragPath.length > 0) {
      onDrawComplete({
        id: Math.random().toString(36).substring(7),
        page: pageNumber,
        points: currentDragPath,
        color: penColor,
        size: penSize,
      });
      setCurrentDragPath(null);
    }
  };

  const handlePointerCancel = () => {
    setCurrentDragPath(null);
  };

  const currentHighlight = useMemo(() => {
    if (
      !readingState.isPlaying ||
      readingState.currentPage !== pageNumber ||
      readingState.itemIndex === -1
    )
      return null;
    const item = readingState.textItems[readingState.itemIndex];
    if (!item || !viewport) return null;

    const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
    return {
      left: tx[4],
      top: tx[5] - item.height * scale + 2,
      width: item.width * scale,
      height: item.height * scale,
    };
  }, [readingState, pageNumber, viewport, scale]);

  useEffect(() => {
    let renderTask: any = null;
    const renderPage = async () => {
      if (!pdf) return;
      try {
        const page = await pdf.getPage(pageNumber);
        const vp = page.getViewport({ scale });
        setViewport(vp);

        const canvas = canvasRef.current;
        if (canvas) {
          const context = canvas.getContext("2d");
          if (context) {
            const dpr = window.devicePixelRatio || 1;
            canvas.height = vp.height * dpr;
            canvas.width = vp.width * dpr;
            canvas.style.width = `${vp.width}px`;
            canvas.style.height = `${vp.height}px`;
            context.scale(dpr, dpr);

            renderTask = page.render({ canvasContext: context, viewport: vp });
            await renderTask.promise;
          }
        }

        const textContent = await page.getTextContent();
        setTextItems(textContent.items);
      } catch (err: any) {
        if (err.name === "RenderingCancelledException") {
          // Expected when component re-renders or unmounts
          return;
        }
        console.error("PDF Render Error:", err);
      }
    };
    renderPage();

    return () => {
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdf, pageNumber, scale]);

  const overlays = useMemo(() => {
    if (!viewport) return [];
    const groups: Map<string, any> = new Map();
    const augOccurrenceCounts = new Map<any, number>();

    textItems.forEach((item: any) => {
      augmentations.forEach((aug) => {
        if (aug.page !== undefined && aug.page !== pageNumber) return;

        const term = aug.term.toLowerCase();
        const str = item.str.toLowerCase();
        let startIndex = 0;

        while ((startIndex = str.indexOf(term, startIndex)) !== -1) {
          const currentCount = (augOccurrenceCounts.get(aug) || 0) + 1;
          augOccurrenceCounts.set(aug, currentCount);

          if (aug.occurrenceIndex && aug.occurrenceIndex !== currentCount) {
            startIndex += term.length;
            continue;
          }

          if (aug.type === "exam") {
            startIndex += term.length;
            continue;
          }

          const key = `page-${pageNumber}-y-${item.transform[5]}-x-${item.transform[4]}-idx-${startIndex}`;
          const existing = groups.get(key);

          if (existing) {
            // Avoid adding exact duplicate augmentations
            const isDuplicate = existing.augmentations.some(
              (a: any) =>
                a.term === aug.term &&
                a.type === aug.type &&
                a.value === aug.value,
            );
            if (!isDuplicate) {
              existing.augmentations.push(aug);
            }
          } else {
            const tx = pdfjsLib.Util.transform(
              viewport.transform,
              item.transform,
            );
            const charWidth = item.width / item.str.length;
            const leftOffset = startIndex * charWidth * scale;
            const termWidth = aug.term.length * charWidth * scale;

            groups.set(key, {
              left: tx[4] + leftOffset,
              top: tx[5] - item.height * scale + 2,
              width: termWidth,
              height: item.height * scale,
              augmentations: [aug],
            });
          }

          startIndex += term.length;
        }
      });
    });
    return Array.from(groups.values());
  }, [textItems, augmentations, pageNumber, viewport, scale]);

  const pageExam = useMemo(() => {
    return augmentations.find(
      (aug) => aug.type === "exam" && aug.page === pageNumber,
    );
  }, [augmentations, pageNumber]);

  const [isPointerDown, setIsPointerDown] = useState(false);

  useEffect(() => {
    const handleUp = () => setIsPointerDown(false);
    window.addEventListener("pointerup", handleUp);
    return () => window.removeEventListener("pointerup", handleUp);
  }, []);

  if (!viewport)
    return (
      <div className="w-[600px] h-[800px] bg-white animate-pulse rounded-2xl" />
    );

  return (
    <div
      className="relative shadow-2xl rounded-2xl overflow-hidden bg-white"
      style={{
        width: viewport.width,
        height: viewport.height,
        touchAction: toolMode !== "none" ? "none" : "auto",
      }}
      onPointerDown={() => setIsPointerDown(true)}
    >
      <canvas ref={canvasRef} />

      {/* Drawings SVG Layer */}
      {showDrawings && (
        <svg
          ref={svgRef}
          className={`absolute inset-0 z-30 ${toolMode === "pen" || toolMode === "eraser" ? "pointer-events-auto" : "pointer-events-none"}`}
          style={{ width: "100%", height: "100%" }}
          onPointerDown={toolMode === "pen" ? handlePointerDown : undefined}
          onPointerMove={toolMode === "pen" ? handlePointerMove : undefined}
          onPointerUp={toolMode === "pen" ? handlePointerUp : undefined}
          onPointerCancel={toolMode === "pen" ? handlePointerCancel : undefined}
        >
          {drawings
            .filter((d) => d.page === pageNumber)
            .map((path) => (
              <polyline
                key={path.id}
                points={path.points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={path.color}
                strokeWidth={path.size}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={
                  toolMode === "eraser" ? "cursor-pointer hover:opacity-50" : ""
                }
                onPointerDown={
                  toolMode === "eraser" ? () => onEraser(path.id) : undefined
                }
                onPointerEnter={
                  toolMode === "eraser" && isPointerDown
                    ? () => onEraser(path.id)
                    : undefined
                }
              />
            ))}
          {toolMode === "pen" && currentDragPath && (
            <polyline
              points={currentDragPath.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke={penColor}
              strokeWidth={penSize}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}

      {/* Highlights & Interactive Tools Layer */}
      <div
        className={`absolute inset-0 ${toolMode === "highlight" || toolMode === "note" || toolMode === "eraser" ? "pointer-events-auto z-40" : "pointer-events-none z-10"}`}
      >
        {/* Render persistent highlights */}
        {showHighlights &&
          highlights
            .filter((h) => h.page === pageNumber)
            .map((hl) => {
              const item = textItems[hl.wordIdx];
              if (!item) return null;
              const tx = pdfjsLib.Util.transform(
                viewport.transform,
                item.transform,
              );
              return (
                <div
                  key={hl.id}
                  className={`absolute mix-blend-multiply ${toolMode === "eraser" ? "pointer-events-auto cursor-pointer hover:opacity-50" : "pointer-events-none"}`}
                  style={{
                    left: tx[4],
                    top: tx[5] - item.height * scale + 2,
                    width: item.width * scale,
                    height: item.height * scale,
                    backgroundColor: hl.color,
                  }}
                  onPointerDown={
                    toolMode === "eraser"
                      ? () => onEraseHighlight(hl.id)
                      : undefined
                  }
                  onPointerEnter={
                    toolMode === "eraser" && isPointerDown
                      ? () => onEraseHighlight(hl.id)
                      : undefined
                  }
                />
              );
            })}

        {/* Render invisible interactive text areas if in tool mode */}
        {(toolMode === "highlight" || toolMode === "note") &&
          textItems.map((item, idx) => {
            const tx = pdfjsLib.Util.transform(
              viewport.transform,
              item.transform,
            );
            // Only check if it's text, not already highlighted if in highlight mode
            const isAlreadyHighlighted = highlights.some(
              (h) => h.page === pageNumber && h.wordIdx === idx,
            );
            if (toolMode === "highlight" && isAlreadyHighlighted) return null;
            return (
              <div
                key={idx}
                className="absolute cursor-pointer hover:bg-black/5 pointer-events-auto"
                style={{
                  left: tx[4],
                  top: tx[5] - item.height * scale + 2,
                  width: item.width * scale,
                  height: item.height * scale,
                }}
                onPointerDown={() => {
                  if (toolMode === "highlight") {
                    onHighlight({
                      id: Math.random().toString(36).substring(7),
                      page: pageNumber,
                      wordIdx: idx,
                      color: highlightColor,
                    });
                  } else if (toolMode === "note") {
                    onMarkNote({
                      term: item.str,
                      type: "note",
                      value: "",
                      page: pageNumber,
                    });
                  }
                }}
                onPointerEnter={() => {
                  if (toolMode === "highlight" && isPointerDown) {
                    onHighlight({
                      id: Math.random().toString(36).substring(7),
                      page: pageNumber,
                      wordIdx: idx,
                      color: highlightColor,
                    });
                  }
                }}
              />
            );
          })}
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <AnimatePresence>
          {currentHighlight && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute bg-emerald-500/20 border-2 border-emerald-500 rounded-sm z-10 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
              style={{
                left: currentHighlight.left,
                top: currentHighlight.top,
                width: currentHighlight.width,
                height: currentHighlight.height,
              }}
            />
          )}
        </AnimatePresence>

        {overlays.map((overlay, idx) => {
          const mainAugType = overlay.augmentations[0].type;
          const isStaticHighlight = mainAugType === "highlight";
          const isStaticUnderline = mainAugType === "underline";

          if (isStaticHighlight || isStaticUnderline) {
            const hasStaticColor = overlay.augmentations[0].color;
            return (
              <div
                key={idx}
                className={`absolute pointer-events-none z-10 ${isStaticHighlight && !hasStaticColor ? "bg-yellow-300/40 mix-blend-multiply" : ""} ${isStaticUnderline && !hasStaticColor ? "border-b-[3px] border-stone-400" : ""}`}
                style={{
                  left: overlay.left,
                  top: overlay.top,
                  width: overlay.width,
                  height: overlay.height,
                  backgroundColor:
                    isStaticHighlight && hasStaticColor
                      ? hasStaticColor
                      : undefined,
                  borderBottom:
                    isStaticUnderline && hasStaticColor
                      ? `3px solid ${hasStaticColor}`
                      : undefined,
                }}
              />
            );
          }

          return (
            <motion.button
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => onOpenGroup(overlay.augmentations)}
              className={`absolute pointer-events-auto group/trigger flex items-center justify-center z-20`}
              style={{
                left: overlay.left,
                top: overlay.top,
                width: overlay.width,
                height: overlay.height,
              }}
            >
            {/* Extremely subtle background, visible on hover or slightly visible on mobile */}
            <div
              className={`absolute inset-0 rounded-sm ${
                overlay.augmentations[0].type === "explanation"
                  ? "bg-emerald-500"
                  : overlay.augmentations[0].type === "exam"
                    ? "bg-amber-500"
                    : overlay.augmentations[0].type === "teacher"
                      ? "bg-amber-500"
                      : overlay.augmentations[0].type === "note"
                        ? "bg-teal-500"
                        : overlay.augmentations[0].type === "warning"
                          ? "bg-rose-500"
                          : overlay.augmentations[0].type === "flashcard"
                            ? "bg-violet-500"
                            : overlay.augmentations[0].type === "lab"
                              ? "bg-sky-500"
                              : overlay.augmentations[0].type === "mechanism"
                                ? "bg-blue-600"
                                : overlay.augmentations[0].type === "root"
                                  ? "bg-fuchsia-500"
                                  : "bg-indigo-500"
              } opacity-0 group-hover/trigger:opacity-10 transition-opacity duration-300`}
            />

            {/* Vertical Accent Line for Teacher Segments */}
            {overlay.augmentations.some((a) => a.type === "teacher") && (
              <div className="absolute -left-2 top-0 bottom-0 w-1 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)] group-hover/trigger:w-1.5 transition-all" />
            )}

            {/* Minimal Underline - Slightly more visible for touch/mobile */}
            <div
              className={`absolute bottom-0 left-0 right-0 ${
                overlay.augmentations[0].type === "explanation"
                  ? "bg-emerald-500"
                  : overlay.augmentations[0].type === "exam"
                    ? "bg-amber-500"
                    : overlay.augmentations[0].type === "teacher"
                      ? "bg-amber-500"
                      : overlay.augmentations[0].type === "note"
                        ? "bg-teal-500"
                        : overlay.augmentations[0].type === "warning"
                          ? "bg-rose-500"
                          : overlay.augmentations[0].type === "flashcard"
                            ? "bg-violet-500"
                            : overlay.augmentations[0].type === "lab"
                              ? "bg-sky-500"
                              : overlay.augmentations[0].type === "mechanism"
                                ? "bg-blue-600"
                                : overlay.augmentations[0].type === "root"
                                  ? "bg-fuchsia-500"
                                  : "bg-indigo-500"
              } group-hover/trigger:bg-current transition-colors duration-300`}
              style={{
                height: `${settings.lineHeight}px`,
                opacity: settings.lineOpacity,
              }}
            >
              <div
                className={`absolute inset-0 ${
                  overlay.augmentations[0].type === "explanation"
                    ? "bg-emerald-500"
                    : overlay.augmentations[0].type === "exam"
                      ? "bg-amber-500"
                      : overlay.augmentations[0].type === "teacher"
                        ? "bg-amber-500"
                        : overlay.augmentations[0].type === "note"
                          ? "bg-teal-500"
                          : overlay.augmentations[0].type === "warning"
                            ? "bg-rose-500"
                            : overlay.augmentations[0].type === "flashcard"
                              ? "bg-violet-500"
                              : overlay.augmentations[0].type === "lab"
                                ? "bg-sky-500"
                                : overlay.augmentations[0].type === "mechanism"
                                  ? "bg-blue-600"
                                  : overlay.augmentations[0].type === "root"
                                    ? "bg-fuchsia-500"
                                    : "bg-indigo-500"
                } scale-x-0 group-hover/trigger:scale-x-100 transition-transform duration-300 origin-left`}
              />
            </div>

            {/* Indicator Icon - Small hint by default, expands on hover/tap */}
            {settings.showIcons && (
              <div
                className={`absolute -top-2 -right-2 w-4 h-4 rounded-full ${
                  overlay.augmentations[0].type === "explanation"
                    ? "bg-emerald-500 shadow-emerald-500/20"
                    : overlay.augmentations[0].type === "exam"
                      ? "bg-amber-500 shadow-amber-500/20"
                      : overlay.augmentations[0].type === "teacher"
                        ? "bg-amber-500 shadow-amber-500/20"
                        : overlay.augmentations[0].type === "note"
                          ? "bg-teal-500 shadow-teal-500/20"
                          : overlay.augmentations[0].type === "warning"
                            ? "bg-rose-500 shadow-rose-500/20"
                            : overlay.augmentations[0].type === "flashcard"
                              ? "bg-violet-500 shadow-violet-500/20"
                              : overlay.augmentations[0].type === "lab"
                                ? "bg-sky-500 shadow-sky-500/20"
                                : overlay.augmentations[0].type === "mechanism"
                                  ? "bg-blue-600 shadow-blue-500/20"
                                  : overlay.augmentations[0].type === "root"
                                    ? "bg-fuchsia-500 shadow-fuchsia-500/20"
                                    : "bg-indigo-500 shadow-indigo-500/20"
                } text-white flex items-center justify-center shadow-lg transition-all duration-300 opacity-60 group-hover/trigger:opacity-100 group-hover/trigger:-top-4 group-hover/trigger:-right-4 overflow-hidden`}
              >
                {overlay.augmentations.length > 1 ? (
                  <span className="text-[8px] font-black">
                    {overlay.augmentations.length}x
                  </span>
                ) : overlay.augmentations[0].type === "explanation" ? (
                  <Info className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "exam" ? (
                  <Trophy className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "teacher" ? (
                  <GraduationCap className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "note" ? (
                  <FileText className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "warning" ? (
                  <AlertTriangle className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "flashcard" ? (
                  <Layers className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "lab" ? (
                  <Activity className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "mechanism" ? (
                  <Microscope className="w-2 h-2" />
                ) : overlay.augmentations[0].type === "root" ? (
                  <Scissors className="w-2 h-2" />
                ) : (
                  <ImageIcon className="w-2 h-2" />
                )}
              </div>
            )}
          </motion.button>
        );
      })}
      </div>

      {pageExam && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          onClick={() => onExam(pageExam)}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20 bg-emerald-500 text-white p-2 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-black uppercase tracking-widest text-[8px] sm:text-[10px] shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform flex items-center gap-1 sm:gap-2 pointer-events-auto"
          style={{ transform: `scale(${Math.max(0.7, Math.min(1, scale))})` }}
        >
          <Trophy className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Take Exam</span>
          <span className="sm:hidden">Exam</span>
        </motion.button>
      )}

      <div className="absolute bottom-4 right-4 px-3 py-1 bg-slate-900/40 backdrop-blur-md text-white text-[10px] font-black rounded-full uppercase tracking-widest">
        Page {pageNumber}
      </div>
    </div>
  );
};
