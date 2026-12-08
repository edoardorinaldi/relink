# Schema (bozza)

Bozza da rivedere, scritta per discutere l'integrazione. Niente di definitivo.

Aggiornamento 8 dic 2026: due requisiti entrano nel progetto.

1. CRUD completo dagli assistant autorizzati (es. Instinct): create, read, update e delete su persone, relazioni e permessi.
2. Relazioni bidirezionali tra contatti qualsiasi, non solo owner-contatto, con inversa e reciprocità automatiche.

## Entità

```json
{
  "person": {
    "id": "p_01",
    "names": ["Mario Rossi"],
    "handles": [{"type": "phone", "value": "+39..."}, {"type": "email", "value": "..."}],
    "attributes": {"employer": "Esempio S.p.A.", "city": "..."},
    "sources": ["google-contacts", "whatsapp"],
    "updated_at": "2026-12-07T23:00:00Z",
    "updated_by": "assistant:instinct"
  },
  "relationship": {
    "id": "r_01",
    "from": "p_01",
    "to": "p_02",
    "kind": "friend | colleague | family | spouse | parent_of | child_of | client | other",
    "symmetric": true,
    "inverse_kind": null,
    "notes": "testo libero",
    "since": "2020-01",
    "updated_by": "assistant:instinct"
  }
}
```

## Relazioni bidirezionali

- `from` e `to` sono due persone qualsiasi del grafo. La relazione owner-contatto è solo il caso in cui uno dei due è `p_owner`, non un vincolo dello schema.
- Relazione simmetrica (`symmetric: true`, es. amici, colleghi, coniugi): vale in entrambe le direzioni; chi legge da `from` o da `to` vede lo stesso arco.
- Relazione asimmetrica (es. genitore/figlio): `inverse_kind` dichiara il tipo inverso (`parent_of` ↔ `child_of`).
- Create, update e delete mantengono automaticamente l'inversa (reciprocità): una sola scrittura aggiorna entrambi i lati e non esistono mai due archi indipendenti per la stessa coppia.

## Permessi per contatto e per tema

```json
{
  "permission": {
    "subject": "p_01",
    "topic": "calendar | contact-details | location | work | personal",
    "audience": "assistant:instinct | any-authorized",
    "access": "none | ask | share",
    "requires_counterpart_approval": true,
    "updated_by": "assistant:instinct"
  }
}
```

Regole:
- Default `ask`: nessuna condivisione senza approvazione.
- Ogni richiesta tra assistant cita `subject`, `topic` e chi chiede.
- Le scritture sul grafo registrano chi le ha fatte (`updated_by`) e da quale fonte.

## Accesso degli assistant

- Autorizzazione per assistant: sola lettura oppure lettura e scrittura. Create, update e delete richiedono lo scope di scrittura.
- Interfaccia ipotizzata: API REST o MCP, con CRUD completo.
  - Persone: `get_person`, `search_people`, `create_person`, `update_person`, `delete_person`.
  - Relazioni: `list_relationships`, `create_relationship`, `update_relationship`, `delete_relationship`. Create, update e delete mantengono l'inversa automaticamente.
  - Permessi: `get_permissions`, `set_permission` (create e update), `delete_permission`.
  - Condivisione: `request_share`.
- Le delete sono soft delete: l'elemento resta in un log di audit con autore e timestamp.
- Hosting: da decidere (locale, self-hosted o servizio).
