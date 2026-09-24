# Relink V1 — Specifica di progetto per GrokBot

> **Istruzione per GrokBot:** leggi questo file e genera il codice completo della V1. Obiettivo: un'app funzionante da mettere online in un pomeriggio, non perfetta. Si costruisce sopra solo se il feedback è positivo.

---

## 1. Cos'è

Una **PWA** (Progressive Web App) che mostra i contatti arricchiti da un backend CardDAV hosted. L'utente la installa sulla home con un tap, vede la rubrica, e da ogni scheda può:

- chiamare (`tel:`)
- mandare email (`mailto:`)
- aprire WhatsApp (`wa.me`)

I link nativi del browser fanno il resto: Safari intercetta e apre Telefono, Mail o WhatsApp. Zero permessi, zero API speciali.

## 2. Architettura

```
[iPhone / browser]  →  [PWA statica (HTML/CSS/JS)]  →  [Backend hosted: Radicale o Baïkal su VPS]
                              ↓
                     [CardDAV: sorgente di verità]
```

- **Frontend:** una singola pagina statica, servita da qualsiasi host (GitHub Pages, Netlify, Vercel, o lo stesso VPS). Nessun framework obbligatorio — vanilla JS va benissimo per la V1.
- **Backend:** Radicale (il più leggero, un file Python) o Baïkal (ha UI web di admin). Gira su un VPS a pochi euro/mese. Espone CardDAV su HTTPS.
- **Dati:** vCard sul server. La PWA li legge via fetch (o un piccolo proxy se serve aggirare CORS) e li mostra.

## 3. Funzionalità V1 (minime, obbligatorie)

### 3.1 Installazione PWA
- `manifest.json` con nome, icona, `display: "standalone"`.
- Service worker minimale per installabilità (anche vuoto va bene per la V1).
- L'utente: apre il link → Condividi → "Aggiungi a Home".

### 3.2 Lista contatti
- Pagina principale: elenco contatti, ordinati per nome.
- Ogni riga: nome + numero principale (se c'è).
- Ricerca testuale live (filtra mentre digiti).
- Tap su una riga → apre la scheda dettaglio.

### 3.3 Scheda dettaglio
- Nome, tutti i numeri, tutte le email, eventuale foto/avatar.
- Tre pulsanti grandi:
  - **Chiama** → `tel:+39...`
  - **Email** → `mailto:...`
  - **WhatsApp** → `https://wa.me/39...` (senza + e senza spazi)
- Pulsante "Indietro" alla lista.

### 3.4 Profilo CardDAV (per chi vuole la sync nativa)
- Una pagina `/setup` (o sezione) che mostra:
  - URL server CardDAV
  - username
  - password (o istruzioni per crearla)
- Testo copy-paste pronto: "Impostazioni → Contatti → Account → Altro → Aggiungi account CardDAV".
- *Opzionale V1:* bottone "Copia negli appunti".

### 3.5 Fuori scope V1 (non fare)
- Login/autenticazione utenti multipli.
- Modifica o creazione contatti dalla PWA.
- Sincronizzazione bidirezionale automatica.
- Notifiche push.
- App nativa / TestFlight / App Store.
- Supporto Android (la PWA funziona già, ma non è il target V1).

## 4. Stack tecnico consigliato

| Pezzo | Scelta V1 | Motivo |
|---|---|---|
| Frontend | HTML + CSS + JS vanilla | Zero build, deploy immediato |
| Hosting FE | GitHub Pages o Netlify | Gratis, un `git push` e sei online |
| Backend | Radicale (Docker) | ~20 MB RAM, zero config |
| VPS | Hetzner CX22 o simile | ~4€/mese |
| Dominio | uno qualsiasi con HTTPS | Let's Encrypt gratis |
| Dati | vCard su disco | backup = copia file |

Se preferisci TypeScript/React, va bene, ma aggiunge tempo di setup. Per la V1 la priorità è **velocità di consegna**.

## 5. Flusso utente (happy path)

1. Vede il post → tocca il link.
2. Safari si apre → "Aggiungi a Home" → icona sulla home.
3. Apre l'icona → vede la rubrica.
4. Cerca un nome → tocca → vede i pulsanti.
5. Tocca WhatsApp → chat aperta con quel numero.
6. (Opzionale) Va su `/setup` → copia i dati CardDAV → li incolla in Impostazioni iOS → i contatti finiscono anche nell'app Contatti nativa.

## 6. Cosa chiedo a GrokBot di generare

Genera, in questo ordine:

1. **`index.html`** — la PWA completa: lista, ricerca, scheda dettaglio, i tre link d'azione, manifest inline o linkato.
2. **`manifest.json`** — nome, icone (anche placeholder SVG), colori, `display: standalone`.
3. **`sw.js`** — service worker minimale (cache della pagina).
4. **`styles.css`** — layout pulito, mobile-first, pulsanti grandi touch-friendly.
5. **Istruzioni di deploy** — comandi esatti per: pubblicare il FE, alzare Radicale con Docker, configurare HTTPS, popolare 2-3 contatti di esempio.
6. **Un file `contacts.vcf` di esempio** — 3 contatti con nome, telefono, email, per testare subito.

## 7. Criteri di "fatto"

- [ ] Si installa sulla home di un iPhone reale.
- [ ] Mostra almeno 3 contatti di esempio.
- [ ] La ricerca filtra in tempo reale.
- [ ] I tre pulsanti (Chiama / Email / WhatsApp) aprono le app giuste.
- [ ] La pagina `/setup` mostra i dati CardDAV copiabili.
- [ ] Tutto gira su un URL pubblico HTTPS.

## 8. Note per il futuro (non V1)

- Enrichment automatico (LinkedIn, foto, note) via API esterne.
- Sync bidirezionale: modifiche dalla PWA → server.
- Gruppi / etichette.
- Dark mode.
- Condivisione di un singolo contatto via link.
- App nativa se il feedback lo giustifica.

---

*Fine spec. Genera il codice.*