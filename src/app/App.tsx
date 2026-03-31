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
  resenaSituace: string;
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
  podstatnaAIVyhodnoceno: boolean;
  podstatnaAIPosouzeniA: 'ano' | 'ne' | 'nevyhodnoceno';
  podstatnaAIPosouzeniB: 'ano' | 'ne' | 'nevyhodnoceno';
  podstatnaAIPosouzeniC: 'ano' | 'ne' | 'nevyhodnoceno';
  podstatnaAIOduvodneniA: string;
  podstatnaAIOduvodneniB: string;
  podstatnaAIOduvodneniC: string;
  podstatnaAIRizika: string;
  deminimisPredchoziZmeny: 'ano' | 'ne' | '';
  predchoziZmenyHodnota4: string;
  predchoziZmenyHodnota56: string;
  deminimisAIVyhodnoceno: boolean;
  deminimisAIPosouzeniPovahy: 'ano' | 'ne' | 'nevyhodnoceno';
  deminimisAIOduvodneniPovahy: string;
  financniHodnota: string;
  predchoziZmeny: 'ano' | 'ne' | '';
  predchoziZmenyHodnota: string;
  dodatecnePrace: 'ano' | 'ne' | '';
  dodatecneAIVyhodnoceno: boolean;
  dodatecneAIPosouzeniNemoznaZmena: 'ano' | 'ne' | 'nevyhodnoceno';
  dodatecneAIPosouzeniZnacneObtize: 'ano' | 'ne' | 'nevyhodnoceno';
  dodatecneAIOduvodneniNemoznaZmena: string;
  dodatecneAIOduvodneniZnacneObtize: string;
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
  if (vzRezim === 'koncese_maly') return 20_000_000;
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

function getNadlimitniLimit(zadavatelType: ZadavatelType, druhVZ: DruhVZ): number | null {
  if (!zadavatelType || !druhVZ) return null;

  if (druhVZ === 'stavebni_prace') return 134_764_000;

  if (druhVZ === 'dodavky' || druhVZ === 'sluzby') {
    if (['statCR', 'CNB', 'statniPO'].includes(zadavatelType)) return 3_491_000;
    if (['uzemniSamosprava', 'jinaPravnickaOsoba', 'dotovany', 'jinyOsoba', 'dobrovolny'].includes(zadavatelType)) return 5_386_000;
    if (zadavatelType === 'sektorovy') return 10_773_000;
  }

  return null;
}

function getVZMRLimit(druhVZ: DruhVZ): number | null {
  if (!druhVZ) return null;
  return druhVZ === 'stavebni_prace' ? 9_000_000 : 3_000_000;
}

function getRezimLabel(v: VZRezim | null): string {
  if (v === 'nadlimitni') return 'nadlimitní';
  if (v === 'podlimitni') return 'podlimitní';
  if (v === 'maly_rozsah') return 'veřejná zakázka malého rozsahu';
  if (v === 'koncese_maly') return 'koncese malého rozsahu';
  if (v === 'vyjimka_29') return 'výjimka dle § 29 ZZVZ';
  if (v === 'vyjimka_30') return 'výjimka dle § 30 ZZVZ';
  return 'neuvedený režim';
}

function getRezimAfterWordRezim(v: VZRezim | null): string {
  if (v === 'nadlimitni') return 'nadlimitní';
  if (v === 'podlimitni') return 'podlimitní';
  if (v === 'maly_rozsah') return 'veřejné zakázky malého rozsahu';
  if (v === 'koncese_maly') return 'koncese malého rozsahu';
  if (v === 'vyjimka_29') return 'výjimky dle § 29 ZZVZ';
  if (v === 'vyjimka_30') return 'výjimky dle § 30 ZZVZ';
  return 'neuvedený';
}

function getAIPosouzeniLabel(v: 'ano' | 'ne' | 'nevyhodnoceno'): string {
  if (v === 'ano') return 'Pravděpodobně ANO';
  if (v === 'ne') return 'Pravděpodobně NE';
  return 'Čeká na vyhodnocení';
}

function getKonceseMalyLimit(): number {
  return 20_000_000;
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
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible mb-4">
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
    <div className="flex flex-col h-full">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <div className="relative mt-auto pt-1.5">
        <input type="text" value={fmt(value)} onChange={(e) => handle(e.target.value)}
          className="w-full px-4 py-2.5 pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent transition-all text-sm"
          placeholder="0" />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-medium pointer-events-none">{suffix}</span>
      </div>
    </div>
  );
}

function ReadOnlyValue({ label, value, tooltip, emptyValue = '—' }: {
  label: string; value: string; tooltip?: string; emptyValue?: string;
}) {
  return (
    <div className="flex flex-col h-full">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
        <span>{label}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <div className="mt-auto w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-800 min-h-[42px] flex items-center">
        <span className={value ? 'font-medium' : 'text-gray-400'}>{value || emptyValue}</span>
      </div>
    </div>
  );
}

