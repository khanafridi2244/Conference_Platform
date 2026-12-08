import React, { forwardRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, BookmarkCheck, Printer, Eye, MapPin, Loader2, CheckCircle2 } from 'lucide-react';

export interface TicketPassData {
  ticketCode: string;
  ticketType: string;
  attendeeName: string;
  attendeeEmail?: string;
  attendeeOrg?: string;
  status?: string;
  checkedIn?: boolean;
  conferenceName: string;
  eventTitle?: string;
  logoUrl?: string;
  dateStr: string;
  timeStr: string;
  venueStr: string;
  addressStr?: string;
  amountPaid?: number | string | null;
}

/** Deterministic QR-style SVG keyed to the unique ticketCode */
export const TicketQRCodeSvg: React.FC<{ value: string; size?: number }> = ({
  value,
  size = 76,
}) => {
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  const cells: Array<{ x: number; y: number }> = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const inTopLeft = row < 4 && col < 4;
      const inTopRight = row < 4 && col > 4;
      const inBottomLeft = row > 4 && col < 4;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      seed ^= (row * 31 + col * 17) + 0x9e3779b9;
      seed = Math.imul(seed, 16777619);
      if ((seed >>> 0) % 2 === 0) {
        cells.push({ x: 10 + col * 9, y: 10 + row * 9 });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="bg-white p-1 rounded-lg shrink-0 shadow-sm border border-white/20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="100" height="100" fill="#ffffff" rx="4" />
      {/* Top-Left Finder */}
      <rect x="8" y="8" width="26" height="26" fill="#0f172a" rx="4" />
      <rect x="13" y="13" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="17" y="17" width="8" height="8" fill="#0f172a" rx="1" />
      {/* Top-Right Finder */}
      <rect x="66" y="8" width="26" height="26" fill="#0f172a" rx="4" />
      <rect x="71" y="13" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="75" y="17" width="8" height="8" fill="#0f172a" rx="1" />
      {/* Bottom-Left Finder */}
      <rect x="8" y="66" width="26" height="26" fill="#0f172a" rx="4" />
      <rect x="13" y="71" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="17" y="75" width="8" height="8" fill="#0f172a" rx="1" />
      {/* Deterministic Data Modules */}
      {cells.map((c, idx) => (
        <rect key={idx} x={c.x} y={c.y} width="7" height="7" fill="#0f172a" rx="1" />
      ))}
    </svg>
  );
};

