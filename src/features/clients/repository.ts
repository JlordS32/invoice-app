import { eq, like, or } from "drizzle-orm";
import { db } from "@/db/client.js";
import { clients, type ClientInsert, type ClientRow } from "@/db/schema.js";
import type { ClientListQuery } from "./schemas.js";

export const clientsRepository = {
  list(q: ClientListQuery): ClientRow[] {
    const base = db.select().from(clients);
    if (q.q) {
      const needle = `%${q.q}%`;
      return base
        .where(or(like(clients.name, needle), like(clients.email, needle)))
        .limit(q.limit)
        .offset(q.offset)
        .all();
    }
    return base.limit(q.limit).offset(q.offset).all();
  },

  byId(id: string): ClientRow | undefined {
    return db.select().from(clients).where(eq(clients.id, id)).get();
  },

  insert(row: ClientInsert): ClientRow {
    db.insert(clients).values(row).run();
    return this.byId(row.id)!;
  },

  update(id: string, patch: Partial<ClientInsert>): ClientRow | undefined {
    if (Object.keys(patch).length === 0) return this.byId(id);
    db.update(clients).set(patch).where(eq(clients.id, id)).run();
    return this.byId(id);
  },
};
