'use client';

import { useState, useMemo } from 'react';

type Mode = 'remittance' | 'uae-tax';

export default function RemittanceTaxCalculator({
  defaultMode = 'remittance',
}: {
  defaultMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(defaultMode);

  // Remittance State
  const [sourceCurrency, setSourceCurrency] = useState<'AED' | 'USD'>('AED');
  const [sendAmount, setSendAmount] = useState<number>(5000);
  const [midMarketRate, setMidMarketRate] = useState<number>(23.15);
  const [fxSpreadPct, setFxSpreadPct] = useState<number>(0.65);
  const [transferFee, setTransferFee] = useState<number>(15);
  const [applyTcs, setApplyTcs] = useState<boolean>(false);

  // UAE Corporate Tax State
  const [netProfitAed, setNetProfitAed] = useState<number>(650000);
  const [isSmallBusinessRelief, setIsSmallBusinessRelief] = useState<boolean>(false);

  const handleSourceCurrencySwitch = (curr: 'AED' | 'USD') => {
    setSourceCurrency(curr);
    if (curr === 'AED') {
      setMidMarketRate(23.15);
      setTransferFee(15);
    } else {
      setMidMarketRate(85.0);
      setTransferFee(5);
    }
  };

  const remittanceBreakdown = useMemo(() => {
    const netSend = Math.max(0, sendAmount - transferFee);
    const effectiveRate = midMarketRate * (1 - fxSpreadPct / 100);
    const grossInr = netSend * effectiveRate;
    const spreadCostInr = netSend * (midMarketRate - effectiveRate);
    const taxWithheldInr = applyTcs ? grossInr * 0.05 : 0;
    const finalInrReceived = Math.max(0, grossInr - taxWithheldInr);

    return {
      effectiveRate: effectiveRate.toFixed(4),
      grossInr: Math.round(grossInr),
      spreadCostInr: Math.round(spreadCostInr),
      taxWithheldInr: Math.round(taxWithheldInr),
      finalInrReceived: Math.round(finalInrReceived),
    };
  }, [sendAmount, midMarketRate, fxSpreadPct, transferFee, applyTcs]);

  const uaeTaxBreakdown = useMemo(() => {
    const threshold = 375000;
    if (isSmallBusinessRelief || netProfitAed <= threshold) {
      return {
        taxableAboveThreshold: 0,
        corporateTaxPayable: 0,
        effectiveTaxRate: '0.00%',
        netAfterTax: netProfitAed,
      };
    }
    const taxable = netProfitAed - threshold;
    const tax = taxable * 0.09;
    return {
      taxableAboveThreshold: Math.round(taxable),
      corporateTaxPayable: Math.round(tax),
      effectiveTaxRate: `${((tax / netProfitAed) * 100).toFixed(2)}%`,
      netAfterTax: Math.round(netProfitAed - tax),
    };
  }, [netProfitAed, isSmallBusinessRelief]);

  return (
    <div className="my-6 bg-white rounded-2xl border border-[#E5E3DC] p-5 sm:p-7 shadow-2xs not-prose">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-stone-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            Cross-Border &amp; Regional Desk
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            AED / USD → INR Remittance &amp; UAE Tax Estimator
          </h3>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F7F6F2] p-1 rounded-xl border border-[#E5E3DC]/70">
          <button
            type="button"
            onClick={() => setMode('remittance')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
              mode === 'remittance'
                ? 'bg-[#047857] text-white shadow-2xs'
                : 'text-slate-600 hover:text-[#047857]'
            }`}
          >
            FX Remittance
          </button>
          <button
            type="button"
            onClick={() => setMode('uae-tax')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
              mode === 'uae-tax'
                ? 'bg-[#047857] text-white shadow-2xs'
                : 'text-slate-600 hover:text-[#047857]'
            }`}
          >
            UAE Corporate Tax (9%)
          </button>
        </div>
      </div>

      {mode === 'remittance' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Source Currency:</span>
              {(['AED', 'USD'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => handleSourceCurrencySwitch(curr)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    sourceCurrency === curr
                      ? 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
                      : 'bg-white text-slate-600 border-[#E5E3DC]'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">
                  Amount to Send ({sourceCurrency})
                </span>
                <input
                  type="number"
                  min={0}
                  value={sendAmount}
                  onChange={(e) => setSendAmount(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">
                  Mid-Market Rate (1 {sourceCurrency} in ₹)
                </span>
                <input
                  type="number"
                  min={1}
                  step={0.05}
                  value={midMarketRate}
                  onChange={(e) => setMidMarketRate(Math.max(0.1, Number(e.target.value)))}
                  className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">
                  Bank / Exchange FX Markup (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={fxSpreadPct}
                  onChange={(e) => setFxSpreadPct(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">
                  Flat Transfer Fee ({sourceCurrency})
                </span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={transferFee}
                  onChange={(e) => setTransferFee(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
                />
              </label>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={applyTcs}
                onChange={(e) => setApplyTcs(e.target.checked)}
                className="rounded border-[#E5E3DC] text-[#047857] focus:ring-[#047857]"
              />
              <span>Include 5% Tax / TCS withholding buffer (non-exempt transfers)</span>
            </label>
          </div>

          <div className="lg:col-span-5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DC]/80 p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Estimated Net INR Payout
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                ₹{remittanceBreakdown.finalInrReceived.toLocaleString('en-IN')}
              </p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Effective Customer Rate</span>
                  <span className="font-bold text-slate-900">
                    ₹{remittanceBreakdown.effectiveRate} / {sourceCurrency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Hidden FX Spread Cost</span>
                  <span className="font-semibold text-[#B45309]">
                    -₹{remittanceBreakdown.spreadCostInr.toLocaleString('en-IN')}
                  </span>
                </div>
                {applyTcs && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">5% Tax / TCS Buffer</span>
                    <span className="font-semibold text-[#B45309]">
                      -₹{remittanceBreakdown.taxWithheldInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-[#E5E3DC]">
              NRE/NRO inward remittances from abroad are generally exempt from Indian TCS; adjust the mid-market rate to match live interbank quotes.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Annual Taxable Net Profit (AED)
              </span>
              <input
                type="number"
                min={0}
                step={10000}
                value={netProfitAed}
                onChange={(e) => setNetProfitAed(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isSmallBusinessRelief}
                onChange={(e) => setIsSmallBusinessRelief(e.target.checked)}
                className="rounded border-[#E5E3DC] text-[#047857] focus:ring-[#047857]"
              />
              <span>
                Eligible for UAE Small Business Relief (annual revenue ≤ AED 3,000,000)
              </span>
            </label>

            <div className="rounded-xl bg-[#ECFDF5]/80 border border-emerald-200/80 p-3.5 text-xs text-slate-700 space-y-1">
              <p className="font-semibold text-[#065F46]">
                Federal Decree-Law No. 47 of 2022 Rules:
              </p>
              <p>• 0% tax on taxable income up to AED 375,000.</p>
              <p>• 9% standard corporate tax rate on taxable income above AED 375,000.</p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DC]/80 p-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Estimated UAE Corporate Tax
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                AED {uaeTaxBreakdown.corporateTaxPayable.toLocaleString('en-AE')}
              </p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Taxable Profit (&gt; 375k AED)</span>
                  <span className="font-bold text-slate-900">
                    AED {uaeTaxBreakdown.taxableAboveThreshold.toLocaleString('en-AE')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Effective Tax Rate</span>
                  <span className="font-bold text-[#B45309]">{uaeTaxBreakdown.effectiveTaxRate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Net Retained Profit</span>
                  <span className="font-bold text-[#047857]">
                    AED {uaeTaxBreakdown.netAfterTax.toLocaleString('en-AE')}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-[#E5E3DC]">
              Free Zone Qualifying Income rules and Pillar Two rules for multinationals may alter liability; confirm filings with an FTA-registered tax agent.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
