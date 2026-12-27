# Connecting the wishes

The letter sends each wish to `/api/wishes`, and the wishing wall reads them back from there, a page at a time.
Guests only see "Thank you" once the wish has really been stored. Until you connect one of the options below,
the published site tells them that it was not sent, and the wall stays empty.

On your own computer nothing needs setting up: `npm run dev` keeps wishes in `data/wishes.jsonl`, so you can try it at once.

## Option 1: Google Sheet (recommended)

1. Create a Google Sheet. Open **Extensions > Apps Script** and replace everything with:

```js
const SECRET = "choose-a-long-random-phrase";

function doPost(e) {
  try {
    const r = JSON.parse(e.postData.contents);
    if (r.secret !== SECRET) return reply({ ok: false });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (r.action === "list") {
      const rows = sheet.getDataRange().getValues().slice(1).filter((x) => x[1] !== "" && x[2] !== "" && x[4] === "");
      return reply({ ok: true, wishes: rows.map((x) => ({ at: x[0], name: String(x[1]), text: String(x[2]), flower: x[3], id: String(x[5]) })) });
    }
    if (r.action === "save") return save(sheet, r);
    return reply({ ok: false });
  } catch (err) {
    return reply({ ok: false });
  }
}

function save(sheet, r) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (sheet.getLastRow() === 0) sheet.appendRow(["Received", "Name", "Wish", "Flower", "Hide", "Id"]);
    const known = sheet.getDataRange().getValues().some((x) => x[5] === r.id); // a second try is not kept twice
    // Stops text such as "=..." being read as a formula
    const safe = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v);
    if (!known) sheet.appendRow([new Date(r.at), safe(r.name), safe(r.text), r.flower, "", r.id]);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

const reply = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
```

2. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Copy the web app URL.
3. Copy `.env.example` to `.env.local` and fill in `WISHES_WEBHOOK_URL` and `WISHES_WEBHOOK_SECRET` (the same phrase as in the script).
4. Restart the site and send yourself a test wish. On your host, add the same two variables in its settings.

If you edit the script later, publish it with **Deploy > Manage deployments > Edit > New version**.

### Taking a wish off the wall

The wall is public. To hide a wish, type anything in its **Hide** column (for example `yes`). Clear the cell to show it again.
You can also correct a name or a typing mistake in the sheet. The wall follows within about half a minute.

## Option 2: Save to a file

Set `WISHES_STORAGE=file` in `.env.local`. Wishes are added to `data/wishes.jsonl`, one per line; add `"hidden":true` to a line to hide it.
Use this on a server you run yourself. Hosts such as Vercel do not keep files.

## Option 3: Database or your own API

Any address that accepts these two JSON POSTs works as `WISHES_WEBHOOK_URL`. Both carry `secret`.

- `{ action: "save", id, name, text, flower, at }` answers `{ "ok": true }`. The same `id` may arrive twice and must be kept once.
- `{ action: "list" }` answers `{ "ok": true, "wishes": [{ id, name, text, flower, at }] }`, without the hidden ones.

## Good to know

- Wishes may be up to 500 characters (`wishes.maxLength` in `src/config/wedding.ts`). Web links are refused, because they are what spam is made of.
- There is a hidden spam trap field, and one address can send at most 40 wishes in ten minutes (a whole wedding may share one Wi-Fi).
- How many wishes a page shows is set in the same place: `perPage` and `perPageOnPhones`.
- `data/` is ignored by git.
