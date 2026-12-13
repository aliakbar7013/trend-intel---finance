'use client';

import { useState, useMemo } from 'react';

type AssetCategory = 'equity' | 'hybrid' | 'debt';

const ASSET_LABELS: Record<
  AssetCategory,
  { title: string; subtitle: string; ltThresholdMonths: number }
> = {
  equity: {
    title: 'Listed Equity & Equity MFs',
    subtitle: '≥65% domestic equity (STT paid)',
    ltThresholdMonths: 12,
  },
  hybrid: {
    title: 'Hybrid Funds (35%–65% Equity)',
    subtitle: 'Balanced / multi-asset schemes',
    ltThresholdMonths: 24,
  },
  debt: {
    title: 'Debt Mutual Funds',
    subtitle: 'Acquired on/after 1 Apr 2023',
    ltThresholdMonths: 0,
  },
};

export default function IndiaCapitalGainsCalculator() {
  const [assetType, setAssetType] = useState<AssetCategory>('equity');
  const [purchaseValue, setPurchaseValue] = useState<number>(500000);
  const [saleValue, setSaleValue] = useState<number>(850000);
  const [holdingMonths, setHoldingMonths] = useState<number>(18);
  const [otherEquityLtcgUsed, setOtherEquityLtcgUsed] = useState<number>(0);
  const [marginalSlabRate, setMarginalSlabRate] = useState<number>(30);
  const [includeCess, setIncludeCess] = useState<boolean>(true);

  const breakdown = useMemo(() => {
    const grossGain = saleValue - purchaseValue;
    const isLoss = grossGain <= 0;

    if (isLoss) {
      return {
        grossGain,
        gainType:
          assetType === 'debt'
            ? 'Short-Term Capital Loss'
            : holdingMonths > ASSET_LABELS[assetType].ltThresholdMonths
            ? 'Long-Term Capital Loss'
            : 'Short-Term Capital Loss',
        isLongTerm:
          assetType !== 'debt' &&
          holdingMonths > ASSET_LABELS[assetType].ltThresholdMonths,
        exemptionApplied: 0,
        taxableGain: 0,
        baseRatePct: 0,
        baseTax: 0,
        cessAmount: 0,
        totalTax: 0,
        netPostTaxProfit: grossGain,
        netRedemptionProceeds: saleValue,
      };
    }

    let isLongTerm = false;
    let baseRatePct = 0;
    let exemptionApplied = 0;

    if (assetType === 'equity') {
      isLongTerm = holdingMonths > 12;
      if (isLongTerm) {
        baseRatePct = 12.5;
        const remainingAnnualExemption = Math.max(0, 125000 - otherEquityLtcgUsed);
        exemptionApplied = Math.min(grossGain, remainingAnnualExemption);
      } else {
        baseRatePct = 20;
      }
    } else if (assetType === 'hybrid') {
      isLongTerm = holdingMonths > 24;
      baseRatePct = isLongTerm ? 12.5 : marginalSlabRate;
    } else {
      isLongTerm = false;
      baseRatePct = marginalSlabRate;
    }

    const taxableGain = Math.max(0, grossGain - exemptionApplied);
    const baseTax = taxableGain * (baseRatePct / 100);
    const cessAmount = includeCess ? baseTax * 0.04 : 0;
    const totalTax = Math.round(baseTax + cessAmount);
    const netPostTaxProfit = Math.round(grossGain - totalTax);
    const netRedemptionProceeds = Math.round(saleValue - totalTax);

    return {
      grossGain: Math.round(grossGain),
      gainType: isLongTerm ? 'Long-Term Capital Gain (LTCG)' : 'Short-Term Capital Gain (STCG)',
      isLongTerm,
      exemptionApplied: Math.round(exemptionApplied),
      taxableGain: Math.round(taxableGain),
      baseRatePct,
      baseTax: Math.round(baseTax),
      cessAmount: Math.round(cessAmount),
      totalTax,
      netPostTaxProfit,
      netRedemptionProceeds,
    };
  }, [
    assetType,
    purchaseValue,
    saleValue,
    holdingMonths,
    otherEquityLtcgUsed,
    marginalSlabRate,
    includeCess,
  ]);

  const formatInr = (amount: number) => {
    const sign = amount < 0 ? '-' : '';
    return `${sign}₹${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  const usesSlabRate =
    assetType === 'debt' || (assetType === 'hybrid' && holdingMonths <= 24);

  return (
    <div className="my-6 bg-white rounded-2xl border border-[#E5E3DC] p-5 sm:p-7 shadow-2xs not-prose">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-stone-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            India Tax Desk • FY 2026–27 Rules
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            India Equity &amp; Mutual Fund Capital Gains (LTCG / STCG) Calculator
          </h3>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${
            breakdown.isLongTerm
              ? 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
              : 'bg-amber-50 text-[#B45309] border-amber-200'
          }`}
        >
          {breakdown.gainType}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
        {(Object.keys(ASSET_LABELS) as AssetCategory[]).map((key) => {
          const item = ASSET_LABELS[key];
          const active = assetType === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setAssetType(key)}
              className={`text-left p-3 rounded-xl border transition-all active:scale-[0.99] ${
                active
                  ? 'bg-[#ECFDF5] border-[#047857] shadow-2xs'
                  : 'bg-[#F7F6F2]/70 border-[#E5E3DC] hover:border-emerald-300'
              }`}
            >
              <p
                className={`text-xs font-bold ${
                  active ? 'text-[#047857]' : 'text-slate-900'
                }`}
              >
                {item.title}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.subtitle}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Total Purchase / Cost Value (₹)
              </span>
              <input
                type="number"
                min={0}
                step={5000}
                value={purchaseValue}
                onChange={(e) => setPurchaseValue(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Total Sale / Redemption Value (₹)
              </span>
              <input
                type="number"
                min={0}
                step={5000}
                value={saleValue}
                onChange={(e) => setSaleValue(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
            </label>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Holding Period</span>
              <span className="text-[#047857] font-bold">
                {holdingMonths} {holdingMonths === 1 ? 'Month' : 'Months'} (
                {(holdingMonths / 12).toFixed(1)} yrs)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={holdingMonths}
              onChange={(e) => setHoldingMonths(Number(e.target.value))}
              className="w-full accent-[#047857]"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-0.5">
              <span>1 mo</span>
              <span>12 mos (Equity LTCG)</span>
              <span>24 mos (Hybrid LTCG)</span>
              <span>60 mos</span>
            </div>
          </div>

          {assetType === 'equity' && holdingMonths > 12 && (
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Other Equity LTCG Already Booked This Financial Year (₹)
              </span>
              <input
                type="number"
                min={0}
                max={125000}
                step={5000}
                value={otherEquityLtcgUsed}
                onChange={(e) =>
                  setOtherEquityLtcgUsed(
                    Math.min(125000, Math.max(0, Number(e.target.value)))
                  )
                }
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                The ₹1,25,000 annual exemption applies across all listed equity shares and
                equity-oriented funds combined.
              </span>
            </label>
          )}

          {usesSlabRate && (
            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                Your Income Tax Slab Rate
              </span>
              <div className="flex flex-wrap gap-2">
                {[0, 5, 10, 15, 20, 30].map((slab) => (
                  <button
                    key={slab}
                    type="button"
                    onClick={() => setMarginalSlabRate(slab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      marginalSlabRate === slab
                        ? 'bg-[#047857] text-white border-[#047857]'
                        : 'bg-white text-slate-700 border-[#E5E3DC] hover:border-emerald-300'
                    }`}
                  >
                    {slab}% Slab
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2.5 text-xs text-slate-700 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCess}
              onChange={(e) => setIncludeCess(e.target.checked)}
              className="rounded border-[#E5E3DC] text-[#047857] focus:ring-[#047857]"
            />
            <span>Include 4% Health &amp; Education Cess on capital gains tax</span>
          </label>
        </div>

        <div className="lg:col-span-5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DC]/80 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Estimated Capital Gains Tax
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {formatInr(breakdown.totalTax)}
            </p>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Realized Profit / Loss</span>
                <span
                  className={`font-bold ${
                    breakdown.grossGain >= 0 ? 'text-slate-900' : 'text-red-600'
                  }`}
                >
                  {formatInr(breakdown.grossGain)}
                </span>
              </div>

              {breakdown.exemptionApplied > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Annual ₹1.25L Exemption Used</span>
                  <span className="font-semibold text-[#047857]">
                    -{formatInr(breakdown.exemptionApplied)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-slate-600">Net Taxable Gain</span>
                <span className="font-bold text-slate-900">
                  {formatInr(breakdown.taxableGain)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-600">
                  Base Tax ({breakdown.baseRatePct}%)
                </span>
                <span className="font-semibold text-[#B45309]">
                  {formatInr(breakdown.baseTax)}
                </span>
              </div>

              {includeCess && breakdown.cessAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Health &amp; Education Cess (4%)</span>
                  <span className="font-semibold text-[#B45309]">
                    {formatInr(breakdown.cessAmount)}
                  </span>
                </div>
              )}

              <div className="pt-2.5 mt-2 border-t border-[#E5E3DC] flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Post-Tax Net Profit</span>
                <span className="font-extrabold text-[#047857]">
                  {formatInr(breakdown.netPostTaxProfit)}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-[#E5E3DC]">
            Computed under FY 2026–27 Indian capital gains rules (excluding surcharge for high-income brackets and STT). Each SIP installment carries its own holding period.
          </p>
        </div>
      </div>
    </div>
  );
}
