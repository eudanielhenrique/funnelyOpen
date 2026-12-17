import type { ComponentType } from "react";
import boraAutomatizarIcon from "../../assets/bora-automatizar.png";
import { AmazonIcon, LinkedinIcon, SalesforceIcon, SlackIcon } from "./brandIcons";
import {
  AgentIcon,
  AwarenessIcon,
  BuyingStageIcon,
  FounderIcon,
  HandoffIcon,
  JourneyIcon,
  MetricsIcon,
  OrchestratorIcon,
  QualityCheckIcon,
  SkillIcon,
} from "./agentIcons";
import SiFacebook from "@icons-pack/react-simple-icons/icons/SiFacebook";
import SiGoogle from "@icons-pack/react-simple-icons/icons/SiGoogle";
import SiInstagram from "@icons-pack/react-simple-icons/icons/SiInstagram";
import SiYoutube from "@icons-pack/react-simple-icons/icons/SiYoutube";
import SiX from "@icons-pack/react-simple-icons/icons/SiX";
import SiTiktok from "@icons-pack/react-simple-icons/icons/SiTiktok";
import SiPinterest from "@icons-pack/react-simple-icons/icons/SiPinterest";
import SiReddit from "@icons-pack/react-simple-icons/icons/SiReddit";
import SiMailchimp from "@icons-pack/react-simple-icons/icons/SiMailchimp";
import SiIntercom from "@icons-pack/react-simple-icons/icons/SiIntercom";
import SiHubspot from "@icons-pack/react-simple-icons/icons/SiHubspot";
import SiTelegram from "@icons-pack/react-simple-icons/icons/SiTelegram";
import SiMessenger from "@icons-pack/react-simple-icons/icons/SiMessenger";
import SiZoho from "@icons-pack/react-simple-icons/icons/SiZoho";
import SiYelp from "@icons-pack/react-simple-icons/icons/SiYelp";
import SiZendesk from "@icons-pack/react-simple-icons/icons/SiZendesk";
import SiGotomeeting from "@icons-pack/react-simple-icons/icons/SiGotomeeting";
import SiZoom from "@icons-pack/react-simple-icons/icons/SiZoom";
import SiGmail from "@icons-pack/react-simple-icons/icons/SiGmail";
import SiSpotify from "@icons-pack/react-simple-icons/icons/SiSpotify";
import SiSnapchat from "@icons-pack/react-simple-icons/icons/SiSnapchat";
import SiGooglemaps from "@icons-pack/react-simple-icons/icons/SiGooglemaps";
import SiClaude from "@icons-pack/react-simple-icons/icons/SiClaude";
import SiGooglegemini from "@icons-pack/react-simple-icons/icons/SiGooglegemini";
import SiMistralai from "@icons-pack/react-simple-icons/icons/SiMistralai";
import SiDeepseek from "@icons-pack/react-simple-icons/icons/SiDeepseek";
import SiMeta from "@icons-pack/react-simple-icons/icons/SiMeta";
import SiOllama from "@icons-pack/react-simple-icons/icons/SiOllama";
import SiPerplexity from "@icons-pack/react-simple-icons/icons/SiPerplexity";
import SiOpenrouter from "@icons-pack/react-simple-icons/icons/SiOpenrouter";
import SiHuggingface from "@icons-pack/react-simple-icons/icons/SiHuggingface";
import SiElevenlabs from "@icons-pack/react-simple-icons/icons/SiElevenlabs";
import SiLangchain from "@icons-pack/react-simple-icons/icons/SiLangchain";
import SiResend from "@icons-pack/react-simple-icons/icons/SiResend";
import SiTwenty from "@icons-pack/react-simple-icons/icons/SiTwenty";
import SiN8n from "@icons-pack/react-simple-icons/icons/SiN8n";
import SiMake from "@icons-pack/react-simple-icons/icons/SiMake";
import SiZapier from "@icons-pack/react-simple-icons/icons/SiZapier";
import SiWhatsapp from "@icons-pack/react-simple-icons/icons/SiWhatsapp";
import SiChatwoot from "@icons-pack/react-simple-icons/icons/SiChatwoot";
import SiSupabase from "@icons-pack/react-simple-icons/icons/SiSupabase";
import SiPostgresql from "@icons-pack/react-simple-icons/icons/SiPostgresql";
import SiMysql from "@icons-pack/react-simple-icons/icons/SiMysql";
import SiMongodb from "@icons-pack/react-simple-icons/icons/SiMongodb";
import SiRedis from "@icons-pack/react-simple-icons/icons/SiRedis";
import SiFirebase from "@icons-pack/react-simple-icons/icons/SiFirebase";
import SiSqlite from "@icons-pack/react-simple-icons/icons/SiSqlite";
import SiNeon from "@icons-pack/react-simple-icons/icons/SiNeon";
import SiAirtable from "@icons-pack/react-simple-icons/icons/SiAirtable";
import SiGooglesheets from "@icons-pack/react-simple-icons/icons/SiGooglesheets";
import SiNotion from "@icons-pack/react-simple-icons/icons/SiNotion";
import SiQdrant from "@icons-pack/react-simple-icons/icons/SiQdrant";
import SiThreads from "@icons-pack/react-simple-icons/icons/SiThreads";
import SiBluesky from "@icons-pack/react-simple-icons/icons/SiBluesky";
import SiDiscord from "@icons-pack/react-simple-icons/icons/SiDiscord";
import SiTwitch from "@icons-pack/react-simple-icons/icons/SiTwitch";
import SiWordpress from "@icons-pack/react-simple-icons/icons/SiWordpress";
import SiMedium from "@icons-pack/react-simple-icons/icons/SiMedium";
import SiSubstack from "@icons-pack/react-simple-icons/icons/SiSubstack";
import SiGooglesearchconsole from "@icons-pack/react-simple-icons/icons/SiGooglesearchconsole";
import SiGoogleanalytics from "@icons-pack/react-simple-icons/icons/SiGoogleanalytics";
import SiFigma from "@icons-pack/react-simple-icons/icons/SiFigma";
import SiClickup from "@icons-pack/react-simple-icons/icons/SiClickup";
import {
  Search,
  Compass,
  Users,
  Building2,
  TrendingUp,
  Megaphone,
  Mail,
  Workflow,
  Droplet,
  Flame,
  MessageCircle,
  Bot,
  Smartphone,
  Wind,
  Star,
  Newspaper,
  Presentation,
  Video,
  Flag,
  Tv,
  BookOpen,
  GraduationCap,
  Radio,
  PenLine,
  Briefcase,
  IdCard,
  Phone,
  FileText,
  QrCode,
  Download as DownloadIcon,
  CloudUpload,
  ListChecks,
  PlayCircle,
  Calendar,
  UserCircle,
  CheckCircle2,
  DollarSign,
  ClipboardCheck,
  CalendarCheck,
  Handshake,
  MousePointerClick,
  ArrowDownUp,
  MousePointer2,
  CalendarClock,
  ListPlus,
  MessageSquare,
  FileQuestion,
  AppWindow,
  ShoppingCart,
  Tag,
  Sparkles,
  Zap,
  Cpu,
  MessageSquareText,
  BookOpenText,
  Layers,
  Brain,
  Wrench,
  Split,
  UserCheck,
  Webhook,
  Globe,
  Clock,
  Database,
  Boxes,
  LayoutGrid,
  GalleryHorizontalEnd,
  Clapperboard,
  CircleDashed,
  Send,
  Link as LinkIcon,
  Store,
  ShoppingBag,
  Hash,
  Play,
  ListVideo,
  Headphones,
  MessagesSquare,
  Mic,
  Pin,
  Folder,
  Image as ImageIcon,
  Server,
  Scissors,
  Rss,
  Telescope,
  ScanSearch,
  Bug,
  Palette,
  Cookie,
  LogOut,
  Gauge,
  BadgeCheck,
  UserX,
  type LucideIcon,
} from "lucide-react";

