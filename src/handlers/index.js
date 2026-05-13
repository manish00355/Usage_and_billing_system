import { resourceService } from '../services/resourceService.js';
import { parseJSON, sendJSON, sendError } from '../utils/helpers.js';

export async function createResource(req, res) {
  try {
    const body = await parseJSON(req);
    const { name, capacity, ratePerHour } = body;
    const resource = resourceService.createResource({ name, capacity, ratePerHour });
    sendJSON(res, 201, resource);
  } catch (error) {
    sendError(res, 400, error.message);
  }
}

export function listResources(req, res) {
  try {
    const resources = resourceService.listResources();
    sendJSON(res, 200, resources);
  } catch (error) {
    sendError(res, 400, error.message);
  }
}

export function getResource(req, res, resourceId) {
  try {
    const resource = resourceService.getResource(resourceId);
    sendJSON(res, 200, resource);
  } catch (error) {
    sendError(res, 404, error.message);
  }
}

export async function startUsage(req, res, resourceId) {
  try {
    const body = await parseJSON(req);
    const { userId } = body;
    const session = resourceService.startUsage(resourceId, userId);
    sendJSON(res, 201, session);
  } catch (error) {
    sendError(res, 400, error.message);
  }
}

export async function stopUsage(req, res, resourceId) {
  try {
    const body = await parseJSON(req);
    const { userId } = body;
    const session = resourceService.stopUsage(resourceId, userId);
    sendJSON(res, 200, session);
  } catch (error) {
    sendError(res, 400, error.message);
  }
}

export function listSessions(req, res, activeOnly) {
  try {
    const sessions = resourceService.listSessions({ activeOnly });
    sendJSON(res, 200, sessions);
  } catch (error) {
    sendError(res, 400, error.message);
  }
}

export function getSession(req, res, sessionId) {
  try {
    const session = resourceService.getSession(sessionId);
    sendJSON(res, 200, session);
  } catch (error) {
    sendError(res, 404, error.message);
  }
}

export function getResourceSummary(req, res, resourceId) {
  try {
    const summary = resourceService.getResourceUsageSummary(resourceId);
    sendJSON(res, 200, summary);
  } catch (error) {
    sendError(res, 404, error.message);
  }
}
