/**
 * Outgoing email. This project has no email provider configured, so emails
 * are printed to the server terminal in development and stored in a dev
 * outbox for automated tests. To send real email in production, connect a
 * provider (e.g. SMTP or a transactional email API) inside `sendMail`.
 */
import { config } from './config.ts';
import { run } from './db.ts';

export function sendMail(message: { to: string; subject: string; body: string }) {
  if (config.devOutbox) {
    run('INSERT INTO outbox (to_email, subject, body, created_at) VALUES (:t, :s, :b, :c)', {
      t: message.to,
      s: message.subject,
      b: message.body,
      c: new Date().toISOString(),
    });
  }
  if (!config.isProduction) {
    console.log(`\n✉  Email to ${message.to}: ${message.subject}\n${message.body}\n`);
  } else {
    console.warn(`[mail] No email provider configured; "${message.subject}" to ${message.to} was not sent.`);
  }
}
