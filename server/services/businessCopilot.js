import { dispatchCommand } from "./commandDispatcher.js";

export async function businessCopilot(command, userId) {
  const cleanedCommand = command
    .trim()
    .toLowerCase();

  const result = await dispatchCommand(cleanedCommand, userId);

  return {
    success: true,
    timestamp: new Date(),
    ...result,
  };
}