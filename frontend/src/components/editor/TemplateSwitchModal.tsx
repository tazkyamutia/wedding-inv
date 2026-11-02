import React, { useMemo, useState } from 'react';
import { AlertTriangle, Box, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { InvitationConfig, PlanTier, Template } from '../../types';
import { mapConfigToNewTemplate } from '../../engine/schema/validators';
import { Badge, Button, Modal, SafeImage } from '../ui';

export interface TemplateSwitchModalProps {
  open: boolean;
  onClose: () => void;
  templates: Template[];
  currentTemplateId: string;
  currentConfig: InvitationConfig;
  userPlan: PlanTier;
  onConfirmSwitch: (newTemplate: Template, migratedConfig: InvitationConfig) => void;
}

export const TemplateSwitchModal: React.FC<TemplateSwitchModalProps> = ({
  open,
  onClose,
  templates,
  currentTemplateId,
  currentConfig,
  userPlan,
  onConfirmSwitch,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(currentTemplateId);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId || t.slug === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  const migrationPreview = useMemo(() => {
    if (!selectedTemplate) return null;
    return mapConfigToNewTemplate(currentConfig, selectedTemplate, userPlan);
  }, [currentConfig, selectedTemplate, userPlan]);

  const isSameTemplate =
    selectedTemplate?.id === currentTemplateId || selectedTemplate?.slug === currentTemplateId;

  return (
    <Modal
      open={open}
      onClose={onClose}
      judul="Ganti Template Tanpa Kehilangan Data"
      deskripsi="Pilih desain baru. Seluruh data mempelai, acara, galeri, dan amplop digital Anda akan dipetakan secara otomatis."
      ukuran="lg"
    >
      <div className="space-y-5">
        {/* Template Grid Picker */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-1">
          {templates.map((tpl) => {
            const isSelected = tpl.id === selectedTemplate?.id;
            const isCurrent = tpl.id === currentTemplateId || tpl.slug === currentTemplateId;

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`text-left rounded-2xl border p-2.5 transition-all flex flex-col gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-rose-clay/10 border-rose-clay ring-2 ring-rose-clay/25'
                    : 'bg-ivory border-border-warm hover:border-rose-clay/50'
                }`}
              >
                <div className="w-full aspect-[16/10] rounded-xl overflow-hidden bg-surface relative border border-border-warm">
                  <SafeImage
                    src={tpl.thumbnail}
                    alt={tpl.nama}
                    fallbackColors={tpl.warnaDominan}
                    className="w-full h-full object-cover"
                  />
                  {tpl.punya3D && (
                    <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-ink/85 text-ivory text-[10px] font-semibold inline-flex items-center gap-1">
                      <Box className="w-2.5 h-2.5 text-champagne" />
                      3D
                    </span>
                  )}
                  {isCurrent && (
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-sage text-white text-[10px] font-semibold">
                      Aktif Saat Ini
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-ink truncate">{tpl.nama}</p>
                    {isSelected && <Check className="w-3.5 h-3.5 text-rose-clay shrink-0" />}
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    {tpl.kategori} • {tpl.paketMinimal.toUpperCase()}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Compatibility & Non-Carried-Over Fields Inspection before Confirmation */}
        {selectedTemplate && migrationPreview && (
          <div className="rounded-2xl bg-ivory border border-border-warm p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-clay" />
                <span className="text-xs sm:text-sm font-semibold text-ink">
                  Ringkasan Pemetaan ke &ldquo;{selectedTemplate.nama}&rdquo;
                </span>
              </div>
              <Badge variant="neutral">{selectedTemplate.kategori}</Badge>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-sage flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Data yang Terbawa Utuh:
              </p>
              <ul className="text-xs text-ink-muted space-y-1 pl-5 list-disc">
                {migrationPreview.compatibleSummary.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            {migrationPreview.untransferredItems.length > 0 && (
              <div className="rounded-xl bg-warning/10 border border-warning/30 p-3 space-y-1.5">
                <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0" />
                  Penyesuaian &amp; Pengaturan yang Tidak Terbawa:
                </p>
                <ul className="text-xs text-ink-muted space-y-1 pl-5 list-disc">
                  {migrationPreview.untransferredItems.map((warn, i) => (
                    <li key={i}>{warn}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border-warm">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="button"
            disabled={!selectedTemplate || isSameTemplate || !migrationPreview}
            onClick={() => {
              if (!selectedTemplate || !migrationPreview) return;
              onConfirmSwitch(selectedTemplate, migrationPreview.nextConfig);
              onClose();
            }}
          >
            {isSameTemplate ? 'Template Sudah Aktif' : 'Konfirmasi Ganti Template'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