export const TicketPassCard = forwardRef<HTMLDivElement, { ticket: TicketPassData }>(
  ({ ticket }, ref) => {
    const statusLabel = ticket.checkedIn
      ? 'CHECKED IN'
      : (ticket.status || 'CONFIRMED').toUpperCase();

    return (
      <div
        ref={ref}
        className="rounded-2xl bg-gradient-to-br from-[#0f172a] via-slate-900 to-slate-950 text-white p-5 sm:p-7 text-left relative overflow-hidden shadow-2xl border border-orange-500/35"
      >
        {/* Top Header */}
        <div className="flex justify-between items-start gap-3 border-b border-white/10 pb-4 mb-5">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0 shadow">
              <img
                src={ticket.logoUrl || '/images/confera-mark.png'}
                alt={ticket.conferenceName}
                crossOrigin="anonymous"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#f97316]" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#f97316]">
                  Official Event Pass
                </span>
              </div>
              <h4 className="text-lg sm:text-xl font-extrabold text-white mt-0.5 leading-snug truncate">
                {ticket.eventTitle || ticket.conferenceName}
              </h4>
              {ticket.eventTitle && ticket.eventTitle !== ticket.conferenceName && (
                <span className="text-xs text-slate-400 block truncate">
                  {ticket.conferenceName}
                </span>
              )}
            </div>
          </div>

          <span
            className={`text-[10px] sm:text-xs font-extrabold px-2.5 sm:px-3 py-1 rounded-full shrink-0 border ${
              ticket.checkedIn
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : 'bg-orange-500/20 text-orange-300 border-orange-400/40'
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Ticket Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pb-5 border-b border-white/10">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">
              Attendee
            </span>
            <span className="font-bold text-sm text-white block mt-0.5">
              {ticket.attendeeName}
            </span>
            {ticket.attendeeEmail && (
              <span className="text-[11px] text-slate-400 block truncate">
                {ticket.attendeeEmail}
              </span>
            )}
            <span className="text-[11px] text-slate-400 block">
              {ticket.attendeeOrg || 'Independent'}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">
              Ticket ID &amp; Tier
            </span>
            <span className="font-mono font-bold text-[#f97316] text-sm block mt-0.5 break-all">
              {ticket.ticketCode}
            </span>
            <span className="text-[11px] font-bold text-amber-300 uppercase block">
              {ticket.ticketType} PASS
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">
              Date &amp; Time
            </span>
            <span className="font-semibold text-white block mt-0.5">{ticket.dateStr}</span>
            <span className="text-[11px] text-slate-300 block">{ticket.timeStr}</span>
          </div>

          <div className="sm:col-span-3">
            <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">
              Venue Location
            </span>
            <div className="flex items-start space-x-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#f97316] shrink-0 mt-0.5" />
              <span className="font-semibold text-white">
                {ticket.venueStr}
                {ticket.addressStr ? ` • ${ticket.addressStr}` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Row: Barcode + QR Code */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex space-x-1 mb-1.5 overflow-hidden">
              {[3, 1, 4, 1, 5, 2, 4, 1, 3, 2, 4, 2, 1, 4, 2, 3, 1, 4].map((w, idx) => (
                <div key={idx} className="bg-white/80 h-8 shrink-0" style={{ width: `${w * 2}px` }} />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-400">
              <span className="font-mono">{ticket.ticketCode}</span>
              <span>&bull;</span>
              <span>Present QR at venue check-in</span>
            </div>
          </div>

          <div className="shrink-0 text-center">
            <TicketQRCodeSvg value={ticket.ticketCode} size={72} />
            <span className="block text-[9px] font-mono text-slate-400 mt-1 uppercase">
              Scan QR
            </span>
          </div>
        </div>
      </div>
    );
  }
);

TicketPassCard.displayName = 'TicketPassCard';

export async function downloadTicketAsPdf(element: HTMLElement, ticketCode: string) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#0f172a',
  });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 40;
  const maxW = pageWidth - margin * 2;
  const maxH = pageHeight - margin * 2;
  const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
  const imgW = canvas.width * ratio;
  const imgH = canvas.height * ratio;
  const x = (pageWidth - imgW) / 2;
  const y = (pageHeight - imgH) / 2;
  pdf.addImage(imgData, 'PNG', x, y, imgW, imgH);
  pdf.save(`Confera-Ticket-${ticketCode}.pdf`);
}

export async function saveTicketAsImage(element: HTMLElement, ticketCode: string) {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#0f172a',
  });
  const link = document.createElement('a');
  link.download = `Confera-Ticket-${ticketCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Isolated print stylesheet + wrapper so window.print() prints ONLY the ticket pass.
 */
export const PrintableTicketContainer: React.FC<{ ticket: TicketPassData | null }> = ({
  ticket,
}) => {
  if (!ticket) return null;
  return (
    <>
      <style>{`
        .confera-print-ticket-only { display: none; }
        @media print {
          body * { visibility: hidden !important; }
          .confera-print-ticket-only, .confera-print-ticket-only * { visibility: visible !important; }
          .confera-print-ticket-only {
            display: block !important;
            position: fixed !important;
            top: 24px !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            width: 680px !important;
            max-width: 94vw !important;
            z-index: 99999 !important;
          }
        }
      `}</style>
      <div className="confera-print-ticket-only">
        <TicketPassCard ticket={ticket} />
      </div>
    </>
  );
};

interface TicketActionButtonsProps {
  ticket: TicketPassData;
  cardRef: React.RefObject<HTMLDivElement>;
  onView?: () => void;
  onPrint?: () => void;
  compact?: boolean;
}

export const TicketActionButtons: React.FC<TicketActionButtonsProps> = ({
  ticket,
  cardRef,
  onView,
  onPrint,
  compact = false,
}) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [savingImage, setSavingImage] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handlePdf = async () => {
    if (!cardRef.current || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadTicketAsPdf(cardRef.current, ticket.ticketCode);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSave = async () => {
    if (!cardRef.current || savingImage) return;
    setSavingImage(true);
    try {
      await saveTicketAsImage(cardRef.current, ticket.ticketCode);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSavingImage(false);
    }
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const btnPad = compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm';

  return (
    <div className="flex flex-wrap gap-2">
      {onView && (
        <button
          type="button"
          onClick={onView}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold bg-[#0f172a] hover:bg-slate-800 text-white transition ${btnPad}`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View Ticket</span>
        </button>
      )}
      <button
        type="button"
        onClick={handlePdf}
        disabled={downloadingPdf}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold bg-[#f97316] hover:bg-[#ea580c] text-white shadow-sm transition disabled:opacity-60 ${btnPad}`}
      >
        {downloadingPdf ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{downloadingPdf ? 'Generating...' : 'Download PDF'}</span>
      </button>
      <button
        type="button"
        onClick={handleSave}
        disabled={savingImage}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition disabled:opacity-60 ${btnPad}`}
      >
        {savingImage ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : savedNotice ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        ) : (
          <BookmarkCheck className="w-3.5 h-3.5 text-[#f97316]" />
        )}
        <span>{savedNotice ? 'Saved!' : 'Save Ticket'}</span>
      </button>
      <button
        type="button"
        onClick={handlePrint}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition ${btnPad}`}
      >
        <Printer className="w-3.5 h-3.5" />
        <span>Print Ticket</span>
      </button>
    </div>
  );
};
