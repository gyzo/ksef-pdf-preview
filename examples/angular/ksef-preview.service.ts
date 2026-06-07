import { Injectable } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/**
 * Serwis podglądu PDF KSeF dla Angulara.
 *
 * Zwraca SafeResourceUrl gotowy do wpięcia w <iframe [src]="...">.
 * Biblioteka jest ładowana DYNAMICZNIE (import()), żeby ciężki bundle pdfmake
 * (~3 MB, fonty w środku) nie wszedł do głównego bundla aplikacji.
 *
 * Pamiętaj, by zwolnić URL przy zniszczeniu komponentu (revoke()).
 */
@Injectable({ providedIn: 'root' })
export class KsefPreviewService {
  private lastUrl: string | null = null;

  constructor(private sanitizer: DomSanitizer) {}

  /** Faktura (FA1/FA2/FA3/FA_RR) z File/Blob/stringa XML → bezpieczny URL do <iframe>. */
  async previewInvoice(
    xml: File | Blob | string,
    data: { nrKSeF: string; watermark?: string; qrCode?: string } = { nrKSeF: 'PODGLĄD', watermark: 'PODGLĄD' },
  ): Promise<SafeResourceUrl> {
    const { createInvoicePreviewUrl } = await import('@generaloutsource/ksef-pdf-preview');
    this.revoke();
    this.lastUrl = await createInvoicePreviewUrl(xml, data);
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.lastUrl);
  }

  /** UPO → bezpieczny URL do <iframe>. */
  async previewUpo(xml: File | Blob | string): Promise<SafeResourceUrl> {
    const { createUpoPreviewUrl } = await import('@generaloutsource/ksef-pdf-preview');
    this.revoke();
    this.lastUrl = await createUpoPreviewUrl(xml);
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.lastUrl);
  }

  /** Zwolnij ostatni obiektowy URL (wywołaj w ngOnDestroy). */
  revoke(): void {
    if (this.lastUrl) {
      URL.revokeObjectURL(this.lastUrl);
      this.lastUrl = null;
    }
  }
}
