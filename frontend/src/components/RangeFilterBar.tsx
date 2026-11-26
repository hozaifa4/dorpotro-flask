import React, { useEffect, useRef } from 'react';

export type AmountUnit = 'bdt' | 'lac' | 'cr';

export interface RangeFilterState {
  secUnit: AmountUnit;
  costUnit: AmountUnit;
  minSec: string;
  maxSec: string;
  minCost: string;
  maxCost: string;
  openPop: 'sec' | 'cost' | null;
}

export interface ComputedRangeState {
  minSec: number | null;
  maxSec: number | null;
  minCost: number | null;
  maxCost: number | null;
  secFmtErr: boolean;
  costFmtErr: boolean;
  secInv: boolean;
  costInv: boolean;
  secErr: boolean;
  costErr: boolean;
  secOn: boolean;
  costOn: boolean;
  anyErr: boolean;
}

const MULT: Record<AmountUnit, number> = { bdt: 1, lac: 1e5, cr: 1e7 };
const UNIT_LABEL: Record<AmountUnit, string> = { bdt: 'BDT', lac: 'Lac', cr: 'Cr' };
const BN_DIGITS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

interface PresetItem {
  label: string;
  min: number | null;
  max: number | null;
  unit: AmountUnit;
  minStr: string;
  maxStr: string;
}

const SEC_PRESETS: PresetItem[] = [
  { label: '≤25K', min: null, max: 25000, unit: 'bdt', minStr: '', maxStr: '25,000' },
  { label: '25K–1L', min: 25000, max: 100000, unit: 'bdt', minStr: '25,000', maxStr: '1,00,000' },
  { label: '1L–5L', min: 100000, max: 500000, unit: 'lac', minStr: '1', maxStr: '5' },
  { label: '5L–25L', min: 500000, max: 2500000, unit: 'lac', minStr: '5', maxStr: '25' },
  { label: '25L+', min: 2500000, max: null, unit: 'lac', minStr: '25', maxStr: '' },
];

const COST_PRESETS: PresetItem[] = [
  { label: '≤10L', min: null, max: 1000000, unit: 'lac', minStr: '', maxStr: '10' },
  { label: '10L–50L', min: 1000000, max: 5000000, unit: 'lac', minStr: '10', maxStr: '50' },
  { label: '50L–1Cr', min: 5000000, max: 10000000, unit: 'lac', minStr: '50', maxStr: '100' },
  { label: '1Cr–5Cr', min: 10000000, max: 50000000, unit: 'cr', minStr: '1', maxStr: '5' },
  { label: '5Cr+', min: 50000000, max: null, unit: 'cr', minStr: '5', maxStr: '' },
];

export const INITIAL_RANGE_STATE: RangeFilterState = {
  secUnit: 'bdt',
  costUnit: 'lac',
  minSec: '',
  maxSec: '',
  minCost: '',
  maxCost: '',
  openPop: null,
};

export function parseSmartAmount(raw: string, unit: AmountUnit): { bdt: number | null; invalid: boolean } {
  let s = String(raw ?? '').trim();
  if (!s) return { bdt: null, invalid: false };
  s = s
    .replace(/[০-৯]/g, (c) => BN_DIGITS[c])
    .replace(/[৳,\s_]/g, '')
    .replace(/^tk\.?/i, '')
    .replace(/bdt$/i, '')
    .trim();
  if (!s || s.startsWith('-')) return { bdt: null, invalid: true };
  if (s.startsWith('+')) s = s.slice(1);

  let mult = MULT[unit] || 1;
  let numStr: string | null = null;
  const mCr = s.match(/^(\d+(?:\.\d+)?)(?:cr|crore|কোটি)$/i);
  const mLac = s.match(/^(\d+(?:\.\d+)?)(?:l|lac|lakh|লাখ|লক্ষ)$/i);
  const mK = s.match(/^(\d+(?:\.\d+)?)(?:k|হাজার)$/i);
  const mPlain = s.match(/^(\d+(?:\.\d+)?|\.\d+)$/);

  if (mCr) { numStr = mCr[1]; mult = 1e7; }
  else if (mLac) { numStr = mLac[1]; mult = 1e5; }
  else if (mK) { numStr = mK[1]; mult = 1e3; }
  else if (mPlain) { numStr = mPlain[1]; }
  else return { bdt: null, invalid: true };

  const n = parseFloat(numStr);
  return !isFinite(n) || n < 0 ? { bdt: null, invalid: true } : { bdt: Math.round(n * mult), invalid: false };
}