export type NodeCategory = "source" | "page" | "action" | "ai" | "social";

type IconComponent = ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

export interface SourceItem {
  category: "source";
  id: string;
  label: string;
  group: string;
  /** Ícone vetorial (marca via simple-icons ou genérico lucide). */
  icon?: IconComponent;
  /** Logo própria (PNG/SVG importado) — usada no lugar de `icon` quando presente. */
  image?: string;
  color: string;
  paid?: boolean;
  /** Marca de cor preta: o glifo segue a cor do texto do tema (some no fundo escuro se for #000). */
  mono?: boolean | undefined;
}

export interface PageItem {
  category: "page";
  id: string;
  label: string;
  group: "Pages";
  bodyIcon: LucideIcon;
  lines: 0 | 2 | 3;
  cta?: string;
}

export interface ActionItem {
  category: "action";
  id: string;
  label: string;
  group: string;
  icon: LucideIcon;
  color: string;
}

export interface AiItem {
  category: "ai";
  id: string;
  label: string;
  group: string;
  icon: IconComponent;
  color: string;
  /** Marca de cor preta: o glifo segue a cor do texto do tema (some no fundo escuro se for #000). */
  mono?: boolean;
}

export interface SocialItem {
  category: "social";
  id: string;
  /** Nome completo ("Instagram Stories") — vira o rótulo da etapa no canvas e na busca. */
  label: string;
  /** Nome curto do formato ("Stories") — o que aparece no bloco da paleta, já sob o grupo da rede. */
  tileLabel: string;
  /** A rede (ou "Blog"). */
  group: string;
  icon: IconComponent;
  color: string;
  /** Selo do formato no canto do ícone da rede. Sem ele, só o ícone. */
  format?: LucideIcon | undefined;
  /** Marca de cor preta: o glifo segue a cor do texto do tema. */
  mono?: boolean | undefined;
}

export type CatalogItem = SourceItem | PageItem | ActionItem | AiItem | SocialItem;

// ---------------------------------------------------------------------------
// Sources — de onde o tráfego vem. Ícone de marca quando existe no pacote de
// logos; senão um ícone genérico numa cor consistente com a marca.
// ---------------------------------------------------------------------------

