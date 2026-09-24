# Relink V1 — Istruzioni di deploy

Obiettivo: frontend statico HTTPS + backend CardDAV (Radicale) dietro HTTPS.
I segnaposto `TUO-DOMINIO`, `TUO-UTENTE`, `TUA-PASSWORD` vanno sostituiti.

## 1. Frontend (questa PWA)

La V1 è solo file statici: nessun build, nessun `npm install`.

### Opzione A — Vercel / Netlify / simili

1. Collega il repository (branch `v1` o `main`).
2. Root del progetto = cartella con `index.html`.
3. Nessun comando di build. Publish directory = `.`
4. Dopo il deploy, verifica:
   - `https://TUO-DOMINIO/` → lista contatti
   - `https://TUO-DOMINIO/setup/` → pagina CardDAV
   - `https://TUO-DOMINIO/manifest.json`
   - `https://TUO-DOMINIO/sw.js`

### Opzione B — GitHub Pages

```bash
# dal branch con i file della PWA
# Settings → Pages → Deploy from branch → / (root)
```

Assicurati che `setup/index.html` esista così `/setup` e `/setup/` risolvono.

### Opzione C — qualsiasi host statico

Copia tutti i file (`index.html`, `styles.css`, `app.js`, `manifest.json`, `sw.js`,
`contacts.vcf`, `icons/`, `setup/`) sulla document root HTTPS.

### Sorgente contatti

Di default l’app legge `./contacts.vcf` (bundled). Per puntare a un URL remoto
(vCard esportato o proxy CardDAV), modifica **una sola riga** in `app.js`:

```js
const CONTACTS_URL = './contacts.vcf';
// es. const CONTACTS_URL = 'https://TUO-DOMINIO/contacts.vcf';
```

Nella V1 non c’è autenticazione CardDAV lato PWA.

---

## 2. Radicale via Docker (backend CardDAV)

Su un VPS (es. Hetzner CX22):

```bash
# Crea directory dati e config
sudo mkdir -p /opt/radicale/data /opt/radicale/config
```

File `/opt/radicale/config/config`:

```ini
[server]
hosts = 0.0.0.0:5232

[auth]
type = htpasswd
htpasswd_filename = /config/users
htpasswd_encryption = plain

[storage]
filesystem_folder = /data/collections
```

Crea utente (password in chiaro solo per demo; in produzione usa bcrypt):

```bash
echo "TUO-UTENTE:TUA-PASSWORD" | sudo tee /opt/radicale/config/users
```

Avvia il container:

```bash
docker run -d --name radicale --restart unless-stopped \
  -v /opt/radicale/data:/data \
  -v /opt/radicale/config:/config:ro \
  -p 127.0.0.1:5232:5232 \
  tomsquest/docker-radicale
```

Popola 2–3 contatti di esempio (copia il file del repo):

```bash
# collection addressbook per l'utente
sudo mkdir -p /opt/radicale/data/collections/collection-root/TUO-UTENTE/contacts
sudo cp contacts.vcf /opt/radicale/data/collections/collection-root/TUO-UTENTE/contacts/
# oppure importa le vCard una per una come .vcf separati nella collection
```

URL CardDAV tipico da mettere in `/setup`:

```
https://TUO-DOMINIO/radicale/TUO-UTENTE/
```

(o il path che espone il reverse proxy).

---

## 3. HTTPS con Caddy (reverse proxy)

Installa Caddy sul VPS e usa un Caddyfile come questo:

```
TUO-DOMINIO {
    # Frontend statico (se hosti FE sullo stesso VPS)
    root * /var/www/relink
    file_server

    # CardDAV → Radicale in locale
    handle_path /radicale/* {
        reverse_proxy 127.0.0.1:5232
    }
}
```

Caddy ottiene automaticamente il certificato Let's Encrypt.

Se il frontend è su Vercel/Netlify, sul VPS basta il proxy CardDAV:

```
carddav.TUO-DOMINIO {
    reverse_proxy 127.0.0.1:5232
}
```

Poi aggiorna i segnaposto nella pagina `/setup` (e, se serve, `CONTACTS_URL` in `app.js`).

---

## 4. Checklist post-deploy

- [ ] `https://…/` mostra 3 contatti ordinati per nome
- [ ] La ricerca filtra mentre digiti
- [ ] Chiama / Email / WhatsApp hanno `tel:`, `mailto:`, `https://wa.me/<solo cifre>`
- [ ] `/setup` mostra URL, username, password (segnaposto) con pulsanti Copia
- [ ] `manifest.json` e `sw.js` sono raggiungibili (PWA installabile)
- [ ] Radicale risponde dietro HTTPS (se hai configurato il backend)

---

*Relink V1 — deploy minimale, un pomeriggio.*
