# Security

Please report a security problem privately, with **Report a vulnerability** on the [Security tab](https://github.com/JlordS32/invoice-app/security). Do not open a public issue for it.

Only the newest version gets fixes.

## How it is protected

- The app listens on your own computer only. It refuses to start on any other address, or with another name in `ALLOWED_HOSTS`, without `APP_PASSWORD`.
- Without a password, any user or program on this computer can open the app and read or change everything in it. Set `APP_PASSWORD` if you share the computer.
- Without a password it also refuses requests that come through a proxy.
- It checks the host and origin of each request, so another website cannot use it through your browser.
- The mail password stays in `.env`. It is never stored in the database, logged, added to a backup or passed to the browser that makes PDFs.
- The request log has no search words or other query values.
- The database and its backups are not encrypted. Protect the computer and the files like any other business record.
- Use HTTPS when you open the app from outside your own network.

The details are in the [configuration guide](docs/configuration.md).