export const SOURCES: SourceItem[] = [
  // Paid
  { category: "source", id: "facebook-ad", label: "Facebook Ad", group: "Paid", icon: SiFacebook, color: "#0866FF", paid: true },
  { category: "source", id: "google-ads", label: "Google Ads", group: "Paid", icon: SiGoogle, color: "#4285F4", paid: true },
  { category: "source", id: "instagram-ad", label: "Instagram Ad", group: "Paid", icon: SiInstagram, color: "#E4405F", paid: true },
  { category: "source", id: "bing-ads", label: "Bing Ads", group: "Paid", icon: Search, color: "#00809D", paid: true },
  { category: "source", id: "linkedin-ad", label: "Linkedin Ad", group: "Paid", icon: LinkedinIcon, color: "#0A66C2", paid: true },
  { category: "source", id: "youtube-ads", label: "Youtube Ads", group: "Paid", icon: SiYoutube, color: "#FF0000", paid: true },
  { category: "source", id: "x-ads", label: "X Ads", group: "Paid", icon: SiX, color: "#000000", paid: true, mono: true },
  { category: "source", id: "tiktok-ads", label: "Tiktok Ads", group: "Paid", icon: SiTiktok, color: "#000000", paid: true, mono: true },
  { category: "source", id: "pinterest-ads", label: "Pinterest Ads", group: "Paid", icon: SiPinterest, color: "#BD081C", paid: true },
  { category: "source", id: "reddit-ads", label: "Reddit Ads", group: "Paid", icon: SiReddit, color: "#FF4500", paid: true },

  // Search
  { category: "source", id: "all-search", label: "All Search", group: "Search", icon: Search, color: "#64748B" },
  { category: "source", id: "bing", label: "Bing", group: "Search", icon: Search, color: "#00809D" },
  { category: "source", id: "google", label: "Google", group: "Search", icon: SiGoogle, color: "#4285F4" },
  { category: "source", id: "youtube-search", label: "Youtube", group: "Search", icon: SiYoutube, color: "#FF0000" },

  // Social
  { category: "source", id: "facebook-organic", label: "Facebook", group: "Social", icon: SiFacebook, color: "#0866FF" },
  { category: "source", id: "pinterest-organic", label: "Pinterest", group: "Social", icon: SiPinterest, color: "#BD081C" },
  { category: "source", id: "reddit-organic", label: "Reddit", group: "Social", icon: SiReddit, color: "#FF4500" },
  { category: "source", id: "instagram-organic", label: "Instagram", group: "Social", icon: SiInstagram, color: "#E4405F" },
  { category: "source", id: "linkedin-organic", label: "Linkedin", group: "Social", icon: LinkedinIcon, color: "#0A66C2" },
  { category: "source", id: "tiktok-organic", label: "Tiktok", group: "Social", icon: SiTiktok, color: "#000000", mono: true },
  { category: "source", id: "x-organic", label: "X", group: "Social", icon: SiX, color: "#000000", mono: true },
  { category: "source", id: "threads-organic", label: "Threads", group: "Social", icon: SiThreads, color: "#000000", mono: true },

  // Other
  { category: "source", id: "email", label: "Email", group: "Other", icon: Mail, color: "#3B82F6" },
  { category: "source", id: "direct", label: "Direct", group: "Other", icon: Compass, color: "#64748B" },
  { category: "source", id: "affiliates", label: "Affiliates", group: "Other", icon: Users, color: "#8B5CF6" },

  // CRMs
  { category: "source", id: "ontraport", label: "Ontraport", group: "CRMs", icon: Building2, color: "#114B7A" },
  { category: "source", id: "keap", label: "Keap", group: "CRMs", icon: Flame, color: "#E58426" },
  { category: "source", id: "mailchimp", label: "Mailchimp", group: "CRMs", icon: SiMailchimp, color: "#FFE01B" },
  { category: "source", id: "pipedrive", label: "Pipedrive", group: "CRMs", icon: TrendingUp, color: "#017737" },
  { category: "source", id: "intercom", label: "Intercom", group: "CRMs", icon: SiIntercom, color: "#1F8DED" },
  { category: "source", id: "marketo", label: "Marketo", group: "CRMs", icon: Megaphone, color: "#5C4A9E" },
  { category: "source", id: "constant-contact", label: "Constant C...", group: "CRMs", icon: Mail, color: "#1E4B96" },
  { category: "source", id: "active-campaign", label: "Active Cam...", group: "CRMs", icon: Workflow, color: "#004282" },
  { category: "source", id: "hubspot", label: "Hubspot", group: "CRMs", icon: SiHubspot, color: "#FF7A59" },
  { category: "source", id: "drip", label: "Drip", group: "CRMs", icon: Droplet, color: "#EF4136" },
  { category: "source", id: "salesforce", label: "Salesforce", group: "CRMs", icon: SalesforceIcon, color: "#00A1E0" },
  { category: "source", id: "bora-automatizar", label: "Bora Automatizar", group: "CRMs", image: boraAutomatizarIcon, color: "#2563EB" },

  // Messaging
  { category: "source", id: "chat-box", label: "Chat Box", group: "Messaging", icon: MessageCircle, color: "#3B82F6" },
  { category: "source", id: "slack", label: "Slack", group: "Messaging", icon: SlackIcon, color: "#4A154B" },
  { category: "source", id: "telegram", label: "Telegram", group: "Messaging", icon: SiTelegram, color: "#26A5E4" },
  { category: "source", id: "messenger", label: "Messenger", group: "Messaging", icon: SiMessenger, color: "#0866FF" },
  { category: "source", id: "sms", label: "Sms", group: "Messaging", icon: Smartphone, color: "#22C55E" },
  { category: "source", id: "chatbot", label: "Chatbot", group: "Messaging", icon: Bot, color: "#0EA5E9" },

  // Other Sites
  { category: "source", id: "zoho", label: "Zoho", group: "Other Sites", icon: SiZoho, color: "#C8202F" },
  { category: "source", id: "yelp", label: "Yelp", group: "Other Sites", icon: SiYelp, color: "#D32323" },
  { category: "source", id: "zendesk", label: "Zendesk", group: "Other Sites", icon: SiZendesk, color: "#03363D" },
  { category: "source", id: "drift", label: "Drift", group: "Other Sites", icon: Wind, color: "#FF6A3D" },
  { category: "source", id: "gotomeeting", label: "Go To Meet...", group: "Other Sites", icon: SiGotomeeting, color: "#F68D2E" },
  { category: "source", id: "amazon", label: "Amazon", group: "Other Sites", icon: AmazonIcon, color: "#FF9900" },
  { category: "source", id: "zoom", label: "Zoom", group: "Other Sites", icon: SiZoom, color: "#2D8CFF" },
  { category: "source", id: "gmail", label: "Gmail", group: "Other Sites", icon: SiGmail, color: "#EA4335" },
  { category: "source", id: "spotify", label: "Spotify", group: "Other Sites", icon: SiSpotify, color: "#1ED760" },
  { category: "source", id: "snapchat", label: "Snapchat", group: "Other Sites", icon: SiSnapchat, color: "#FFFC00" },
  { category: "source", id: "clutch", label: "Clutch", group: "Other Sites", icon: Star, color: "#EE3424" },
  { category: "source", id: "google-maps", label: "Google Maps", group: "Other Sites", icon: SiGooglemaps, color: "#4285F4" },

  // Offline
  { category: "source", id: "job-interview", label: "Job Interview", group: "Offline", icon: Users, color: "#0EA5E9" },
  { category: "source", id: "print-ad", label: "Print Ad", group: "Offline", icon: Newspaper, color: "#64748B" },
  { category: "source", id: "conference", label: "Conference", group: "Offline", icon: Presentation, color: "#8B5CF6" },
  { category: "source", id: "online-meeting", label: "Online Meeting", group: "Offline", icon: Video, color: "#3B82F6" },
  { category: "source", id: "banner", label: "Banner", group: "Offline", icon: Flag, color: "#A855F7" },
  { category: "source", id: "direct-mail", label: "Direct Mail", group: "Offline", icon: Mail, color: "#3B82F6" },
  { category: "source", id: "tv-ad", label: "Tv Ad", group: "Offline", icon: Tv, color: "#334155" },
  { category: "source", id: "biz-directory", label: "Biz Directory", group: "Offline", icon: BookOpen, color: "#0EA5E9" },
  { category: "source", id: "workshop", label: "Workshop Course", group: "Offline", icon: GraduationCap, color: "#14B8A6" },
  { category: "source", id: "radio", label: "Radio", group: "Offline", icon: Radio, color: "#F97316" },
  { category: "source", id: "guest-blog", label: "Guest Blog", group: "Offline", icon: PenLine, color: "#22C55E" },
  { category: "source", id: "job-site", label: "Job Site", group: "Offline", icon: Briefcase, color: "#3B82F6" },
  { category: "source", id: "meeting", label: "Meeting", group: "Offline", icon: Users, color: "#22C55E" },
  { category: "source", id: "billboard", label: "Billboard", group: "Offline", icon: Flag, color: "#8B5CF6" },
  { category: "source", id: "business-card", label: "Business Card", group: "Offline", icon: IdCard, color: "#0EA5E9" },
  { category: "source", id: "career-site", label: "Career Site", group: "Offline", icon: GraduationCap, color: "#3B82F6" },
  { category: "source", id: "phone", label: "Phone", group: "Offline", icon: Phone, color: "#22C55E" },
  { category: "source", id: "report", label: "Report", group: "Offline", icon: FileText, color: "#64748B" },
  { category: "source", id: "qr-code", label: "Qr Code", group: "Offline", icon: QrCode, color: "#334155" },
];

