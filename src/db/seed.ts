import { db, sqlite } from "@/db/client.js";
import { clients, invoiceItems, invoices } from "@/db/schema.js";
import { MOCK_INVOICES } from "@/db/seed-data.js";

const SENDER = {
  street: "Level 4, 18 Sussex Street",
  city: "Sydney",
  postCode: "NSW 2000",
  country: "Australia",
};

const slugify = (name: string) =>
  "c_" +
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 32);

const run = () => {
  console.log("[seed] wiping existing rows...");
  db.delete(invoiceItems).run();
  db.delete(invoices).run();
  db.delete(clients).run();

  const clientMap = new Map<string, string>();
  for (const inv of MOCK_INVOICES) {
    if (!clientMap.has(inv.clientName)) {
      const id = slugify(inv.clientName);
      clientMap.set(inv.clientName, id);
      db.insert(clients)
        .values({
          id,
          name: inv.clientName,
          email: inv.clientEmail || null,
          street: inv.clientAddress.street || null,
          city: inv.clientAddress.city || null,
          postCode: inv.clientAddress.postCode || null,
          country: inv.clientAddress.country || null,
        })
        .run();
    }
  }

  for (const inv of MOCK_INVOICES) {
    const clientId = clientMap.get(inv.clientName)!;
    db.insert(invoices)
      .values({
        id: inv.id,
        clientId,
        description: inv.description,
        status: inv.status,
        paymentTerms: inv.paymentTerms,
        createdAt: inv.createdAt,
        paymentDue: inv.paymentDue,
        senderStreet: SENDER.street,
        senderCity: SENDER.city,
        senderPostCode: SENDER.postCode,
        senderCountry: SENDER.country,
        total: inv.total,
      })
      .run();
    inv.items.forEach((it, idx) => {
      db.insert(invoiceItems)
        .values({
          invoiceId: inv.id,
          name: it.name,
          quantity: it.quantity,
          price: it.price,
          total: it.total,
          position: idx,
        })
        .run();
    });
  }

  console.log(`[seed] inserted ${clientMap.size} clients, ${MOCK_INVOICES.length} invoices`);
  sqlite.close();
};

run();
