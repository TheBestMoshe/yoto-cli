import { Command } from "commander";
import {
  listGroups,
  showGroup,
  createGroup,
  addToGroup,
  removeFromGroup,
  renameGroup,
  deleteGroup,
} from "../commands/groups.ts";

export function registerGroupCommands(program: Command): void {
  const group = program
    .command("group")
    .description("Manage family library groups (max 20 per family)");

  group
    .command("list")
    .description("List library groups")
    .option("--json", "Output as JSON")
    .action((options) => listGroups(options));

  group
    .command("show <groupId>")
    .description("Show the cards in a group")
    .option("--json", "Output as JSON")
    .action((groupId, options) => showGroup(groupId, options));

  group
    .command("create <name> [cardIds...]")
    .description("Create a group, optionally with cards")
    .option("--image <imageId>", "Group image ID (pre-made or uploaded family image)", undefined)
    .option("--json", "Output as JSON")
    .addHelpText(
      "after",
      `
Card IDs that aren't in your library are kept but listed as "(not in library)" by 'group show'.

Examples:
  $ yoto group create "Bedtime"
  $ yoto group create "Parsha" 7jufP 5qJpS btiWR
`
    )
    .action((name, cardIds, options) => createGroup(name, cardIds, options));

  group
    .command("add <groupId> <cardIds...>")
    .description("Add cards to a group")
    .option("--json", "Output as JSON")
    .action((groupId, cardIds, options) => addToGroup(groupId, cardIds, options));

  group
    .command("remove <groupId> <cardIds...>")
    .description("Remove cards from a group")
    .option("--json", "Output as JSON")
    .action((groupId, cardIds, options) => removeFromGroup(groupId, cardIds, options));

  group
    .command("rename <groupId> <name>")
    .description("Rename a group")
    .option("--json", "Output as JSON")
    .action((groupId, name, options) => renameGroup(groupId, name, options));

  group
    .command("delete <groupId>")
    .description("Delete a group (its cards stay in your library)")
    .option("--json", "Output as JSON")
    .action((groupId, options) => deleteGroup(groupId, options));
}