// ---------------------------------------------------------------------------
// Pages — miniatura de página (chrome de navegador + corpo + CTA opcional).
// ---------------------------------------------------------------------------

export const PAGES: PageItem[] = [
  { category: "page", id: "generic-page", label: "Generic Page", group: "Pages", bodyIcon: BookOpen, lines: 3 },
  { category: "page", id: "download", label: "Download", group: "Pages", bodyIcon: CloudUpload, lines: 0, cta: "DOWNLOAD" },
  { category: "page", id: "opt-in", label: "Opt In", group: "Pages", bodyIcon: DownloadIcon, lines: 2, cta: "OPT IN" },
  { category: "page", id: "order-page", label: "Order Page", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "sales-page", label: "Sales Page", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "CALL TO ACTION" },
  { category: "page", id: "sales-page-vsl", label: "Sales Page VSL", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "CALL TO ACTION" },
  { category: "page", id: "calendar", label: "Calendar", group: "Pages", bodyIcon: Calendar, lines: 0 },
  { category: "page", id: "survey", label: "Survey", group: "Pages", bodyIcon: ListChecks, lines: 2, cta: "CALL TO ACTION" },
  { category: "page", id: "upsell-oto", label: "Upsell Oto", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "webinar-live", label: "Webinar Live", group: "Pages", bodyIcon: UserCircle, lines: 2 },
  { category: "page", id: "webinar-replay", label: "Webinar Replay", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "blog-post", label: "Blog Post", group: "Pages", bodyIcon: Newspaper, lines: 3 },
  { category: "page", id: "members-area", label: "Members Area", group: "Pages", bodyIcon: UserCircle, lines: 3 },
  { category: "page", id: "thank-you", label: "Thank You", group: "Pages", bodyIcon: CheckCircle2, lines: 2, cta: "CALL TO ACTION" },
  { category: "page", id: "popup", label: "Popup", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "CALL TO ACTION" },
];

// ---------------------------------------------------------------------------
// Actions — evento que dispara a mudança de etapa (losango colorido).
// ---------------------------------------------------------------------------

