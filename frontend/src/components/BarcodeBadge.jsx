import { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Copy, Check, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';

/**
 * Renders a scannable Code128 SVG barcode for a booking serial / barcode ID.
 */
export default function BarcodeBadge({
  value,
  label = 'Booking Barcode / Serial ID',
  showPrint = true,
  compact = false,
}) {
  const svgRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!value || !svgRef.current) return;
    try {
      JsBarcode(svgRef.current, String(value).trim(), {
        format: 'CODE128',
        lineColor: '#0f172a',
        background: '#ffffff',
        width: compact ? 1.5 : 2,
        height: compact ? 42 : 60,
        displayValue: true,
        fontSize: compact ? 12 : 14,
        fontOptions: 'bold',
        margin: compact ? 6 : 10,
      });
    } catch (err) {
      console.warn('[BarcodeBadge] Failed to render barcode:', err.message);
    }
  }, [value, compact]);

  if (!value) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      toast.success(`Copied Booking ID: ${value}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy to clipboard');
    }
  };

  const handlePrint = () => {
    const svgHtml = svgRef.current?.outerHTML || '';
    const win = window.open('', '_blank', 'width=420,height=340');
    if (!win) return;
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Booking Slip - ${value}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 24px; color: #0f172a; }
            h2 { margin: 0 0 4px; font-size: 16px; color: #07478f; }
            p { margin: 0 0 14px; font-size: 12px; color: #475569; }
            .box { border: 1px dashed #94a3b8; border-radius: 12px; padding: 16px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="box">
            <h2>New Life Care Diagnostic Centre</h2>
            <p>Keranitola, Paschim Medinipur • Ph: 9733525031</p>
            ${svgHtml}
            <p style="margin-top: 10px; margin-bottom: 0;">Present this barcode at reception / collection desk</p>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="inline-flex flex-col items-center bg-white border border-sky-200 rounded-2xl p-4 shadow-sm">
      {label && (
        <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600 mb-2">
          {label}
        </p>
      )}
      <div className="bg-white rounded-xl border border-slate-100 px-2 py-1 overflow-x-auto max-w-full">
        <svg ref={svgRef} aria-label={`Barcode for ${value}`} />
      </div>
      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy ID'}
        </button>
        {showPrint && (
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Slip
          </button>
        )}
      </div>
    </div>
  );
}
