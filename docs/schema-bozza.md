# Schema (bozza)

Bozza da rivedere, scritta per discutere l'integrazione. Niente di definitivo.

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
    "from": "p_owner",
    "to": "p_01",
    "kind": "friend | colleague | family | client | other",
    "notes": "testo libero",
    "since": "2020-01"
  }
}
```

## Permessi per contatto e per tema

```json
{
  "permission": {
    "subject": "p_01",
    "topic": "calendar | contact-details | location | work | personal",
    "audience": "assistant:instinct | any-authorized",
    "access": "none | ask | share",
    "requires_counterpart_approval": true
  }
}
```

Regole:
- Default `ask`: nessuna condivisione senza approvazione.
- Ogni richiesta tra assistant cita `subject`, `topic` e chi chiede.
- Le scritture sul grafo registrano chi le ha fatte (`updated_by`) e da quale fonte.

## Accesso degli assistant

- Autorizzazione per assistant, in lettura o in lettura e scrittura.
- Interfaccia ipotizzata: API REST o MCP con le operazioni `get_person`, `search`, `upsert_person`, `upsert_relationship`, `get_permissions`, `request_share`.
- Hosting: da decidere (locale, self-hosted o servizio).
