/**
 * Wejście API (pole `.` w package.json) — przeznaczone dla Angulara i każdego
 * innego kodu JS/TS, który chce sam kontrolować UI. Importujesz funkcje,
 * dostajesz Blob/URL, renderujesz po swojemu.
 *
 *   import { createInvoicePreviewUrl } from 'ksef-pdf-preview';
 *
 * Web component (`<ksef-pdf-preview>`) jest w osobnym wejściu './element',
 * żeby nie ładować custom elementu, gdy korzystasz tylko z API.
 */
export * from './api';
