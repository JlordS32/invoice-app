# Configuration

Invoice App works without any configuration. To change something, copy `.env.example` to `.env` in the folder you start it from, fill in what you need and restart. An empty value means the default. On macOS and Linux, run `chmod 600 .env` so that only you can read the passwords in it. Values already set in the system win over the file.

Business details, bank details, invoice numbers, tax, email texts and the invoice design are not here. They are in Settings, inside the app.

## Variables

| Name | Default | What it does |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | The address to listen on. The default means only this computer can open the app. |
| `PORT` | `8787` | The port to listen on. |
| `DATABASE_URL` | `./data/invoice-app.db` | The database file, relative to the folder you start from. |
| `APP_PASSWORD` | none | The password to open the app. At least 8 characters. |
| `ALLOWED_HOSTS` | none | Extra names the app may be opened under, with commas between them. Needs `APP_PASSWORD`. |
| `TRUST_PROXY` | `loopback` | The addresses of reverse proxies to trust, with commas between them. |
| `SMTP_URL` | none | The mail server, with user name and password. |
| `MAIL_FROM` | none | The sender, such as `Park Studio <hello@example.com>`. |
| `CHROME_PATH` | found automatically | The browser that makes PDFs. |
| `WEB_ORIGIN` | the app itself | Where the PDF maker opens the print page. During development it is `http://localhost:5173`. |
| `NODE_ENV` | set automatically | Changes only the style of the request log. |

A wrong value stops the app at start with a message that says what to fix.

## Email

Set both `SMTP_URL` and `MAIL_FROM`, restart, then send a test from Settings.

The address has the form `smtps://user:password@host:465` or `smtp://user:password@host:587`. Characters such as `@`, `:`, `/`, `#`, `%` and spaces in the user name or password must be encoded: `@` becomes `%40`. A Gmail user name is a full address, so it always needs `%40`.

| Provider | `SMTP_URL` |
| --- | --- |
| Gmail | `smtps://you%40gmail.com:apppassword@smtp.gmail.com:465` |
| iCloud | `smtp://you%40icloud.com:apppassword@smtp.mail.me.com:587` |
| Fastmail | `smtps://you%40fastmail.com:apppassword@smtp.fastmail.com:465` |
| Your own domain | Ask your mail host for the SMTP server, port, user name and password. |

Gmail does not accept your normal password:

1. Turn on 2-Step Verification for your Google account.
2. Open https://myaccount.google.com/apppasswords and make an app password called Invoice App.
3. Use its 16 letters, without the spaces, as the password.
4. Set `MAIL_FROM` to the same Gmail address.

iCloud and Fastmail also need an app password from their account pages. Some Microsoft accounts no longer accept passwords for SMTP. Use another provider for those.

On port 587 the app insists on an encrypted connection before it sends the password. Add `?ignoreTLS=true` only for a mail server on your own network that has no encryption.

The password stays in `.env`. The app never shows it, never writes it to the log and never puts it in a backup.

Reminders are off until you turn them on in Settings. They only go out for invoices you emailed from the app or marked as sent. The days count from the due date, or from the day you last sent the invoice if that is later. They run when the app starts and then every hour, between 8 am and 8 pm in the business time zone, so the app has to be running. Each invoice gets at most one reminder for each reminder day. After a long break it gets one, not several. The first time you turn them on, every invoice already past a reminder day gets one. If one fails, the app tries again the next day, unless the connection was lost and the reminder may have arrived.

If the mail server refuses the client's address, the email counts as failed. If it refuses only a copy, the invoice still counts as sent and the activity shows who did not get it.

When you stop the app while an email is on its way, it finishes that email first.

## Password and other computers

With the default `HOST` only this computer can reach the app, so a password is optional. Without one, any user or program on this computer can open it. Set a password if you share the computer.

To open it from your phone or another computer:

```
HOST=0.0.0.0
APP_PASSWORD=a long password only you know
ALLOWED_HOSTS=192.168.1.20
```

`ALLOWED_HOSTS` holds the address you type in the browser, without `http://` and without the port. The app refuses to start on an open address, or with a name in `ALLOWED_HOSTS`, without a password.

