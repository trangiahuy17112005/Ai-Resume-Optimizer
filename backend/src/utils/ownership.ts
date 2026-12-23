import ApiError from "./ApiError";

// Reject access to a document that belongs to another user without leaking existence.
export function assertOwned(
  ownerId: unknown,
  userId: string,
  resourceName = "Resource"
): void {
  if (String(ownerId) !== userId) {
    throw ApiError.notFound(`${resourceName} not found`);
  }
}

// Convert a Mongo document id to the string id shape used by the API.
export function toId(value: { toString(): string }): string {
  return value.toString();
}
