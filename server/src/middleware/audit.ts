import { Response, NextFunction } from 'express';
import prisma from '../config/db.js';
import { AuthenticatedRequest } from './auth.js';

export const logAudit = (action: string, getDetails?: (req: AuthenticatedRequest) => string) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    res.on('finish', async () => {
      // Log only on successful actions (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const userId = req.user?.id || null;
          const ipAddress = req.ip || req.socket.remoteAddress || null;
          const details = getDetails ? getDetails(req) : `Executed ${action} on ${req.originalUrl}`;

          await prisma.auditLog.create({
            data: {
              userId,
              action,
              details,
              ipAddress,
            },
          });
        } catch (error) {
          console.error('Failed to log audit:', error);
        }
      }
    });
    next();
  };
};
