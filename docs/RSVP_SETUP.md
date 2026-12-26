# Connecting the RSVP form

The form checks each reply and sends it to `/api/rsvp`. Guests only see "Thank you" once the
reply has really been stored. Until you connect one of the options below, they are told that it was not sent.

## Option 1: Google Sheet (recommended)

1. Create a Google Sheet. Open **Extensions > Apps Script** and replace everything with:

```js
const SECRET = "choose-a-long-random-phrase";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const r = JSON.parse(e.postData.contents);
    if (r.secret !== SECRET) return reply({ ok: false });
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(["Received", "Name", "Attending", "Guests", "Phone", "Message"]);
    // Stops text such as "+91..." or "=..." being read as a formula
    const safe = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v);
    sheet.appendRow([new Date(r.submittedAt), safe(r.name), r.attending, r.guests, safe(r.phone), safe(r.message)]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
const reply = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
```

2. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Copy the web app URL.
3. Copy `.env.example` to `.env.local` and fill in `RSVP_WEBHOOK_URL` and `RSVP_WEBHOOK_SECRET` (the same phrase as in the script).
4. Restart the site and send yourself a test RSVP. On your host, add the same two variables in its settings.

If you edit the script later, publish it with **Deploy > Manage deployments > Edit > New version**.

## Option 2: Save to a file

Set `RSVP_STORAGE=file` in `.env.local`. Replies are added to `data/rsvps.jsonl`, one per line.
Use this for testing, or on a server you run yourself. Hosts such as Vercel do not keep files.

## Option 3: Database or email service

Any address that accepts a JSON POST and answers `{ "ok": true }` works as `RSVP_WEBHOOK_URL`
(Zapier-style tools, your own API). It receives:
`name, attending ("yes" | "no"), guests, phone, message, submittedAt, secret`.

## Good to know

- There is a hidden spam trap field but no rate limit. If the link becomes very public, add your host's rate limiting.
- Phone numbers are personal data. Keep the sheet private. `data/` is ignored by git.
