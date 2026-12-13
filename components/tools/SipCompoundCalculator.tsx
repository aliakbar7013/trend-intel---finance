'use client';

import { useState, useMemo } from 'react';

type CurrencyCode = 'INR' | 'AED' | 'USD';

const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; locale: string; defaultMonthly: number; defaultLump: number }
> = {
  INR: { symbol: '₹', locale: 'en-IN', defaultMonthly: 15000, defaultLump: 100000 },
  AED: { symbol: 'AED ', locale: 'en-AE', defaultMonthly: 2500, defaultLump: 15000 },
  USD: { symbol: '$', locale: 'en-US', defaultMonthly: 1000, defaultLump: 5000 },
};

export default function SipCompoundCalculator({
  defaultCurrency = 'INR',
}: {
  defaultCurrency?: CurrencyCode;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency);
  const [monthlySip, setMonthlySip] = useState<number>(
    CURRENCY_META[defaultCurrency].defaultMonthly
  );
  const [lumpSum, setLumpSum] = useState<number>(CURRENCY_META[defaultCurrency].defaultLump);
  const [annualRate, setAnnualRate] = useState<number>(12);
  const [years, setYears] = useState<number>(10);
  const [stepUpPercent, setStepUpPercent] = useState<number>(5);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setMonthlySip(CURRENCY_META[next].defaultMonthly);
    setLumpSum(CURRENCY_META[next].defaultLump);
  };

  const { totalInvested, estimatedGains, futureValue } = useMemo(() => {
    const monthlyRate = annualRate / 100 / 12;
    let balance = lumpSum;
    let invested = lumpSum;
    let currentMonthly = monthlySip;

    for (let year = 1; year <= years; year++) {
      for (let month = 1; month <= 12; month++) {
        balance = (balance + currentMonthly) * (1 + monthlyRate);
        invested += currentMonthly;
      }
      currentMonthly = currentMonthly * (1 + stepUpPercent / 100);
    }

    return {
      totalInvested: Math.round(invested),
      estimatedGains: Math.max(0, Math.round(balance - invested)),
      futureValue: Math.round(balance),
    };
  }, [monthlySip, lumpSum, annualRate, years, stepUpPercent]);

  const formatMoney = (val: number) => {
    const meta = CURRENCY_META[currency];
    return `${meta.symbol}${val.toLocaleString(meta.locale)}`;
  };

  const investedPct = futureValue > 0 ? Math.round((totalInvested / futureValue) * 100) : 0;
  const gainsPct = 100 - investedPct;

  return (
    <div className="my-6 bg-white rounded-2xl border border-[#E5E3DC] p-5 sm:p-7 shadow-2xs not-prose">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-stone-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            Interactive Wealth Tool
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            SIP &amp; Step-Up Compound Interest Calculator
          </h3>
        </div>

        <div className="flex items-center gap-1.5 bg-[#F7F6F2] p-1 rounded-xl border border-[#E5E3DC]/70">
          {(['INR', 'AED', 'USD'] as CurrencyCode[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => handleCurrencyChange(code)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
                currency === code
                  ? 'bg-[#047857] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#047857]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Monthly SIP ({CURRENCY_META[currency].symbol.trim()})
              </span>
              <input
                type="number"
                min={0}
                step={500}
                value={monthlySip}
                onChange={(e) => setMonthlySip(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Initial Lump Sum ({CURRENCY_META[currency].symbol.trim()})
              </span>
              <input
                type="number"
                min={0}
                step={1000}
                value={lumpSum}
                onChange={(e) => setLumpSum(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#E5E3DC] bg-[#F7F6F2]/70 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#047857] focus:bg-white focus:outline-none transition-colors"
              />
            </label>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Expected Annual Return</span>
              <span className="text-[#047857] font-bold">{annualRate}% p.a.</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={0.5}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full accent-[#047857]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Investment Horizon</span>
                <span className="text-[#047857] font-bold">{years} Years</span>
              </div>
              <input
                type="range"
                min={1}
                max={35}
                step={1}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="w-full accent-[#047857]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Annual SIP Step-Up</span>
                <span className="text-[#047857] font-bold">{stepUpPercent}% / yr</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={stepUpPercent}
                onChange={(e) => setStepUpPercent(Number(e.target.value))}
                className="w-full accent-[#047857]"
              />
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-5 bg-[#F7F6F2] rounded-xl border border-[#E5E3DC]/80 p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Projected Maturity Value
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {formatMoney(futureValue)}
            </p>

            {/* Stacked Bar */}
            <div className="w-full h-3 rounded-full bg-stone-200 overflow-hidden flex my-4">
              <div
                style={{ width: `${investedPct}%` }}
                className="bg-[#07221A] transition-all duration-300"
                title={`Principal: ${investedPct}%`}
              />
              <div
                style={{ width: `${gainsPct}%` }}
                className="bg-[#047857] transition-all duration-300"
                title={`Compounded Gains: ${gainsPct}%`}
              />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#07221A]" />
                  Total Principal Invested ({investedPct}%)
                </span>
                <span className="font-bold text-slate-900">{formatMoney(totalInvested)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#047857]" />
                  Estimated Wealth Gained ({gainsPct}%)
                </span>
                <span className="font-bold text-[#047857]">{formatMoney(estimatedGains)}</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mt-4 pt-3 border-t border-[#E5E3DC]">
            Assumes monthly compounding; actual market returns vary and exclude applicable taxes or fund expense ratios.
          </p>
        </div>
      </div>
    </div>
  );
}
