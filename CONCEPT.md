# relink

Un grafo dei tuoi contatti e delle relazioni tra di essi, che possiedi tu e a cui qualsiasi personal assistant può accedere in lettura e scrittura, previa autorizzazione. Una singola fonte di verità sul tuo network personale.

Stato: idea in esplorazione, nessuna implementazione. Questo repo contiene solo il concetto e una bozza di schema, da discutere.

## Il problema

Ogni assistant parte da zero su chi sono le persone nella tua vita e accumula quello che impara nella propria memoria. Se cambi assistant, ricominci. La conoscenza del tuo network dovrebbe stare con te, come già calendario, email e password (tramite connettori).

Il grafo serve anche se l'assistant parla solo con te. Quando gli assistant parlano tra loro (reti di fiducia tra assistant), lo stesso grafo diventa il posto dove vivono i permessi.

## Idea

- Un grafo di persone (nodi) e relazioni (archi), alimentato da email, chat, calendari e rubrica. Le relazioni collegano due contatti qualsiasi e sono bidirezionali, con inversa automatica (es. coniugi; genitore/figlio).
- Le persone continuano a usare Gmail, WhatsApp e gli altri strumenti. Relink contiene solo le informazioni che non possono vivere negli altri strumenti già connessi all'assistant.
- Ogni assistant autorizzato ha accesso CRUD completo (create, read, update e delete su persone, relazioni e permessi), così il grafo cresce sia con le conversazioni a giocatore singolo sia con quelle multiplayer.
- Permessi per contatto e per tema: cosa può sapere o condividere ciascuna persona, con chi, e con quali condizioni.
- Una richiesta di condivisione tra assistant è approvata dalla controparte o dal suo assistant.
- Lungo termine: il grafo come "digital twin", una directory che contiene ciò che di solito sta nel memory.md di un agente.

## Domanda aperta

Perché una persona dovrebbe gestire Relink invece di lasciare che il proprio assistant ricordi? Il differenziatore da dimostrare è il controllo di condivisione per contatto tra assistant diversi, non il fatto di essere un grafo.

## Documenti

- [docs/schema-bozza.md](docs/schema-bozza.md): bozza di schema nodi, archi e permessi.

## Storia

La spec V1 (PWA rubrica con backend CardDAV) è in [docs/v1-pwa-spec.md](docs/v1-pwa-spec.md). È un precedente, non la direzione attuale, e non è mai stata implementata.
