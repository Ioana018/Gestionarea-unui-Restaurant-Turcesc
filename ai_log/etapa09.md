#### `ai-log/etapa-09.md`
```markdown
# Jurnal AI – Etapa 9: Backend propriu (Node.js și Express)

## Ce s-a realizat
- Am creat proiectul backend în `backend/` folosind Node.js și Express (`"type": "module"`).
- Am separat configurarea aplicației (`src/app.js`) de pornirea serverului (`src/server.js`) și am adăugat ruta `/health`.
- Am implementat toate cele 5 rute REST pentru resursa `/comenzi` (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`) în `src/routes/comenzi.js`, cu datele stocate temporar în memorie.
- Am adăugat validare pe server în `src/validation.js` (`valideazaComanda` cu listă albă de câmpuri și verificarea valorilor permise pentru `zona`: `grill`, `cuptor`, `desert`, plus `parseId`).
- Am configurat middleware-urile `cors` (pentru `http://localhost:5173`), `express.json()`, ruta de `404` și tratarea centralizată a erorilor.
- Am actualizat `frontend/src/api.js` pentru a citi mesajul `{ error }` returnat de API la coduri de eroare și am eliminat complet `json-server` și `frontend/db.json`.

## Probleme întâmpinate și rezolvări
- La eliminarea scriptului `api` din `frontend/package.json` a rămas o virgulă în plus după ultimul script, generând eroare `EJSONPARSE` la `npm install`; s-a rezolvat prin eliminarea virgulei suplimentare.
- A fost necesară oprirea instanței vechi de `json-server` care ocupa portul `3001` înainte de pornirea serverului Express.