export function fmtBdNum(v: number): string {
  try {
    return Number(v).toLocaleString('en-IN');
  } catch {
    return String(v);
  }
}

export function fmtShortAmount(v: number | null): string {
  if (v === null) return 'Any';
  if (v === 0) return '৳0';
  if (v >= 1e7) {
    const c = v / 1e7;
    return `৳${Number.isInteger(c) ? c : +c.toFixed(2)} Cr`;
  }
  if (v >= 1e5) {
    const l = v / 1e5;
    return `৳${Number.isInteger(l) ? l : +l.toFixed(2)} L`;
  }
  if (v >= 1e3) {
    const k = v / 1e3;
    return `৳${Number.isInteger(k) ? k : +k.toFixed(1)}K`;
  }
  return `৳${fmtBdNum(v)}`;
}

export function fmtRangeLabel(mn: number | null, mx: number | null): string {
  if (mn === null && mx === null) return 'Any';
  if (mn !== null && mx !== null) return `${fmtShortAmount(mn)} – ${fmtShortAmount(mx)}`;
  if (mn !== null) return `${fmtShortAmount(mn)}+`;
  return `≤ ${fmtShortAmount(mx)}`;
}

export function fmtExactHint(mn: number | null, mx: number | null, err: boolean): string {
  if (err) return '⚠ Enter valid digits (e.g. 50, ৫০, 10,00,000, 50k)';
  if (mn === null && mx === null) return '';
  if (mn !== null && mx !== null && mn > mx) return `⚠ Min ৳${fmtBdNum(mn)} > Max ৳${fmtBdNum(mx)}`;
  if (mn !== null && mx !== null) return `= ৳${fmtBdNum(mn)} – ৳${fmtBdNum(mx)} (${fmtShortAmount(mn)}–${fmtShortAmount(mx)})`;
  if (mn !== null) return `Min = ৳${fmtBdNum(mn)} (${fmtShortAmount(mn)}+)`;
  return `Max = ৳${fmtBdNum(mx)} (≤ ${fmtShortAmount(mx)})`;
}

export function computeRangeState(rg: RangeFilterState): ComputedRangeState {
  const p1 = parseSmartAmount(rg.minSec, rg.secUnit);
  const p2 = parseSmartAmount(rg.maxSec, rg.secUnit);
  const p3 = parseSmartAmount(rg.minCost, rg.costUnit);
  const p4 = parseSmartAmount(rg.maxCost, rg.costUnit);
  const secFmtErr = p1.invalid || p2.invalid;
  const costFmtErr = p3.invalid || p4.invalid;
  const minSec = p1.bdt;
  const maxSec = p2.bdt;
  const minCost = p3.bdt;
  const maxCost = p4.bdt;
  const secInv = !secFmtErr && minSec !== null && maxSec !== null && minSec > maxSec;
  const costInv = !costFmtErr && minCost !== null && maxCost !== null && minCost > maxCost;
  const secErr = secFmtErr || secInv;
  const costErr = costFmtErr || costInv;
  const secOn = !secErr && (minSec !== null || maxSec !== null);
  const costOn = !costErr && (minCost !== null || maxCost !== null);
  return {
    minSec, maxSec, minCost, maxCost,
    secFmtErr, costFmtErr, secInv, costInv, secErr, costErr,
    secOn, costOn, anyErr: secErr || costErr,
  };
}

interface RangeFilterBarProps {
  rg: RangeFilterState;
  setRg: React.Dispatch<React.SetStateAction<RangeFilterState>>;
  rgs: ComputedRangeState;
  total: number;
  loading?: boolean;
  onClearKind: (kind: 'sec' | 'cost') => void;
  onSwapKind: (kind: 'sec' | 'cost') => void;
}

