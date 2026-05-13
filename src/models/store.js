// In-memory data store
const resources = new Map();
const sessions = new Map();
let nextResourceId = 1;
let nextSessionId = 1;

export function getNextResourceId() {
  return String(nextResourceId++);
}

export function getNextSessionId() {
  return String(nextSessionId++);
}

export function getResources() {
  return resources;
}

export function getSessions() {
  return sessions;
}
