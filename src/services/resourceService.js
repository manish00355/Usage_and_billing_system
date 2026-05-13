import { getResources, getSessions, getNextResourceId, getNextSessionId } from '../models/store.js';

const resources = getResources();
const sessions = getSessions();

export class ResourceService {
  createResource({ name, capacity, ratePerHour }) {
    if (!name || typeof capacity !== 'number' || capacity < 1 || typeof ratePerHour !== 'number' || ratePerHour <= 0) {
      throw new Error('Resource must have a name, positive capacity, and positive ratePerHour.');
    }

    const id = getNextResourceId();
    const resource = {
      id,
      name,
      capacity,
      ratePerHour,
      activeSessionIds: [],
      usageHistory: []
    };

    resources.set(id, resource);
    return resource;
  }

  listResources() {
    return Array.from(resources.values());
  }

  getResource(id) {
    const resource = resources.get(id);
    if (!resource) {
      throw new Error('Resource not found');
    }
    return resource;
  }

  startUsage(resourceId, userId) {
    if (!userId) {
      throw new Error('A userId is required to start usage.');
    }

    const resource = this.getResource(resourceId);

    if (resource.activeSessionIds.length >= resource.capacity) {
      throw new Error('Resource capacity is full. Please try again later.');
    }

    const existingActive = resource.activeSessionIds
      .map(sessionId => sessions.get(sessionId))
      .find(session => session.userId === userId && !session.endTime);

    if (existingActive) {
      throw new Error('User already has an active session on this resource.');
    }

    const sessionId = getNextSessionId();
    const session = {
      id: sessionId,
      resourceId,
      userId,
      startTime: new Date().toISOString(),
      endTime: null,
      durationMinutes: null,
      billAmount: null
    };

    resource.activeSessionIds.push(sessionId);
    resource.usageHistory.push(sessionId);
    sessions.set(sessionId, session);

    return session;
  }

  stopUsage(resourceId, userId) {
    const resource = this.getResource(resourceId);
    const activeSessionId = resource.activeSessionIds
      .map(sessionId => sessions.get(sessionId))
      .find(session => session.userId === userId && !session.endTime)?.id;

    if (!activeSessionId) {
      throw new Error('No active session found for this user on the requested resource.');
    }

    const session = sessions.get(activeSessionId);
    session.endTime = new Date().toISOString();
    session.durationMinutes = this._calculateDurationMinutes(session.startTime, session.endTime);
    session.billAmount = this._calculateBill(resource.ratePerHour, session.durationMinutes);

    resource.activeSessionIds = resource.activeSessionIds.filter(id => id !== activeSessionId);
    return session;
  }

  getSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }
    return session;
  }

  listSessions({ activeOnly } = {}) {
    const allSessions = Array.from(sessions.values());
    if (activeOnly) {
      return allSessions.filter(session => !session.endTime);
    }
    return allSessions;
  }

  getResourceUsageSummary(resourceId) {
    const resource = this.getResource(resourceId);
    return {
      resource: {
        id: resource.id,
        name: resource.name,
        capacity: resource.capacity,
        ratePerHour: resource.ratePerHour,
        activeUsers: resource.activeSessionIds.length,
        activeSessionIds: [...resource.activeSessionIds]
      },
      usageHistory: resource.usageHistory.map(sessionId => sessions.get(sessionId))
    };
  }

  _calculateDurationMinutes(startTimeIso, endTimeIso) {
    const start = new Date(startTimeIso);
    const end = new Date(endTimeIso);
    const minutes = Math.ceil((end - start) / 60000);
    return Math.max(minutes, 0);
  }

  _calculateBill(ratePerHour, durationMinutes) {
    const amount = (ratePerHour / 60) * durationMinutes;
    return Number(amount.toFixed(2));
  }
}

export const resourceService = new ResourceService();
