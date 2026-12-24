import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { hasFeature } from '../lib/feature-access';
import type { FeatureKey } from '../lib/features';

export function requireFeature(feature: FeatureKey) {
  return async function (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const allowed = await hasFeature(req.user.id, feature);

      if (!allowed) {
        return res.status(403).json({ error: 'Feature not available' });
      }

      next();
    } catch (error) {
      console.error(
        'Feature access check failed',
        error instanceof Error ? error.name : 'Unknown error'
      );
      return res.status(500).json({ error: 'Failed to verify feature access' });
    }
  };
}
