import React, { useState, useEffect } from 'react';
import {
  Flame, Plus, Trash2, Save, RefreshCw, ExternalLink, Coins, Sparkles
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DEFAULT_OFFERING_FUNDS from '../../constants/offeringFundsDefaults';

export default function OfferingFundsManager() {
  const { success, error } = useToast();
  const [funds, setFunds] = useState(DEFAULT_OFFERING_FUNDS);
  const [globalPresets, setGlobalPresets] = useState('500, 1100, 2100, 5100, 11000');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/settings')
      .then((res) => {
        if (res.data?.success && res.data.data) {
          if (res.data.data.donation_preset_amounts) {
            setGlobalPresets(res.data.data.donation_preset_amounts);
          }
          if (res.data.data.offering_funds_json) {
            try {
              const parsed = JSON.parse(res.data.data.offering_funds_json);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setFunds(parsed);
              }
            } catch (_) {}
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        offering_funds_json: JSON.stringify(funds),
        donation_preset_amounts: globalPresets
      };
      const res = await api.put('/settings', { settings: payload });
      if (res.data?.success) {
        success('Offering Funds & Sub-Options saved and live on homepage!');
        window.dispatchEvent(new CustomEvent('ngo:settings-updated', { detail: { settings: payload } }));
      } else {
        error(res.data?.message || 'Failed to save offering funds');
      }
    } catch (err) {
      error('Failed to save: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const addFund = () => {
    setFunds((prev) => [
      ...prev,
      {
        id: `fund-${Date.now()}`,
        name: 'New Offering Fund',
        tagline: 'Describe the purpose of this offering fund',
        subOptions: [
          { id: `opt-${Date.now()}`, label: 'Standard Offering', amount: 1000, description: 'Meritorious offering' }
        ]
      }
    ]);
  };

  const updateFund = (idx, key, val) => {
    setFunds((prev) => prev.map((f, i) => (i === idx ? { ...f, [key]: val } : f)));
  };

  const deleteFund = (idx) => {
    if (!window.confirm('Remove this Offering Fund and all its sub-options?')) return;
    setFunds((prev) => prev.filter((_, i) => i !== idx));
  };

  const addSubOption = (fundIdx) => {
    setFunds((prev) =>
      prev.map((f, i) =>
        i === fundIdx
          ? {
              ...f,
              subOptions: [
                ...(f.subOptions || []),
                { id: `opt-${Date.now()}`, label: 'New Option', amount: 500, description: '' }
              ]
            }
          : f
      )
    );
  };

  const updateSubOption = (fundIdx, optIdx, key, val) => {
    setFunds((prev) =>
      prev.map((f, i) =>
        i === fundIdx
          ? {
              ...f,
              subOptions: (f.subOptions || []).map((o, j) => (j === optIdx ? { ...o, [key]: val } : o))
            }
          : f
      )
    );
  };

  const deleteSubOption = (fundIdx, optIdx) => {
    setFunds((prev) =>
      prev.map((f, i) =>
        i === fundIdx
          ? { ...f, subOptions: (f.subOptions || []).filter((_, j) => j !== optIdx) }
          : f
      )
    );
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-400 space-y-3">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#D4AF37]" />
        <p className="text-xs">Loading Offering Funds & Sub-Options...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0F172A] p-6 rounded-2xl text-white border border-[#1E293B] shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#1E293B] border border-[#D4AF37] text-[#D4AF37] flex items-center justify-center shadow-md">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold font-serif-brand text-white">
                Offering Funds & Sub-Options
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#721C24] text-amber-200 border border-amber-400/30 uppercase tracking-wider">
                Live Widget Control
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Manage funds (like <strong>Butter Lamp Fund</strong>) and their sub-options (e.g. lamp counts, tiers & amounts) shown in the <strong>Dedicate Your Merit</strong> widget.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Load default Offering Funds (Butter Lamp Fund, Great Stupa, Shedra Education, Sangha Welfare, Sacred Statue)?')) {
                setFunds(DEFAULT_OFFERING_FUNDS);
                success('Loaded official defaults. Click Save & Publish Live to apply.');
              }
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-bold cursor-pointer"
          >
            Load Defaults
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-gray-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5"
          >
            <span>Preview Home</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="monastic-maroon-btn px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-[#D4AF37]" />}
            <span>{saving ? 'Saving...' : 'Save & Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* Global Quick Amount Presets */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-sm space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-[#721C24]">
          Default Quick Offering Amounts (Nu. BTN, comma-separated)
        </label>
        <input
          type="text"
          value={globalPresets}
          onChange={(e) => setGlobalPresets(e.target.value)}
          placeholder="500, 1100, 2100, 5100, 11000"
          className="w-full text-xs font-mono p-2.5 rounded-xl border border-gray-300 bg-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
        />
        <p className="text-[11px] text-gray-500">
          Used in the donation popup whenever a specific fund below does not define its own custom quick amounts.
        </p>
      </div>

      {/* Add Fund Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span>Total Active Offering Funds: <strong className="text-[#0F172A]">{funds.length}</strong></span>
        </div>
        <button
          type="button"
          onClick={addFund}
          className="px-4 py-2 rounded-xl bg-[#721C24] hover:bg-[#8B2E24] text-white text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Offering Fund</span>
        </button>
      </div>

      {/* Funds List */}
      <div className="space-y-5">
        {funds.map((fund, fIdx) => (
          <div key={fund.id || fIdx} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Fund Title #{fIdx + 1}
                  </label>
                  <input
                    type="text"
                    value={fund.name || ''}
                    onChange={(e) => updateFund(fIdx, 'name', e.target.value)}
                    placeholder="e.g. Butter Lamp Fund"
                    className="w-full text-xs font-bold p-2.5 rounded-xl border border-gray-300 bg-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Short Description / Tagline
                  </label>
                  <input
                    type="text"
                    value={fund.tagline || ''}
                    onChange={(e) => updateFund(fIdx, 'tagline', e.target.value)}
                    placeholder="Short description shown under the fund"
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-300 bg-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Quick Amount Presets (Nu., comma-separated)
                  </label>
                  <input
                    type="text"
                    value={fund.presetAmounts || ''}
                    onChange={(e) => updateFund(fIdx, 'presetAmounts', e.target.value)}
                    placeholder="500, 1100, 2100, 5100, 11000"
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-gray-300 bg-white focus:ring-1 focus:ring-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteFund(fIdx)}
                className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold flex items-center gap-1 self-end md:self-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Fund</span>
              </button>
            </div>

            {/* Sub-options */}
            <div className="p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Sub-Options under "{fund.name}" ({(fund.subOptions || []).length})
                </span>
                <button
                  type="button"
                  onClick={() => addSubOption(fIdx)}
                  className="px-3 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#721C24] border border-amber-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Sub-Option</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {(fund.subOptions || []).map((opt, oIdx) => (
                  <div key={opt.id || oIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-gray-50 p-3 rounded-xl border border-gray-200">
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Sub-Option Label (e.g. 108 Lamps)</label>
                      <input
                        type="text"
                        value={opt.label || ''}
                        onChange={(e) => updateSubOption(fIdx, oIdx, 'label', e.target.value)}
                        className="w-full text-xs font-bold p-2 rounded-lg border border-gray-300 bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Amount (Nu.)</label>
                      <input
                        type="number"
                        min="0"
                        value={opt.amount || 0}
                        onChange={(e) => updateSubOption(fIdx, oIdx, 'amount', Number(e.target.value))}
                        className="w-full text-xs font-mono font-bold p-2 rounded-lg border border-gray-300 bg-white"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Merit Note / Description</label>
                      <input
                        type="text"
                        value={opt.description || ''}
                        onChange={(e) => updateSubOption(fIdx, oIdx, 'description', e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-gray-300 bg-white"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => deleteSubOption(fIdx, oIdx)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                        title="Delete sub-option"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
