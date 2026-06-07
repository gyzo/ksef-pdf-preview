import { Component, OnDestroy } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';
import { KsefPreviewService } from './ksef-preview.service';

/**
 * Minimalny komponent: input pliku XML → podgląd PDF w <iframe>.
 *
 * WARIANT A (ten plik) — używa typowanego API przez serwis. Zalecane w Angularze:
 * pełna kontrola nad UI, typy, brak custom elementu.
 *
 * WARIANT B — gdybyś wolał web component, dodaj CUSTOM_ELEMENTS_SCHEMA do modułu,
 * zaimportuj raz `import '@generaloutsource/ksef-pdf-preview/element';` i użyj w szablonie:
 *   <ksef-pdf-preview [attr.nr-ksef]="'PODGLĄD'"></ksef-pdf-preview>
 * (plik ustawiasz przez referencję: previewEl.nativeElement.file = file).
 */
@Component({
  selector: 'app-ksef-preview',
  standalone: true,
  template: `
    <input type="file" accept=".xml,text/xml" (change)="onFile($event)" />
    <p *ngIf="error" style="color:#b00020">{{ error }}</p>
    <iframe *ngIf="pdfUrl" [src]="pdfUrl" width="100%" height="800" style="border:0"></iframe>
  `,
})
export class KsefPreviewComponent implements OnDestroy {
  pdfUrl: SafeResourceUrl | null = null;
  error = '';

  constructor(private preview: KsefPreviewService) {}

  async onFile(event: Event): Promise<void> {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.error = '';
    try {
      this.pdfUrl = await this.preview.previewInvoice(file, { nrKSeF: 'PODGLĄD', watermark: 'PODGLĄD' });
    } catch (e) {
      this.error = 'Nie udało się wygenerować PDF: ' + (e as Error).message;
    }
  }

  ngOnDestroy(): void {
    this.preview.revoke();
  }
}
