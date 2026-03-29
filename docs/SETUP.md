# UNILUK — Configuration et démarrage

## Connexion base de données : que fait le projet ?

Le code applique déjà les **bonnes pratiques** côté Node : pour toute URI **`mongodb+srv://`**, les résolveurs DNS du processus Node sont fixés à **8.8.8.8** et **1.1.1.1** (sauf si `MONGODB_USE_SYSTEM_DNS_ONLY=true`), ce qui contourne souvent **`querySrv ECONNREFUSED`** quand le DNS Windows refuse les requêtes SRV. En complément : priorité **IPv4**, délai **20 s**, **`/api/health/db`**, **`npm run diagnose:mongo-srv`**.

Si malgré tout la connexion échoue (pare-feu bloquant le DNS externe, entreprise stricte), utilisez **`MONGODB_USE_SYSTEM_DNS_ONLY=true`** et une URI **`mongodb://`** standard depuis Atlas, ou corrigez le réseau (voir **§7**).

## 1. Variables d’environnement (`.env.local`)

À la racine du projet, créez **`.env.local`** (non versionné) à partir de **`.env.example`**.

| Variable | Rôle |
|----------|------|
| `MONGODB_URI` | Chaîne MongoDB Atlas ou MongoDB local, **avec le nom de la base** (ex. `/uniluk?retryWrites=true&w=majority`). |
| `NEXTAUTH_URL` | URL du site : `http://localhost:3000` en dev ; `https://votre-domaine.com` en prod. |
| `NEXTAUTH_SECRET` | Secret pour signer les JWT / cookies. Générez-en un : `openssl rand -base64 32` (ou équivalent). |

Sans ces trois variables, la vitrine peut s’afficher mais **pas** l’authentification ni les données MongoDB.

### MongoDB Atlas

1. Créez un cluster et un utilisateur base de données.
2. Autorisez l’IP (`0.0.0.0/0` pour tester, puis restreignez en prod).
3. Copiez la chaîne **Drivers → Node.js** et remplacez `<password>`.
4. Ajoutez le nom de la base dans l’URI, par ex. `...mongodb.net/uniluk?retryWrites=true&w=majority`.

### Vérifier la connexion

- Démarrez l’app : `npm run dev`
- Ouvrez : `http://localhost:3000/api/health/db`  
  Réponse attendue : `{ "ok": true, ... }`

## 2. Initialiser les données (premier admin)

```bash
npm run seed
```

Cela crée notamment domaines, filières, une catégorie et un compte **admin** :

- **Email :** `admin@uniluk.local`
- **Mot de passe :** `Admin123!`

**À faire tout de suite :** connectez-vous en admin, créez un vrai compte admin avec votre email, puis supprimez ou désactivez ce compte de démo.

> **Sécurité :** si un mot de passe a été partagé en clair (chat, ticket), **changez-le** dans Atlas et mettez à jour `MONGODB_URI`.

## 3. Flux d’utilisation

### Connexion

1. Aller sur **`/login`**
2. Saisir email + mot de passe (comptes créés par un **admin** dans le dashboard).

Il n’y a **pas** d’auto-inscription publique : les comptes sont gérés par l’administration.

### Création des utilisateurs (admin)

1. Se connecter avec un compte **admin**
2. **`/dashboard/utilisateurs`** → *Nouvel utilisateur*
3. Renseigner nom, email, mot de passe, rôle :
   - **Admin** : accès total, gestion des utilisateurs, domaines, filières, catégories
   - **Secrétaire** : cocher les **domaines** gérés ; peut publier horaires et communications dans le périmètre des filières de ces domaines
   - **Étudiant** : choisir une **filière** ; consultation + possibilité de publications scientifiques selon les règles du dashboard

### Affectations

- **Secrétaire ↔ domaines** : cases à cocher « Domaines » sur la fiche utilisateur.
- **Étudiant ↔ filière** : liste déroulante « Filière ».
- **Filières / domaines** : **`/dashboard/structure`** (admin).

