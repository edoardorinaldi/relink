# Relink

Un grafo dei tuoi contatti e delle relazioni tra di essi, che possiedi tu e a cui i personal assistant accedono in lettura e scrittura, previa autorizzazione. Una singola fonte di verità sul tuo network personale, con permessi di condivisione per contatto e per tema.

Stato: idea in esplorazione. Non c'è ancora un'implementazione del grafo.

## Dove leggere

- [CONCEPT.md](CONCEPT.md): il problema, l'idea e la domanda aperta.
- [docs/schema-bozza.md](docs/schema-bozza.md): bozza di schema per persone, relazioni bidirezionali tra contatti, permessi e accesso CRUD degli assistant.
- [docs/v1-pwa-spec.md](docs/v1-pwa-spec.md): la prima spec del progetto (24 set 2026), una PWA rubrica con backend CardDAV. Resta come precedente. Non è la direzione attuale e non è mai stata implementata.

## In breve

- Ogni assistant oggi parte da zero sul tuo network e tiene ciò che impara nella propria memoria. Relink sposta quella conoscenza fuori dall'assistant, sotto il tuo controllo.
- Le persone continuano a usare Gmail, WhatsApp e gli altri strumenti. Relink tiene solo ciò che non può vivere negli strumenti già connessi.
- Ogni contatto ha permessi per tema. Le richieste di condivisione tra assistant passano dall'approvazione della controparte.
- Due requisiti già fissati: CRUD completo per gli assistant autorizzati (persone, relazioni e permessi, con delete) e relazioni bidirezionali tra contatti qualsiasi, con inversa automatica.

## Contributi

Relink è un progetto open source e questo repository è pubblico. Idee e integrazioni sono benvenute, da discutere prima di costruire.
