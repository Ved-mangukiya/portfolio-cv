import {
  ArrowDown,
  ArrowUpRight,
  BarChart2,
  Briefcase,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  ClipboardList,
  Code2,
  Copy,
  Cpu,
  Download,
  Expand,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Gauge,
  GitBranch,
  Globe,
  GraduationCap,
  Images,
  Languages,
  Layers,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Moon,
  Palette,
  PenTool,
  Phone,
  Play,
  Printer,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Sun,
  Terminal,
  Timer,
  UserCheck,
  Volume2,
  VolumeX,
  Workflow,
  X,
} from "lucide-react";
import { asset } from "../../config/portfolioData";

function GithubGlyph({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49v-1.72c-2.78.62-3.37-1.37-3.37-1.37-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.35 4.8-4.58 5.05.36.32.68.94.68 1.9v2.81c0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.25C22 6.58 17.52 2 12 2z"
      />
    </svg>
  );
}

function InstagramGlyph({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.96.24 2.42.4.61.24 1.04.52 1.5.98.46.46.74.89.98 1.5.16.46.35 1.25.4 2.42.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.24 1.96-.4 2.42-.24.61-.52 1.04-.98 1.5-.46.46-.89.74-1.5.98-.46.16-1.25.35-2.42.4-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.96-.24-2.42-.4a4.13 4.13 0 0 1-1.5-.98 4.13 4.13 0 0 1-.98-1.5c-.16-.46-.35-1.25-.4-2.42C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.24-1.96.4-2.42.24-.61.52-1.04.98-1.5.46-.46.89-.74 1.5-.98.46-.16 1.25-.35 2.42-.4C8.42 2.17 8.8 2.16 12 2.16zm0 5.68a4.16 4.16 0 1 0 0 8.32 4.16 4.16 0 0 0 0-8.32zm0 6.86a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4zm5.3-7.02a.97.97 0 1 1-1.94 0 .97.97 0 0 1 1.94 0z"
      />
    </svg>
  );
}

export function BrandLogo({ file, alt = "", size = 24, className = "ai-chip__logo" }) {
  return (
    <img
      src={asset(`logos/${file}`)}
      alt={alt}
      width={size}
      height={size}
      className={className}
      loading="eager"
      decoding="async"
    />
  );
}

const iconMap = {
  arrow: ArrowUpRight,
  arrowDown: ArrowDown,
  barChart: BarChart2,
  briefcase: Briefcase,
  check: Check,
  checkCheck: CheckCheck,
  checkCircle: CheckCircle2,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  clapperboard: Clapperboard,
  clipboardList: ClipboardList,
  "clipboard-list": ClipboardList,
  code: Code2,
  copy: Copy,
  cpu: Cpu,
  download: Download,
  expand: Maximize2,
  maximize: Expand,
  external: ExternalLink,
  fileText: FileText,
  film: Film,
  folderOpen: FolderOpen,
  gauge: Gauge,
  gitBranch: GitBranch,
  github: GithubGlyph,
  globe: Globe,
  graduationCap: GraduationCap,
  images: Images,
  instagram: InstagramGlyph,
  languages: Languages,
  layers: Layers,
  mail: Mail,
  mapPin: MapPin,
  messageCircle: MessageCircle,
  moon: Moon,
  palette: Palette,
  penTool: PenTool,
  phone: Phone,
  play: Play,
  printer: Printer,
  share: Share2,
  shieldCheck: ShieldCheck,
  sliders: SlidersHorizontal,
  star: Star,
  sun: Sun,
  terminal: Terminal,
  timer: Timer,
  userCheck: UserCheck,
  volumeOn: Volume2,
  volumeOff: VolumeX,
  workflow: Workflow,
  x: X,
};

export function ActionIcon({ name, size = 16, strokeWidth = 1.85, className = "" }) {
  const Icon = iconMap[name] || Layers;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
