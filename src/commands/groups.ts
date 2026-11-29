import { getAuthenticatedClient } from "./auth.ts";
import { success, info, table, json } from "../utils/output.ts";
import type { Group } from "../api/schemas.ts";

// Pre-made group image used when none is given (from the Yoto API docs).
const DEFAULT_IMAGE_ID = "fp-cards";

const ids = (g: Group) => g.items.map((i) => i.contentId);
const body = (g: Group, items: string[], name = g.name) => ({
  name,
  imageId: g.imageId ?? DEFAULT_IMAGE_ID,
  items: items.map((contentId) => ({ contentId })),
});

export async function listGroups(options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const groups = await client.getGroups();
  if (options.json) return json(groups);
  if (groups.length === 0) return info("No groups found.");
  table(["Name", "Group ID", "Cards"], groups.map((g) => [g.name, g.id, String(g.items.length)]));
}

export async function showGroup(groupId: string, options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const group = await client.getGroup(groupId);
  if (options.json) return json(group);
  const titles = new Map((group.cards ?? []).map((c) => [c.cardId, c.title ?? ""]));
  info(`${group.name} (${group.id}) — ${group.items.length} cards`);
  if (group.items.length) table(["Card ID", "Title"], ids(group).map((id) => [id, titles.get(id) ?? "(not in library)"]));
}

export async function createGroup(
  name: string,
  cardIds: string[],
  options: { image?: string; json?: boolean }
): Promise<void> {
  const client = await getAuthenticatedClient();
  const group = await client.createGroup({
    name,
    imageId: options.image ?? DEFAULT_IMAGE_ID,
    items: cardIds.map((contentId) => ({ contentId })),
  });
  if (options.json) return json(group);
  success(`Created group "${group.name}" (${group.id}) with ${group.items.length} cards`);
}

export async function addToGroup(groupId: string, cardIds: string[], options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const group = await client.getGroup(groupId);
  const merged = [...new Set([...ids(group), ...cardIds])];
  const updated = await client.updateGroup(groupId, body(group, merged));
  if (options.json) return json(updated);
  success(`"${updated.name}" now has ${updated.items.length} cards (+${updated.items.length - group.items.length})`);
}

export async function removeFromGroup(groupId: string, cardIds: string[], options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const group = await client.getGroup(groupId);
  const drop = new Set(cardIds);
  const updated = await client.updateGroup(groupId, body(group, ids(group).filter((id) => !drop.has(id))));
  if (options.json) return json(updated);
  success(`"${updated.name}" now has ${updated.items.length} cards (-${group.items.length - updated.items.length})`);
}

export async function renameGroup(groupId: string, name: string, options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const group = await client.getGroup(groupId);
  const updated = await client.updateGroup(groupId, body(group, ids(group), name));
  if (options.json) return json(updated);
  success(`Renamed "${group.name}" to "${updated.name}"`);
}

export async function deleteGroup(groupId: string, options: { json?: boolean }): Promise<void> {
  const client = await getAuthenticatedClient();
  const result = await client.deleteGroup(groupId);
  if (options.json) return json(result);
  success(`Deleted group ${result.id} (cards stay in your library)`);
}