export const ACTIONS: ActionItem[] = [
  // Conversion
  { category: "action", id: "purchase", label: "Purchase", group: "Conversion Actions", icon: DollarSign, color: "#22C55E" },
  { category: "action", id: "form-completed", label: "Form Completed", group: "Conversion Actions", icon: ClipboardCheck, color: "#EAB308" },
  { category: "action", id: "schedule-call", label: "Schedule Call", group: "Conversion Actions", icon: CalendarCheck, color: "#3B82F6" },
  { category: "action", id: "deal-won", label: "Deal Won", group: "Conversion Actions", icon: Handshake, color: "#22C55E" },

  // Engagement
  { category: "action", id: "watch-video", label: "Watch Video", group: "Engagement Actions", icon: PlayCircle, color: "#EF4444" },
  { category: "action", id: "link-click", label: "Link Click", group: "Engagement Actions", icon: MousePointerClick, color: "#14B8A6" },
  { category: "action", id: "scroll", label: "Scroll", group: "Engagement Actions", icon: ArrowDownUp, color: "#3B82F6" },
  { category: "action", id: "button-click", label: "Button Click", group: "Engagement Actions", icon: MousePointer2, color: "#A855F7" },
  { category: "action", id: "deal-status", label: "Deal Status", group: "Engagement Actions", icon: Handshake, color: "#F97316" },

  // Integration
  { category: "action", id: "ghl-appointment", label: "GHL Appointment", group: "Integration Actions", icon: CalendarClock, color: "#3B82F6" },
  { category: "action", id: "ghl-order", label: "GHL Order", group: "Integration Actions", icon: DollarSign, color: "#22C55E" },
  { category: "action", id: "ghl-opportunity", label: "GHL Opportunity", group: "Integration Actions", icon: Handshake, color: "#F97316" },
  { category: "action", id: "ghl-opportunity-won", label: "GHL Opportunity Won", group: "Integration Actions", icon: Handshake, color: "#22C55E" },
  { category: "action", id: "hubspot-deal", label: "Hubspot Deal", group: "Integration Actions", icon: Handshake, color: "#F97316" },
  { category: "action", id: "hubspot-deal-won", label: "Hubspot Deal Won", group: "Integration Actions", icon: Handshake, color: "#22C55E" },

  // Custom
  { category: "action", id: "add-to-list", label: "Add To List", group: "Custom Actions", icon: ListPlus, color: "#64748B" },
  { category: "action", id: "contact", label: "Contact", group: "Custom Actions", icon: MessageSquare, color: "#1E293B" },
  { category: "action", id: "request-consultation", label: "Request Consultation", group: "Custom Actions", icon: FileText, color: "#A855F7" },
  { category: "action", id: "request-info", label: "Request Info", group: "Custom Actions", icon: FileQuestion, color: "#3B82F6" },
  { category: "action", id: "popup-action", label: "Popup", group: "Custom Actions", icon: AppWindow, color: "#EC4899" },
  { category: "action", id: "add-to-cart", label: "Add To Cart", group: "Custom Actions", icon: ShoppingCart, color: "#14B8A6" },
  { category: "action", id: "add-tag", label: "Add Tag", group: "Custom Actions", icon: Tag, color: "#F97316" },
];

// ---------------------------------------------------------------------------
// IA — LLMs, blocos de um fluxo de IA, automação e bancos de dados, pra
// desenhar o fluxo de IA junto do funil (quadrado arredondado). Marcas sem logo
// no simple-icons (OpenAI, Groq, Grok, Pinecone) usam ícone lucide + cor da marca.
// ---------------------------------------------------------------------------

