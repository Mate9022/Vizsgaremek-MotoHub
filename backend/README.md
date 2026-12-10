# MotoHub – Backend

## 1. A projekt bemutatása

A MotoHub egy motoros szervizkezelő rendszer, amelynek backend része REST API-n keresztül biztosítja az alkalmazás adatkezelési és üzleti logikáját.

A rendszer lehetővé teszi a felhasználók hitelesítését, az ügyfelek és motorkerékpárok kezelését, valamint a szervizmunkalapok nyilvántartását.

## 2. Felhasznált technológiák

- **Node.js:** JavaScript futtatókörnyezet.
- **Express.js:** REST API létrehozása és kezelése.
- **SQLite:** Relációs adatbázis.
- **better-sqlite3:** Kapcsolat az SQLite adatbázissal.
- **bcrypt:** Jelszavak biztonságos hash-elése.
- **jsonwebtoken:** JWT-alapú hitelesítés.
- **cors:** Kereszt-origin kérések kezelése.
- **dotenv:** Környezeti változók betöltése.
- **nodemon:** Fejlesztés közbeni automatikus újraindítás.

## 3. A projekt felépítése

- `controllers/` – HTTP kérések és válaszok kezelése.
- `database/` – Adatbázis-kapcsolat és inicializálás.
- `middleware/` – Hitelesítés és hibakezelés.
- `routes/` – API útvonalak.
- `services/` – Üzleti logika és adatbázis-műveletek.
- `utils/` – Közös segédfüggvények és validációk.
- `app.js` – Express alkalmazás konfigurációja.
- `server.js` – Backend szerver indítása.
- `.env` – Helyi környezeti változók.
- `.env.example` – Környezeti változók mintafájlja.

## 4. Telepítés

A backend mappában az alábbi parancsot kell futtatni:

```bash
npm install
```

Ez telepíti a projekt működéséhez szükséges csomagokat.

## 5. Környezeti változók beállítása

A `.env.example` fájlról másolatot kell készíteni `.env` néven.

A `.env` fájl tartalma:

```env
PORT=3000
JWT_SECRET=sajat_titkos_kulcs
JWT_EXPIRES_IN=1d
```

A `JWT_SECRET` értékét minden saját telepítésnél egyedi, erős titkos kulcsra kell cserélni.

A `.env` fájl nem kerülhet verziókezelésbe.

## 6. Adatbázis

A rendszer SQLite adatbázist használ.

Az adatbázis fájlja:

`database/motohub.db`

Az adatbázis négy fő táblából áll:

| Tábla | Leírás |
|---|---|
| `users` | Regisztrált felhasználók |
| `customers` | Ügyfelek adatai |
| `motorcycles` | Ügyfelek motorkerékpárjai |
| `work_orders` | Szervizmunkalapok |

Az adatbázis-kapcsolatot a `better-sqlite3` biztosítja. Az idegen kulcsok ellenőrzése engedélyezett.

## 7. A backend indítása

Fejlesztői módban:

```bash
npm run dev
```

Normál indítás:

```bash
npm start
```

Sikeres indítás esetén a backend a 3000-es porton érhető el.

`http://localhost:3000`

## 8. API végpontok

### Hitelesítés

| Metódus | Végpont | Leírás |
|---|---|---|
| POST | `/api/auth/register` | Regisztráció |
| POST | `/api/auth/login` | Bejelentkezés |
| GET | `/api/auth/me` | Bejelentkezett felhasználó lekérése |

### Ügyfelek

| Metódus | Végpont | Leírás |
|---|---|---|
| GET | `/api/customers` | Ügyfelek lekérése |
| GET | `/api/customers/:id` | Egy ügyfél lekérése |
| POST | `/api/customers` | Új ügyfél létrehozása |
| PUT | `/api/customers/:id` | Ügyfél módosítása |
| DELETE | `/api/customers/:id` | Ügyfél törlése |

### Motorkerékpárok

| Metódus | Végpont | Leírás |
|---|---|---|
| GET | `/api/motorcycles` | Motorok lekérése |
| GET | `/api/motorcycles/:id` | Egy motor lekérése |
| POST | `/api/motorcycles` | Új motor létrehozása |
| PUT | `/api/motorcycles/:id` | Motor módosítása |
| DELETE | `/api/motorcycles/:id` | Motor törlése |

### Munkalapok

| Metódus | Végpont | Leírás |
|---|---|---|
| GET | `/api/work-orders` | Munkalapok lekérése |
| GET | `/api/work-orders/stats` | Munkalap-statisztikák |
| GET | `/api/work-orders/:id` | Egy munkalap lekérése |
| POST | `/api/work-orders` | Új munkalap létrehozása |
| PUT | `/api/work-orders/:id` | Munkalap módosítása |
| DELETE | `/api/work-orders/:id` | Munkalap törlése |

## 9. Hitelesítés

A rendszer JWT-alapú hitelesítést használ.

A bejelentkezés során a backend tokent generál. A védett API-végpontok eléréséhez a tokent az Authorization fejlécben kell elküldeni:

`Authorization: Bearer TOKEN`

A token érvényességi idejét a `JWT_EXPIRES_IN` környezeti változó határozza meg.

## 10. Hibakezelés

A backend központi hibakezelő middleware-t használ.

A rendszer egységes JSON-válaszokat küld a hibákra, például:

- `400 Bad Request` – Hibás kérés.
- `401 Unauthorized` – Hiányzó vagy érvénytelen hitelesítés.
- `404 Not Found` – Nem található erőforrás vagy végpont.
- `409 Conflict` – Ütköző adat, például már létező e-mail-cím.
- `500 Internal Server Error` – Belső szerverhiba.