import { useClients } from "../api/clients";

const plain = (name: string) => name.trim().toLowerCase();

export const useNameHint = (name: string, ownId?: string): string | undefined => {
  const { data: clients = [] } = useClients();
  const wanted = plain(name);
  const isTaken = clients.some(
    (client) => !client.archived && client.id !== ownId && plain(client.name) === wanted,
  );
  return wanted && isTaken ? "You already have a client with this name" : undefined;
};