export const AI_ITEMS: AiItem[] = [
  // LLMs
  { category: "ai", id: "openai", label: "OpenAI (GPT)", group: "LLMs", icon: Sparkles, color: "#10A37F" },
  { category: "ai", id: "claude", label: "Claude", group: "LLMs", icon: SiClaude, color: "#D97757" },
  { category: "ai", id: "gemini", label: "Gemini", group: "LLMs", icon: SiGooglegemini, color: "#8E75B2" },
  { category: "ai", id: "mistral", label: "Mistral", group: "LLMs", icon: SiMistralai, color: "#FA520F" },
  { category: "ai", id: "deepseek", label: "DeepSeek", group: "LLMs", icon: SiDeepseek, color: "#4D6BFE" },
  { category: "ai", id: "llama", label: "Llama (Meta)", group: "LLMs", icon: SiMeta, color: "#0467DF" },
  { category: "ai", id: "grok", label: "Grok", group: "LLMs", icon: Zap, color: "#000000", mono: true },
  { category: "ai", id: "perplexity", label: "Perplexity", group: "LLMs", icon: SiPerplexity, color: "#1FB8CD" },
  { category: "ai", id: "groq", label: "Groq", group: "LLMs", icon: Cpu, color: "#F55036" },
  { category: "ai", id: "openrouter", label: "OpenRouter", group: "LLMs", icon: SiOpenrouter, color: "#6566F1" },
  { category: "ai", id: "ollama", label: "Ollama (local)", group: "LLMs", icon: SiOllama, color: "#000000", mono: true },
  { category: "ai", id: "huggingface", label: "Hugging Face", group: "LLMs", icon: SiHuggingface, color: "#FF9D00" },
  { category: "ai", id: "elevenlabs", label: "ElevenLabs (voz)", group: "LLMs", icon: SiElevenlabs, color: "#000000", mono: true },

  // Blocos de IA
  { category: "ai", id: "ai-agent", label: "Agente de IA", group: "Blocos de IA", icon: Bot, color: "#8B5CF6" },
  { category: "ai", id: "prompt", label: "Prompt", group: "Blocos de IA", icon: MessageSquareText, color: "#6366F1" },
  { category: "ai", id: "knowledge-base", label: "Base de conhecimento (RAG)", group: "Blocos de IA", icon: BookOpenText, color: "#0EA5E9" },
  { category: "ai", id: "embeddings", label: "Embeddings", group: "Blocos de IA", icon: Layers, color: "#14B8A6" },
  { category: "ai", id: "memory", label: "Memória", group: "Blocos de IA", icon: Brain, color: "#EC4899" },
  { category: "ai", id: "tool-mcp", label: "Ferramenta / MCP", group: "Blocos de IA", icon: Wrench, color: "#F97316" },
  { category: "ai", id: "classifier", label: "Classificador", group: "Blocos de IA", icon: Split, color: "#EAB308" },
  { category: "ai", id: "human-review", label: "Revisão humana", group: "Blocos de IA", icon: UserCheck, color: "#22C55E" },
  { category: "ai", id: "langchain", label: "LangChain", group: "Blocos de IA", icon: SiLangchain, color: "#1C3C3C", mono: true },

  // Time de agentes — pra desenhar um time de IA (quem orquestra, quem é agente,
  // que habilidade cada um tem, o que um entrega ao outro). Ícones desenhados à
  // mão em agentIcons.tsx: nenhuma lib já usada tem esses conceitos.
  { category: "ai", id: "founder", label: "Fundador (humano)", group: "Time de agentes", icon: FounderIcon, color: "#FF3D22" },
  { category: "ai", id: "orchestrator", label: "Orquestrador", group: "Time de agentes", icon: OrchestratorIcon, color: "#2563EB" },
  { category: "ai", id: "agent", label: "Agente", group: "Time de agentes", icon: AgentIcon, color: "#7C3AED" },
  { category: "ai", id: "skill", label: "Habilidade", group: "Time de agentes", icon: SkillIcon, color: "#F59E0B" },
  { category: "ai", id: "handoff", label: "Contrato de entrega", group: "Time de agentes", icon: HandoffIcon, color: "#64748B" },
  { category: "ai", id: "quality-check", label: "Verificador de qualidade", group: "Time de agentes", icon: QualityCheckIcon, color: "#16A34A" },
  { category: "ai", id: "metrics-dashboard", label: "Painel de métricas", group: "Time de agentes", icon: MetricsIcon, color: "#0891B2" },
  { category: "ai", id: "customer-journey", label: "Jornada do cliente", group: "Time de agentes", icon: JourneyIcon, color: "#DB2777" },
  { category: "ai", id: "awareness-level", label: "Nível de consciência", group: "Time de agentes", icon: AwarenessIcon, color: "#9333EA" },
  { category: "ai", id: "buying-stage", label: "Estágio de compra", group: "Time de agentes", icon: BuyingStageIcon, color: "#EA580C" },

  // Automação
  { category: "ai", id: "n8n", label: "n8n", group: "Automação", icon: SiN8n, color: "#EA4B71" },
  { category: "ai", id: "make", label: "Make", group: "Automação", icon: SiMake, color: "#6D00CC" },
  { category: "ai", id: "zapier", label: "Zapier", group: "Automação", icon: SiZapier, color: "#FF4F00" },
  { category: "ai", id: "webhook", label: "Webhook", group: "Automação", icon: Webhook, color: "#C73A63" },
  { category: "ai", id: "http-request", label: "Requisição HTTP", group: "Automação", icon: Globe, color: "#3B82F6" },
  { category: "ai", id: "schedule", label: "Agendamento", group: "Automação", icon: Clock, color: "#64748B" },
  { category: "ai", id: "whatsapp", label: "WhatsApp", group: "Automação", icon: SiWhatsapp, color: "#25D366" },
  { category: "ai", id: "chatwoot", label: "Chatwoot", group: "Automação", icon: SiChatwoot, color: "#1F93FF" },
  { category: "ai", id: "resend", label: "Resend (e-mail)", group: "Automação", icon: SiResend, color: "#000000", mono: true },

  // Bancos de dados
  { category: "ai", id: "supabase", label: "Supabase", group: "Bancos de dados", icon: SiSupabase, color: "#3FCF8E" },
  { category: "ai", id: "postgresql", label: "PostgreSQL", group: "Bancos de dados", icon: SiPostgresql, color: "#4169E1" },
  { category: "ai", id: "mysql", label: "MySQL", group: "Bancos de dados", icon: SiMysql, color: "#4479A1" },
  { category: "ai", id: "mongodb", label: "MongoDB", group: "Bancos de dados", icon: SiMongodb, color: "#47A248" },
  { category: "ai", id: "redis", label: "Redis", group: "Bancos de dados", icon: SiRedis, color: "#FF4438" },
  { category: "ai", id: "firebase", label: "Firebase", group: "Bancos de dados", icon: SiFirebase, color: "#DD2C00" },
  { category: "ai", id: "neon", label: "Neon", group: "Bancos de dados", icon: SiNeon, color: "#00E599" },
  { category: "ai", id: "sqlite", label: "SQLite", group: "Bancos de dados", icon: SiSqlite, color: "#0F80CC" },
  { category: "ai", id: "airtable", label: "Airtable", group: "Bancos de dados", icon: SiAirtable, color: "#18BFFF" },
  { category: "ai", id: "google-sheets", label: "Google Sheets", group: "Bancos de dados", icon: SiGooglesheets, color: "#34A853" },
  { category: "ai", id: "notion", label: "Notion", group: "Bancos de dados", icon: SiNotion, color: "#000000", mono: true },
  { category: "ai", id: "qdrant", label: "Qdrant", group: "Bancos de dados", icon: SiQdrant, color: "#DC244C" },
  { category: "ai", id: "pinecone", label: "Pinecone", group: "Bancos de dados", icon: Boxes, color: "#000000", mono: true },
  { category: "ai", id: "database", label: "Banco de dados", group: "Bancos de dados", icon: Database, color: "#64748B" },

  // Pesquisa e dados — scraping, busca com IA e dados do Google/Meta. Firecrawl,
  // Exa, Apify, Tavily, Google Trends e Google Meu Negócio não têm logo no
  // simple-icons: ícone lucide + cor da marca.
  { category: "ai", id: "firecrawl", label: "Firecrawl", group: "Pesquisa e dados", icon: Flame, color: "#FA5D19" },
  { category: "ai", id: "exa", label: "Exa", group: "Pesquisa e dados", icon: Telescope, color: "#1F40ED" },
  { category: "ai", id: "apify", label: "Apify", group: "Pesquisa e dados", icon: Bug, color: "#97D700" },
  { category: "ai", id: "tavily", label: "Tavily", group: "Pesquisa e dados", icon: ScanSearch, color: "#468BFF" },
  { category: "ai", id: "google-trends", label: "Google Trends", group: "Pesquisa e dados", icon: TrendingUp, color: "#4285F4" },
  { category: "ai", id: "google-search-console", label: "Google Search Console", group: "Pesquisa e dados", icon: SiGooglesearchconsole, color: "#458CF5" },
  { category: "ai", id: "google-analytics", label: "Google Analytics", group: "Pesquisa e dados", icon: SiGoogleanalytics, color: "#E37400" },
  { category: "ai", id: "google-business", label: "Google Meu Negócio", group: "Pesquisa e dados", icon: Store, color: "#34A853" },
  { category: "ai", id: "meta-ad-library", label: "Biblioteca de anúncios (Meta)", group: "Pesquisa e dados", icon: SiMeta, color: "#0467DF" },
  { category: "ai", id: "meta-pixel", label: "Meta (pixel e conversões)", group: "Pesquisa e dados", icon: SiMeta, color: "#0467DF" },

  // Produção e gestão — design, vídeo e gestão do projeto. Canva e CapCut não
  // têm logo no simple-icons. Notion já está em Bancos de dados.
  { category: "ai", id: "canva", label: "Canva", group: "Produção e gestão", icon: Palette, color: "#00C4CC" },
  { category: "ai", id: "figma", label: "Figma", group: "Produção e gestão", icon: SiFigma, color: "#F24E1E" },
  { category: "ai", id: "capcut", label: "CapCut", group: "Produção e gestão", icon: Scissors, color: "#000000", mono: true },
  { category: "ai", id: "clickup", label: "ClickUp", group: "Produção e gestão", icon: SiClickup, color: "#7B68EE" },
  { category: "ai", id: "twenty", label: "Twenty (CRM)", group: "Produção e gestão", icon: SiTwenty, color: "#000000", mono: true },

  // Rastreio do lead — o que a pessoa faz no site e a nota que ela ganha.
  { category: "ai", id: "cookie-consent", label: "Aviso de cookies", group: "Rastreio do lead", icon: Cookie, color: "#C4894B" },
  { category: "ai", id: "exit-intent", label: "Saída do site", group: "Rastreio do lead", icon: LogOut, color: "#E11D48" },
  { category: "ai", id: "lead-score", label: "Nota do lead", group: "Rastreio do lead", icon: Gauge, color: "#0891B2" },
  { category: "ai", id: "lead-ideal", label: "Lead ideal", group: "Rastreio do lead", icon: BadgeCheck, color: "#16A34A" },
  { category: "ai", id: "lead-incomplete", label: "Lead incompleto", group: "Rastreio do lead", icon: UserX, color: "#F59E0B" },
];