### Rôles (rappel)

| Rôle | Accès principal |
|------|------------------|
| Admin | Tout + CRUD utilisateurs, structure, catégories |
| Secrétaire | Horaires & communications dans ses domaines |
| Étudiant | Consultation ; publications scientifiques (dashboard publications) |

## 4. Commandes utiles

| Commande | Action |
|----------|--------|
| `npm run dev` | Développement |
| `npm run build` | Build production |
| `npm run seed` | Données minimales + admin de démo |
| `npm run lint` | Lint |

## 5. Warnings NextAuth / MongoDB

- **`NO_SECRET` / NextAuth** : définissez `NEXTAUTH_SECRET` dans `.env.local`.
- **`NEXTAUTH_URL`** : doit correspondre à l’URL réelle (dev/prod).
- **`MONGODB_URI`** : obligatoire pour login, seed, API et dashboard données.

Après correction du `.env.local`, redémarrez `npm run dev` (ou refaites un `npm run build`).

## 6. Dépannage (timeout / connexion refusée)

- **Atlas → Network Access** : autorisez votre IP (ou `0.0.0.0/0` le temps des tests, puis restreignez).
- Vérifiez utilisateur / mot de passe dans l’URI (caractères spéciaux → [encoder en URL](https://www.mongodb.com/docs/manual/reference/connection-string/)).
- Testez depuis votre machine : `npm run seed` ou `GET http://localhost:3000/api/health/db` avec `npm run dev` lancé.

## 7. Erreur `querySrv ECONNREFUSED` (mongodb+srv)

L’explorateur [MongoDB Atlas](https://cloud.mongodb.com/) fonctionne dans le **navigateur** ; votre app Node utilise une **requête DNS SRV** (`_mongodb._tcp.cluster…`). Si le DNS de votre PC / box / entreprise **refuse ou bloque** cette requête, vous obtenez `querySrv ECONNREFUSED` même avec un mot de passe correct.

### A. Vérifier le DNS SRV (même test que Node)

```bash
npm run diagnose:mongo-srv
```

Si cette commande échoue, le problème est **réseau/DNS**, pas le code ni Atlas.

### B. Correctifs rapides (Windows)

1. **DNS publics** : Paramètres réseau → IPv4 → DNS préféré `1.1.1.1`, autre `8.8.8.8`.
2. **Vider le cache DNS** : `ipconfig /flushdns` (invite en administrateur si besoin).
3. **Désactiver** VPN, Pi-hole, AdGuard, « DNS sécurisé » navigateur, ou pare-feu qui filtre le DNS.
4. **Autre réseau** : partage 4G pour confirmer que c’est bien le réseau actuel.

Le projet force déjà **IPv4 en premier** pour les résolutions DNS Node (`lib/mongodb.ts`), ce qui corrige certains cas Windows.

### C. Contournement fiable : URI **sans** `mongodb+srv`

Si le SRV reste bloqué, utilisez la chaîne **standard** `mongodb://` (hôtes + ports explicites, TLS), fournie par Atlas :

1. Atlas → votre cluster → **Connect** → **Drivers** (ou **Compass**).
2. Cherchez une option du type **« Standard connection string »** ou décochez **« SRV connection string »** si proposé.
3. La chaîne ressemble à :  
   `mongodb://USER:PASS@host1:27017,host2:27017,host3:27017/uniluk?tls=true&replicaSet=...&authSource=admin`

Collez-la telle quelle dans **`MONGODB_URI`** dans `.env.local` (guillemets si `&` dans l’URL).

Référence MongoDB : [chaînes de connexion](https://www.mongodb.com/docs/manual/reference/connection-string/) et [dépannage Atlas](https://www.mongodb.com/docs/atlas/troubleshoot-connection/).

### D. Lancer Next avec ordre DNS IPv4 (optionnel)

PowerShell :

```powershell
$env:NODE_OPTIONS="--dns-result-order=ipv4first"; npm run dev
```