export function RangeFilterBar({ rg, setRg, rgs, total, loading = false, onClearKind, onSwapKind }: RangeFilterBarProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rg.openPop) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setRg((p) => (p.openPop ? { ...p, openPop: null } : p));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRg((p) => (p.openPop ? { ...p, openPop: null } : p));
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [rg.openPop, setRg]);

  const renderPop = (kind: 'sec' | 'cost') => {
    const isSec = kind === 'sec';
    const u = isSec ? rg.secUnit : rg.costUnit;
    const mn = isSec ? rgs.minSec : rgs.minCost;
    const mx = isSec ? rgs.maxSec : rgs.maxCost;
    const err = isSec ? rgs.secErr : rgs.costErr;
    const fmtErr = isSec ? rgs.secFmtErr : rgs.costFmtErr;
    const presets = isSec ? SEC_PRESETS : COST_PRESETS;
    const hint = fmtExactHint(mn, mx, fmtErr);

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        setRg((p) => ({ ...p, openPop: null }));
      }
    };

    return (
      <div
        role="dialog"
        aria-label={isSec ? 'Security Money Filter' : 'Estimated Cost Filter'}
        className={`dp-m2-pop ${isSec ? 'dp-m2-pop-sec' : 'dp-m2-pop-cost'}`}
      >
        <div className="dp-m2-pop-head">
          <span className="dp-m2-pop-title">
            <span className={`dp-m2-dot ${isSec ? 'dp-dot-sec' : 'dp-dot-cost'}`} />
            {isSec ? 'Security Money' : 'Estimated Cost'}
          </span>
          <div className="dp-m2-units">
            {(['bdt', 'lac', 'cr'] as AmountUnit[]).map((uk) => (
              <button
                key={uk}
                type="button"
                onClick={() => setRg((p) => (isSec ? { ...p, secUnit: uk } : { ...p, costUnit: uk }))}
                className={`dp-m2-unit-btn ${u === uk ? (isSec ? 'dp-u-sec' : 'dp-u-cost') : ''}`}
              >
                {UNIT_LABEL[uk]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="dp-m2-in-grid">
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              aria-label={isSec ? 'Minimum Security Money' : 'Minimum Estimated Cost'}
              value={isSec ? rg.minSec : rg.minCost}
              onChange={(e) => setRg((p) => (isSec ? { ...p, minSec: e.target.value } : { ...p, minCost: e.target.value }))}
              onKeyDown={onKeyDown}
              placeholder={`Min (${UNIT_LABEL[u]})`}
              className={`dp-m2-in ${isSec ? 'dp-in-sec' : ''} ${err ? 'dp-in-err' : ''}`}
            />
            <span className="dp-m2-dash">–</span>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              aria-label={isSec ? 'Maximum Security Money' : 'Maximum Estimated Cost'}
              value={isSec ? rg.maxSec : rg.maxCost}
              onChange={(e) => setRg((p) => (isSec ? { ...p, maxSec: e.target.value } : { ...p, maxCost: e.target.value }))}
              onKeyDown={onKeyDown}
              placeholder={`Max (${UNIT_LABEL[u]})`}
              className={`dp-m2-in ${isSec ? 'dp-in-sec' : ''} ${err ? 'dp-in-err' : ''}`}
            />
          </div>
          {hint && <div className={`dp-m2-hint ${err ? 'dp-h-err' : isSec ? 'dp-h-sec' : 'dp-h-cost'}`}>{hint}</div>}
        </div>

        <div>
          <span className="dp-m2-qlabel">Quick Range:</span>
          <div className="dp-m2-presets">
            {presets.map((pr, idx) => {
              const sel = !err && mn === pr.min && mx === pr.max;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setRg((p) =>
                      isSec
                        ? { ...p, secUnit: pr.unit, minSec: pr.minStr, maxSec: pr.maxStr }
                        : { ...p, costUnit: pr.unit, minCost: pr.minStr, maxCost: pr.maxStr }
                    )
                  }
                  className={`dp-m2-pbtn ${sel ? (isSec ? 'dp-p-sec' : 'dp-p-cost') : ''}`}
                >
                  {pr.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="dp-m2-foot">
          <button type="button" onClick={() => onClearKind(kind)} className="dp-m2-foot-clr">
            Clear
          </button>
          <button
            type="button"
            onClick={() => setRg((p) => ({ ...p, openPop: null }))}
            className="dp-m2-apply"
          >
            {rgs.anyErr ? 'Fix Range' : loading ? 'Updating...' : `Show ${total.toLocaleString()} Tender${total === 1 ? '' : 's'} ✓`}
          </button>
        </div>
      </div>
    );
  };

  const hasSecRaw = Boolean(rg.minSec || rg.maxSec);
  const hasCostRaw = Boolean(rg.minCost || rg.maxCost);

  return (
    <div ref={wrapRef} className="dp-m2-wrap">
      <div className="dp-m2-grid">
        <div className="dp-m2-slot">
          <button
            type="button"
            aria-expanded={rg.openPop === 'sec'}
            onClick={() => setRg((p) => ({ ...p, openPop: p.openPop === 'sec' ? null : 'sec' }))}
            className={`dp-m2-trigger ${hasSecRaw ? 'dp-has-clr' : ''} ${rgs.secErr ? 'dp-err' : rgs.secOn ? 'dp-sec-on' : ''}`}
          >
            <span className="dp-m2-trig-main">
              <span className={`dp-m2-dot ${rgs.secErr ? 'dp-dot-err' : rgs.secOn ? 'dp-dot-sec' : ''}`} />
              <span className="dp-m2-trig-txt">
                Security Money: <strong className="dp-m2-trig-val">{rgs.secErr ? 'Invalid' : fmtRangeLabel(rgs.minSec, rgs.maxSec)}</strong>
              </span>
            </span>
            <span className="dp-m2-caret">{rg.openPop === 'sec' ? '▴' : '▾'}</span>
          </button>
          {hasSecRaw && (
            <button
              type="button"
              aria-label="Clear Security Money Filter"
              onClick={(e) => { e.stopPropagation(); onClearKind('sec'); }}
              className="dp-m2-clr-btn"
            >
              ✕
            </button>
          )}
          {rg.openPop === 'sec' && renderPop('sec')}
        </div>

        <div className="dp-m2-slot">
          <button
            type="button"
            aria-expanded={rg.openPop === 'cost'}
            onClick={() => setRg((p) => ({ ...p, openPop: p.openPop === 'cost' ? null : 'cost' }))}
            className={`dp-m2-trigger ${hasCostRaw ? 'dp-has-clr' : ''} ${rgs.costErr ? 'dp-err' : rgs.costOn ? 'dp-cost-on' : ''}`}
          >
            <span className="dp-m2-trig-main">
              <span className={`dp-m2-dot ${rgs.costErr ? 'dp-dot-err' : rgs.costOn ? 'dp-dot-cost' : ''}`} />
              <span className="dp-m2-trig-txt">
                Estimated Cost: <strong className="dp-m2-trig-val">{rgs.costErr ? 'Invalid' : fmtRangeLabel(rgs.minCost, rgs.maxCost)}</strong>
              </span>
            </span>
            <span className="dp-m2-caret">{rg.openPop === 'cost' ? '▴' : '▾'}</span>
          </button>
          {hasCostRaw && (
            <button
              type="button"
              aria-label="Clear Estimated Cost Filter"
              onClick={(e) => { e.stopPropagation(); onClearKind('cost'); }}
              className="dp-m2-clr-btn"
            >
              ✕
            </button>
          )}
          {rg.openPop === 'cost' && renderPop('cost')}
        </div>
      </div>

      {rgs.secFmtErr || rgs.costFmtErr ? (
        <div role="alert" className="dp-m2-warn">
          <span>⚠ Invalid {rgs.secFmtErr ? 'Security Money' : 'Estimated Cost'} amount — use numbers like 50000, 10,00,000, ৫০, or 50k.</span>
        </div>
      ) : (
        (rgs.secInv || rgs.costInv) && (
          <div role="alert" className="dp-m2-warn">
            <span>
              ⚠ {rgs.secInv ? 'Security Money' : 'Estimated Cost'}: Min ({fmtShortAmount(rgs.secInv ? rgs.minSec : rgs.minCost)}) is greater than Max ({fmtShortAmount(rgs.secInv ? rgs.maxSec : rgs.maxCost)}).
            </span>
            <button type="button" onClick={() => onSwapKind(rgs.secInv ? 'sec' : 'cost')} className="dp-m2-swap">
              Swap ⇄
            </button>
          </div>
        )
      )}
    </div>
  );
}
