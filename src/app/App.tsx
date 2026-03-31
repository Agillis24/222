import { useState, useMemo } from 'react';
import {
  ChevronDown, ChevronUp, Info, Printer, Copy, RotateCcw,
  Loader2, Upload, X, FileText, CheckCircle, XCircle,
  AlertTriangle, HelpCircle, ArrowRight, Scale,
  ClipboardList, AlertCircle, BookOpen, Lightbulb
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type ZadavatelType =
  | 'statCR' | 'CNB' | 'statniPO' | 'uzemniSamosprava'
  | 'jinaPravnickaOsoba' | 'dotovany' | 'sektorovy' | 'dobrovolny'
  | 'jinyOsoba' | '';

type VZRezim =
  | 'nadlimitni' | 'podlimitni' | 'maly_rozsah'
  | 'koncese_maly' | 'vyjimka_29' | 'vyjimka_30' | '';

type DruhVZ = 'dodavky' | 'sluzby' | 'stavebni_prace' | '';

interface FormData {
  zadavatelType: ZadavatelType;
  vzRezim: VZRezim;
  druhVZ: DruhVZ;
  predpokladanaHodnota: string;
  vyhrazenaZmena: 'ano' | 'ne' | '';
  vyhrazenaZmenaPopis: string;
  vyhrazenaZmenaDostacujici: 'ano' | 'ne' | '';
  vyhrazenaZmenaNemeniPovahu: 'ano' | 'ne' | '';
  podstatnaZmenaA: boolean;
  podstatnaZmenaAPopis: string;
  podstatnaZmenaB: boolean;
  podstatnaZmenaBPopis: string;
  podstatnaZmenaC: boolean;
  podstatnaZmenaCPopis: string;
  podstatnaZmenaZadna: boolean;
  podstatnaZmenaZadnaPopis: string;
  financniHodnota: string;
  deminimisNemeniPovahu: 'ano' | 'ne' | 'nevim' | '';
  predchoziZmeny: 'ano' | 'ne' | '';
  predchoziZmenyHodnota: string;
  dodatecnePrace: 'ano' | 'ne' | '';
  dodatecnePraceNezbytne: 'ano' | 'ne' | '';
  dodatecnePraceNemoznaZmena: 'ano' | 'ne' | '';
  dodatecnePraceZnacneObtize: 'ano' | 'ne' | '';
  nepredvidatelneOkolnosti: 'ano' | 'ne' | '';
  nepredvidatelneNemeniPovahu: 'ano' | 'ne' | 'nevim' | '';
  zamenaPolozek: 'ano' | 'ne' | '';
  zamenaPolozekSrovnatelnyDruh: boolean;
  zamenaPolozekCenaShodna: boolean;
  zamenaPolozekKvalitaShodna: boolean;
  zamenaPolozekPrehled: boolean;
  zmenaDodavatele: 'ano' | 'ne' | '';
  zmenaDodavateleDuvod: 'vyhrazena' | 'nastupnictvi' | 'smrt' | 'prevod_zavodu' | 'jiny' | '';
  zmenaDodavateleSplnujeKvalifikaci: 'ano' | 'ne' | 'neovereno' | '';
  slovniPopis: string;
}

// ─── Constants & Helpers ──────────────────────────────────────────────────────

const ZADAVATEL_OPTIONS = [
  { value: 'statCR', label: 'Česká republika', full: 'Veřejný zadavatel – Česká republika (§ 4 odst. 1 písm. a) ZZVZ)' },
  { value: 'CNB', label: 'Česká národní banka', full: 'Veřejný zadavatel – Česká národní banka (§ 4 odst. 1 písm. b) ZZVZ)' },
  { value: 'statniPO', label: 'Státní příspěvková organizace', full: 'Veřejný zadavatel – státní příspěvková organizace (§ 4 odst. 1 písm. c) ZZVZ)' },
  { value: 'uzemniSamosprava', label: 'Územní samosprávný celek / příspěvková org.', full: 'Veřejný zadavatel – územní samosprávný celek nebo jeho příspěvková organizace (§ 4 odst. 1 písm. d) ZZVZ)' },
  { value: 'jinaPravnickaOsoba', label: 'Jiná právnická osoba (§ 4/1/e)', full: 'Veřejný zadavatel – jiná právnická osoba dle § 4 odst. 1 písm. e) ZZVZ' },
  { value: 'dotovany', label: 'Dotovaný zadavatel', full: 'Dotovaný zadavatel (§ 4 odst. 2 ZZVZ)' },
  { value: 'sektorovy', label: 'Sektorový zadavatel', full: 'Sektorový zadavatel (§ 4 odst. 3 ZZVZ)' },
  { value: 'dobrovolny', label: 'Dobrovolný zadavatel', full: 'Dobrovolný zadavatel (§ 4 odst. 4 ZZVZ)' },
  { value: 'jinyOsoba', label: 'Jiná osoba', full: 'Jiná osoba (§ 4 odst. 5 ZZVZ)' },
];

const REZIM_OPTIONS = [
  { value: 'nadlimitni', label: 'Nadlimitní režim' },
  { value: 'podlimitni', label: 'Podlimitní režim' },
  { value: 'maly_rozsah', label: 'Veřejná zakázka malého rozsahu' },
  { value: 'koncese_maly', label: 'Koncese malého rozsahu' },
  { value: 'vyjimka_29', label: 'Výjimka dle § 29 ZZVZ' },
  { value: 'vyjimka_30', label: 'Výjimka dle § 30 ZZVZ' },
];

const DRUH_OPTIONS = [
  { value: 'dodavky', label: 'Dodávky' },
  { value: 'sluzby', label: 'Služby' },
  { value: 'stavebni_prace', label: 'Stavební práce' },
];

function getLabel(arr: { value: string; label: string }[], value: string) {
  return arr.find(o => o.value === value)?.label || '-';
}

function formatCurrency(num: number) {
  return num.toLocaleString('cs-CZ') + ' Kč';
}

function getNeprekrocitelnyLimit(zadavatelType: ZadavatelType, vzRezim: VZRezim, druhVZ: DruhVZ): number | null {
  if (vzRezim === 'maly_rozsah') return druhVZ === 'stavebni_prace' ? 9_000_000 : 3_000_000;
  if (vzRezim === 'koncese_maly') return 6_000_000;
  if (vzRezim === 'podlimitni') {
    if (['statCR', 'CNB', 'statniPO'].includes(zadavatelType)) {
      if (druhVZ === 'dodavky' || druhVZ === 'sluzby') return 3_491_000;
      if (druhVZ === 'stavebni_prace') return 134_764_000;
    }
    if (['uzemniSamosprava', 'jinaPravnickaOsoba', 'dotovany', 'jinyOsoba'].includes(zadavatelType)) {
      if (druhVZ === 'dodavky' || druhVZ === 'sluzby') return 5_386_000;
      if (druhVZ === 'stavebni_prace') return 134_764_000;
    }
    if (zadavatelType === 'sektorovy') {
      if (druhVZ === 'dodavky' || druhVZ === 'sluzby') return 10_773_000;
      if (druhVZ === 'stavebni_prace') return 134_764_000;
    }
  }
  return null;
}

// ─── Reusable UI ────────────────�������───────────────────────────────────────────

// Tooltip component
function Tooltip({ children }: { children: string }) {
  return (
    <div className="group relative inline-block">
      <Info className="w-3.5 h-3.5 text-gray-400 hover:text-purple-600 cursor-help transition-colors" />
      <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg max-w-xs w-max pointer-events-none">
        {children}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );
}

function InfoToggle({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 text-xs text-purple-700 hover:text-purple-900 transition-colors font-medium">
        <Info className="w-3.5 h-3.5" />
        <span>Právní vysvětlení</span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && (
        <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg text-xs text-purple-900 leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}

function SectionCard({ step, total, title, subtitle, icon, children }: {
  step?: number; total?: number; title: string; subtitle?: string;
  icon?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-4">
      <div className="px-6 pt-5 pb-1 border-b border-gray-100">
        <div className="flex items-start gap-3">
          {step !== undefined && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center text-sm font-bold mt-0.5">
              {step}
            </div>
          )}
          {icon && !step && <div className="flex-shrink-0 mt-0.5 text-purple-700">{icon}</div>}
          <div className="flex-1">
            <h2 className="text-base font-bold text-gray-900 leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {step !== undefined && total !== undefined && (
            <span className="text-xs text-gray-400 font-medium">{step}/{total}</span>
          )}
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

type StatusColor = 'green' | 'orange' | 'red' | 'blue' | 'gray';

function StatusBadge({ color, children }: { color: StatusColor; children: React.ReactNode }) {
  const styles: Record<StatusColor, string> = {
    green: 'bg-green-100 text-green-800 border-green-300',
    orange: 'bg-orange-100 text-orange-800 border-orange-300',
    red: 'bg-red-100 text-red-800 border-red-300',
    blue: 'bg-purple-100 text-purple-800 border-purple-300',
    gray: 'bg-gray-100 text-gray-600 border-gray-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${styles[color]}`}>
      {children}
    </span>
  );
}

function IntermediateResult({ color, title, children }: {
  color: StatusColor; title: string; children?: React.ReactNode;
}) {
  const styles: Record<StatusColor, { bg: string; border: string; title: string; icon: React.ReactNode }> = {
    green: { bg: 'bg-green-50', border: 'border-l-4 border-green-500', title: 'text-green-800', icon: <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" /> },
    orange: { bg: 'bg-orange-50', border: 'border-l-4 border-orange-400', title: 'text-orange-800', icon: <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0" /> },
    red: { bg: 'bg-red-50', border: 'border-l-4 border-red-500', title: 'text-red-800', icon: <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" /> },
    blue: { bg: 'bg-purple-50', border: 'border-l-4 border-purple-500', title: 'text-purple-800', icon: <Info className="w-5 h-5 text-purple-600 flex-shrink-0" /> },
    gray: { bg: 'bg-gray-50', border: 'border-l-4 border-gray-300', title: 'text-gray-700', icon: <HelpCircle className="w-5 h-5 text-gray-400 flex-shrink-0" /> },
  };
  const s = styles[color];
  return (
    <div className={`flex gap-3 p-4 rounded-r-lg ${s.bg} ${s.border} mt-4`}>
      {s.icon}
      <div>
        <div className={`text-sm font-semibold ${s.title}`}>{title}</div>
        {children && <div className={`text-xs mt-1 ${s.title} opacity-80`}>{children}</div>}
      </div>
    </div>
  );
}

function RadioGroup({ label, value, onChange, options, required, hint, tooltip }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string; description?: string }[];
  required?: boolean; hint?: string; tooltip?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
      <div className="space-y-2">
        {options.map((opt) => (
          <label key={opt.value} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${value === opt.value ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
            <input type="radio" value={opt.value} checked={value === opt.value} onChange={(e) => onChange(e.target.value)} className="w-4 h-4 text-purple-700 focus:ring-purple-700 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-gray-800">{opt.label}</div>
              {opt.description && <div className="text-xs text-gray-500 mt-0.5">{opt.description}</div>}
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

function CheckItem({ label, description, checked, onChange, highlight }: {
  label: string; description?: string; checked: boolean; onChange: (v: boolean) => void; highlight?: StatusColor;
}) {
  const hc: Record<StatusColor, string> = {
    green: 'border-green-400 bg-green-50',
    orange: 'border-orange-300 bg-orange-50',
    red: 'border-red-400 bg-red-50',
    blue: 'border-purple-300 bg-purple-50',
    gray: 'border-gray-200 bg-gray-50',
  };
  return (
    <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${checked && highlight ? hc[highlight] : checked ? 'border-purple-400 bg-purple-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 text-purple-700 border-gray-300 rounded focus:ring-purple-700 mt-0.5 flex-shrink-0" />
      <div>
        <div className="text-sm font-medium text-gray-800">{label}</div>
        {description && <div className="text-xs text-gray-500 mt-0.5">{description}</div>}
      </div>
    </label>
  );
}

function NumberInput({ label, value, onChange, required, suffix = 'Kč bez DPH', tooltip }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; suffix?: string; tooltip?: string;
}) {
  const fmt = (val: string) => {
    const n = val.replace(/\s/g, '');
    if (!n) return '';
    const parsed = parseInt(n, 10);
    if (isNaN(parsed)) return n;
    return parsed.toLocaleString('cs-CZ');
  };
  const handle = (val: string) => {
    const cleaned = val.replace(/\s/g, '').replace(/[^\d]/g, '');
    onChange(cleaned);
  };
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <div className="relative">
        <input type="text" value={fmt(value)} onChange={(e) => handle(e.target.value)}
          className="w-full px-4 py-2.5 pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent transition-all text-sm"
          placeholder="0" />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-medium pointer-events-none">{suffix}</span>
      </div>
    </div>
  );
}

function TextareaInput({ label, value, onChange, maxLength = 1000, rows = 3, required, placeholder, tooltip }: {
  label: string; value: string; onChange: (v: string) => void;
  maxLength?: number; rows?: number; required?: boolean; placeholder?: string; tooltip?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={maxLength} rows={rows} placeholder={placeholder}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent transition-all resize-none text-sm" />
      <div className="text-xs text-gray-400 text-right">{value.length} / {maxLength}</div>
    </div>
  );
}

function SelectInput({ label, value, onChange, options, required, tooltip }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; required?: boolean; tooltip?: string;
}) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm">
        {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    </div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

const STEPS = [
  { id: 'zadavatel', label: 'Zadavatel' },
  { id: 'zakazka', label: 'Zakázka' },
  { id: 'vyhrazena', label: 'Vyhrazená změna' },
  { id: 'podstatnost', label: 'Podstatnost' },
  { id: 'financni', label: 'Finanční test' },
  { id: 'dodatecne', label: 'Dod. plnění' },
  { id: 'nepredvidatelne', label: 'Nepředvídatelné' },
  { id: 'ostatni', label: 'Ostatní testy' },
  { id: 'popis', label: 'Popis + výstup' },
];

function ProgressBar({ formData }: { formData: FormData }) {
  const getCompleted = (): number => {
    let c = 0;
    // Krok 1: Typ zadavatele
    if (formData.zadavatelType) c++;
    // Krok 2: Identifikace veřejné zakázky
    if (formData.vzRezim && formData.druhVZ && formData.predpokladanaHodnota) c++;
    if (formData.vyhrazenaZmena) c++;
    if (formData.podstatnaZmenaA || formData.podstatnaZmenaB || formData.podstatnaZmenaC || formData.podstatnaZmenaZadna) c++;
    if (formData.financniHodnota) c++;
    if (formData.dodatecnePrace) c++;
    if (formData.nepredvidatelneOkolnosti) c++;
    if (formData.zmenaDodavatele) c++;
    if (formData.slovniPopis) c++;
    return c;
  };
  const completed = getCompleted();
  const pct = Math.round((completed / STEPS.length) * 100);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Průběh vyplňování</span>
        <span className="text-xs font-bold text-purple-700">{pct} %</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex gap-1 overflow-x-auto pb-1">
        {STEPS.map((step, idx) => (
          <div key={step.id} className={`flex-shrink-0 flex flex-col items-center gap-1 px-2 ${idx < completed ? 'opacity-100' : 'opacity-40'}`}>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${idx < completed ? 'bg-purple-700 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {idx < completed ? '✓' : idx + 1}
            </div>
            <span className="text-xs text-gray-500 whitespace-nowrap" style={{ fontSize: '10px' }}>{step.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

const INITIAL_FORM: FormData = {
  zadavatelType: '', vzRezim: '', druhVZ: '', predpokladanaHodnota: '',
  vyhrazenaZmena: '', vyhrazenaZmenaPopis: '', vyhrazenaZmenaDostacujici: '', vyhrazenaZmenaNemeniPovahu: '',
  podstatnaZmenaA: false, podstatnaZmenaAPopis: '',
  podstatnaZmenaB: false, podstatnaZmenaBPopis: '',
  podstatnaZmenaC: false, podstatnaZmenaCPopis: '',
  podstatnaZmenaZadna: false, podstatnaZmenaZadnaPopis: '',
  financniHodnota: '', deminimisNemeniPovahu: '', predchoziZmeny: '', predchoziZmenyHodnota: '',
  dodatecnePrace: '', dodatecnePraceNezbytne: '', dodatecnePraceNemoznaZmena: '', dodatecnePraceZnacneObtize: '',
  nepredvidatelneOkolnosti: '', nepredvidatelneNemeniPovahu: '',
  zamenaPolozek: '', zamenaPolozekSrovnatelnyDruh: false, zamenaPolozekCenaShodna: false, zamenaPolozekKvalitaShodna: false, zamenaPolozekPrehled: false,
  zmenaDodavatele: '', zmenaDodavateleDuvod: '', zmenaDodavateleSplnujeKvalifikaci: '',
  slovniPopis: '',
};

export default function App() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [showStanovisko, setShowStanovisko] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const upd = (key: keyof FormData, value: unknown) =>
    setFormData(prev => ({ ...prev, [key]: value }));

  // ── Computed
  const limit = useMemo(() =>
    getNeprekrocitelnyLimit(formData.zadavatelType, formData.vzRezim, formData.druhVZ),
    [formData.zadavatelType, formData.vzRezim, formData.druhVZ]
  );

  const predpHodnota = parseInt(formData.predpokladanaHodnota || '0', 10);
  const financHodnota = parseInt(formData.financniHodnota || '0', 10);
  const procenta = predpHodnota > 0 && financHodnota > 0 ? (financHodnota / predpHodnota) * 100 : null;
  const procentaLimit = formData.druhVZ === 'stavebni_prace' ? 15 : 10;

  const absolutniOK = limit !== null && financHodnota > 0 ? financHodnota < limit : null;
  const procentaOK = procenta !== null ? procenta < procentaLimit : null;
  const deminimisOK = absolutniOK === true && procentaOK === true && formData.deminimisNemeniPovahu === 'ano';

  const predchoziHodnota = parseInt(formData.predchoziZmenyHodnota || '0', 10);
  const kumulativni = predchoziHodnota + financHodnota;
  const kumulativniProcenta = predpHodnota > 0 && kumulativni > 0 ? (kumulativni / predpHodnota) * 100 : null;
  const limit30Prekrocen = kumulativniProcenta !== null ? kumulativniProcenta > 30 : false;

  const isPodstatna = formData.podstatnaZmenaA || formData.podstatnaZmenaB || formData.podstatnaZmenaC;
  const isNepodstatna = formData.podstatnaZmenaZadna && !isPodstatna;

  const vyhrazenaPlneSplnena = formData.vyhrazenaZmena === 'ano' && formData.vyhrazenaZmenaDostacujici === 'ano' && formData.vyhrazenaZmenaNemeniPovahu === 'ano';
  const vyhrazenaStopHere = vyhrazenaPlneSplnena;

  const dodatecneOK = formData.dodatecnePrace === 'ano' && formData.dodatecnePraceNezbytne === 'ano' && formData.dodatecnePraceNemoznaZmena === 'ano' && formData.dodatecnePraceZnacneObtize === 'ano' && !limit30Prekrocen;

  const nepredvidatelneOK = formData.nepredvidatelneOkolnosti === 'ano' && formData.nepredvidatelneNemeniPovahu === 'ano' && !limit30Prekrocen;

  const zamenaOK = formData.zamenaPolozek === 'ano' && formData.zamenaPolozekSrovnatelnyDruh && formData.zamenaPolozekCenaShodna && formData.zamenaPolozekKvalitaShodna && formData.zamenaPolozekPrehled;

  const zmenaDodavateleOK = formData.zmenaDodavatele === 'ano' && (
    formData.zmenaDodavateleDuvod === 'vyhrazena' ||
    (['nastupnictvi', 'smrt', 'prevod_zavodu'].includes(formData.zmenaDodavateleDuvod) && formData.zmenaDodavateleSplnujeKvalifikaci === 'ano')
  );

  // ── Výsledný verdict
  type Verdict = { status: 'pripustna' | 'nepripustna' | 'sporna' | 'neznamo'; paragraf: string; reason: string; needsDodatek: boolean; needsOznameni: boolean };

  const verdict: Verdict = useMemo(() => {
    if (vyhrazenaStopHere) return { status: 'pripustna', paragraf: '§ 222 odst. 2 / § 100 odst. 1 ZZVZ', reason: 'Vyhrazená změna – přípustná bez nového ZŘ.', needsDodatek: true, needsOznameni: false };
    if (isNepodstatna) return { status: 'pripustna', paragraf: '§ 222 odst. 3 ZZVZ (a contrario)', reason: 'Změna nevykazuje znaky podstatné změny dle § 222 odst. 3.', needsDodatek: true, needsOznameni: false };
    if (deminimisOK) return { status: 'pripustna', paragraf: '§ 222 odst. 4 ZZVZ', reason: `Splněna de minimis výjimka (hodnota < ${procentaLimit} % a < nadlimitní práh, nemění povahu VZ).`, needsDodatek: true, needsOznameni: false };
    if (dodatecneOK) return { status: 'pripustna', paragraf: '§ 222 odst. 5 ZZVZ', reason: 'Přípustné jako nezbytné dodatečné plnění od původního dodavatele.', needsDodatek: true, needsOznameni: true };
    if (nepredvidatelneOK) return { status: 'pripustna', paragraf: '§ 222 odst. 6 ZZVZ', reason: 'Přípustná z důvodu nepředvídatelných okolností, nemění povahu VZ, v rámci 30% limitu.', needsDodatek: true, needsOznameni: true };
    if (zamenaOK) return { status: 'pripustna', paragraf: '§ 222 odst. 7 ZZVZ', reason: 'Záměna položek soupisu splňuje všechny podmínky.', needsDodatek: true, needsOznameni: false };
    if (zmenaDodavateleOK) return { status: 'pripustna', paragraf: '§ 222 odst. 10 ZZVZ', reason: 'Změna dodavatele na základě zákonného titulu, nový dodavatel splňuje kvalifikaci.', needsDodatek: true, needsOznameni: false };
    if (isPodstatna && formData.deminimisNemeniPovahu === 'ne' && formData.dodatecnePrace === 'ne' && formData.nepredvidatelneOkolnosti === 'ne') {
      return { status: 'nepripustna', paragraf: '§ 222 odst. 3 ZZVZ', reason: 'Jedná se o podstatnou změnu a žádná zákonná výjimka není splněna.', needsDodatek: false, needsOznameni: false };
    }
    if (limit30Prekrocen) return { status: 'nepripustna', paragraf: '§ 222 odst. 9 ZZVZ', reason: 'Kumulativní 30% limit dle § 222 odst. 9 ZZVZ je překročen.', needsDodatek: false, needsOznameni: false };
    return { status: 'neznamo', paragraf: '', reason: 'Doplňte všechna relevantní pole pro zobrazení závěru.', needsDodatek: false, needsOznameni: false };
  }, [vyhrazenaStopHere, isNepodstatna, deminimisOK, dodatecneOK, nepredvidatelneOK, zamenaOK, zmenaDodavateleOK, isPodstatna, formData, limit30Prekrocen, procentaLimit]);

  // ── Handlers
  const handleGenerate = () => {
    if (!formData.zadavatelType || !formData.vzRezim || !formData.druhVZ || !formData.predpokladanaHodnota) {
      alert('Vyplňte prosím povinná pole v sekci 1 (označena *).');
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setShowStanovisko(true);
      setTimeout(() => document.getElementById('stanovisko')?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, 1200);
  };

  const handleCopy = () => {
    const el = document.getElementById('stanovisko-text');
    if (el) { navigator.clipboard.writeText(el.innerText); alert('Stanovisko zkopírováno.'); }
  };

  const handleReset = () => {
    if (confirm('Smazat všechna data a začít znovu?')) {
      setFormData(INITIAL_FORM);
      setShowStanovisko(false);
      setUploadedFiles([]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setUploadedFiles(p => [...p, ...Array.from(e.target.files!)]);
  };
  const removeFile = (i: number) => setUploadedFiles(p => p.filter((_, idx) => idx !== i));
  const fmtSize = (b: number) => b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;

  // ── Verdict display helper
  const verdictStyle = {
    pripustna: { bg: 'bg-green-50 border-green-500', text: 'text-green-800', icon: <CheckCircle className="w-6 h-6 text-green-600" />, label: 'PŘÍPUSTNÁ ZMĚNA' },
    nepripustna: { bg: 'bg-red-50 border-red-500', text: 'text-red-800', icon: <XCircle className="w-6 h-6 text-red-600" />, label: 'NEPŘÍPUSTNÁ – vyžaduje nové ZŘ' },
    sporna: { bg: 'bg-orange-50 border-orange-400', text: 'text-orange-800', icon: <AlertTriangle className="w-6 h-6 text-orange-500" />, label: 'SPORNÁ / VYSOCE RIZIKOVÁ' },
    neznamo: { bg: 'bg-gray-50 border-gray-300', text: 'text-gray-600', icon: <HelpCircle className="w-6 h-6 text-gray-400" />, label: 'DOPLŇTE ÚDAJE' },
  };
  const vs = verdictStyle[verdict.status];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <Scale className="w-7 h-7 text-purple-200" />
            <div>
              <h1 className="text-xl font-bold leading-tight">Kalkulačka změny veřejné zakázky</h1>
              <p className="text-purple-100 text-xs mt-0.5">Posouzení dle § 222 zákona č. 134/2016 Sb. (ZZVZ) – interaktivní rozhodovací systém</p>
            </div>
          </div>
          {/* Live verdict badge in header */}
          {verdict.status !== 'neznamo' && (
            <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 ${vs.bg} ${vs.text}`}>
              {vs.icon}
              <span className="text-sm font-bold">{vs.label}</span>
              {verdict.paragraf && <span className="text-xs opacity-70">({verdict.paragraf})</span>}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">

        {/* Progress */}
        <ProgressBar formData={formData} />

        {/* ══════════════════════════════════════════
            SEKCE 1 – IDENTIFIKACE
        ═════════════════════════════════��════════ */}
        {/* ══════════════════════════════════════════
            SEKCE 1 – IDENTIFIKACE ZADAVATELE
        ══════════════════════════════════════════ */}
        <SectionCard step={1} total={9} title="Identifikace zadavatele" subtitle="Typ zadavatele pro určení nadlimitních prahů">
          <div className="space-y-4">
            {/* Typ zadavatele */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
                <span>Typ zadavatele <span className="text-red-500">*</span></span>
                <Tooltip>Určete typ zadavatele podle § 4 ZZVZ. Typ ovlivňuje nadlimitní prahy pro změny závazku.</Tooltip>
              </label>
              <select value={formData.zadavatelType} onChange={e => upd('zadavatelType', e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm transition-all">
                <option value="">— Vyberte typ zadavatele —</option>
                {ZADAVATEL_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.full}</option>)}
              </select>
              <InfoToggle>
                Typ zadavatele je klíčový pro stanovení nadlimitních prahů dle nařízení vlády č. 405/2023 Sb. a evropských nařízení platných od 1. 1. 2026.
                Stát, ČNB a státní PO mají nižší prahy (3 491 000 Kč pro dodávky/služby) než územní samospráva (5 386 000 Kč) nebo sektorový zadavatel (10 773 000 Kč).
              </InfoToggle>
            </div>
          </div>
        </SectionCard>

        {/* ══════════════════════════════════════════
            SEKCE 2 – IDENTIFIKACE VEŘEJNÉ ZAKÁZKY
        ══════════════════════════════════════════ */}
        <SectionCard step={2} total={9} title="Identifikace veřejné zakázky" subtitle="Základní parametry veřejné zakázky">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Druh VZ */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
                  <span>Druh veřejné zakázky <span className="text-red-500">*</span></span>
                  <Tooltip>Určete předmět VZ: dodávky, služby nebo stavební práce. Ovlivňuje limity de minimis (10 % nebo 15 %).</Tooltip>
                </label>
                <select value={formData.druhVZ} onChange={e => upd('druhVZ', e.target.value as DruhVZ)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm">
                  <option value="">— Druh VZ —</option>
                  {DRUH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              {/* Režim VZ */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
                  <span>Režim veřejné zakázky <span className="text-red-500">*</span></span>
                  <Tooltip>Zadávací režim původní VZ: nadlimitní, podlimitní, zakázka malého rozsahu atp.</Tooltip>
                </label>
                <select value={formData.vzRezim} onChange={e => upd('vzRezim', e.target.value as VZRezim)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm">
                  <option value="">— Režim VZ —</option>
                  {REZIM_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {(formData.vzRezim === 'vyjimka_29' || formData.vzRezim === 'vyjimka_30') && (
              <IntermediateResult color="orange" title={`Výjimka dle § ${formData.vzRezim === 'vyjimka_29' ? '29' : '30'} ZZVZ`}>
                U výjimek dle § 29 nebo § 30 ZZVZ se pravidla § 222 mohou uplatňovat odlišně nebo vůbec. Doporučujeme individuální konzultaci.
              </IntermediateResult>
            )}

            <NumberInput 
              label="Předpokládaná hodnota veřejné zakázky" 
              value={formData.predpokladanaHodnota} 
              onChange={v => upd('predpokladanaHodnota', v)} 
              required 
              tooltip="Původní předpokládaná hodnota VZ bez DPH dle § 6 ZZVZ v době zahájení zadávacího řízení."
            />

            {/* Automaticky spočítaný limit */}
            {(formData.zadavatelType && formData.vzRezim && formData.druhVZ && formData.predpokladanaHodnota) && (
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg space-y-2">
                <div className="text-xs font-semibold text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5" /> Automaticky stanovené limity
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">Nepřekročitelný limit (§ 222 odst. 1)</div>
                    <div className="font-bold text-purple-900">
                      {limit !== null ? formatCurrency(limit) : 'Nelze stanovit pro tento režim'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Limit de minimis ({procentaLimit} %)</div>
                    <div className="font-bold text-purple-900">
                      {predpHodnota > 0 ? formatCurrency(Math.round(predpHodnota * procentaLimit / 100)) : '—'}
                    </div>
                  </div>
                </div>
                {predpHodnota > 0 && limit !== null && predpHodnota > limit && (
                  <div className="text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded p-2">
                    ⚠️ Předpokládaná hodnota VZ přesahuje nadlimitní práh – jedná se o nadlimitní zakázku.
                  </div>
                )}
              </div>
            )}
          </div>
        </SectionCard>

        {/* ══════════════════════════════════════════
            SEKCE 3 – VYHRAZENÁ ZMĚNA (TEST 1)
        ══════════════════════════════════════════ */}
        <SectionCard step={3} total={9} title="Test 1: Vyhrazená změna" subtitle="§ 222 odst. 2 ve spojení s § 100 odst. 1 ZZVZ">
          <RadioGroup
            label="Je nastalá situace ře��itelná prostřednictvím vyhrazené změny dle § 100 odst. 1 ZZVZ, která byla uvedena v zadávací dokumentaci či smlouvě?"
            value={formData.vyhrazenaZmena}
            onChange={v => upd('vyhrazenaZmena', v)}
            tooltip="Zadavatel si může vyhradit právo změnit smlouvu, pokud změna byla předvídána v zadávací dokumentaci a ve smlouvě."
            options={[
              { value: 'ano', label: 'ANO', description: 'Situace je pokryta vyhrazenou změnou' },
              { value: 'ne', label: 'NE', description: 'Vyhrazená změna nebyla sjednána nebo nepokrývá tuto situaci' },
            ]}
          />
          <InfoToggle>
            <strong>§ 100 odst. 1 ZZVZ:</strong> Zadavatel si může změnu vyhradit, pokud jsou podmínky a obsah změny jednoznačně vymezeny
            a změna nemění celkovou povahu VZ. Dle judikatury ÚOHS (S0485/2017) musí být výhrada popsána tak přesně,
            aby nevyžadovala další jednání. Pouhé generické doložky (např. „cena se může měnit") nestačí.
          </InfoToggle>

          {formData.vyhrazenaZmena === 'ano' && (
            <div className="mt-4 space-y-4 pt-4 border-t border-gray-100">
              <TextareaInput
                label="Znění vyhrazené změny (citujte přesně ze zadávací dokumentace nebo smlouvy):"
                value={formData.vyhrazenaZmenaPopis}
                onChange={v => upd('vyhrazenaZmenaPopis', v)}
                placeholder="Přepište nebo parafrázujte přesné znění výhrady..."
                maxLength={1000}
                tooltip="Citujte přesné znění výhrady ze smlouvy nebo zadávací dokumentace."
              />
              <RadioGroup
                label="Pokrývá tato výhrada dostatečně určitě řešenou situaci?"
                value={formData.vyhrazenaZmenaDostacujici}
                onChange={v => upd('vyhrazenaZmenaDostacujici', v)}
                tooltip="Výhrada musí být natolik konkrétní, aby nevyžadovala další jednání o podmínkách změny."
                options={[
                  { value: 'ano', label: 'ANO – výhrada je dostatečně určitá' },
                  { value: 'ne', label: 'NE – výhrada je příliš obecná nebo tuto situaci nepokrývá' },
                ]}
              />
              <RadioGroup
                label="Nemění uvažovaná změna celkovou povahu veřejné zakázky?"
                value={formData.vyhrazenaZmenaNemeniPovahu}
                onChange={v => upd('vyhrazenaZmenaNemeniPovahu', v)}
                tooltip="Změna nesmí změnit charakter VZ tak, že by šlo o jinou zakázku (např. z dodávek na služby)."
                options={[
                  { value: 'ano', label: 'ANO – celková povaha VZ zůstává zachována' },
                  { value: 'ne', label: 'NE – změna by měnila celkovou povahu VZ' },
                ]}
              />
            </div>
          )}

          {/* Mezizávěr – vyhrazená změna */}
          {formData.vyhrazenaZmena === 'ano' && formData.vyhrazenaZmenaDostacujici && formData.vyhrazenaZmenaNemeniPovahu && (
            vyhrazenaPlneSplnena ? (
              <IntermediateResult color="green" title="✓ Mezizávěr: Změna může být posouzena jako přípustná vyhrazená změna dle § 222 odst. 2 ZZVZ.">
                Podmínky vyhrazené změny jsou splněny. Uzavřete dodatek ke smlouvě. Doporučujeme ověřit, zda jsou splněny přesně podmínky definované v ZD.
              </IntermediateResult>
            ) : (
              <IntermediateResult color="orange" title="⚠️ Mezizávěr: Vyhrazená změna zřejmě nepokrývá tuto situaci. Pokračujte posouzením dalších výjimek.">
                {formData.vyhrazenaZmenaDostacujici === 'ne' ? 'Výhrada je příliš obecná nebo nepokrývá tuto situaci přesně.' : 'Změna by měnila celkovou povahu VZ.'}
              </IntermediateResult>
            )
          )}
          {formData.vyhrazenaZmena === 'ne' && (
            <IntermediateResult color="blue" title="Pokračujte posouzením podstatnosti změny dle § 222 odst. 3 ZZVZ." />
          )}
        </SectionCard>

        {/* Zobrazit dál jen pokud vyhrazená změna nevyřešila situaci */}
        {/* Změněno: všechny sekce se nyní zobrazují vždy bez ohledu na odpovědi */}
        {true && (
          <>
            {/* ══════════════════════════════════════════
                SEKCE 4 – PODSTATNÁ ZMĚNA (TEST 2)
            ══════════════════════════════════════════ */}
            <SectionCard step={3} total={9} title="Test 2: Podstatná změna" subtitle="§ 222 odst. 3 ZZVZ – kritéria podstatné změny">
              <p className="text-sm text-gray-600 mb-4">
                Odpovězte na každou z níže uvedených otázek. Pokud je alespoň jedna odpověď <strong>ANO</strong>,
                existuje indicie podstatné změny – avšak i tehdy mohou být aplikovatelné výjimky.
              </p>

              {/* Kritérium a) */}
              <div className={`mb-3 p-4 rounded-lg border transition-colors ${formData.podstatnaZmenaA ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                <div className="font-medium text-sm text-gray-800 mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 bg-gray-200 text-gray-700 rounded-full text-xs font-bold">a</span>
                  <span className="flex-1">Mohla by změna umožnit účast jiných dodavatelů nebo ovlivnit výběr dodavatele v původním ZŘ?</span>
                  <Tooltip>Kritérium dle § 222 odst. 3 písm. a) – změna je podstatná, pokud rozšiřuje okruh potenciálních dodavatelů.</Tooltip>
                </div>
                <div className="flex gap-2">
                  {['ano', 'ne'].map(v => (
                    <label key={v} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer text-sm transition-colors ${formData.podstatnaZmenaA === (v === 'ano') ? (v === 'ano' ? 'border-red-400 bg-red-100 text-red-800 font-medium' : 'border-green-400 bg-green-50 text-green-800 font-medium') : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" checked={v === 'ano' ? formData.podstatnaZmenaA : !formData.podstatnaZmenaA && formData.podstatnaZmenaZadna !== true}
                        onChange={() => {
                          upd('podstatnaZmenaA', v === 'ano');
                          if (v === 'ano') upd('podstatnaZmenaZadna', false);
                        }} className="w-3.5 h-3.5" />{v.toUpperCase()}
                    </label>
                  ))}
                </div>
                {formData.podstatnaZmenaA && (
                  <div className="mt-3">
                    <TextareaInput 
                      label="Stručné odůvodnění (povinné):" 
                      value={formData.podstatnaZmenaAPopis} 
                      onChange={v => upd('podstatnaZmenaAPopis', v)} 
                      required 
                      maxLength={500} 
                      rows={2}
                      tooltip="Vysvětlete, proč by změna mohla ovlivnit okruh dodavatelů nebo jejich výběr."
                    />
                  </div>
                )}
              </div>

              {/* Kritérium b) */}
              <div className={`mb-3 p-4 rounded-lg border transition-colors ${formData.podstatnaZmenaB ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                <div className="font-medium text-sm text-gray-800 mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 bg-gray-200 text-gray-700 rounded-full text-xs font-bold">b</span>
                  <span className="flex-1">Mění změna ekonomickou rovnováhu závazku ve prospěch vybraného dodavatele způsobem nepředvídaným v původních podmínkách?</span>
                  <Tooltip>Kritérium dle § 222 odst. 3 písm. b) – nepředvídané změny ekonomické rovnováhy ve prospěch dodavatele.</Tooltip>
                </div>
                <div className="flex gap-2">
                  {['ano', 'ne'].map(v => (
                    <label key={v} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer text-sm transition-colors ${formData.podstatnaZmenaB === (v === 'ano') ? (v === 'ano' ? 'border-red-400 bg-red-100 text-red-800 font-medium' : 'border-green-400 bg-green-50 text-green-800 font-medium') : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" checked={v === 'ano' ? formData.podstatnaZmenaB : !formData.podstatnaZmenaB}
                        onChange={() => {
                          upd('podstatnaZmenaB', v === 'ano');
                          if (v === 'ano') upd('podstatnaZmenaZadna', false);
                        }} className="w-3.5 h-3.5" />{v.toUpperCase()}
                    </label>
                  ))}
                </div>
                {formData.podstatnaZmenaB && (
                  <div className="mt-3">
                    <TextareaInput 
                      label="Stručné odůvodnění (povinné):" 
                      value={formData.podstatnaZmenaBPopis} 
                      onChange={v => upd('podstatnaZmenaBPopis', v)} 
                      required 
                      maxLength={500} 
                      rows={2}
                      tooltip="Popište, jak změna mění ekonomickou rovnováhu smlouvy ve prospěch dodavatele."
                    />
                  </div>
                )}
              </div>

              {/* Kritérium c) */}
              <div className={`mb-3 p-4 rounded-lg border transition-colors ${formData.podstatnaZmenaC ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
                <div className="font-medium text-sm text-gray-800 mb-2 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 bg-gray-200 text-gray-700 rounded-full text-xs font-bold">c</span>
                  <span className="flex-1">Vede změna k významnému rozšíření rozsahu plnění veřejné zakázky?</span>
                  <Tooltip>Kritérium dle § 222 odst. 3 písm. c) – významné rozšíření rozsahu zakázky nad původní rámec.</Tooltip>
                </div>
                <div className="flex gap-2">
                  {['ano', 'ne'].map(v => (
                    <label key={v} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border cursor-pointer text-sm transition-colors ${formData.podstatnaZmenaC === (v === 'ano') ? (v === 'ano' ? 'border-red-400 bg-red-100 text-red-800 font-medium' : 'border-green-400 bg-green-50 text-green-800 font-medium') : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" checked={v === 'ano' ? formData.podstatnaZmenaC : !formData.podstatnaZmenaC}
                        onChange={() => {
                          upd('podstatnaZmenaC', v === 'ano');
                          if (v === 'ano') upd('podstatnaZmenaZadna', false);
                        }} className="w-3.5 h-3.5" />{v.toUpperCase()}
                    </label>
                  ))}
                </div>
                {formData.podstatnaZmenaC && (
                  <div className="mt-3">
                    <TextareaInput 
                      label="Stručné odůvodnění (povinné):" 
                      value={formData.podstatnaZmenaCPopis} 
                      onChange={v => upd('podstatnaZmenaCPopis', v)} 
                      required 
                      maxLength={500} 
                      rows={2}
                      tooltip="Vysvětlete, jak dochází k významnému rozšíření rozsahu VZ."
                    />
                  </div>
                )}
              </div>

              {/* Žádné kritérium */}
              <CheckItem
                label="Žádné z výše uveden��ch kritérií není naplněno – nejedná se o podstatnou změnu"
                description="Dle mého posouzení nejsou naplněna žádná kritéria podstatné změny dle § 222 odst. 3 ZZVZ."
                checked={formData.podstatnaZmenaZadna}
                highlight="green"
                onChange={v => {
                  upd('podstatnaZmenaZadna', v);
                  if (v) { upd('podstatnaZmenaA', false); upd('podstatnaZmenaB', false); upd('podstatnaZmenaC', false); }
                }}
              />
              {formData.podstatnaZmenaZadna && (
                <div className="mt-3">
                  <TextareaInput label="Stručné odůvodnění:" value={formData.podstatnaZmenaZadnaPopis} onChange={v => upd('podstatnaZmenaZadnaPopis', v)} maxLength={500} rows={2} />
                </div>
              )}

              {/* Mezizávěr – podstatnost */}
              {(isPodstatna || isNepodstatna) && (
                isPodstatna ? (
                  <IntermediateResult color="orange" title="⚠️ Mezizávěr: Indicie podstatné změny dle § 222 odst. 3 ZZVZ – pokračujte posouzením výjimek.">
                    Naplněna kritéria: {[formData.podstatnaZmenaA && 'písm. a)', formData.podstatnaZmenaB && 'písm. b)', formData.podstatnaZmenaC && 'písm. c)'].filter(Boolean).join(', ')}.
                    I při indiciích podstatnosti mohou být aplikovatelné výjimky dle § 222 odst. 4–7 a 10 ZZVZ.
                  </IntermediateResult>
                ) : (
                  <IntermediateResult color="green" title="✓ Mezizávěr: Změna se jeví jako nepodstatná z hlediska § 222 odst. 3 ZZVZ.">
                    Doporučujeme přesto ověřit finanční hodnotu a případně využít de minimis výjimky pro silnější právní oporu.
                  </IntermediateResult>
                )
              )}
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 5 – FINANČNÍ TEST (TEST 3)
            ══════════════════════════════════════════ */}
            <SectionCard step={4} total={9} title="Test 3: Finanční hodnota a de minimis výjimka" subtitle="§ 222 odst. 4 ZZVZ – nepodstatná změna">
              <NumberInput
                label="Finanční hodnota uvažované změny závazku (součet všech souvisejících nárůstů)"
                value={formData.financniHodnota}
                onChange={v => upd('financniHodnota', v)}
                tooltip="Částka, o kterou se zvýší cena smlouvy oproti původní hodnotě. Zadejte celkovou hodnotu všech navýšení."
              />

              {/* Automatický přehled */}
              {formData.financniHodnota && predpHodnota > 0 && (
                <div className="mt-4 rounded-xl border border-gray-200 overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b border-gray-200">
                    Automatické vyhodnocení podmínek de minimis
                  </div>
                  <div className="divide-y divide-gray-100">
                    {/* Hodnota změny */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Hodnota změny</span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(financHodnota)}</span>
                    </div>
                    {/* Procento změny */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Procento z původní hodnoty VZ</span>
                      <span className={`text-sm font-bold ${procenta !== null && procenta < procentaLimit ? 'text-green-600' : 'text-red-600'}`}>
                        {procenta?.toFixed(2) ?? '—'} %
                      </span>
                    </div>
                    {/* Nadlimitní práh */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Nadlimitní práh (absolut. podmínka)</span>
                      <span className="text-sm font-bold text-gray-900">{limit !== null ? formatCurrency(limit) : 'Nelze stanovit'}</span>
                    </div>
                    {/* Absolutní podmínka */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <div className="text-sm text-gray-700">Splněna podmínka absolutní hodnoty?</div>
                        <div className="text-xs text-gray-400">Hodnota změny &lt; nadlimitní práh</div>
                      </div>
                      {absolutniOK === null
                        ? <StatusBadge color="gray">Nelze posoudit</StatusBadge>
                        : absolutniOK
                        ? <StatusBadge color="green"><CheckCircle className="w-3 h-3" /> ANO</StatusBadge>
                        : <StatusBadge color="red"><XCircle className="w-3 h-3" /> NE</StatusBadge>}
                    </div>
                    {/* Procentní podmínka */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <div className="text-sm text-gray-700">Splněna podmínka procentní hodnoty?</div>
                        <div className="text-xs text-gray-400">Hodnota &lt; {procentaLimit} % ({formData.druhVZ === 'stavebni_prace' ? 'stavební práce' : 'dodávky/služby'})</div>
                      </div>
                      {procentaOK === null
                        ? <StatusBadge color="gray">Nelze posoudit</StatusBadge>
                        : procentaOK
                        ? <StatusBadge color="green"><CheckCircle className="w-3 h-3" /> ANO</StatusBadge>
                        : <StatusBadge color="red"><XCircle className="w-3 h-3" /> NE</StatusBadge>}
                    </div>
                  </div>
                  {/* Otázka na povahu VZ */}
                  <div className="px-4 py-3 bg-white border-t border-gray-100">
                    <RadioGroup
                      label="Mění změna celkovou povahu veřejné zakázky?"
                      value={formData.deminimisNemeniPovahu}
                      onChange={v => upd('deminimisNemeniPovahu', v)}
                      tooltip="Posouzení, zda změna nemění charakter VZ je klíčové pro de minimis výjimku dle § 222 odst. 4."
                      options={[
                        { value: 'ano', label: 'NE – změna nemění celkovou povahu VZ', description: 'Předmět plnění zůstává v zásadě srovnatelný' },
                        { value: 'ne', label: 'ANO – změna mění celkovou povahu VZ', description: 'Např. přechod od dodávek ke stavbě nebo zcela jiný předmět' },
                        { value: 'nevim', label: 'NEVÍM – nelze jednoznačně posoudit' },
                      ]}
                    />
                    {/* De minimis závěr */}
                    {formData.deminimisNemeniPovahu && (
                      <div className={`mt-3 p-3 rounded-lg border font-medium text-sm flex items-center gap-2 ${deminimisOK ? 'bg-green-50 border-green-400 text-green-800' : formData.deminimisNemeniPovahu === 'nevim' ? 'bg-orange-50 border-orange-300 text-orange-800' : 'bg-red-50 border-red-300 text-red-800'}`}>
                        {deminimisOK ? <><CheckCircle className="w-4 h-4" /> De minimis výjimka (§ 222 odst. 4) je SPLNĚNA – změna se nepovažuje za podstatnou.</> :
                         formData.deminimisNemeniPovahu === 'nevim' ? <><AlertTriangle className="w-4 h-4" /> Nelze jednoznačně posoudit – nutné individuální právní posouzení.</> :
                         <><XCircle className="w-4 h-4" /> De minimis výjimka NESPLNĚNA – pokračujte dalšími testy.</>}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Předchozí změny – 30% limit */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <RadioGroup
                  label="Byly dříve realizovány jiné změny závazku dle § 222 odst. 5 nebo 6 ZZVZ (relevantní pro 30% kumulativní limit dle § 222 odst. 9)?"
                  value={formData.predchoziZmeny}
                  onChange={v => upd('predchoziZmeny', v)}
                  tooltip="Pokud byly dříve realizovány změny dle § 222 odst. 5 nebo 6, jejich hodnota se sčítá s aktuální změnou (max. 30 % limitu)."
                  options={[
                    { value: 'ano', label: 'ANO' },
                    { value: 'ne', label: 'NE' },
                  ]}
                />
                <InfoToggle>
                  <strong>§ 222 odst. 9 ZZVZ:</strong> Součet cenových nárůstů dle § 222 odst. 5 a 6 nesmí přesáhnout 30 % původní hodnoty závazku.
                  Pokud byly dříve realizovány jiné změny dle těchto odstavců, jejich hodnoty se kumulují.
                </InfoToggle>

                {formData.predchoziZmeny === 'ano' && (
                  <div className="mt-3">
                    <NumberInput
                      label="Celková hodnota předchozích změn dle § 222 odst. 5 a 6"
                      value={formData.predchoziZmenyHodnota}
                      onChange={v => upd('predchoziZmenyHodnota', v)}
                      tooltip="Součet hodnot všech dříve realizovaných změn dle § 222 odst. 5 a 6 ZZVZ."
                    />
                    {formData.predchoziZmenyHodnota && formData.financniHodnota && predpHodnota > 0 && (
                      <div className={`mt-3 p-4 rounded-xl border-2 ${limit30Prekrocen ? 'bg-red-50 border-red-400' : 'bg-green-50 border-green-400'}`}>
                        <div className="text-xs font-semibold uppercase tracking-wide mb-2 text-gray-600">Kontrola 30% limitu – § 222 odst. 9 ZZVZ</div>
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div><div className="text-xs text-gray-500">Předchozí změny</div><div className="font-bold">{formatCurrency(predchoziHodnota)}</div></div>
                          <div><div className="text-xs text-gray-500">Aktuální změna</div><div className="font-bold">{formatCurrency(financHodnota)}</div></div>
                          <div><div className="text-xs text-gray-500">Celkem kumulativně</div><div className="font-bold">{formatCurrency(kumulativni)}</div></div>
                        </div>
                        <div className="mt-3 pt-2 border-t border-gray-200 flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Podíl z původní hodnoty (limit 30 %)</span>
                          <span className={`text-xl font-bold ${limit30Prekrocen ? 'text-red-600' : 'text-green-600'}`}>{kumulativniProcenta?.toFixed(2)} %</span>
                        </div>
                        <div className={`mt-2 text-sm font-bold ${limit30Prekrocen ? 'text-red-700' : 'text-green-700'}`}>
                          {limit30Prekrocen
                            ? `⚠️ LIMIT 30 % PŘEKROČEN o ${(kumulativniProcenta! - 30).toFixed(2)} %! Výjimky dle § 222 odst. 5 a 6 nelze použít.`
                            : `✓ Limit 30 % dodržen. Zbývá ${(30 - kumulativniProcenta!).toFixed(2)} %.`}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 6 – DODATEČNÁ PLNĚNÍ (TEST 4)
            ══════════════════════════════════════════ */}
            <SectionCard step={5} total={9} title="Test 4: Dodatečné stavební práce / služby / dodávky" subtitle="§ 222 odst. 5 ZZVZ – nezbytná dodatečná plnění od původního dodavatele">
              <RadioGroup
                label="Jde o dodatečné stavební práce, služby nebo dodávky od původního dodavatele, které nebyly zahrnuty v původním závazku?"
                value={formData.dodatecnePrace}
                onChange={v => upd('dodatecnePrace', v)}
                tooltip="Výjimka § 222 odst. 5 umožňuje dodatečná plnění od původního dodavatele při splnění všech 3 podmínek."
                options={[
                  { value: 'ano', label: 'ANO – jde o dodatečná plnění od původního dodavatele' },
                  { value: 'ne', label: 'NE – nejedná se o tento typ změny' },
                ]}
              />

              {formData.dodatecnePrace === 'ano' && (
                <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
                  {limit30Prekrocen && (
                    <div className="p-3 bg-red-50 border-2 border-red-400 rounded-lg text-sm font-medium text-red-700">
                      ⚠️ Pozor: 30% kumulativní limit je překročen! Výjimku dle § 222 odst. 5 nelze použít.
                    </div>
                  )}
                  <RadioGroup
                    label="① Jsou tato plnění nezbytná pro řádné provedení původní VZ?"
                    value={formData.dodatecnePraceNezbytne}
                    onChange={v => upd('dodatecnePraceNezbytne', v)}
                    tooltip="Dodatečná plnění musí být nezbytná – nikoliv pouze žádoucí nebo ekonomicky výhodná."
                    options={[{ value: 'ano', label: 'ANO' }, { value: 'ne', label: 'NE' }]}
                  />
                  <RadioGroup
                    label="② Je změna dodavatele nemožná z ekonomických nebo technických důvodů (slučitelnost, interoperabilita se stávajícím vybavením z původního ZŘ)?"
                    value={formData.dodatecnePraceNemoznaZmena}
                    onChange={v => upd('dodatecnePraceNemoznaZmena', v)}
                    tooltip="Dodatečné plnění musí být technicky nebo ekonomicky neoddělitelné od původního plnění."
                    options={[{ value: 'ano', label: 'ANO' }, { value: 'ne', label: 'NE' }]}
                  />
                  <RadioGroup
                    label="③ Způsobila by změna dodavatele zadavateli značné obtíže nebo výrazné zvýšení nákladů?"
                    value={formData.dodatecnePraceZnacneObtize}
                    onChange={v => upd('dodatecnePraceZnacneObtize', v)}
                    tooltip="Posouzení, zda by změna dodavatele způsobila nepřiměřené komplikace nebo náklady."
                    options={[{ value: 'ano', label: 'ANO' }, { value: 'ne', label: 'NE' }]}
                  />

                  {formData.dodatecnePraceNezbytne && formData.dodatecnePraceNemoznaZmena && formData.dodatecnePraceZnacneObtize && (
                    dodatecneOK ? (
                      <IntermediateResult color="green" title="✓ Mezizávěr: Podmínky § 222 odst. 5 ZZVZ jsou splněny.">
                        Změna může být přípustná jako nezbytné dodatečné plnění. ⚠️ Dle § 222 odst. 8 ZZVZ je zadavatel povinen do 30 dnů odeslat oznámení o změně závazku k uveřejnění dle § 212 ZZVZ.
                      </IntermediateResult>
                    ) : limit30Prekrocen ? (
                      <IntermediateResult color="red" title="✗ Mezizávěr: Výjimku dle § 222 odst. 5 nelze použít – 30% limit je překročen.">
                        Kumulativní cenový nárůst dle § 222 odst. 5 a 6 přesahuje 30 % původní hodnoty závazku (§ 222 odst. 9 ZZVZ).
                      </IntermediateResult>
                    ) : (
                      <IntermediateResult color="red" title="✗ Mezizávěr: Podmínky § 222 odst. 5 ZZVZ nejsou splněny.">
                        Některá ze tří podmínek (nezbytnost, nemožnost změny dodavatele, značné obtíže) není naplněna.
                      </IntermediateResult>
                    )
                  )}
                </div>
              )}
              {formData.dodatecnePrace === 'ne' && (
                <IntermediateResult color="gray" title="Test 4 není aplikovatelný. Pokračujte testem 5." />
              )}
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 7 – NEPŘEDVÍDATELNÉ OKOLNOSTI (TEST 5)
            ══════════════════════════════════════════ */}
            <SectionCard step={6} total={9} title="Test 5: Nepředvídatelné okolnosti" subtitle="§ 222 odst. 6 ZZVZ">
              <RadioGroup
                label="① Vznikla potřeba změny v důsledku okolností, které zadavatel jednající s náležitou péčí nemohl předvídat?"
                value={formData.nepredvidatelneOkolnosti}
                onChange={v => upd('nepredvidatelneOkolnosti', v)}
                tooltip="Musí jít o skutečně nepředvídatelné okolnosti – nikoliv běžné riziko či nedostatečnou přípravu VZ."
                options={[
                  { value: 'ano', label: 'ANO – okolnosti byly objektivně nepředvídatelné', description: 'Např. neobvyklé geologické podmínky, neočekávaná regulatorní změna, živelní pohroma' },
                  { value: 'ne', label: 'NE – okolnosti mohly nebo měly být předvídány' },
                ]}
              />
              <InfoToggle>
                <strong>§ 222 odst. 6 ZZVZ:</strong> Výjimka se vztahuje na objektivní nepředvídatelné okolnosti, nikoliv na pochybení nebo
                nedbalost zadavatele. Typické příklady: neobvyklé přírodní podmínky, neočekávané archeologické nálezy, nepředvídatelné
                změny legislativy, extrémní cenové výkyvy. Cenový nárůst (kumulativně s odst. 5) nesmí přesáhnout 30 % původní hodnoty.
              </InfoToggle>

              {formData.nepredvidatelneOkolnosti === 'ano' && (
                <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
                  {limit30Prekrocen && (
                    <div className="p-3 bg-red-50 border-2 border-red-400 rounded-lg text-sm font-medium text-red-700">
                      ⚠️ 30% kumulativní limit je překročen! Výjimku dle § 222 odst. 6 nelze použít.
                    </div>
                  )}
                  <RadioGroup
                    label="② Nemění tato změna celkovou povahu veřejné zakázky?"
                    value={formData.nepredvidatelneNemeniPovahu}
                    onChange={v => upd('nepredvidatelneNemeniPovahu', v)}
                    tooltip="I v případě nepředvídatelných okolností nesmí změna měnit charakter VZ."
                    options={[
                      { value: 'ano', label: 'ANO – celková povaha VZ zůstává zachována' },
                      { value: 'ne', label: 'NE – změna by měnila celkovou povahu VZ' },
                      { value: 'nevim', label: 'NEVÍM – nelze jednoznačně posoudit' },
                    ]}
                  />

                  {formData.nepredvidatelneNemeniPovahu && (
                    nepredvidatelneOK ? (
                      <IntermediateResult color="green" title="✓ Mezizávěr: Podmínky § 222 odst. 6 ZZVZ jsou splněny.">
                        Změna může být přípustná z důvodu nepředvídatelných okolností. ⚠️ Dle § 222 odst. 8 ZZVZ je zadavatel povinen do 30 dnů odeslat oznámení o změně závazku k uveřejnění dle § 212 ZZVZ.
                      </IntermediateResult>
                    ) : limit30Prekrocen ? (
                      <IntermediateResult color="red" title="✗ Mezizávěr: 30% kumulativní limit překročen – výjimku dle § 222 odst. 6 nelze použít." />
                    ) : formData.nepredvidatelneNemeniPovahu === 'nevim' ? (
                      <IntermediateResult color="orange" title="⚠️ Mezizávěr: Nutné individuální posouzení povahy VZ.">
                        Nelze jednoznačně posoudit, zda změna mění celkovou povahu VZ. Doporučujeme konzultaci s právním poradcem.
                      </IntermediateResult>
                    ) : (
                      <IntermediateResult color="red" title="✗ Mezizávěr: Podmínky § 222 odst. 6 ZZVZ nejsou splněny.">
                        Změna by měnila celkovou povahu veřejné zakázky.
                      </IntermediateResult>
                    )
                  )}
                </div>
              )}
              {formData.nepredvidatelneOkolnosti === 'ne' && (
                <IntermediateResult color="gray" title="Test 5 není aplikovatelný. Pokračujte dalšími testy." />
              )}
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 8 – ZÁMĚNA POLOŽEK + ZMĚNA DODAVATELE
            ══════════════════════════════════════════ */}
            <SectionCard step={7} total={9} title="Ostatní testy: Záměna položek a změna dodavatele" subtitle="§ 222 odst. 7 a 10 ZZVZ">

              {/* Test 6 – Záměna položek (jen stavební práce) */}
              {formData.druhVZ === 'stavebni_prace' && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold bg-purple-700 text-white px-2 py-0.5 rounded">Test 6</span>
                    <span className="text-sm font-semibold text-gray-800">Záměna položek soupisu stavebních prací – § 222 odst. 7 ZZVZ</span>
                  </div>
                  <RadioGroup
                    label="Jedná se o záměnu jedné nebo více položek soupisu stavebních prací?"
                    value={formData.zamenaPolozek}
                    onChange={v => upd('zamenaPolozek', v)}
                    tooltip="Záměna položek dle § 222 odst. 7 je specifická výjimka pro stavební práce, pokud splňuje 4 podmínky."
                    options={[{ value: 'ano', label: 'ANO' }, { value: 'ne', label: 'NE' }]}
                  />

                  {formData.zamenaPolozek === 'ano' && (
                    <div className="mt-3 space-y-2 pl-4 border-l-2 border-purple-200">
                      <p className="text-xs text-gray-600 font-medium mb-2">Splňte všechny čtyři podmínky § 222 odst. 7 ZZVZ:</p>
                      <CheckItem label="a) Nové položky jsou srovnatelným druhem materiálu nebo prací" checked={formData.zamenaPolozekSrovnatelnyDruh} onChange={v => upd('zamenaPolozekSrovnatelnyDruh', v)} highlight="green" />
                      <CheckItem label="b) Cena materiálu nebo prací dle nových položek je stejná nebo nižší" checked={formData.zamenaPolozekCenaShodna} onChange={v => upd('zamenaPolozekCenaShodna', v)} highlight="green" />
                      <CheckItem label="c) Materiál nebo práce dle nových položek jsou kvalitativně stejné nebo vyšší" checked={formData.zamenaPolozekKvalitaShodna} onChange={v => upd('zamenaPolozekKvalitaShodna', v)} highlight="green" />
                      <CheckItem label="d) Bude vyhotoven přehled s podrobným odůvodněním srovnatelnosti a kvality každé záměny" checked={formData.zamenaPolozekPrehled} onChange={v => upd('zamenaPolozekPrehled', v)} highlight="green" />

                      {zamenaOK && <IntermediateResult color="green" title="✓ Záměna položek splňuje podmínky § 222 odst. 7 ZZVZ – nepovažuje se za podstatnou změnu." />}
                      {!zamenaOK && (formData.zamenaPolozekSrovnatelnyDruh || formData.zamenaPolozekCenaShodna || formData.zamenaPolozekKvalitaShodna || formData.zamenaPolozekPrehled) && (
                        <IntermediateResult color="orange" title="Zaškrtněte všechny čtyři podmínky pro splnění § 222 odst. 7 ZZVZ." />
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Test 7 – Změna dodavatele */}
              <div className={formData.druhVZ === 'stavebni_prace' ? 'pt-4 border-t border-gray-100' : ''}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold bg-purple-700 text-white px-2 py-0.5 rounded">Test {formData.druhVZ === 'stavebni_prace' ? '7' : '6'}</span>
                  <span className="text-sm font-semibold text-gray-800">Nahrazení dodavatele jiným dodavatelem – § 222 odst. 10 ZZVZ</span>
                </div>
                <RadioGroup
                  label="Dochází k nahrazení dodavatele jiným dodavatelem?"
                  value={formData.zmenaDodavatele}
                  onChange={v => upd('zmenaDodavatele', v)}
                  tooltip="Změna dodavatele je přípustná pouze v limitovaných případech dle § 222 odst. 10 ZZVZ."
                  options={[{ value: 'ano', label: 'ANO' }, { value: 'ne', label: 'NE' }]}
                />

                {formData.zmenaDodavatele === 'ano' && (
                  <div className="mt-3 space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-800 mb-1.5">Na základě čeho ke změn�� dochází?</label>
                      <select value={formData.zmenaDodavateleDuvod} onChange={e => upd('zmenaDodavateleDuvod', e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm">
                        <option value="">— Vyberte důvod —</option>
                        <option value="vyhrazena">Vyhrazená změna dle § 100 odst. 2 (výhrada v ZD)</option>
                        <option value="nastupnictvi">Právní nástupnictví v souvislosti s přeměnou</option>
                        <option value="smrt">Smrt dodavatele (fyzická osoba)</option>
                        <option value="prevod_zavodu">Převod závodu nebo části závodu</option>
                        <option value="jiny">Jiný důvod</option>
                      </select>
                    </div>

                    {formData.zmenaDodavateleDuvod === 'jiny' && (
                      <IntermediateResult color="red" title="⚠️ Vysoce riziková situace: Jiný důvod změny dodavatele zpravidla nemá zákonnou oporu v § 222 odst. 10 ZZVZ.">
                        Taková změna dodavatele je zpravidla podstatnou změnou závazku a vyžaduje nové zadávací řízení.
                      </IntermediateResult>
                    )}

                    {['nastupnictvi', 'smrt', 'prevod_zavodu'].includes(formData.zmenaDodavateleDuvod) && (
                      <RadioGroup
                        label="Splňuje nový dodavatel kvalifikační kritéria stanovená v ZD původního ZŘ?"
                        value={formData.zmenaDodavateleSplnujeKvalifikaci}
                        onChange={v => upd('zmenaDodavateleSplnujeKvalifikaci', v)}
                        tooltip="Nový dodavatel musí splňovat všechna kvalifikační kritéria z původního zadávacího řízení dle § 222 odst. 10 písm. b)."
                        options={[
                          { value: 'ano', label: 'ANO – kvalifikace splněna a doložena' },
                          { value: 'ne', label: 'NE – kvalifikace nesplněna' },
                          { value: 'neovereno', label: 'NEOVĚŘENO – nutno prověřit' },
                        ]}
                      />
                    )}

                    {formData.zmenaDodavateleDuvod && formData.zmenaDodavateleDuvod !== 'jiny' && (
                      zmenaDodavateleOK ? (
                        <IntermediateResult color="green" title="✓ Mezizávěr: Změna dodavatele může být přípustná dle § 222 odst. 10 ZZVZ.">
                          Existuje zákonný titul a kvalifikace nového dodavatele je splněna. Uzavřete dodatek ke smlouvě.
                        </IntermediateResult>
                      ) : formData.zmenaDodavateleSplnujeKvalifikaci === 'neovereno' ? (
                        <IntermediateResult color="orange" title="⚠️ Před provedením změny ověřte splnění kvalifikace novým dodavatelem.">
                          Nesplnění kvalifikace by znamenalo nepřípustnost změny dodavatele dle § 222 odst. 10 písm. b) ZZVZ.
                        </IntermediateResult>
                      ) : formData.zmenaDodavateleSplnujeKvalifikaci === 'ne' ? (
                        <IntermediateResult color="red" title="✗ Podmínka splnění kvalifikace není splněna – změna dodavatele není přípustná." />
                      ) : null
                    )}
                    {formData.zmenaDodavateleDuvod === 'vyhrazena' && (
                      <IntermediateResult color="green" title="✓ Vyhrazená změna dodavatele dle § 100 odst. 2 – přípustná bez dalšího ověřování kvalifikace." />
                    )}
                  </div>
                )}
              </div>
            </SectionCard>
          </>
        )}

        {/* ══════════════════════════════════════════
            SEKCE 9 – SLOVNÍ POPIS + PŘÍLOHY
        ══════════════════════════════════════════ */}
        <SectionCard step={8} total={9} title="Popis situace a přílohy" subtitle="Doplňující informace pro stanovisko">
          <TextareaInput
            label="Popište celou situaci vlastními slovy. Uveďte všechny podstatné skutkové a právní okolnosti, dosavadní kroky, interní úvahy a argumenty."
            value={formData.slovniPopis}
            onChange={v => upd('slovniPopis', v)}
            maxLength={5000}
            rows={7}
            placeholder="Popis situace, relevantní okolnosti, dosavadní kroky zadavatele..."
            tooltip="Podrobný popis pomůže k přesnějšímu vyhodnocení situace a tvorbě právního stanoviska."
          />

          {/* Přílohy */}
          <div className="mt-4">
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800 mb-3">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-yellow-600" />
              <div>
                <strong>Upozornění k přílohám:</strong> Nahrávejte pouze <strong>anonymizované dokumenty</strong> (smlouvy, ZD, dodatky, korespondence). Odstraňte osobní údaje, IČO a citlivé obchodní informace. <strong>Za obsah příloh odpovídá uživatel.</strong> Podporované formáty: PDF, DOCX, DOC, TXT (max. 10 MB).
              </div>
            </div>
            <div className="relative">
              <input type="file" id="file-upload" multiple accept=".pdf,.doc,.docx,.txt" onChange={handleFile} className="hidden" />
              <label htmlFor="file-upload" className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors text-sm text-gray-600">
                <Upload className="w-4 h-4" /> Nahrát přílohy (nepovinné)
              </label>
            </div>
            {uploadedFiles.length > 0 && (
              <div className="mt-2 space-y-1.5">
                {uploadedFiles.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-200 rounded-lg">
                    <FileText className="w-4 h-4 text-purple-500 flex-shrink-0" />
                    <span className="flex-1 text-xs text-gray-700 truncate">{f.name}</span>
                    <span className="text-xs text-gray-400">{fmtSize(f.size)}</span>
                    <button onClick={() => removeFile(i)} className="p-0.5 text-red-500 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        {/* ══════════════════════════════════════════
            TLAČÍTKO ZÍSKAT STANOVISKO
        ══════════════════════════════════════════ */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
          <button onClick={handleGenerate} disabled={isGenerating}
            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white py-4 px-6 rounded-xl font-bold hover:from-purple-700 hover:to-purple-800 active:from-purple-800 active:to-purple-900 transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-base shadow-sm">
            {isGenerating ? <><Loader2 className="w-5 h-5 animate-spin" />Generuji stanovisko...</> : <><ClipboardList className="w-5 h-5" />Získat právní stanovisko</>}
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">Stanovisko shrne zadané informace a poskytne strukturované právní posouzení dle § 222 ZZVZ.</p>
        </div>

        {/* ══════════════════════════════════════════
            VÝSTUPNÍ STANOVISKO
        ══════════════════════════════════════════ */}
        {showStanovisko && (
          <div id="stanovisko" className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Hlavička stanoviska */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-200" />
                <h2 className="font-bold text-lg">Právní stanovisko</h2>
              </div>
              <div className="flex gap-2">
                <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-800 hover:bg-purple-900 rounded-lg text-sm transition-colors">
                  <Copy className="w-3.5 h-3.5" /> Kopírovat
                </button>
                <button onClick={() => window.print()} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-800 hover:bg-purple-900 rounded-lg text-sm transition-colors">
                  <Printer className="w-3.5 h-3.5" /> Tisk / PDF
                </button>
                <button onClick={handleReset} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-800 hover:bg-red-700 rounded-lg text-sm transition-colors">
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>

            <div id="stanovisko-text" className="p-6 space-y-8">

              {/* ── Celkový verdikt ── */}
              <div className={`p-5 rounded-xl border-2 ${vs.bg}`}>
                <div className={`flex items-center gap-3 mb-2 ${vs.text}`}>
                  {vs.icon}
                  <span className="text-xl font-bold">{vs.label}</span>
                </div>
                <p className={`text-sm ${vs.text} mb-1`}>{verdict.reason}</p>
                {verdict.paragraf && <p className={`text-xs font-medium ${vs.text} opacity-70`}>Právní základ: <strong>{verdict.paragraf}</strong></p>}
                <div className="flex gap-3 mt-3 flex-wrap">
                  <StatusBadge color={verdict.needsDodatek ? 'green' : 'red'}>
                    {verdict.needsDodatek ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {verdict.needsDodatek ? 'Uzavřít dodatek' : 'Nové ZŘ nutné'}
                  </StatusBadge>
                  <StatusBadge color={verdict.needsOznameni ? 'orange' : 'gray'}>
                    {verdict.needsOznameni ? <AlertTriangle className="w-3 h-3" /> : <Info className="w-3 h-3" />}
                    {verdict.needsOznameni ? 'Povinnost uveřejnění do 30 dnů' : 'Uveřejnění nepovinné'}
                  </StatusBadge>
                </div>
              </div>

              {/* ── A. Shrnutí vstupních údajů ── */}
              <section>
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  <span className="w-6 h-6 bg-purple-700 text-white rounded flex items-center justify-center text-xs font-bold">A</span>
                  Shrnutí vstupních údajů
                </h3>
                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-gray-100">
                      {[
                        ['Typ zadavatele', ZADAVATEL_OPTIONS.find(o => o.value === formData.zadavatelType)?.full || '-'],
                        ['Režim veřejné zakázky', getLabel(REZIM_OPTIONS, formData.vzRezim)],
                        ['Druh veřejné zakázky', getLabel(DRUH_OPTIONS, formData.druhVZ)],
                        ['Předpokládaná hodnota VZ', predpHodnota > 0 ? formatCurrency(predpHodnota) : '-'],
                        ...(limit !== null ? [['Nepřekročitelný limit (§ 222/1)', formatCurrency(limit)]] : []),
                        ['Hodnota změny závazku', financHodnota > 0 ? formatCurrency(financHodnota) : '-'],
                        ...(procenta !== null ? [['Procentuální výše změny', `${procenta.toFixed(2)} % (limit ${procentaLimit} %)`]] : []),
                        ...(limit !== null && financHodnota > 0 ? [['Podmínka absolutní hodnoty (de minimis)', absolutniOK === true ? '✓ Splněna' : absolutniOK === false ? '✗ Nesplněna' : 'Nelze posoudit']] : []),
                        ...(procenta !== null ? [['Podmínka procentní hodnoty (de minimis)', procentaOK === true ? `✓ Splněna (${procenta.toFixed(2)} % < ${procentaLimit} %)` : `✗ Nesplněna (${procenta.toFixed(2)} % ≥ ${procentaLimit} %)`]] : []),
                        ...(formData.predchoziZmeny === 'ano' && predchoziHodnota > 0 ? [
                          ['Předchozí změny dle § 222 odst. 5/6', formatCurrency(predchoziHodnota)],
                          ['Kumulativní hodnota změn', formatCurrency(kumulativni)],
                          ['Kumulativní % z původní hodnoty (limit 30 %)', `${kumulativniProcenta?.toFixed(2)} % – ${limit30Prekrocen ? '⚠️ PŘEKROČEN' : '✓ v limitu'}`],
                        ] : []),
                      ].map(([k, v], i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-2.5 font-medium text-gray-700 w-1/2">{k}</td>
                          <td className="px-4 py-2.5 text-gray-900">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* ── B. Právní posouzení ── */}
              <section>
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  <span className="w-6 h-6 bg-purple-700 text-white rounded flex items-center justify-center text-xs font-bold">B</span>
                  Právní posouzení jednotlivých výjimek
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      par: '§ 222 odst. 2 + § 100 odst. 1', title: 'Vyhrazená změna',
                      result: vyhrazenaPlneSplnena ? 'yes' : formData.vyhrazenaZmena === 'ne' ? 'no' : formData.vyhrazenaZmena === 'ano' ? 'partial' : 'na',
                      text: vyhrazenaPlneSplnena ? 'Podmínky vyhrazené změny jsou splněny.' : formData.vyhrazenaZmena === 'ne' ? 'Vyhrazená změna nebyla sjednána.' : 'Podmínky vyhrazené změny nejsou zcela splněny.',
                    },
                    {
                      par: '§ 222 odst. 3', title: 'Podstatná změna',
                      result: isPodstatna ? 'no' : isNepodstatna ? 'yes' : 'na',
                      text: isPodstatna ? `Naplněna kritéria: ${[formData.podstatnaZmenaA && 'písm. a)', formData.podstatnaZmenaB && 'písm. b)', formData.podstatnaZmenaC && 'písm. c)'].filter(Boolean).join(', ')}.` : isNepodstatna ? 'Žádné kritérium podstatné změny není naplněno.' : 'Nebylo posouzeno.',
                    },
                    {
                      par: '§ 222 odst. 4', title: 'De minimis výjimka',
                      result: deminimisOK ? 'yes' : formData.deminimisNemeniPovahu === 'nevim' ? 'partial' : formData.deminimisNemeniPovahu ? 'no' : 'na',
                      text: deminimisOK ? `Všechny podmínky splněny (< ${procentaLimit} % a < nadlimitní práh, nemění povahu VZ).` : formData.deminimisNemeniPovahu === 'nevim' ? 'Nelze posoudit – nejasná povaha VZ.' : formData.deminimisNemeniPovahu ? 'Podmínky de minimis výjimky nejsou splněny.' : 'Nebylo posouzeno.',
                    },
                    {
                      par: '§ 222 odst. 5', title: 'Dodatečná plnění',
                      result: formData.dodatecnePrace === 'ne' ? 'na' : dodatecneOK ? 'yes' : limit30Prekrocen ? 'no' : formData.dodatecnePrace === 'ano' ? 'partial' : 'na',
                      text: formData.dodatecnePrace === 'ne' ? 'Neaplikovatelné.' : dodatecneOK ? 'Podmínky splněny – nezbytné, nemožná změna dodavatele, v rámci 30% limitu.' : limit30Prekrocen ? '30% kumulativní limit překročen – výjimku nelze použít.' : 'Podmínky nesplněny nebo neúplně posouzeny.',
                    },
                    {
                      par: '§ 222 odst. 6', title: 'Nepředvídatelné okolnosti',
                      result: formData.nepredvidatelneOkolnosti === 'ne' ? 'na' : nepredvidatelneOK ? 'yes' : formData.nepredvidatelneOkolnosti === 'ano' ? (limit30Prekrocen ? 'no' : 'partial') : 'na',
                      text: formData.nepredvidatelneOkolnosti === 'ne' ? 'Neaplikovatelné.' : nepredvidatelneOK ? 'Podmínky splněny – nepředvídatelné okolnosti, nemění povahu VZ, v rámci 30% limitu.' : limit30Prekrocen ? '30% kumulativní limit překročen.' : 'Podmínky nesplněny nebo neúplně posouzeny.',
                    },
                    ...(formData.druhVZ === 'stavebni_prace' ? [{
                      par: '§ 222 odst. 7', title: 'Záměna položek SoP',
                      result: (formData.zamenaPolozek === 'ne' ? 'na' : zamenaOK ? 'yes' : 'partial') as 'yes' | 'no' | 'partial' | 'na',
                      text: formData.zamenaPolozek === 'ne' ? 'Neaplikovatelné.' : zamenaOK ? 'Záměna splňuje všechny podmínky.' : 'Nesplněny všechny čtyři podmínky záměny.',
                    }] : []),
                    {
                      par: '§ 222 odst. 9', title: 'Kumulativní 30% limit',
                      result: (formData.predchoziZmeny !== 'ano' ? 'na' : limit30Prekrocen ? 'no' : 'yes') as 'yes' | 'no' | 'partial' | 'na',
                      text: formData.predchoziZmeny !== 'ano' ? 'Žádné předchozí změny dle § 222 odst. 5/6.' : limit30Prekrocen ? `Limit 30 % překročen – kumulativní hodnota: ${kumulativniProcenta?.toFixed(2)} %.` : `Limit dodržen – kumulativní hodnota: ${kumulativniProcenta?.toFixed(2)} %.`,
                    },
                    {
                      par: '§ 222 odst. 10', title: 'Změna dodavatele',
                      result: (formData.zmenaDodavatele === 'ne' ? 'na' : zmenaDodavateleOK ? 'yes' : formData.zmenaDodavateleDuvod === 'jiny' ? 'no' : 'partial') as 'yes' | 'no' | 'partial' | 'na',
                      text: formData.zmenaDodavatele === 'ne' ? 'Nedochází ke změně dodavatele.' : zmenaDodavateleOK ? 'Zákonný titul + splněná kvalifikace.' : formData.zmenaDodavateleDuvod === 'jiny' ? 'Jiný důvod – vysoce riziková situace.' : 'Podmínky nesplněny nebo neověřeny.',
                    },
                  ].map(({ par, title, result, text }) => {
                    const colors = { yes: 'border-green-300 bg-green-50', no: 'border-red-300 bg-red-50', partial: 'border-orange-300 bg-orange-50', na: 'border-gray-200 bg-gray-50' };
                    const icons = { yes: <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />, no: <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />, partial: <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />, na: <span className="w-4 h-4 flex items-center justify-center text-gray-400 text-xs">—</span> };
                    const badges = { yes: 'SPLNĚNO', no: 'NESPLNĚNO', partial: 'NUTNO POSOUDIT', na: 'N/A' };
                    return (
                      <div key={par} className={`flex items-start gap-3 p-3.5 rounded-lg border ${colors[result]}`}>
                        {icons[result]}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="text-xs text-gray-500 font-mono">{par}</span>
                            <span className="text-sm font-semibold text-gray-900">{title}</span>
                          </div>
                          <p className="text-xs text-gray-600">{text}</p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${colors[result]} border`}>{badges[result]}</span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* ── C. Celkový závěr ── */}
              <section>
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  <span className="w-6 h-6 bg-purple-700 text-white rounded flex items-center justify-center text-xs font-bold">C</span>
                  Celkový závěr
                </h3>
                <div className="space-y-3">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-sm space-y-2">
                    <div className="flex justify-between"><span className="font-medium text-gray-700">Podstatná / nepodstatná změna:</span>
                      <span className={isPodstatna ? 'text-red-600 font-bold' : isNepodstatna ? 'text-green-600 font-bold' : 'text-gray-500'}>
                        {isPodstatna ? 'PODSTATNÁ (indicie)' : isNepodstatna ? 'NEPODSTATNÁ' : 'Neposouzeno'}
                      </span>
                    </div>
                    <div className="flex justify-between"><span className="font-medium text-gray-700">Přípustnost bez nového ZŘ:</span>
                      <span className={verdict.status === 'pripustna' ? 'text-green-600 font-bold' : verdict.status === 'nepripustna' ? 'text-red-600 font-bold' : 'text-orange-600 font-bold'}>
                        {verdict.status === 'pripustna' ? '✓ PŘÍPUSTNÁ' : verdict.status === 'nepripustna' ? '✗ NEPŘÍPUSTNÁ' : '? SPORNÁ'}
                      </span>
                    </div>
                    <div className="flex justify-between"><span className="font-medium text-gray-700">Právní základ:</span><span className="text-gray-900 font-medium">{verdict.paragraf || '-'}</span></div>
                    <div className="flex justify-between"><span className="font-medium text-gray-700">Uzavřít dodatek ke smlouvě:</span><span className={verdict.needsDodatek ? 'text-green-700 font-bold' : 'text-red-700 font-bold'}>{verdict.needsDodatek ? 'ANO – doporučeno' : 'NE – bez nového ZŘ nelze'}</span></div>
                    <div className="flex justify-between"><span className="font-medium text-gray-700">Uveřejnit oznámení (§ 222 odst. 8 ZZVZ):</span><span className={verdict.needsOznameni ? 'text-orange-700 font-bold' : 'text-gray-500'}>
                      {verdict.needsOznameni ? '⚠️ ANO – do 30 dnů dle § 212 ZZVZ' : 'Nepovinné pro tento typ změny'}</span>
                    </div>
                  </div>
                  {formData.slovniPopis && (
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Popis situace zadaný uživatelem</div>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{formData.slovniPopis}</p>
                    </div>
                  )}
                </div>
              </section>

              {/* ── D. Hlavní rizika ── */}
              <section>
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  <span className="w-6 h-6 bg-red-700 text-white rounded flex items-center justify-center text-xs font-bold">D</span>
                  Hlavní rizika
                </h3>
                <ul className="space-y-2 text-sm">
                  {[
                    ['Procesní riziko – přestupek dle § 268 ZZVZ', 'Provedení podstatné změny bez zákonného titulu může být kvalifikováno jako přestupek zadavatele.'],
                    ['Právní riziko – správní sankce dle § 263 ZZVZ', 'ÚOHS může uložit pokutu až do výše 10 % z hodnoty VZ nebo 20 mil. Kč.'],
                    ['Riziko přezkumného řízení', 'Dodavatelé z původního ZŘ mohou podat návrh na zahájení řízení o přezkoumání postupu zadavatele k ÚOHS.'],
                    ...(formData.zadavatelType === 'dotovany' ? [['Riziko vrácení dotace', 'Porušení pravidel ZZVZ může vést k požadavku poskytovatele dotace na vrácení části nebo celé dotace (korekce).']] : []),
                    ['Riziko nedostatečné dokumentace', 'Bez pečlivé dokumentace okolností vedoucích ke změně je obtížné obhájit přípustnost změny při kontrole ÚOHS nebo auditora.'],
                    ['Riziko nedostatečného odůvodnění', 'Změna musí být odůvodněna konkrétními skutečnostmi, nestačí obecné formulace.'],
                    ...(limit30Prekrocen ? [['KRITICKÉ: Překročení 30% limitu dle § 222 odst. 9', 'Kumulativní cenový nárůst přesahuje zákonný limit 30 %. Provedení změny bez nového ZŘ je nezákonné.']] : []),
                  ].map(([title, desc], i) => (
                    <li key={i} className={`flex gap-3 p-3 rounded-lg border ${i === 0 || limit30Prekrocen ? 'border-red-200 bg-red-50' : 'border-orange-100 bg-orange-50'}`}>
                      <AlertTriangle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${limit30Prekrocen && title?.toString().startsWith('KRITICKÉ') ? 'text-red-600' : 'text-orange-500'}`} />
                      <div><div className="font-medium text-gray-900 text-xs">{title}</div><div className="text-xs text-gray-600 mt-0.5">{desc}</div></div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* ── E. Doporučené kroky ── */}
              <section>
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200">
                  <span className="w-6 h-6 bg-green-700 text-white rounded flex items-center justify-center text-xs font-bold">E</span>
                  Doporučené další kroky
                </h3>
                <ol className="space-y-2 text-sm">
                  {[
                    ['Konzultace s právním poradcem', 'Situaci konzultujte s advokátem specializovaným na veřejné zakázky před přijetím jakéhokoliv rozhodnutí.'],
                    ['Interní ověření', 'Ověřte, zda jsou skutečně naplněny podmínky zvolené výjimky a zda nejsou k dispozici alternativní řešení.'],
                    ['Doplnění spisové dokumentace', 'Zdokumentujte veškeré okolnosti vedoucí k potřebě změny, včetně časové osy, korespondence a odborných podkladů.'],
                    ...(verdict.needsDodatek ? [['Příprava dodatku ke smlouvě', 'Připravte písemný dodatek ke smlouvě reflektující změnu závazku s odkazem na právní základ dle § 222 ZZVZ.']] : []),
                    ...(verdict.needsOznameni ? [['Příprava oznámení o změně závazku', 'Do 30 dnů od změny odešlete oznámení k uveřejnění ve Věstníku veřejných zakázek dle § 212 ZZVZ.']] : []),
                    ...(formData.zadavatelType === 'dotovany' ? [['Konzultace s poskytovatelem dotace', 'Před provedením změny projednejte situaci s poskytovatelem dotace a ověřte pravidla programu.']] : []),
                    ...(verdict.status === 'nepripustna' ? [['Zahájení nového zadávacího řízení', 'Bez zákonného titulu nelze změnu provést. Zvažte zahájení nového ZŘ nebo redukci požadované změny.']] : []),
                    ['Archivace podkladů', 'Uchovejte veškeré podklady po dobu stanovenou zákonem (nejméně 10 let od splnění smlouvy).'],
                  ].map(([title, desc], i) => (
                    <li key={i} className="flex gap-3 p-3 rounded-lg border border-purple-100 bg-purple-50">
                      <Lightbulb className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                      <div><div className="font-medium text-gray-900 text-xs">{i + 1}. {title}</div><div className="text-xs text-gray-600 mt-0.5">{desc}</div></div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* ── F. Upozornění ── */}
              <section>
                <div className="p-4 bg-gray-100 border border-gray-300 rounded-lg text-xs text-gray-600 leading-relaxed">
                  <strong className="text-gray-800">F. Upozornění – informativní charakter výstupu:</strong> Tento výstup má informativní charakter, představuje orientační právní posouzení a <strong>nenahrazuje individuální právní poradenství</strong> založené na úplné znalosti skutkového stavu a dokumentace. Autoři kalkulačky nenesou odpovědnost za jakékoliv škody vzniklé v důsledku použití nebo spoléhání se na informace poskytnut�� touto kalkulačkou. Citované právní předpisy: zákon č. 134/2016 Sb. (ZZVZ), nařízení vlády č. 405/2023 Sb., evropská nařízení 2025/2150–2152 (prahy od 1. 1. 2026).
                </div>
              </section>

            </div>
          </div>
        )}

        {/* Disclaimer na konci */}
        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg mt-6 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span><strong>Upozornění:</strong> Kalkulačka má orientační charakter a nenahrazuje profesionální právní poradenství. Výsledky závisí na správnosti zadaných informací.</span>
        </div>
      </div>
    </div>
  );
}
