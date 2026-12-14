# Relink

Un grafo dei tuoi contatti e delle relazioni tra di essi, che possiedi tu e a cui i personal assistant accedono in lettura e scrittura, previa autorizzazione. Una singola fonte di verità sul tuo network personale, con permessi di condivisione per contatto e per tema.

Stato: il prototipo della rubrica è in un Google Sheet privato. Le API del grafo e la sincronizzazione con Google Contatti non sono ancora implementate.

## Dove leggere

- [CONCEPT.md](CONCEPT.md): il problema, l'idea e la domanda aperta.
- [docs/schema-bozza.md](docs/schema-bozza.md): bozza del modello logico per persone, relazioni, permessi e accesso CRUD degli assistant. Per la struttura effettiva del foglio, vedi [il prototipo in Google Sheets](#prototipo-in-google-sheets).
- [docs/v1-pwa-spec.md](docs/v1-pwa-spec.md): la prima spec del progetto (24 set 2026), una PWA rubrica con backend CardDAV. Resta come precedente. Non è la direzione attuale e non è mai stata implementata.

## In breve

- Ogni assistant oggi parte da zero sul tuo network e tiene ciò che impara nella propria memoria. Relink sposta quella conoscenza fuori dall'assistant, sotto il tuo controllo.
- Le persone continuano a usare Gmail, WhatsApp e gli altri strumenti. Relink tiene solo ciò che non può vivere negli strumenti già connessi.
- Ogni contatto ha permessi per tema. Le richieste di condivisione tra assistant passano dall'approvazione della controparte.
- Due requisiti già fissati: CRUD completo per gli assistant autorizzati (persone, relazioni e permessi, con delete) e relazioni bidirezionali tra contatti qualsiasi, con inversa automatica per le relazioni reciproche (vedi direzione della v1).

## Direzione della v1: uno strumento per personal assistant

### Decisioni di prodotto

- **Google Sheets è la fonte di verità del prototipo.** Il foglio è utile mentre lo schema prende forma. L'interfaccia prevista è il personal assistant: Relink gli dà il contesto sulle persone e sulle relazioni, così può ritrovare gli scambi nelle fonti collegate e aiutare l'utente con il prossimo passo. Il backend definitivo non è stato scelto.
- **Il modello è un multigrafo orientato.** I nodi sono le persone. Gli archi collegano due contatti qualsiasi e hanno una direzione; tra gli stessi nodi possono esistere più archi. Nodi e archi possono rimandare a Google Docs privati con note o trascrizioni delle interazioni.
- **Google Contatti è la proiezione prevista.** Il flusso proposto è `Google Sheets → Google Contatti → iPhone`, limitato ai campi autorizzati. Le modifiche alle schede gestite partono da Relink, non da Google Contatti o dall'iPhone.
- Il CRUD completo per gli assistant autorizzati e i permessi di condivisione per contatto e per tema restano requisiti del progetto. La prima prova di sincronizzazione non li implementa tutti.

### Prototipo in Google Sheets

La rubrica esistente è stata importata una volta da Google Contatti in un foglio privato. L'importazione iniziale non ha scritto in rubrica e non prevede una sincronizzazione inversa.

| Tab | Struttura attuale |
| --- | --- |
| `Persone` | Una scheda per contatto, con `ID persona` univoco e stabile, indipendente da nome, recapiti e posizione nel foglio. `Notes` conserva il testo libero; `Emoji`, `Industry` e `Fonte` sono campi separati. |
| `Recapiti` | Una riga per telefono, email, indirizzo o sito, con `ID recapito`, `ID persona`, tipo, etichetta originale e valore. Per conservare i dettagli dell'import sono disponibili anche i campi di provenienza e dell'indirizzo. Un contatto può avere più recapiti dello stesso tipo. Le vecchie colonne ripetute non stanno più in `Persone`. |
| `Label` | Una riga per etichetta, con `ID label` e nome. |
| `Contatti–Label` | Una riga per coppia `ID persona` + `ID label`, senza duplicati. La relazione è molti-a-molti: una persona può avere più etichette e un'etichetta può appartenere a più persone. |
| `Relazioni` | Una riga per arco, con `ID arco`, `ID origine` e `ID destinazione`. Le relazioni vivono qui, non in `Persone`. I nomi sono leggibili nel foglio, ma gli estremi dell'arco si identificano con gli ID. Anche un rimando a una scheda può usare l'ID stabile, senza dipendere dal numero di riga. |
| `Interazioni` | Righe che indicizzano le interazioni con data, contatti e riferimenti ai documenti privati, senza duplicare il contenuto dei documenti. |

Quando un assistant aggiunge un contatto, gli assegna un nuovo ID. Il foglio non lo fa in automatico per le righe inserite a mano: lo script è rimandato. Una futura API potrebbe restituire i recapiti raggruppati per tipo, pur salvandoli separatamente nel foglio.

La direzione è una proprietà dell'arco. L'inversa automatica si applica alla singola relazione reciproca, senza impedire altri archi tra le stesse persone. Per la v1, il multigrafo supera il vincolo della [bozza precedente](docs/schema-bozza.md#relazioni-bidirezionali) che escludeva archi indipendenti per la stessa coppia; resta da definire come rappresentare l'inversa.

### Sincronizzazione proposta

1. **Lista esplicita di campi autorizzati.** Candidati iniziali: nome, telefono, email e azienda. Relazioni, permessi, note, trascrizioni e link ai documenti non raggiungono Google Contatti. Una modifica a questi dati non riscrive la scheda.
2. **Aggiornamenti mirati, senza import CSV.** Associare l'ID stabile del foglio all'identificatore della scheda Google. Aggiornare solo la scheda associata e solo i campi consentiti che sono cambiati. In caso di associazione mancante o ambigua, fermarsi anziché creare un duplicato.
3. **Conflitti visibili.** Confrontare lo stato della scheda con quello registrato all'ultima sincronizzazione e usare l'`etag` per intercettare modifiche concorrenti. Se la scheda è cambiata fuori dal foglio, segnalare il conflitto senza sovrascriverla. Non sincronizzare cancellazioni nel pilot.
4. **Automazione dopo la prova manuale.** Per il pilot: anteprima e conferma su una sola scheda già associata, poi verifica in Google Contatti e sull'iPhone. In seguito: coda di aggiornamenti con esito visibile nel foglio e deduplicazione. Le scritture via API non attivano `onEdit` di Apps Script, quindi entrambe le modalità di modifica devono alimentare la coda, oppure un processo pianificato deve rilevare le differenze.

Il pilot di sincronizzazione resta da impostare e avviare. Non richiede una migrazione della rubrica, un cambio dell'account predefinito o un aggiornamento in blocco. Nel repo pubblico restano solo schema e documentazione: niente contatti reali, dati del foglio o link ai documenti privati.

Riferimenti: [Google People API: gestione dei contatti](https://developers.google.com/people/v1/contacts), [Apps Script: limiti dei trigger installabili](https://developers.google.com/apps-script/guides/triggers/installable).

## Contributi

Relink è un progetto open source e questo repository è pubblico. Idee e integrazioni sono benvenute, da discutere prima di costruire.
