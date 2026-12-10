# Finanze

App/sito personale per inserire le operazioni nel foglio **DB_Operazioni** e vedere i grafici
(andamento entrate/uscite, confronto periodi, patrimonio) letti da BigQuery.

Questo repository contiene solo l'interfaccia: **nessun dato e nessuna chiave**.
I dati restano nel foglio Google / BigQuery; l'indirizzo dello script e la chiave si inseriscono
nell'app al primo avvio e restano salvati solo sul dispositivo.

## Struttura
- `index.html`, `styles.css`, `app.js` – l'app
- `manifest.webmanifest`, `sw.js`, `icons/` – installazione come app (PWA)
- `vendor/chart.umd.min.js` – Chart.js 4.6.2 (grafici)
- `vendor/xlsx.mini.min.js` – SheetJS 0.20.3 (lettura degli estratti conto), scaricato da cdn.sheetjs.com:
  la versione su npm (0.18.5) ha due vulnerabilità note (CVE-2023-30533, CVE-2024-22363)

Il servizio dati (Apps Script) è nella cartella `apps-script/` del pacchetto originale e va incollato
nell'editor Apps Script del foglio, non qui.

Sito Attivo