You stay signed in for 30 days, also after a restart. Changing `APP_PASSWORD` signs everyone out. After 10 wrong passwords from one address, that address waits 15 minutes. For IPv6 the whole /64 network counts as one address. After 100 tries from everywhere within 15 minutes, sign-ins go one at a time, two seconds apart, with at most ten waiting. Others are asked to try again in a moment. This does not hold up the computer the app runs on, or an address that signed in since the app started. During a long attack from many addresses, a new device may need several tries.

Traffic on `http://` is not encrypted. Outside your own network, use a reverse proxy with HTTPS.

## Reverse proxy

Keep `HOST=127.0.0.1` when the proxy is on the same computer. **Always set `APP_PASSWORD`**. Without it, the app refuses requests with `Forwarded`, `X-Forwarded-`, `X-Real-IP`, `X-Client-IP`, `CF-Connecting-IP`, `True-Client-IP` or `Via` headers. A proxy that sends none of those headers cannot be noticed.

```
APP_PASSWORD=a long password only you know
ALLOWED_HOSTS=invoices.example.com
```

An example for Caddy, which sets up HTTPS and the headers itself:

```
invoices.example.com {
	reverse_proxy 127.0.0.1:8787
}
```

An example for nginx:

```
location / {
	proxy_pass http://127.0.0.1:8787;
	proxy_set_header Host $host;
	proxy_set_header X-Forwarded-Proto $scheme;
	proxy_set_header X-Forwarded-For $remote_addr;
	client_max_body_size 100m;
	proxy_read_timeout 120s;
}
```

`X-Forwarded-Proto` lets the app mark its cookie as HTTPS only. If the proxy runs on another computer, set `TRUST_PROXY` to its address.

## PDF

The app uses a browser you already have: Chrome, Edge or Chromium. If it is in an unusual place, set `CHROME_PATH` to the program itself. On Linux, run the app as a normal user, because Chrome does not start as root.

The browser gets only the system settings it needs, such as `PATH` and the home folder. If your browser needs another variable on macOS or Linux, point `CHROME_PATH` at a small script that sets it.

## Backups

- The app makes one copy each day it runs, in the `backups` folder next to the database, and keeps the last 14. An empty workspace is not copied.
- It also keeps a copy before it upgrades an old database and before each restore. It keeps the last 14 of each.
- Settings has a button to download a copy and a button to restore one. A restore needs no restart and takes a file of at most 100 MB. You can go back with the `before-restore` copy.
- Close other programs that have the database open before a restore. Otherwise it is refused.
- Invoice numbers used before a restore are not used again.
- A copy gets its name only when it is finished. Empty or cut off files do not count, and the app makes a new one.
- The app creates its folders so that only your own user account can open them. If you point `DATABASE_URL` at a folder that already exists, the app does not change who can open that folder.
- The copies are on the same disk as the database. Download one now and then and keep it somewhere else.
- Copies hold all your records without encryption. They never hold sign-ins or the values in `.env`.
- The app does not start on a database from a newer version, and leaves the file as it is. Update the app instead.
- Only one copy of the app can use a database. A second one stops with a message and changes nothing. Leave the `.lock` file next to the database alone.
- A restored file must have exactly the tables, indexes and checks that its version of the app makes. Other files are refused.
- To move from the separate API project, stop it, then copy its `data/invoice-app.db` here before the first start. The app upgrades it.

### Restore by hand

Use this for a copy above 100 MB, or when the app does not start.

1. Stop the app.
2. In the `data` folder, move `invoice-app.db` to another folder, so you can go back. If `invoice-app.db-wal` and `invoice-app.db-shm` are there, move them with it, because they can hold the last changes.
3. Check that no `-wal` or `-shm` file is left in the `data` folder, and delete any that is. It belongs to the old database and would damage the new one.
4. Copy the backup into the `data` folder and name it `invoice-app.db`.
5. Start the app.

The numbers used before a restore by hand are not remembered. Check the next number in Settings before you issue an invoice.