// ---------------------------------------------------------------------------
// Social — cada rede é um grupo e cada formato dela (Stories, Feed, Live...)
// é um item: ícone da rede com o selo do formato no canto. Fecha com Blog.
// ---------------------------------------------------------------------------

function network(group: string, slug: string, icon: IconComponent, color: string, mono?: boolean) {
  return (id: string, tileLabel: string, format?: LucideIcon): SocialItem => ({
    category: "social",
    id: `${slug}-${id}`,
    label: `${group} ${tileLabel}`,
    tileLabel,
    group,
    icon,
    color,
    format,
    mono,
  });
}

const ig = network("Instagram", "instagram", SiInstagram, "#E4405F");
const fb = network("Facebook", "facebook", SiFacebook, "#0866FF");
const wa = network("WhatsApp", "whatsapp", SiWhatsapp, "#25D366");
const tt = network("TikTok", "tiktok", SiTiktok, "#000000", true);
const yt = network("YouTube", "youtube", SiYoutube, "#FF0000");
const li = network("LinkedIn", "linkedin", LinkedinIcon, "#0A66C2");
const x = network("X", "x", SiX, "#000000", true);
const th = network("Threads", "threads", SiThreads, "#000000", true);
const pin = network("Pinterest", "pinterest", SiPinterest, "#BD081C");
const kw = network("Kwai", "kwai", Video, "#FF7700");
const snap = network("Snapchat", "snapchat", SiSnapchat, "#F7D000");
const tg = network("Telegram", "telegram", SiTelegram, "#26A5E4");
const dc = network("Discord", "discord", SiDiscord, "#5865F2");
const rd = network("Reddit", "reddit", SiReddit, "#FF4500");
const tw = network("Twitch", "twitch", SiTwitch, "#9146FF");
const bs = network("Bluesky", "bluesky", SiBluesky, "#0085FF");

