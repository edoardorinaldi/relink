# Relink

Un grafo dei tuoi contatti e delle relazioni tra di essi, che possiedi tu e a cui i personal assistant accedono in lettura e scrittura, previa autorizzazione. Una singola fonte di verità sul tuo network personale, con permessi di condivisione per contatto e per tema.

Stato: idea in esplorazione, con una direzione per la v1. Il grafo e la sincronizzazione non sono ancora implementati.

## Dove leggere

- [CONCEPT.md](CONCEPT.md): il problema, l'idea e la domanda aperta.
- [docs/schema-bozza.md](docs/schema-bozza.md): bozza di schema per persone, relazioni bidirezionali tra contatti, permessi e accesso CRUD degli assistant.
- [docs/v1-pwa-spec.md](docs/v1-pwa-spec.md): la prima spec del progetto (24 set 2026), una PWA rubrica con backend CardDAV. Resta come precedente. Non è la direzione attuale e non è mai stata implementata.

## In breve

- Ogni assistant oggi parte da zero sul tuo network e tiene ciò che impara nella propria memoria. Relink sposta quella conoscenza fuori dall'assistant, sotto il tuo controllo.
- Le persone continuano a usare Gmail, WhatsApp e gli altri strumenti. Relink tiene solo ciò che non può vivere negli strumenti già connessi.
- Ogni contatto ha permessi per tema. Le richieste di condivisione tra assistant passano dall'approvazione della controparte.
- Due requisiti già fissati: CRUD completo per gli assistant autorizzati (persone, relazioni e permessi, con delete) e relazioni bidirezionali tra contatti qualsiasi, con inversa automatica per le relazioni reciproche (vedi direzione della v1).

## Direzione della v1: Google Sheets e rubrica iPhone

### Decisioni di prodotto

- **Google Sheets è la fonte unica del network personale.** L'utente e gli assistant autorizzati leggono e aggiornano il foglio. Il foglio è il punto di partenza per ragionare sul network, per esempio per trovare chi può fare una presentazione e ricostruire il contesto di una relazione.
- **Il modello è un multigrafo orientato.** I nodi sono le persone. Gli archi collegano due contatti qualsiasi e hanno una direzione; tra gli stessi nodi possono esistere più archi. Nodi e archi possono rimandare a Google Docs privati con note o trascrizioni delle interazioni.
- **Google Contatti è una proiezione operativa del foglio.** Dopo una modifica ai campi autorizzati, la sincronizzazione aggiorna la scheda interessata in Google Contatti, da cui la rubrica iPhone legge i dati per chiamare e scrivere. Il flusso è `Google Sheets → Google Contatti → iPhone`. Né l'utente né l'assistant modificano direttamente le schede gestite in Google Contatti o dall'iPhone.
- Il CRUD completo per gli assistant autorizzati e i permessi di condivisione per contatto e per tema restano requisiti del progetto. La prima prova di sincronizzazione non li implementa tutti.

### Primo passo dopo la documentazione

Esportare la rubrica esistente da Google Contatti e importarla una sola volta in un Google Sheet privato. Questo passaggio inizializza il foglio (`Google Contatti → Google Sheets`) e non scrive nulla in rubrica. Finita l'importazione, le modifiche alle schede gestite partono dal foglio; non si mantiene una sincronizzazione inversa. L'esportazione e l'importazione non sono ancora state eseguite.

### Schema proposto per il foglio

| Tab | Dati |
| --- | --- |
| `Persone` | Un ID stabile per persona, indipendente da nome, email e numero; campi della scheda e riferimento alle interazioni o alle note. |
| `Relazioni` | Un ID per arco, ID di origine e destinazione, tipo e riferimento alle interazioni o alle note. |
| `Interazioni` | Un ID per incontro, chiamata o scambio, con data, partecipanti, collegamenti facoltativi agli archi e link a Google Docs privati. Un'interazione con più persone si registra una volta sola. |

La direzione è una proprietà dell'arco. L'inversa automatica si applica alla singola relazione reciproca, senza impedire altri archi tra le stesse persone. Per la v1, il multigrafo supera il vincolo della [bozza precedente](docs/schema-bozza.md#relazioni-bidirezionali) che escludeva archi indipendenti per la stessa coppia; resta da definire come rappresentare l'inversa.

### Sincronizzazione proposta

1. **Lista esplicita di campi autorizzati.** Candidati iniziali: nome, telefono, email e azienda. Relazioni, permessi, note, trascrizioni e link ai documenti non raggiungono Google Contatti. Una modifica a questi dati non riscrive la scheda.
2. **Aggiornamenti mirati, senza import CSV.** Associare l'ID stabile del foglio all'identificatore della scheda Google. Aggiornare solo la scheda associata e solo i campi consentiti che sono cambiati. In caso di associazione mancante o ambigua, fermarsi anziché creare un duplicato.
3. **Conflitti visibili.** Confrontare lo stato della scheda con quello registrato all'ultima sincronizzazione e usare l'`etag` per intercettare modifiche concorrenti. Se la scheda è cambiata fuori dal foglio, segnalare il conflitto senza sovrascriverla. Non sincronizzare cancellazioni nel pilot.
4. **Automazione dopo la prova manuale.** Per il pilot: anteprima e conferma su una sola scheda già associata, poi verifica in Google Contatti e sull'iPhone. In seguito: coda di aggiornamenti con esito visibile nel foglio e deduplicazione. Le scritture via API non attivano `onEdit` di Apps Script, quindi entrambe le modalità di modifica devono alimentare la coda, oppure un processo pianificato deve rilevare le differenze.

Dopo l'importazione iniziale, il pilot resta da impostare e avviare. Non richiede una migrazione della rubrica, un cambio dell'account predefinito o un aggiornamento in blocco. Nel repo pubblico restano solo schema e documentazione: niente contatti reali, dati del foglio o link ai documenti privati.

Riferimenti: [Google People API: gestione dei contatti](https://developers.google.com/people/v1/contacts), [Apps Script: limiti dei trigger installabili](https://developers.google.com/apps-script/guides/triggers/installable).

## Contributi

Relink è un progetto open source e questo repository è pubblico. Idee e integrazioni sono benvenute, da discutere prima di costruire.
