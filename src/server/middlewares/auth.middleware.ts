import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

export const requireAgent = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'agent') {
    return res.status(403).json({ message: 'Agent access required' });
  }
  next();
};

export const requireSupplier = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'supplier') {
    return res.status(403).json({ message: 'Supplier access required' });
  }
  next();
};

export const requireActiveAgent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'agent') {
    return res.status(403).json({ message: 'Agent access required' });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.status !== 'active') {
       return res.status(403).json({ message: 'Agent account is not active' });
    }
    next();
  } catch(error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

import { User } from '../models/User';
import { SupplierProfile } from '../models/SupplierProfile';

export const requireActiveSupplier = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'supplier') {
    return res.status(403).json({ message: 'Supplier access required' });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.status !== 'active') {
       return res.status(403).json({ message: 'Supplier account is not active' });
    }
    next();
  } catch(error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

export const requireVerifiedSupplier = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'supplier') {
    return res.status(403).json({ message: 'Supplier access required' });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.status !== 'active') {
       return res.status(403).json({ message: 'Supplier account is not active' });
    }
    const profile = await SupplierProfile.findOne({ userId: req.user.id });
    if (!profile || profile.verificationStatus !== 'verified') {
       return res.status(403).json({ message: 'Supplier is not verified' });
    }
    next();
  } catch(error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};
