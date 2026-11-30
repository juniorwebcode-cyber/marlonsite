import React, { useState } from 'react';
import { Check, Globe2 } from 'lucide-react';
import { saveIntegrations, saveSocialNetworks } from '../../services/dataService.ts';
import type { IntegrationConfig, SocialNetwork } from '../../types/realestate.ts';

export function SocialAndGoogleManager({
  socials,
  integrations,
  onReload,
}: {
  socials: SocialNetwork[];
  integrations: IntegrationConfig;
  onReload: () => Promise<void>;
}) {
  const [socialRows, setSocialRows] = useState<SocialNetwork[]>(socials.map((s) => ({ ...s })));
  const [googleCfg, setGoogleCfg] = useState<IntegrationConfig>({ ...integrations });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSocialNetworks(socialRows);
      await saveIntegrations(googleCfg);
      await onReload();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#14171C]">
            Redes Sociais &amp; Integrações Google
          </h2>
          <p className="text-sm text-stone-600">
            Configure perfis oficiais exibidos no site e conecte Google Analytics 4, Ads e Search Console.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#14171C] text-white text-xs font-semibold uppercase tracking-[0.14em]"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-400" /> : null}
          {saving ? 'Salvando...' : saved ? 'Salvo' : 'Salvar Configurações'}
        </button>
      </div>

      {/* Social Networks */}
      <section className="bg-white border border-stone-200 p-6 space-y-4">
        <h3 className="font-display text-2xl font-semibold border-b border-stone-100 pb-3">
          Redes Sociais
        </h3>
        <div className="space-y-3">
          {socialRows.map((row, idx) => (
            <div
              key={row.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center py-2 border-b border-stone-100"
            >
              <label className="md:col-span-3 inline-flex items-center gap-2.5 text-sm font-medium capitalize">
                <input
                  type="checkbox"
                  checked={row.active}
                  onChange={(e) => {
                    const next = [...socialRows];
                    next[idx] = { ...row, active: e.target.checked };
                    setSocialRows(next);
                  }}
                  className="accent-[#B48A4E]"
                />
                {row.platform}
              </label>

              <input
                type="text"
                placeholder="@usuario ou nome"
                value={row.handle}
                onChange={(e) => {
                  const next = [...socialRows];
                  next[idx] = { ...row, handle: e.target.value };
                  setSocialRows(next);
                }}
                className="md:col-span-4 px-3 py-2 text-xs border border-stone-300"
              />

              <input
                type="url"
                placeholder={`https://${row.platform}.com/...`}
                value={row.url}
                onChange={(e) => {
                  const next = [...socialRows];
                  next[idx] = { ...row, url: e.target.value };
                  setSocialRows(next);
                }}
                className="md:col-span-5 px-3 py-2 text-xs border border-stone-300"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Google Official Integrations */}
      <section className="bg-white border border-stone-200 p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#B48A4E]" />
            <h3 className="font-display text-2xl font-semibold">
              Captação &amp; Mensuração Oficial Google
            </h3>
          </div>
          <span className="text-xs font-medium text-stone-500">
            Sem dados simulados
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 border border-stone-200 bg-[#FAFAF9] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#14171C]">Google Analytics 4 (GA4)</span>
              <span className={googleCfg.ga4MeasurementId ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                {googleCfg.ga4MeasurementId ? 'Configurado' : 'Pendente'}
              </span>
            </div>
            <input
              type="text"
              value={googleCfg.ga4MeasurementId}
              onChange={(e) =>
                setGoogleCfg({ ...googleCfg, ga4MeasurementId: e.target.value })
              }
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3 py-2 text-xs font-mono border border-stone-300 bg-white"
            />
          </div>

          <div className="p-4 border border-stone-200 bg-[#FAFAF9] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#14171C]">Google Search Console</span>
              <span className={googleCfg.searchConsoleVerification ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                {googleCfg.searchConsoleVerification ? 'Configurado' : 'Pendente'}
              </span>
            </div>
            <input
              type="text"
              value={googleCfg.searchConsoleVerification}
              onChange={(e) =>
                setGoogleCfg({ ...googleCfg, searchConsoleVerification: e.target.value })
              }
              placeholder="Código meta google-site-verification"
              className="w-full px-3 py-2 text-xs font-mono border border-stone-300 bg-white"
            />
          </div>

          <div className="p-4 border border-stone-200 bg-[#FAFAF9] space-y-2 md:col-span-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#14171C]">Google Ads (Conversões &amp; Leads)</span>
              <span className={googleCfg.googleAdsId ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                {googleCfg.googleAdsId ? 'Configurado' : 'Pendente'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={googleCfg.googleAdsId}
                onChange={(e) => setGoogleCfg({ ...googleCfg, googleAdsId: e.target.value })}
                placeholder="AW-XXXXXXXXX"
                className="w-full px-3 py-2 text-xs font-mono border border-stone-300 bg-white"
              />
              <input
                type="text"
                value={googleCfg.googleAdsConversionLabel}
                onChange={(e) =>
                  setGoogleCfg({ ...googleCfg, googleAdsConversionLabel: e.target.value })
                }
                placeholder="Conversion Label (opcional)"
                className="w-full px-3 py-2 text-xs font-mono border border-stone-300 bg-white"
              />
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