const blog = (id: string, label: string, icon: IconComponent, color: string, mono?: boolean): SocialItem => ({
  category: "social",
  id,
  label,
  tileLabel: label,
  group: "Blog",
  icon,
  color,
  mono,
});

export const SOCIAL_ITEMS: SocialItem[] = [
  ig("feed", "Feed", LayoutGrid),
  ig("carrossel", "Carrossel", GalleryHorizontalEnd),
  ig("reels", "Reels", Clapperboard),
  ig("stories", "Stories", CircleDashed),
  ig("live", "Live", Radio),
  ig("direct", "Direct", Send),
  ig("destaques", "Destaques", Star),
  ig("bio", "Link na bio", LinkIcon),

  fb("feed", "Feed", LayoutGrid),
  fb("reels", "Reels", Clapperboard),
  fb("stories", "Stories", CircleDashed),
  fb("live", "Live", Radio),
  fb("messenger", "Messenger", Send),
  fb("grupo", "Grupo", Users),
  fb("pagina", "Página", Flag),
  fb("marketplace", "Marketplace", Store),

  wa("conversa", "Conversa", MessageCircle),
  wa("grupo", "Grupo", Users),
  wa("comunidade", "Comunidade", Hash),
  wa("canal", "Canal", Megaphone),
  wa("status", "Status", CircleDashed),
  wa("catalogo", "Catálogo", ShoppingBag),

  tt("video", "Vídeo", Clapperboard),
  tt("carrossel", "Carrossel", GalleryHorizontalEnd),
  tt("stories", "Stories", CircleDashed),
  tt("live", "Live", Radio),
  tt("direct", "Direct", Send),
  tt("shop", "TikTok Shop", ShoppingBag),

  yt("video", "Vídeo", Play),
  yt("shorts", "Shorts", Clapperboard),
  yt("live", "Live", Radio),
  yt("comunidade", "Comunidade", MessagesSquare),
  yt("playlist", "Playlist", ListVideo),
  yt("podcast", "Podcast", Headphones),

  li("post", "Post", PenLine),
  li("artigo", "Artigo", FileText),
  li("carrossel", "Carrossel", GalleryHorizontalEnd),
  li("newsletter", "Newsletter", Mail),
  li("video", "Vídeo", Play),
  li("live", "Live", Radio),
  li("mensagem", "Mensagem", Send),
  li("pagina", "Página da empresa", Building2),
  li("grupo", "Grupo", Users),

  x("post", "Post", PenLine),
  x("thread", "Thread", MessagesSquare),
  x("spaces", "Spaces", Mic),
  x("dm", "DM", Send),
  x("comunidade", "Comunidade", Users),

  th("post", "Post", PenLine),
  th("carrossel", "Carrossel", GalleryHorizontalEnd),

  pin("pin", "Pin", Pin),
  pin("video", "Pin de vídeo", Play),
  pin("pasta", "Pasta", Folder),

  kw("video", "Vídeo", Clapperboard),
  kw("live", "Live", Radio),

  snap("snap", "Snap", ImageIcon),
  snap("stories", "Stories", CircleDashed),
  snap("spotlight", "Spotlight", Clapperboard),

  tg("canal", "Canal", Megaphone),
  tg("grupo", "Grupo", Users),
  tg("conversa", "Conversa", MessageCircle),
  tg("bot", "Bot", Bot),

  dc("servidor", "Servidor", Server),
  dc("canal", "Canal", Hash),
  dc("voz", "Canal de voz", Mic),

  rd("post", "Post", PenLine),
  rd("comunidade", "Comunidade", Users),
  rd("comentario", "Comentário", MessageCircle),

  tw("live", "Live", Radio),
  tw("clipe", "Clipe", Scissors),

  bs("post", "Post", PenLine),

  blog("blog", "Blog", Rss, "#F97316"),
  blog("blog-post", "Post do blog", Newspaper, "#F97316"),
  blog("newsletter", "Newsletter", Mail, "#3B82F6"),
  blog("wordpress", "WordPress", SiWordpress, "#21759B"),
  blog("medium", "Medium", SiMedium, "#000000", true),
  blog("substack", "Substack", SiSubstack, "#FF6719"),
];

const BY_CATEGORY: Record<NodeCategory, CatalogItem[]> = {
  source: SOURCES,
  page: PAGES,
  action: ACTIONS,
  ai: AI_ITEMS,
  social: SOCIAL_ITEMS,
};

export function getCatalog(category: NodeCategory): CatalogItem[] {
  return BY_CATEGORY[category] ?? [];
}

export function findCatalogItem(
  category: NodeCategory,
  id: string,
): CatalogItem | undefined {
  return getCatalog(category).find((item) => item.id === id);
}

/** Agrupa mantendo a ordem em que os grupos aparecem no array de origem. */
export function groupByGroup<T extends { group: string }>(items: T[]): [string, T[]][] {
  const order: string[] = [];
  const map = new Map<string, T[]>();
  for (const item of items) {
    if (!map.has(item.group)) {
      map.set(item.group, []);
      order.push(item.group);
    }
    map.get(item.group)!.push(item);
  }
  return order.map((group) => [group, map.get(group)!]);
}
