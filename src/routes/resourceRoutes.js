import * as resourceController from '../controllers/resourceController.js';

export const routes = [
  // Resource CRUD
  { method: 'POST', path: '/api/resources', handler: resourceController.createResource },
  { method: 'GET', path: '/api/resources', handler: resourceController.listResources },
  { method: 'GET', path: '/api/resources/:resourceId', handler: resourceController.getResource },

  // Resource Usage - Start/Stop
  { method: 'POST', path: '/api/resources/:resourceId/start', handler: resourceController.startUsage },
  { method: 'POST', path: '/api/resources/:resourceId/stop', handler: resourceController.stopUsage },

  // Resource Summary
  { method: 'GET', path: '/api/resources/:resourceId/summary', handler: resourceController.getResourceSummary },

  // Sessions
  { method: 'GET', path: '/api/sessions', handler: resourceController.listSessions },
  { method: 'GET', path: '/api/sessions/:sessionId', handler: resourceController.getSession }
];

export function matchRoute(pathname, method) {
  const segments = pathname.split('/').filter(s => s);
  
  for (const route of routes) {
    const routeSegments = route.path.split('/').filter(s => s);
    
    if (routeSegments.length !== segments.length || route.method !== method) {
      continue;
    }

    let match = true;
    const params = {};
    
    for (let i = 0; i < routeSegments.length; i++) {
      if (routeSegments[i].startsWith(':')) {
        params[routeSegments[i].slice(1)] = segments[i];
      } else if (routeSegments[i] !== segments[i]) {
        match = false;
        break;
      }
    }

    if (match) {
      return { route, params };
    }
  }

  return null;
}