function TextareaInput({ label, value, onChange, maxLength = 1000, rows = 3, required, placeholder, tooltip, disabled = false, resizable = false }: {
  label: string; value: string; onChange: (v: string) => void;
  maxLength?: number; rows?: number; required?: boolean; placeholder?: string; tooltip?: string; disabled?: boolean; resizable?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
        {tooltip && <Tooltip>{tooltip}</Tooltip>}
      </label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={maxLength} rows={rows} placeholder={placeholder} disabled={disabled}
        className={`w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent transition-all text-sm ${resizable ? 'resize-y' : 'resize-none'} ${disabled ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''}`} />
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
  { id: 'situace', label: 'Řešená situace' },
  { id: 'vyhrazena', label: 'Vyhrazená změna' },
  { id: 'podstatnost', label: 'Podstatnost' },
  { id: 'financni', label: 'De minimis' },
  { id: 'dodatecne', label: 'Dod. plnění' },
  { id: 'nepredvidatelne', label: 'Nepředvídatelné' },
  { id: 'ostatni', label: 'Ostatní testy' },
];

function ProgressBar({ formData }: { formData: FormData }) {
  const getCompleted = (): number => {
    let c = 0;
    // Krok 1: Typ zadavatele
    if (formData.zadavatelType) c++;
    // Krok 2: Identifikace veřejné zakázky
    if (formData.vzRezim && formData.druhVZ && formData.predpokladanaHodnota) c++;
    // Krok 3: Popis řešené situace
    if (
      formData.resenaSituace.trim().length > 0 &&
      formData.financniHodnota.trim().length > 0 &&
      formData.predchoziZmenyHodnota4.trim().length > 0 &&
      formData.predchoziZmenyHodnota56.trim().length > 0
    ) c++;
    if (formData.vyhrazenaZmena) c++;
    if (formData.podstatnaAIVyhodnoceno) c++;
    if (formData.financniHodnota && formData.predchoziZmenyHodnota4 && formData.predchoziZmenyHodnota56) c++;
    if (formData.dodatecnePrace === 'ne' || (formData.dodatecnePrace === 'ano' && formData.dodatecneAIVyhodnoceno)) c++;
    if (formData.nepredvidatelneOkolnosti) c++;
    if (formData.zmenaDodavatele) c++;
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
  resenaSituace: '',
  vyhrazenaZmena: '', vyhrazenaZmenaPopis: '', vyhrazenaZmenaDostacujici: '', vyhrazenaZmenaNemeniPovahu: '',
  podstatnaZmenaA: false, podstatnaZmenaAPopis: '',
  podstatnaZmenaB: false, podstatnaZmenaBPopis: '',
  podstatnaZmenaC: false, podstatnaZmenaCPopis: '',
  podstatnaZmenaZadna: false, podstatnaZmenaZadnaPopis: '',
  podstatnaAIVyhodnoceno: false,
  podstatnaAIPosouzeniA: 'nevyhodnoceno',
  podstatnaAIPosouzeniB: 'nevyhodnoceno',
  podstatnaAIPosouzeniC: 'nevyhodnoceno',
  podstatnaAIOduvodneniA: '',
  podstatnaAIOduvodneniB: '',
  podstatnaAIOduvodneniC: '',
  podstatnaAIRizika: '',
  deminimisPredchoziZmeny: '', predchoziZmenyHodnota4: '', predchoziZmenyHodnota56: '',
  deminimisAIVyhodnoceno: false, deminimisAIPosouzeniPovahy: 'nevyhodnoceno', deminimisAIOduvodneniPovahy: '',
  financniHodnota: '', predchoziZmeny: '', predchoziZmenyHodnota: '',
  dodatecnePrace: '',
  dodatecneAIVyhodnoceno: false,
  dodatecneAIPosouzeniNemoznaZmena: 'nevyhodnoceno',
  dodatecneAIPosouzeniZnacneObtize: 'nevyhodnoceno',
  dodatecneAIOduvodneniNemoznaZmena: '',
  dodatecneAIOduvodneniZnacneObtize: '',
  nepredvidatelneOkolnosti: '', nepredvidatelneNemeniPovahu: '',
  zamenaPolozek: '', zamenaPolozekSrovnatelnyDruh: false, zamenaPolozekCenaShodna: false, zamenaPolozekKvalitaShodna: false, zamenaPolozekPrehled: false,
  zmenaDodavatele: '', zmenaDodavateleDuvod: '', zmenaDodavateleSplnujeKvalifikaci: '',
};

export default function App() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [showStanovisko, setShowStanovisko] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [resenaSituaceLocked, setResenaSituaceLocked] = useState(false);

  const upd = (key: keyof FormData, value: unknown) =>
    setFormData(prev => ({ ...prev, [key]: value }));

  // ── Computed
  const limit = useMemo(() =>
    getNeprekrocitelnyLimit(formData.zadavatelType, formData.vzRezim, formData.druhVZ),
    [formData.zadavatelType, formData.vzRezim, formData.druhVZ]
  );

  const predpHodnota = parseInt(formData.predpokladanaHodnota || '0', 10);
  const procentaLimit = formData.druhVZ === 'stavebni_prace' ? 15 : 10;

  const nadlimitniLimit = useMemo(() =>
    getNadlimitniLimit(formData.zadavatelType, formData.druhVZ),
    [formData.zadavatelType, formData.druhVZ]
  );

  const vzmrLimit = useMemo(() =>
    getVZMRLimit(formData.druhVZ),
    [formData.druhVZ]
  );

  const vypoctenyRezim = useMemo(() => {
    if (vzmrLimit === null) return null;
    if (nadlimitniLimit === null) return null;
    if (predpHodnota <= 0) return null;
    if (predpHodnota <= vzmrLimit) return 'maly_rozsah';
    return predpHodnota >= nadlimitniLimit ? 'nadlimitni' : 'podlimitni';
  }, [vzmrLimit, nadlimitniLimit, predpHodnota]);

  const deminimisNotApplicableReason = useMemo(() => {
    if (!formData.vzRezim) return null;

    if (formData.vzRezim === 'maly_rozsah') {
      return 'De minimis test se neaplikuje, protože jde o veřejnou zakázku malého rozsahu.';
    }
    if (formData.vzRezim === 'koncese_maly') {
      return 'De minimis test se neaplikuje, protože jde o koncesi malého rozsahu.';
    }
    if (formData.vzRezim === 'vyjimka_29') {
      return 'De minimis test se neaplikuje, protože jde o výjimku dle § 29 ZZVZ.';
    }
    if (formData.vzRezim === 'vyjimka_30') {
      return 'De minimis test se neaplikuje, protože jde o výjimku dle § 30 ZZVZ.';
    }

    if (
      formData.zadavatelType === 'sektorovy' &&
      nadlimitniLimit !== null &&
      predpHodnota > 0 &&
      predpHodnota < nadlimitniLimit
    ) {
      return 'De minimis test se neaplikuje, protože jde o sektorovou zakázku pod limitem nadlimitního režimu (možná aplikace zvláštního pravidla dle § 158 ZZVZ).';
    }

    return null;
  }, [formData.vzRezim, formData.zadavatelType, nadlimitniLimit, predpHodnota]);

  const deminimisApplicable = deminimisNotApplicableReason === null;

  const rezimValidation = useMemo(() => {
    if (!formData.vzRezim || !formData.zadavatelType || !formData.druhVZ || predpHodnota <= 0) {
      return null;
    }

    const konceseMalyLimit = getKonceseMalyLimit();
    const commonDetail = (vzmrLimit !== null && nadlimitniLimit !== null)
      ? `Finanční limity: VZMR do ${formatCurrency(vzmrLimit)}, podlimitní režim nad ${formatCurrency(vzmrLimit)} a pod ${formatCurrency(nadlimitniLimit)}, nadlimitní režim od ${formatCurrency(nadlimitniLimit)}.`
      : null;

    if (formData.vzRezim === 'vyjimka_29' || formData.vzRezim === 'vyjimka_30') {
      return {
        tone: 'info' as const,
        mismatch: false,
        title: 'Zvolen je režim zákonné výjimky',
        message: `Byl zvolen režim ${getRezimAfterWordRezim(formData.vzRezim)}. U zakázek v režimu výjimky se limity pro nadlimitní/podlimitní režim použijí jen podpůrně a je nutné individuální právní posouzení.`,
        detail: commonDetail,
      };
    }

    if (!vypoctenyRezim) {
      return {
        tone: 'info' as const,
        mismatch: false,
        title: 'Nelze dopočítat odpovídající režim',
        message: 'Pro vyhodnocení režimu doplňte typ zadavatele, druh veřejné zakázky a původní hodnotu závazku.',
        detail: null,
      };
    }

    if (formData.vzRezim === 'koncese_maly') {
      if (formData.druhVZ !== 'sluzby') {
        return {
          tone: 'warn' as const,
          mismatch: true,
          title: 'Nesoulad zvoleného režimu s druhem veřejné zakázky',
          message: 'Režim koncese malého rozsahu je určen pro koncesi na služby. Pro zvolený druh veřejné zakázky zvažte standardní režim VZMR, podlimitní nebo nadlimitní.',
          detail: commonDetail,
        };
      }

      if (predpHodnota > konceseMalyLimit) {
        return {
          tone: 'warn' as const,
          mismatch: true,
          title: 'Nesoulad zvoleného režimu s hodnotou závazku',
          message: `Původní hodnota závazku neodpovídá režimu koncese malého rozsahu. Limit pro koncesi malého rozsahu je do ${formatCurrency(konceseMalyLimit)}.` +
            ` Podle uvedené hodnoty odpovídá režim ${getRezimAfterWordRezim(vypoctenyRezim)}.`,
          detail: commonDetail,
        };
      }

      return {
        tone: 'ok' as const,
        mismatch: false,
        title: 'Režim odpovídá zadaným údajům',
        message: `Pro koncesi malého rozsahu platí limit do ${formatCurrency(konceseMalyLimit)} a zadaná hodnota jej nepřekračuje.`,
        detail: commonDetail,
      };
    }

    if (formData.vzRezim !== vypoctenyRezim) {
      return {
        tone: 'warn' as const,
        mismatch: true,
        title: 'Nesoulad zvoleného režimu s hodnotou závazku',
        message: `⚠️ Původní hodnota závazku neodpovídá zvolenému režimu veřejné zakázky. Vybrán je režim ${getRezimAfterWordRezim(formData.vzRezim)}, ale podle Vámi uvedené hodnoty závazku se jedná o režim ${getRezimAfterWordRezim(vypoctenyRezim)}.`,
        detail: commonDetail,
      };
    }

    if (formData.zadavatelType === 'sektorovy' && nadlimitniLimit !== null && predpHodnota < nadlimitniLimit) {
      return {
        tone: 'info' as const,
        mismatch: false,
        title: 'Upozornění pro sektorového zadavatele',
        message: 'U sektorových veřejných zakázek pod finančním limitem nadlimitního režimu může být aplikovatelné zvláštní pravidlo dle § 158 ZZVZ (výjimka z povinnosti zadat zakázku v zadávacím řízení).',
        detail: `Nadlimitní limit pro tento případ činí ${formatCurrency(nadlimitniLimit)}.`,
      };
    }

    return {
      tone: 'ok' as const,
      mismatch: false,
      title: 'Režim odpovídá zadaným údajům',
      message: `Zvolený režim odpovídá hodnotě závazku a typu zadavatele: ${getRezimLabel(formData.vzRezim)}.`,
      detail: commonDetail,
    };
  }, [
    formData.vzRezim,
    formData.zadavatelType,
    formData.druhVZ,
    predpHodnota,
    vzmrLimit,
    nadlimitniLimit,
    vypoctenyRezim,
  ]);

  const financHodnota = parseInt(formData.financniHodnota || '0', 10);
  const deminimisPredchoziHodnota4 = parseInt(formData.predchoziZmenyHodnota4 || '0', 10);
  const deminimisPredchoziHodnota56 = parseInt(formData.predchoziZmenyHodnota56 || '0', 10);
  const deminimisPredchoziHodnota = deminimisPredchoziHodnota4 + deminimisPredchoziHodnota56;
  const deminimisPredchoziSoucet = formData.predchoziZmenyHodnota4.trim().length > 0 && formData.predchoziZmenyHodnota56.trim().length > 0 ? deminimisPredchoziHodnota : null;
  const deminimisVstupyKompletni =
    formData.financniHodnota.trim().length > 0 &&
    formData.predchoziZmenyHodnota4.trim().length > 0 &&
    formData.predchoziZmenyHodnota56.trim().length > 0;
  const deminimisPosuzovanaCastka = deminimisVstupyKompletni && deminimisPredchoziSoucet !== null
    ? financHodnota + deminimisPredchoziSoucet
    : null;
  const deminimisProcentniLimit = predpHodnota > 0 ? (predpHodnota * procentaLimit) / 100 : null;
  // Efektivní limit de minimis = nižší z procentního limitu a nadlimitního finančního limitu (obě podmínky písm. a) a b) musí být splněny)
  const deminimisEfektivniLimit = deminimisProcentniLimit !== null && nadlimitniLimit !== null
    ? Math.min(deminimisProcentniLimit, nadlimitniLimit)
    : deminimisProcentniLimit;
  const deminimisProcentaVycerpani = predpHodnota > 0 && deminimisPosuzovanaCastka !== null ? (deminimisPosuzovanaCastka / predpHodnota) * 100 : null;
  const absolutniOK = deminimisApplicable && nadlimitniLimit !== null && deminimisPosuzovanaCastka !== null ? deminimisPosuzovanaCastka < nadlimitniLimit : null;
  const procentaOK = deminimisApplicable && deminimisProcentniLimit !== null && deminimisPosuzovanaCastka !== null ? deminimisPosuzovanaCastka < deminimisProcentniLimit : null;
  const deminimisFinancneOK = deminimisApplicable && absolutniOK === true && procentaOK === true;
  const deminimisPovahaOK = formData.deminimisAIPosouzeniPovahy === 'ano';
  const deminimisOK = deminimisFinancneOK && deminimisPovahaOK;

  const procentaAktualniZmeny = predpHodnota > 0 && financHodnota > 0 ? (financHodnota / predpHodnota) * 100 : null;
  const predchoziHodnota = parseInt(formData.predchoziZmenyHodnota || '0', 10);
  const kumulativni = predchoziHodnota + financHodnota;
  const kumulativniProcenta = predpHodnota > 0 && kumulativni > 0 ? (kumulativni / predpHodnota) * 100 : null;
  const limit30Prekrocen = kumulativniProcenta !== null ? kumulativniProcenta > 30 : false;

  const isPodstatna = formData.podstatnaAIPosouzeniA === 'ano' || formData.podstatnaAIPosouzeniB === 'ano' || formData.podstatnaAIPosouzeniC === 'ano';
  const isNepodstatna = formData.podstatnaAIVyhodnoceno && !isPodstatna &&
    formData.podstatnaAIPosouzeniA !== 'nevyhodnoceno' &&
    formData.podstatnaAIPosouzeniB !== 'nevyhodnoceno' &&
    formData.podstatnaAIPosouzeniC !== 'nevyhodnoceno';
  // Potvrzená podstatná změna dle § 222 odst. 3 – blokuje aplikaci odst. 4, 5 a 6
  const podstatnaPotvrzena = formData.podstatnaAIVyhodnoceno && isPodstatna;

  const vyhrazenaPlneSplnena = formData.vyhrazenaZmena === 'ano' && formData.vyhrazenaZmenaPopis.trim().length > 0;
  const vyhrazenaStopHere = vyhrazenaPlneSplnena;

  const dodatecneOK =
    formData.dodatecnePrace === 'ano' &&
    formData.dodatecneAIPosouzeniNemoznaZmena === 'ano' &&
    formData.dodatecneAIPosouzeniZnacneObtize === 'ano' &&
    !limit30Prekrocen;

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
    // Je-li potvrzena podstatná změna dle § 222 odst. 3, výjimky dle odst. 4, 5 a 6 nelze aplikovat
    if (podstatnaPotvrzena) {
      if (zamenaOK) return { status: 'pripustna', paragraf: '§ 222 odst. 7 ZZVZ', reason: 'Záměna položek soupisu splňuje všechny podmínky.', needsDodatek: true, needsOznameni: false };
      if (zmenaDodavateleOK) return { status: 'pripustna', paragraf: '§ 222 odst. 10 ZZVZ', reason: 'Změna dodavatele na základě zákonného titulu, nový dodavatel splňuje kvalifikaci.', needsDodatek: true, needsOznameni: false };
      return { status: 'nepripustna', paragraf: '§ 222 odst. 3 ZZVZ', reason: 'Potvrzena podstatná změna závazku dle § 222 odst. 3 ZZVZ. Výjimky dle § 222 odst. 4, 5 a 6 ZZVZ nelze aplikovat. Věc vyžaduje nové zadávací řízení.', needsDodatek: false, needsOznameni: false };
    }
    if (deminimisOK) return { status: 'pripustna', paragraf: '§ 222 odst. 4 ZZVZ', reason: `Splněna de minimis výjimka (součet aktuální a předchozích změn je pod nadlimitním prahem, pod ${procentaLimit} % původní hodnoty a změna nemění celkovou povahu VZ).`, needsDodatek: true, needsOznameni: false };
    if (dodatecneOK) return { status: 'pripustna', paragraf: '§ 222 odst. 5 ZZVZ', reason: 'Přípustné jako nezbytné dodatečné plnění od původního dodavatele; změna dodavatele není možná z ekonomických nebo technických důvodů a současně by způsobila značné obtíže nebo výrazné zvýšení nákladů.', needsDodatek: true, needsOznameni: true };
    if (nepredvidatelneOK) return { status: 'pripustna', paragraf: '§ 222 odst. 6 ZZVZ', reason: 'Přípustná z důvodu nepředvídatelných okolností, nemění povahu VZ, v rámci 30% limitu.', needsDodatek: true, needsOznameni: true };
    if (zamenaOK) return { status: 'pripustna', paragraf: '§ 222 odst. 7 ZZVZ', reason: 'Záměna položek soupisu splňuje všechny podmínky.', needsDodatek: true, needsOznameni: false };
    if (zmenaDodavateleOK) return { status: 'pripustna', paragraf: '§ 222 odst. 10 ZZVZ', reason: 'Změna dodavatele na základě zákonného titulu, nový dodavatel splňuje kvalifikaci.', needsDodatek: true, needsOznameni: false };
    if (isPodstatna && formData.deminimisAIPosouzeniPovahy === 'ne' && formData.dodatecnePrace === 'ne' && formData.nepredvidatelneOkolnosti === 'ne') {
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
      setResenaSituaceLocked(false);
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
        <SectionCard step={1} total={9} title="Identifikace zadavatele" subtitle="Typ zadavatele pro určení finančních limitů pro nadlimitní režim">
          <div className="space-y-4">
            {/* Typ zadavatele */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1.5">
                <span>Typ zadavatele <span className="text-red-500">*</span></span>
                <Tooltip>Určete typ zadavatele podle § 4 ZZVZ. Typ ovlivňuje finanční limity pro nadlimitní režim při změnách závazku.</Tooltip>
              </label>
              <select value={formData.zadavatelType} onChange={e => upd('zadavatelType', e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-700 focus:border-transparent text-sm transition-all">
                <option value="">— Vyberte typ zadavatele —</option>
                {ZADAVATEL_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.full}</option>)}
              </select>
              <InfoToggle>
                Typ zadavatele je klíčový pro stanovení finančních limitů pro nadlimitní režim dle nařízení vlády č. 172/2016 Sb. a § 4 ZZVZ.
                Pro dodávky a služby platí limit 3 491 000 Kč pro zadavatele podle § 4 odst. 1 písm. a) až c) ZZVZ, 5 386 000 Kč pro § 4 odst. 1 písm. d) a e), § 4 odst. 2 a § 4 odst. 5 ZZVZ a 10 773 000 Kč pro sektorové zakázky a zakázky v oblasti obrany nebo bezpečnosti.
                Pro stavební práce činí finanční limit 134 764 000 Kč.
                Pro orientaci: veřejná zakázka malého rozsahu je podle § 27 ZZVZ do 3 000 000 Kč u dodávek/služeb a do 9 000 000 Kč u stavebních prací.
                Všechny uvedené finanční limity jsou bez daně z přidané hodnoty (DPH).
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
                  <Tooltip>Vyberte odpovídající předmět veřejné zakázky: dodávky, služby nebo stavební práce. Tento parametr ovlivňuje limity de minimis (10 % nebo 15 %).</Tooltip>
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
                  <Tooltip>Vyberte odpovídající režim veřejné zakázky: nadlimitní, podlimitní, veřejná zakázka malého rozsahu atp.</Tooltip>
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
              label="Původní hodnota závazku" 
              value={formData.predpokladanaHodnota} 
              onChange={v => upd('predpokladanaHodnota', v)} 
              required 
              tooltip="Upřesněte, jaká je původní hodnota závazku smlouvy na veřejnou zakázku. Původní hodnotou závazku je cena sjednaná ve smlouvě na veřejnou zakázku, upravená v souladu s ustanoveními o změně ceny, obsahuje-li smlouva taková ustanovení. Zjednodušeně řečeno se jedná o původní smluvní cenu uvedenou ve smlouvě, případně tuto cenu upravenou o mechanismy změny ceny."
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
                    <div className="text-xs text-gray-500">Limit de minimis (§ 222 odst. 4)</div>
                    <div className="font-bold text-purple-900">
                      {deminimisApplicable
                        ? (deminimisEfektivniLimit !== null ? formatCurrency(Math.round(deminimisEfektivniLimit)) : '—')
                        : 'Nepoužije se'}
                    </div>
                  </div>
                </div>
                {!deminimisApplicable && deminimisNotApplicableReason && (
                  <div className="text-xs rounded p-2 border text-orange-700 bg-orange-50 border-orange-200">
                    {deminimisNotApplicableReason}
                  </div>
                )}
                {rezimValidation && (
                  <div className={`text-xs rounded p-2 border ${
                    rezimValidation.tone === 'warn'
                      ? 'text-orange-700 bg-orange-50 border-orange-200'
                      : rezimValidation.tone === 'ok'
                        ? 'text-green-700 bg-green-50 border-green-200'
                        : 'text-purple-700 bg-purple-50 border-purple-200'
                  }`}>
                    <div className="font-semibold">{rezimValidation.title}</div>
                    <div className="mt-1">{rezimValidation.message}</div>
                    {rezimValidation.detail && <div className="mt-1">{rezimValidation.detail}</div>}
                  </div>
                )}
              </div>
            )}
          </div>
        </SectionCard>

        {/* ══════════════════════════════════════════
            SEKCE 3 – POPIS ŘEŠENÉ SITUACE
        ══════════════════════════════════════════ */}
        <SectionCard step={3} total={9} title="Popis aktuálně řešené situace (změna závazku)" subtitle="Skutková podstata, časové okolnosti a důvody změny">
          <TextareaInput
            label="Co nejpodrobněji popište situaci, kvůli které potřebujete posoudit změnu závazku"
            value={formData.resenaSituace}
            onChange={v => upd('resenaSituace', v)}
            maxLength={7000}
            rows={9}
            required
            disabled={resenaSituaceLocked}
            resizable
            placeholder="Popište skutkovou podstatu, časovou osu, kdy a jak problém vznikl, co bylo a nebylo předvídatelné, zda je nutná změna dodavatele, proč je změna potřeba, jaké jsou dopady na plnění, termíny, cenu a jaké varianty řešení byly zvažovány."
            tooltip="Podrobný popis situace je klíčový pro právní posouzení podstatnosti změny závazku dle § 222 ZZVZ."
          />

          <div className="text-xs rounded p-3 border border-purple-200 bg-purple-50 text-purple-900">
            <strong>Instrukce k popisu:</strong> Popište celou situaci vlastními slovy. Uveďte všechny podstatné skutkové a právní okolnosti, dosavadní kroky, interní úvahy a argumenty.
          </div>

          <div className="mt-4">
            <NumberInput
              label="Hodnota aktuální změny závazku"
              value={formData.financniHodnota}
              onChange={v => upd('financniHodnota', v)}
              required
              tooltip="Povinný údaj pro finanční test de minimis (§ 222 odst. 4) i navazující testy dle § 222 odst. 5 a 6 ZZVZ."
            />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <NumberInput
              label="Celková hodnota předchozích změn dle § 222 odst. 4 ZZVZ"
              value={formData.predchoziZmenyHodnota4}
              onChange={v => upd('predchoziZmenyHodnota4', v)}
              required
              tooltip="Uveďte součet hodnot změn závazku, které již byly realizovány na základě § 222 odst. 4 ZZVZ (de minimis). Pokud žádné nebyly, zadejte 0."
            />
            <NumberInput
              label="Celková hodnota předchozích změn dle § 222 odst. 5 a 6 ZZVZ"
              value={formData.predchoziZmenyHodnota56}
              onChange={v => upd('predchoziZmenyHodnota56', v)}
              required
              tooltip="Uveďte součet hodnot změn závazku, které již byly realizovány na základě § 222 odst. 5 nebo 6 ZZVZ. Pokud žádné nebyly, zadejte 0."
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setResenaSituaceLocked(true)}
              disabled={resenaSituaceLocked || formData.resenaSituace.trim().length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Uložit popis situace
            </button>
            <button
              type="button"
              onClick={() => setResenaSituaceLocked(false)}
              disabled={!resenaSituaceLocked}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-purple-300 text-purple-800 text-sm font-semibold bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Upravit popis situace
            </button>
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold opacity-60 cursor-not-allowed"
              title="V produkční verzi bude pod tlačítkem napojen AI asistent."
            >
              Vyprecizovat podrobný popis řešené situace
            </button>
            <span className="text-xs text-gray-500">
              {resenaSituaceLocked ? 'Text je uzamčen pro editaci.' : 'Po uložení se text uzamkne, tlačítkem Upravit jej lze znovu odemknout.'}
            </span>
          </div>

          <InfoToggle>
            Uveďte zejména: přesný popis problému, časové okolnosti (kdy se situace objevila), prvek předvídatelnosti,
            důvody navrhované změny, dopady na rozsah plnění/cenu/termíny, potřebu případné změny dodavatele,
            dosavadní kroky zadavatele a důvody, proč není vhodné jiné řešení.
          </InfoToggle>

          {/* Přílohy */}
          <div className="mt-4">
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-800 mb-3">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-yellow-600" />
              <div>
                <strong>Upozornění k přílohám:</strong> Nahrávejte pouze <strong>anonymizované dokumenty</strong> (smlouvy, ZD, dodatky, korespondence). Odstraňte osobní údaje, IČO a citlivé obchodní informace. <strong>Za obsah příloh odpovídá uživatel.</strong> Podporované formáty: PDF, DOCX, DOC, TXT (max. 10 MB).
              </div>
            </div>
            <div className="relative">
              <input type="file" id="file-upload-step-3" multiple accept=".pdf,.doc,.docx,.txt" onChange={handleFile} className="hidden" />
              <label htmlFor="file-upload-step-3" className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors text-sm text-gray-600">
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
            SEKCE 3 – VYHRAZENÁ ZMĚNA (TEST 1)
        ══════════════════════════════════════════ */}
        <SectionCard step={4} total={9} title="Ověření vyhrazené změny dle § 100 odst. 1 ZZVZ" subtitle="Ustanovení § 222 odst. 2 ve spojení s § 100 odst. 1 ZZVZ">
          <RadioGroup
            label="Je nastalá situace řešitelná prostřednictvím vyhrazené změny dle § 100 odst. 1 ZZVZ, která byla uvedena v zadávací dokumentaci či smlouvě?"
            value={formData.vyhrazenaZmena}
            onChange={v => upd('vyhrazenaZmena', v)}
            tooltip="Zadavatel si může vyhradit právo změnit smlouvu, pokud podmínky změny a její obsah byly jednoznačně vymezeny a změna nemění celkovou povahu veřejné zakázky."
            options={[
              { value: 'ano', label: 'ANO', description: 'Domnívám se, že situace je pokryta vyhrazenou změnou' },
              { value: 'ne', label: 'NE', description: 'Vyhrazená změna nebyla sjednána nebo nepokrývá tuto situaci' },
            ]}
          />
          <InfoToggle>
            <strong>Ust. § 100 odst. 1 ZZVZ:</strong> Zadavatel si může v zadávací dokumentaci vyhradit změnu závazku ze smlouvy na veřejnou zakázku nebo rámcové dohody, pokud jsou podmínky pro tuto změnu a její obsah jednoznačně vymezeny a změna nemění celkovou povahu veřejné zakázky. Taková změna se může týkat rozsahu dodávek, služeb nebo stavebních prací, ceny nebo jiných obchodních nebo technických podmínek.
          </InfoToggle>

          {formData.vyhrazenaZmena === 'ano' && (
            <div className="mt-4 space-y-4 pt-4 border-t border-gray-100">
              <TextareaInput
                label="Znění vyhrazené změny (citujte přesně ze zadávací dokumentace nebo smlouvy):"
                value={formData.vyhrazenaZmenaPopis}
                onChange={v => upd('vyhrazenaZmenaPopis', v)}
                placeholder="Přepište nebo parafrázujte přesné znění výhrady..."
                maxLength={5000}
                tooltip="Citujte přesné znění výhrady ze smlouvy nebo zadávací dokumentace."
              />
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold opacity-60 cursor-not-allowed"
                title="V produkční verzi bude pod tlačítkem napojen AI asistent."
              >
                Ověřit použitelnost vyhrazené změny na řešenou situaci
              </button>
              <p className="text-xs text-purple-800">
                Náhled funkce: v produkční verzi bude pod tímto tlačítkem napojen AI asistent pro právní předvyhodnocení.
              </p>
            </div>
          )}

          {/* Mezizávěr – vyhrazená změna */}
          {formData.vyhrazenaZmena === 'ano' && formData.vyhrazenaZmenaPopis.trim().length > 0 && (
            vyhrazenaPlneSplnena ? (
              <IntermediateResult color="green" title="✓ Mezizávěr: Změna může být posouzena jako přípustná změna závazku dle § 222 odst. 2 ZZVZ. Nejedná se o podstatnou změnu závazku.">
                Podmínky vyhrazené změny jsou splněny. Uzavřete dodatek ke smlouvě. Doporučujeme ověřit, zda jsou splněny přesně podmínky definované v ZD.
              </IntermediateResult>
            ) : (
              <IntermediateResult color="orange" title="⚠️ Mezizávěr: Vyhrazená změna zřejmě nepokrývá tuto situaci. Pokračujte posouzením dalších výjimek.">
                Vyhrazená změna nebyla dostatečně doložena textem výhrady.
              </IntermediateResult>
            )
          )}
          {formData.vyhrazenaZmena === 'ne' && (
            <IntermediateResult color="blue" title="Změnu závazku nelze posoudit jako vyhrazenou změnu dle § 222 odst. 2 ve spojení s § 100 odst. 1 ZZVZ.">
              Pokud vyhrazená změna nebyla sjednána nebo nepokrývá řešenou situaci, není možné změnu závazku opřít o tento právní titul.
              Pokračujte posouzením podstatnosti změny dle § 222 odst. 3 ZZVZ a dalších výjimek podle § 222 odst. 4 až 7 a 10 ZZVZ.
            </IntermediateResult>
          )}
        </SectionCard>

        {/* Zobrazit dál jen pokud vyhrazená změna nevyřešila situaci */}
        {/* Změněno: všechny sekce se nyní zobrazují vždy bez ohledu na odpovědi */}
        {true && (
          <>
            {/* ══════════════════════════════════════════
                SEKCE 4 – PODSTATNÁ ZMĚNA (TEST 2)
            ══════════════════════════════════════════ */}
            <SectionCard step={5} total={9} title="Ověření podstatné změny dle § 222 odst. 3 ZZVZ" subtitle="Asistované posouzení na základě podrobného popisu řešené situace">
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  V této sekci bude v produkční verzi AI asistent vyhodnocovat podrobný popis situace z kroku 3
                  a posuzovat naplnění znaků podstatné změny dle § 222 odst. 3 ZZVZ.
                </p>

                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold opacity-60 cursor-not-allowed"
                  title="V produkční verzi bude pod tlačítkem napojen AI asistent pro automatické vyhodnocení."
                >
                  Vyhodnotit podstatnou změnu z popisu situace (AI)
                </button>

                {!formData.resenaSituace.trim() && (
                  <div className="text-xs rounded p-2 border text-orange-700 bg-orange-50 border-orange-200">
                    Pro budoucí vyhodnocení nejprve doplňte podrobný popis řešené situace v kroku 3.
                  </div>
                )}

                <div className="space-y-3">
                  {[
                    {
                      key: 'a',
                      text: '1) Zda změna smluvních podmínek mohla umožnit účast jiných dodavatelů nebo ovlivnit výběr dodavatele v původním zadávacím řízení.',
                      posouzeni: formData.podstatnaAIPosouzeniA,
                      oduvodneni: formData.podstatnaAIOduvodneniA,
                    },
                    {
                      key: 'b',
                      text: '2) Zda změna smluvních podmínek mění ekonomickou rovnováhu závazku ve prospěch vybraného dodavatele.',
                      posouzeni: formData.podstatnaAIPosouzeniB,
                      oduvodneni: formData.podstatnaAIOduvodneniB,
                    },
                    {
                      key: 'c',
                      text: '3) Zda změna smluvních podmínek vede k významnému rozšíření rozsahu plnění veřejné zakázky.',
                      posouzeni: formData.podstatnaAIPosouzeniC,
                      oduvodneni: formData.podstatnaAIOduvodneniC,
                    },
                  ].map((item) => {
                    const tone = item.posouzeni === 'ano'
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : item.posouzeni === 'ne'
                        ? 'border-green-300 bg-green-50 text-green-800'
                        : 'border-gray-200 bg-gray-50 text-gray-700';

                    return (
                      <div key={item.key} className={`rounded-lg border p-3 ${tone}`}>
                        <div className="text-sm font-semibold">{item.text}</div>
                        <div className="mt-1 text-xs font-medium">{getAIPosouzeniLabel(item.posouzeni)}</div>
                        <div className="mt-1 text-xs opacity-90">
                          {item.oduvodneni.trim()
                            ? item.oduvodneni
                            : 'Odůvodnění bude automaticky doplněno po vyhodnocení asistentem.'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-xs text-orange-800">
                  <strong>Upozornění na rizika:</strong>{' '}
                  {formData.podstatnaAIRizika.trim()
                    ? formData.podstatnaAIRizika
                    : 'Rizika budou po napojení asistenta doplňována automaticky podle konkrétních skutkových okolností.'}
                </div>

                {formData.podstatnaAIVyhodnoceno ? (
                  isPodstatna ? (
                    <IntermediateResult color="orange" title="⚠️ Mezizávěr: Je naplněna alespoň jedna podmínka dle § 222 odst. 3 ZZVZ. Jedná se o podstatnou (nepřípustnou) změnu smlouvy.">
                      Posouzení bude dále nutné konfrontovat s případnou aplikovatelností dalších zákonných výjimek.
                    </IntermediateResult>
                  ) : (
                    <IntermediateResult color="green" title="✓ Mezizávěr: Dle asistovaného vyhodnocení nejsou naplněny znaky podstatné změny dle § 222 odst. 3 ZZVZ.">
                      Pokračujte finančním testem a navazujícími výjimkami pro kompletní právní posouzení.
                    </IntermediateResult>
                  )
                ) : (
                  <IntermediateResult color="blue" title="Vyhodnocení podstatné změny čeká na spuštění asistenta.">
                    Sekce je připravena na produkční napojení. Po vyhodnocení budou automaticky doplněny závěry ke kritériím 1 až 3, jejich odůvodnění a rizika.
                  </IntermediateResult>
                )}
              </div>
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 5 – FINANČNÍ TEST (TEST 3)
            ══════════════════════════════════════════ */}
            <SectionCard step={6} total={9} title="Ověření nepodstatné změny de minimis dle § 222 odst. 4 ZZVZ" subtitle="Automatický finanční test a budoucí AI posouzení celkové povahy veřejné zakázky">
              {podstatnaPotvrzena && (
                <div className="flex gap-3 p-4 rounded-lg bg-red-50 border-l-4 border-red-500 mb-5">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-red-800">Test nelze aplikovat – potvrzena podstatná změna dle § 222 odst. 3 ZZVZ</div>
                    <div className="text-xs mt-1 text-red-700 opacity-90">Je-li alespoň jedna podmínka dle § 222 odst. 3 ZZVZ posouzena jako ANO, výjimka dle § 222 odst. 4 ZZVZ (de minimis) se neuplatní. Pro přípustnost změny prověřte záměnu položek (§ 222 odst. 7) nebo změnu dodavatele (§ 222 odst. 10), případně zahajte nové zadávací řízení.</div>
                  </div>
                </div>
              )}
              <div className={podstatnaPotvrzena ? 'opacity-40 pointer-events-none select-none' : ''}>
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <ReadOnlyValue
                      label="Původní hodnota závazku"
                      value={predpHodnota > 0 ? formatCurrency(predpHodnota) : ''}
                      tooltip="Hodnota se automaticky přebírá z kroku 2."
                      emptyValue="Nejprve vyplňte krok 2"
                    />
                    <ReadOnlyValue
                      label="Limit de minimis (§ 222 odst. 4)"
                      value={deminimisEfektivniLimit !== null ? formatCurrency(Math.round(deminimisEfektivniLimit)) : ''}
                      tooltip={`Efektivní limit = nižší z hodnot: ${procentaLimit} % původní hodnoty závazku a nadlimitního finančního limitu${nadlimitniLimit !== null ? ` (${formatCurrency(nadlimitniLimit)})` : ''}. Obě podmínky písm. a) a b) musí být splněny zároveň.`}
                      emptyValue="Nejprve vyplňte krok 2"
                    />
                  </div>

                  <div className="mb-4">
                    <ReadOnlyValue
                      label="Hodnota aktuální změny závazku"
                      value={formData.financniHodnota ? formatCurrency(financHodnota) : ''}
                      tooltip="Hodnota se automaticky přebírá z kroku 3."
                      emptyValue="Nejprve vyplňte krok 3"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <ReadOnlyValue
                      label="Celková hodnota předchozích změn dle § 222 odst. 4 ZZVZ"
                      value={formData.predchoziZmenyHodnota4 ? formatCurrency(deminimisPredchoziHodnota4) : ''}
                      tooltip="Hodnota se automaticky přebírá z kroku 3."
                      emptyValue="Nejprve vyplňte krok 3"
                    />
                    <ReadOnlyValue
                      label="Celková hodnota předchozích změn dle § 222 odst. 5 a 6 ZZVZ"
                      value={formData.predchoziZmenyHodnota56 ? formatCurrency(deminimisPredchoziHodnota56) : ''}
                      tooltip="Hodnota se automaticky přebírá z kroku 3."
                      emptyValue="Nejprve vyplňte krok 3"
                    />
                  </div>

                  {deminimisVstupyKompletni && predpHodnota > 0 && (
                <div className="mt-4 rounded-xl border border-gray-200 overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2.5 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b border-gray-200">
                    Automatické vyhodnocení finančních podmínek de minimis
                  </div>
                  <div className="divide-y divide-gray-100">
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Původní hodnota závazku</span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(predpHodnota)}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <span className="text-sm text-gray-700">Efektivní limit de minimis</span>
                        <div className="text-xs text-gray-400">Nižší z: {procentaLimit} % původní hodnoty a nadlimitního limitu ({nadlimitniLimit !== null ? formatCurrency(nadlimitniLimit) : 'nelze stanovit'})</div>
                      </div>
                      <span className="text-sm font-bold text-gray-900">{deminimisEfektivniLimit !== null ? formatCurrency(Math.round(deminimisEfektivniLimit)) : 'Nelze stanovit'}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Hodnota aktuální změny závazku</span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(financHodnota)}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Celková hodnota předchozích změn dle § 222 odst. 4, 5 a 6 ZZVZ</span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(deminimisPredchoziSoucet ?? 0)}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 bg-purple-50">
                      <span className="text-sm text-gray-700 font-medium">Součet hodnot změn pro test de minimis</span>
                      <span className="text-sm font-bold text-purple-900">{formatCurrency(deminimisPosuzovanaCastka ?? 0)}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Podíl součtu změn z původní hodnoty</span>
                      <span className={`text-sm font-bold ${procentaOK === true ? 'text-green-600' : procentaOK === false ? 'text-red-600' : 'text-gray-900'}`}>
                        {deminimisProcentaVycerpani?.toFixed(2) ?? '—'} %
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <span className="text-sm text-gray-700">Nadlimitní finanční limit dle druhu VZ</span>
                      <span className="text-sm font-bold text-gray-900">{nadlimitniLimit !== null ? formatCurrency(nadlimitniLimit) : 'Nelze stanovit'}</span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <div className="text-sm text-gray-700">Splněna podmínka absolutní hodnoty?</div>
                        <div className="text-xs text-gray-400">Součet hodnot změn &lt; nadlimitní finanční limit</div>
                      </div>
                      {!deminimisApplicable
                        ? <StatusBadge color="gray">Nepoužije se</StatusBadge>
                        : absolutniOK === null
                        ? <StatusBadge color="gray">Nelze posoudit</StatusBadge>
                        : absolutniOK
                        ? <StatusBadge color="green"><CheckCircle className="w-3 h-3" /> ANO</StatusBadge>
                        : <StatusBadge color="red"><XCircle className="w-3 h-3" /> NE</StatusBadge>}
                    </div>
                    {/* Procentní podmínka */}
                    <div className="flex items-center justify-between px-4 py-3">
                      <div>
                        <div className="text-sm text-gray-700">Splněna podmínka procentní hodnoty?</div>
                        <div className="text-xs text-gray-400">Součet hodnot změn &lt; {procentaLimit} % původní hodnoty závazku</div>
                      </div>
                      {!deminimisApplicable
                        ? <StatusBadge color="gray">Nepoužije se</StatusBadge>
                        : procentaOK === null
                        ? <StatusBadge color="gray">Nelze posoudit</StatusBadge>
                        : procentaOK
                        ? <StatusBadge color="green"><CheckCircle className="w-3 h-3" /> ANO</StatusBadge>
                        : <StatusBadge color="red"><XCircle className="w-3 h-3" /> NE</StatusBadge>}
                    </div>
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-gray-100">
                    {deminimisApplicable ? (
                      <>
                        <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
                          <div className="text-sm font-semibold text-purple-900">Posouzení, zda změna mění celkovou povahu veřejné zakázky</div>
                          <p className="mt-1 text-xs text-purple-800">
                            Stejně jako u kroku 5 bude v produkční verzi na tomto místě doplněn AI asistent, který z podrobného popisu situace z kroku 3 vyhodnotí,
                            zda aktuálně řešená změna mění nebo nemění celkovou povahu veřejné zakázky.
                          </p>
                          <button
                            type="button"
                            disabled
                            className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold opacity-60 cursor-not-allowed"
                            title="V produkční verzi bude pod tlačítkem napojen AI asistent."
                          >
                            Vyhodnotit změnu celkové povahy VZ pro de minimis (AI)
                          </button>
                          <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3">
                            <div className="text-sm font-medium text-gray-800">Stav posouzení povahy VZ</div>
                            <div className="mt-1 text-xs font-medium text-gray-600">{getAIPosouzeniLabel(formData.deminimisAIPosouzeniPovahy)}</div>
                            <div className="mt-1 text-xs text-gray-500">
                              {formData.deminimisAIOduvodneniPovahy.trim()
                                ? formData.deminimisAIOduvodneniPovahy
                                : 'Odůvodnění bude automaticky doplněno po napojení asistenta.'}
                            </div>
                          </div>
                        </div>

                        <div className={`mt-3 p-3 rounded-lg border font-medium text-sm flex items-center gap-2 ${
                          !deminimisFinancneOK
                            ? 'bg-red-50 border-red-300 text-red-800'
                            : formData.deminimisAIPosouzeniPovahy === 'ano'
                              ? 'bg-green-50 border-green-400 text-green-800'
                              : formData.deminimisAIPosouzeniPovahy === 'ne'
                                ? 'bg-red-50 border-red-300 text-red-800'
                                : 'bg-orange-50 border-orange-300 text-orange-800'
                        }`}>
                          {!deminimisFinancneOK ? (
                            <><XCircle className="w-4 h-4" /> De minimis výjimka není z finančního hlediska dostupná. Součet aktuální a předchozích změn nesplňuje finanční limity dle § 222 odst. 4 ZZVZ.</>
                          ) : formData.deminimisAIPosouzeniPovahy === 'ano' ? (
                            <><CheckCircle className="w-4 h-4" /> Finanční i věcná podmínka jsou splněny. De minimis výjimka dle § 222 odst. 4 ZZVZ je použitelná.</>
                          ) : formData.deminimisAIPosouzeniPovahy === 'ne' ? (
                            <><XCircle className="w-4 h-4" /> Finanční podmínky sice vycházejí, ale změna mění celkovou povahu veřejné zakázky, takže de minimis nelze použít.</>
                          ) : (
                            <><AlertTriangle className="w-4 h-4" /> Finanční podmínky vycházejí, ale konečný závěr čeká na posouzení, zda změna nemění celkovou povahu veřejné zakázky.</>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="rounded-lg border border-orange-300 bg-orange-50 px-3 py-2 text-sm text-orange-800">
                        {deminimisNotApplicableReason}
                      </div>
                    )}
                  </div>
                </div>
              )}
              </div>
              </div>
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 6 – DODATEČNÁ PLNĚNÍ (TEST 4)
            ══════════════════════════════════════════ */}
            <SectionCard step={7} total={9} title="Ověření změny závazku dle § 222 odst. 5 ZZVZ - dodatečné plnění od původního dodavatele" subtitle="Asistované posouzení zákonných podmínek pro dodatečná plnění">
              {podstatnaPotvrzena && (
                <div className="flex gap-3 p-4 rounded-lg bg-red-50 border-l-4 border-red-500 mb-5">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-red-800">Test nelze aplikovat – potvrzena podstatná změna dle § 222 odst. 3 ZZVZ</div>
                    <div className="text-xs mt-1 text-red-700 opacity-90">Je-li alespoň jedna podmínka dle § 222 odst. 3 ZZVZ posouzena jako ANO, výjimka dle § 222 odst. 5 ZZVZ (nezbytná dodatečná plnění) se neuplatní. Pro přípustnost změny prověřte záměnu položek (§ 222 odst. 7) nebo změnu dodavatele (§ 222 odst. 10), případně zahajte nové zadávací řízení.</div>
                  </div>
                </div>
              )}
              <div className={podstatnaPotvrzena ? 'opacity-40 pointer-events-none select-none' : ''}>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <ReadOnlyValue
                    label="Původní hodnota závazku"
                    value={formData.hodnotaZavazku ? formatCurrency(parseFloat(formData.hodnotaZavazku)) : ''}
                    tooltip="Hodnota se přebírá z kroku 2."
                    emptyValue="Nejprve vyplňte krok 2"
                  />
                  <ReadOnlyValue
                    label="Finanční hodnota aktuálně posuzované změny pro účely § 222 odst. 5 a 6 ZZVZ"
                    value={formData.financniHodnota ? formatCurrency(financHodnota) : ''}
                    tooltip="Hodnota se přebírá z kroku 3."
                    emptyValue="Nejprve vyplňte krok 3"
                  />
                  <ReadOnlyValue
                    label="Celková hodnota předchozích změn dle § 222 odst. 4 ZZVZ"
                    value={formData.predchoziZmenyHodnota4 ? formatCurrency(deminimisPredchoziHodnota4) : ''}
                    tooltip="Hodnota se přebírá z kroku 3."
                    emptyValue="Nejprve vyplňte krok 3"
                  />
                  <ReadOnlyValue
                    label="Celková hodnota předchozích změn dle § 222 odst. 5 a 6 ZZVZ"
                    value={formData.predchoziZmenyHodnota56 ? formatCurrency(deminimisPredchoziHodnota56) : ''}
                    tooltip="Hodnota se přebírá z kroku 3."
                    emptyValue="Nejprve vyplňte krok 3"
                  />
                </div>

                <RadioGroup
                  label="Byly dříve realizovány jiné změny závazku dle § 222 odst. 5 nebo 6 ZZVZ?"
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
                  Pokud byly dříve realizovány jiné změny dle těchto odstavců, jejich hodnoty se kumulují s právě posuzovanou změnou.
                </InfoToggle>

                {formData.predchoziZmeny === 'ano' && (
                  <NumberInput
                    label="Celková hodnota předchozích změn dle § 222 odst. 5 a 6"
                    value={formData.predchoziZmenyHodnota}
                    onChange={v => upd('predchoziZmenyHodnota', v)}
                    tooltip="Součet hodnot všech dříve realizovaných změn dle § 222 odst. 5 a 6 ZZVZ."
                  />
                )}

                {formData.financniHodnota && formData.predchoziZmeny && predpHodnota > 0 && (
                  <div className={`p-4 rounded-xl border-2 ${limit30Prekrocen ? 'bg-red-50 border-red-400' : 'bg-green-50 border-green-400'}`}>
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

              <div className="pt-4 border-t border-gray-100 mt-4">
              <RadioGroup
                label="Jsou nezbytné dodatečné stavební práce, služby nebo dodávky od dodavatele původní veřejné zakázky, které nebyly zahrnuty v původním závazku ze smlouvy na veřejnou zakázku?"
                value={formData.dodatecnePrace}
                onChange={v => upd('dodatecnePrace', v)}
                tooltip="První podmínka § 222 odst. 5 ZZVZ: musí jít o nezbytná dodatečná plnění od původního dodavatele, která nebyla v původním závazku."
                options={[
                  { value: 'ano', label: 'ANO' },
                  { value: 'ne', label: 'NE' },
                ]}
              />

              {formData.dodatecnePrace === 'ano' && (
                <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
                  {limit30Prekrocen && (
                    <div className="p-3 bg-red-50 border-2 border-red-400 rounded-lg text-sm font-medium text-red-700">
                      ⚠️ Pozor: 30% kumulativní limit je překročen! Výjimku dle § 222 odst. 5 nelze použít.
                    </div>
                  )}
                  <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
                    <div className="text-sm font-semibold text-purple-900">Asistované posouzení podmínek § 222 odst. 5 ZZVZ</div>
                    <p className="mt-1 text-xs text-purple-800">
                      V produkční verzi bude na tomto místě napojen AI asistent, který z podrobného popisu situace z kroku 3 vyhodnotí,
                      zda: (1) změna dodavatele není možná z ekonomických nebo technických důvodů (zejm. slučitelnost a interoperabilita)
                      a současně (2) by změna dodavatele způsobila zadavateli značné obtíže nebo výrazné zvýšení nákladů.
                    </p>
                    <button
                      type="button"
                      disabled
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-700 text-white text-sm font-semibold opacity-60 cursor-not-allowed"
                      title="V produkční verzi bude pod tlačítkem napojen AI asistent."
                    >
                      Vyhodnotit podmínky § 222 odst. 5 z popisu situace (AI)
                    </button>

                    <div className="mt-3 space-y-2">
                      <div className={`rounded-lg border p-3 ${formData.dodatecneAIPosouzeniNemoznaZmena === 'ano' ? 'border-green-300 bg-green-50 text-green-800' : formData.dodatecneAIPosouzeniNemoznaZmena === 'ne' ? 'border-red-300 bg-red-50 text-red-800' : 'border-gray-200 bg-white text-gray-700'}`}>
                        <div className="text-sm font-semibold">1) Změna v osobě dodavatele není možná z ekonomických nebo technických důvodů (slučitelnost/interoperabilita).</div>
                        <div className="mt-1 text-xs font-medium">{getAIPosouzeniLabel(formData.dodatecneAIPosouzeniNemoznaZmena)}</div>
                        <div className="mt-1 text-xs opacity-90">{formData.dodatecneAIOduvodneniNemoznaZmena.trim() || 'Odůvodnění bude automaticky doplněno po napojení asistenta.'}</div>
                      </div>

                      <div className={`rounded-lg border p-3 ${formData.dodatecneAIPosouzeniZnacneObtize === 'ano' ? 'border-green-300 bg-green-50 text-green-800' : formData.dodatecneAIPosouzeniZnacneObtize === 'ne' ? 'border-red-300 bg-red-50 text-red-800' : 'border-gray-200 bg-white text-gray-700'}`}>
                        <div className="text-sm font-semibold">2) Změna v osobě dodavatele by způsobila zadavateli značné obtíže nebo výrazné zvýšení nákladů.</div>
                        <div className="mt-1 text-xs font-medium">{getAIPosouzeniLabel(formData.dodatecneAIPosouzeniZnacneObtize)}</div>
                        <div className="mt-1 text-xs opacity-90">{formData.dodatecneAIOduvodneniZnacneObtize.trim() || 'Odůvodnění bude automaticky doplněno po napojení asistenta.'}</div>
                      </div>
                    </div>
                  </div>

                  {formData.dodatecneAIVyhodnoceno ? (
                    dodatecneOK ? (
                      <IntermediateResult color="green" title="✓ Mezizávěr: Podmínky § 222 odst. 5 ZZVZ jsou splněny.">
                        Změna může být přípustná jako nezbytné dodatečné plnění od původního dodavatele. ⚠️ Dle § 222 odst. 8 ZZVZ je zadavatel povinen do 30 dnů odeslat oznámení o změně závazku k uveřejnění dle § 212 ZZVZ.
                      </IntermediateResult>
                    ) : limit30Prekrocen ? (
                      <IntermediateResult color="red" title="✗ Mezizávěr: Výjimku dle § 222 odst. 5 nelze použít – 30% limit je překročen.">
                        Kumulativní cenový nárůst dle § 222 odst. 5 a 6 přesahuje 30 % původní hodnoty závazku (§ 222 odst. 9 ZZVZ).
                      </IntermediateResult>
                    ) : (
                      <IntermediateResult color="red" title="✗ Mezizávěr: Podmínky § 222 odst. 5 ZZVZ nejsou splněny.">
                        Není současně splněna podmínka nemožnosti změny dodavatele z ekonomických/technických důvodů a podmínka značných obtíží nebo výrazného zvýšení nákladů.
                      </IntermediateResult>
                    )
                  ) : (
                    <IntermediateResult color="blue" title="Vyhodnocení podmínek dle § 222 odst. 5 čeká na spuštění asistenta.">
                      Sekce je připravena na produkční napojení. Po vyhodnocení budou automaticky doplněny závěry k oběma podmínkám včetně odůvodnění.
                    </IntermediateResult>
                  )}
                </div>
              )}
              {formData.dodatecnePrace === 'ne' && (
                <IntermediateResult color="red" title="✗ Mezizávěr: Změna není přípustná dle § 222 odst. 5 ZZVZ.">
                  Není splněna základní podmínka § 222 odst. 5 ZZVZ, protože se nejedná o nezbytné dodatečné plnění od původního dodavatele, které nebylo zahrnuto v původním závazku.
                </IntermediateResult>
              )}
              </div>
              </div>
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 7 – NEPŘEDVÍDATELNÉ OKOLNOSTI (TEST 5)
            ══════════════════════════════════════════ */}
            <SectionCard step={8} total={9} title="Test 5: Nepředvídatelné okolnosti" subtitle="§ 222 odst. 6 ZZVZ">
              {podstatnaPotvrzena && (
                <div className="flex gap-3 p-4 rounded-lg bg-red-50 border-l-4 border-red-500 mb-5">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-red-800">Test nelze aplikovat – potvrzena podstatná změna dle § 222 odst. 3 ZZVZ</div>
                    <div className="text-xs mt-1 text-red-700 opacity-90">Je-li alespoň jedna podmínka dle § 222 odst. 3 ZZVZ posouzena jako ANO, výjimka dle § 222 odst. 5 ZZVZ (nepředvídatelné okolnosti) se neuplatní. Pro přípustnost změny prověřte záměnu položek (§ 222 odst. 7) nebo změnu dodavatele (§ 222 odst. 10), případně zahajte nové zadávací řízení.</div>
                  </div>
                </div>
              )}
              <div className={podstatnaPotvrzena ? 'opacity-40 pointer-events-none select-none' : ''}>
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
              </div>
            </SectionCard>

            {/* ══════════════════════════════════════════
                SEKCE 8 – ZÁMĚNA POLOŽEK + ZMĚNA DODAVATELE
            ══════════════════════════════════════════ */}
            <SectionCard step={9} total={9} title="Ostatní testy: Záměna položek a změna dodavatele" subtitle="§ 222 odst. 7 a 10 ZZVZ">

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
                        ['Původní hodnota závazku', predpHodnota > 0 ? formatCurrency(predpHodnota) : '-'],
                        ...(deminimisEfektivniLimit !== null ? [[`Limit de minimis (§ 222 odst. 4, nižší z: ${procentaLimit} % / nadl. limit)`, formatCurrency(Math.round(deminimisEfektivniLimit))]] : []),
                        ['Hodnota aktuální změny pro de minimis', formData.financniHodnota ? formatCurrency(financHodnota) : '-'],
                        ['Předchozí změny dle § 222 odst. 4 ZZVZ', formData.predchoziZmenyHodnota4 ? formatCurrency(deminimisPredchoziHodnota4) : '-'],
                        ['Předchozí změny dle § 222 odst. 5 a 6 ZZVZ', formData.predchoziZmenyHodnota56 ? formatCurrency(deminimisPredchoziHodnota56) : '-'],
                        ['Součet předchozích změn (§ 222 odst. 4 + 5 + 6)', deminimisPredchoziSoucet !== null ? formatCurrency(deminimisPredchoziSoucet) : '-'],
                        ['Součet hodnot změn pro de minimis test', deminimisPosuzovanaCastka !== null ? formatCurrency(deminimisPosuzovanaCastka) : '-'],
                        ...(deminimisProcentaVycerpani !== null ? [['Podíl součtu změn z původní hodnoty', `${deminimisProcentaVycerpani.toFixed(2)} % (limit ${procentaLimit} %)`]] : []),
                        ...(nadlimitniLimit !== null ? [['Nadlimitní finanční limit pro de minimis', formatCurrency(nadlimitniLimit)]] : []),
                        ...(deminimisApplicable && deminimisPosuzovanaCastka !== null ? [['Podmínka absolutní hodnoty (de minimis)', absolutniOK === true ? '✓ Splněna' : absolutniOK === false ? '✗ Nesplněna' : 'Nelze posoudit']] : []),
                        ...(deminimisApplicable && deminimisProcentaVycerpani !== null ? [['Podmínka procentní hodnoty (de minimis)', procentaOK === true ? `✓ Splněna (${deminimisProcentaVycerpani.toFixed(2)} % < ${procentaLimit} %)` : `✗ Nesplněna (${deminimisProcentaVycerpani.toFixed(2)} % ≥ ${procentaLimit} %)`]] : []),
                        ['Hodnota aktuálně posuzované změny pro § 222 odst. 5/6', financHodnota > 0 ? formatCurrency(financHodnota) : '-'],
                        ...(procentaAktualniZmeny !== null ? [['Procentuální výše aktuální změny', `${procentaAktualniZmeny.toFixed(2)} %`]] : []),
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
                      result: !formData.podstatnaAIVyhodnoceno ? 'na' : isPodstatna ? 'no' : isNepodstatna ? 'yes' : 'partial',
                      text: !formData.podstatnaAIVyhodnoceno
                        ? 'Čeká na asistované vyhodnocení podrobného popisu situace z kroku 3.'
                        : isPodstatna
                        ? `Naplněna kritéria: ${[
                            formData.podstatnaAIPosouzeniA === 'ano' && 'písm. a)',
                            formData.podstatnaAIPosouzeniB === 'ano' && 'písm. b)',
                            formData.podstatnaAIPosouzeniC === 'ano' && 'písm. c)',
                          ].filter(Boolean).join(', ')}.`
                        : isNepodstatna
                        ? 'Žádné kritérium podstatné změny není naplněno.'
                        : 'Vyhodnocení je neúplné, doplňte podklady nebo proveďte nové posouzení.',
                    },
                    {
                      par: '§ 222 odst. 4', title: 'De minimis výjimka',
                      result: !deminimisApplicable
                        ? 'na'
                        : deminimisOK
                          ? 'yes'
                          : !deminimisVstupyKompletni
                            ? 'na'
                            : !deminimisFinancneOK || formData.deminimisAIPosouzeniPovahy === 'ne'
                              ? 'no'
                              : 'partial',
                      text: !deminimisApplicable
                        ? (deminimisNotApplicableReason || 'Test se v tomto režimu nepoužije.')
                        : deminimisOK
                          ? `Všechny podmínky splněny: součet aktuální a předchozích změn je pod ${procentaLimit} % původní hodnoty i pod nadlimitním prahem a změna nemění celkovou povahu VZ.`
                          : !deminimisVstupyKompletni
                            ? 'Nebylo dokončeno finanční vyhodnocení de minimis.'
                            : !deminimisFinancneOK
                              ? 'Finanční podmínky de minimis nejsou splněny.'
                              : formData.deminimisAIPosouzeniPovahy === 'ne'
                                ? 'Změna mění celkovou povahu veřejné zakázky, proto de minimis nelze použít.'
                                : 'Finanční podmínky vycházejí, ale čeká se na AI posouzení, zda změna nemění celkovou povahu VZ.',
                    },
                    {
                      par: '§ 222 odst. 5', title: 'Dodatečná plnění',
                      result: formData.dodatecnePrace === 'ne'
                        ? 'no'
                        : formData.dodatecnePrace === 'ano' && !formData.dodatecneAIVyhodnoceno
                          ? 'partial'
                          : dodatecneOK
                            ? 'yes'
                            : limit30Prekrocen || formData.dodatecnePrace === 'ano'
                              ? 'no'
                              : 'na',
                      text: formData.dodatecnePrace === 'ne'
                        ? 'Nesplněna základní podmínka § 222 odst. 5 – nejde o nezbytné dodatečné plnění od původního dodavatele.'
                        : formData.dodatecnePrace === 'ano' && !formData.dodatecneAIVyhodnoceno
                          ? 'Čeká na AI posouzení dvou podmínek (nemožnost změny dodavatele a značné obtíže/zvýšení nákladů) z popisu situace v kroku 3.'
                          : dodatecneOK
                            ? 'Podmínky splněny – nezbytné dodatečné plnění, obě podmínky AI posouzeny ANO a 30% limit nepřekročen.'
                            : limit30Prekrocen
                              ? '30% kumulativní limit překročen – výjimku nelze použít.'
                              : 'Podmínky § 222 odst. 5 nejsou splněny.',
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
                  {formData.resenaSituace && (
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="text-xs font-semibold text-purple-700 uppercase tracking-wide mb-1">Detailní popis řešené situace (krok 3)</div>
                      <p className="text-sm text-purple-900 whitespace-pre-wrap">{formData.resenaSituace}</p>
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
                  <strong className="text-gray-800">F. Upozornění – informativní charakter výstupu:</strong> Tento výstup má informativní charakter, představuje orientační právní posouzení a <strong>nenahrazuje individuální právní poradenství</strong> založené na úplné znalosti skutkového stavu a dokumentace. Autoři kalkulačky nenesou odpovědnost za jakékoliv škody vzniklé v důsledku použití nebo spoléhání se na informace poskytnut�� touto kalkulačkou. Citované právní předpisy: zákon č. 134/2016 Sb. (ZZVZ), nařízení vlády č. 405/2023 Sb., evropská nařízení 2025/2150–2152 (finanční limity pro nadlimitní režim od 1. 1. 2026).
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
