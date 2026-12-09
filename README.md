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
- `vendor/fonts/` – Inter e Fraunces (licenza SIL OFL, file OFL-*.txt), caricati dal dispositivo
- `vendor/xlsx.mini.min.js` – SheetJS 0.20.3 (lettura degli estratti conto), scaricato da cdn.sheetjs.com:
  la versione su npm (0.18.5) ha due vulnerabilità note (CVE-2023-30533, CVE-2024-22363)

Il servizio dati (Apps Script) è nella cartella `apps-script/` del pacchetto originale e va incollato
nell'editor Apps Script del foglio, non qui.

Sito Attivo

## Come installare l'app

Ci sono due modi. Funzionano con gli stessi dati, perché i dati stanno sempre nel tuo foglio Google.
- **Dal sito (PWA)**: si installa dal browser in pochi secondi, su qualsiasi sistema, e si aggiorna da sola.
- **App nativa (Tauri)**: un file da scaricare e installare, che tiene i dati cifrati sul dispositivo
  e su Android si sblocca con l'impronta.

Al primo avvio, in tutti e due i casi, l'app chiede l'indirizzo dell'App web di Apps Script e la chiave
(creata con `creaChiave()` nel foglio), poi una password per aprire l'app.

### Android
- **PWA**: apri il sito con Chrome, tocca il menu ⋮ e scegli **Installa app** (o **Aggiungi a schermata Home**).
- **APK**: nella pagina **Actions** del repository apri l'ultima esecuzione riuscita di **App**, scarica
  l'artefatto `finanze-android-debug`, estrai lo zip e apri il file `.apk` sul telefono. La prima volta Android
  chiede di consentire l'installazione da quella app (Impostazioni › App › accesso speciale › Installa app sconosciute).
  È una versione di prova firmata con la chiave di debug: per aggiornarla installa il nuovo APK sopra il vecchio.

### iPhone e iPad (iOS / iPadOS)
- **PWA**: apri il sito con **Safari**, tocca **Condividi** (il quadrato con la freccia) e scegli
  **Aggiungi alla schermata Home**. Si apre a tutto schermo come un'app.
- L'app nativa per iOS non c'è ancora: servono un Mac con Xcode e un account Apple Developer
  (`npm run tauri ios init` e `npm run tauri ios build`).

### Windows
- **PWA**: apri il sito con Edge o Chrome e clicca l'icona **Installa** nella barra degli indirizzi
  (oppure menu › App › Installa questo sito come app).
- **Installatore**: nella pagina **Actions** avvia **App** con **Run workflow** spuntando
  *Crea anche gli installatori*; a fine esecuzione scarica `finanze-Windows` e apri il file `.msi`
  (o il `-setup.exe`). L'installatore non è firmato: se compare *Windows ha protetto il PC*,
  clicca **Ulteriori informazioni** e poi **Esegui comunque**.

### macOS
- **PWA**: con Safari (macOS 14 o successivo) menu **File › Aggiungi al Dock**; con Chrome o Edge
  l'icona **Installa** nella barra degli indirizzi.
- **Installatore**: come per Windows, scarica `finanze-macOS`, apri il `.dmg` e trascina **Finanze**
  in **Applicazioni**. L'app non è firmata da Apple: la prima volta fai clic destro sull'app › **Apri**,
  oppure vai in Impostazioni di Sistema › Privacy e sicurezza › **Apri comunque**.

### Linux
- **PWA**: con Chrome, Chromium o Edge, icona **Installa** nella barra degli indirizzi (Firefox non installa le PWA).
- **Installatore**: scarica `finanze-Linux` dalla pagina **Actions** (come per Windows).
  - Debian/Ubuntu: `sudo apt install ./Finanze_*.deb`
  - Qualsiasi distribuzione: `chmod +x Finanze_*.AppImage` e poi `./Finanze_*.AppImage`
  - Serve WebKitGTK 4.1 (già presente su Ubuntu 22.04 e successive).

### Compilare da soli
Per creare gli installatori sul proprio computer invece che con GitHub Actions vedi la sezione
[App per telefono e computer (Tauri)](#app-per-telefono-e-computer-tauri) qui sotto.

## App per telefono e computer (Tauri)
Dal 09/12/2026 la stessa interfaccia gira anche come app nativa con [Tauri 2](https://v2.tauri.app):
la finestra mostra i file del sito, copiati in `dist/` da `scripts/copia-web.mjs`. Il codice Rust è in `src-tauri/`.

Serve una volta: [Rust](https://rustup.rs), Node.js e le [dipendenze di sistema](https://v2.tauri.app/start/prerequisites/).
- `npm install` – installa la riga di comando di Tauri
- `npm run tauri dev` – apre l'app sul computer
- `npm run tauri build` – crea l'installatore (Windows, macOS o Linux, a seconda del computer)
- `npm run tauri android init` e poi `npm run tauri android build` – crea l'APK (serve Android Studio)

Il sito su GitHub Pages resta com'era: l'app usa gli stessi file e non li cambia.

### Dati cifrati nell'app (09/12/2026)
Nell'app i dati non stanno in localStorage ma in `archivio.json`, nella cartella dati dell'app, cifrato con AES-256-GCM
(`src-tauri/src/archivio.rs`). La chiave dei dati è casuale e si sblocca con la stessa password dell'accesso
(Argon2id) oppure, su Android, con l'impronta: in quel caso è protetta da una chiave dell'Android Keystore
che il telefono usa solo dopo il riconoscimento (plugin ufficiale `biometric`). Il blocco dopo 5 minuti toglie la chiave
dalla memoria. `archivio.js` apre l'archivio prima di caricare `app.js`; sul sito non viene usato.
Prove: `cd src-tauri && cargo test`.

## Prove e controlli automatici (09/12/2026)
- `npm run prove` – calcoli che toccano i soldi (importi, estratti conto, XIRR), con `app.js` caricato fuori dal browser (`prove/`)
- `vendor/SHA256SUMS` – impronte delle librerie: se un file in `vendor/` cambia, le verifiche falliscono (dopo un aggiornamento voluto: `cd vendor && sha256sum *.js > SHA256SUMS`)
- GitHub Actions: **Verifiche** a ogni push; **App** crea l'APK di prova per Android (scaricabile dalla pagina dell'esecuzione) e, a richiesta, gli installatori per computer
