import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, password, referrerId, supplierReferrerId } = req.body;
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const agentCode = name.substring(0, 2).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
    const user = new User({ 
      name, 
      phone, 
      email, 
      password: hashedPassword, 
      role: 'agent',
      agentCode,
      referrerId: referrerId || undefined,
      referredBySupplierId: supplierReferrerId || undefined,
      status: 'pending_approval'
    });
    await user.save();

    res.status(201).json({ message: 'Registered successfully', user: { id: user._id, email, status: user.status } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error instanceof Error ? error.message : String(error) });
  }
};

export const registerSupplier = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, password } = req.body;
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ 
      name, 
      phone, 
      email, 
      password: hashedPassword, 
      role: 'supplier',
      status: 'active' // Allow login immediately to fill profile
    });
    await user.save();

    res.status(201).json({ message: 'Registered successfully, waiting for admin approval', user: { id: user._id, email, status: user.status } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error instanceof Error ? error.message : String(error) });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    if (user.status === 'inactive' || user.status === 'suspended') return res.status(403).json({ message: 'Account is not active' });

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { 
      id: user._id, 
      name: user.name, 
      role: user.role, 
      status: user.status, 
      agentCode: user.agentCode,
      referrerId: user.referrerId, 
      supplierReferralCode: user.supplierReferralCode, 
      rejectedReason: user.rejectedReason 
    } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error', error: error instanceof Error ? error.message : String(error) });
  }
};

export const getAgentInfo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id, 'name phone');
    if (!user) return res.status(404).json({ message: 'Agent not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getReferrerInfo = async (req: Request, res: Response) => {
  try {
    const { supplierCode } = req.query;
    if (supplierCode) {
      const user = await User.findOne({ supplierReferralCode: supplierCode as string }, 'name role');
      if (user) {
        return res.json({ id: user._id, name: user.name, role: user.role });
      }
    }
    res.status(404).json({ message: 'Referrer not found' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { name, phone, gender, dob, idNumber, taxCode, bankInfo } = req.body;
    const userId = (req as any).user.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.gender = gender || user.gender;
    user.dob = dob || user.dob;
    user.idNumber = idNumber || user.idNumber;
    user.taxCode = taxCode || user.taxCode;
    user.bankInfo = bankInfo || user.bankInfo;

    await user.save();
    res.json({ message: 'Cập nhật thông tin thành công', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getCollaborators = async (req: Request, res: Response) => {
  try {
    const agentId = (req as any).user.id;
    const collaborators = await User.find({ referrerId: agentId }, 'name email phone status createdAt rejectedReason').sort({ createdAt: -1 });
    res.json(collaborators);
  } catch (error) {
    console.error('Error fetching collaborators:', error);
    res.status(500).json({ message: 'Error fetching collaborators' });
  }
};

export const updateCollaboratorStatus = async (req: Request, res: Response) => {
  try {
    const agentId = (req as any).user.id;
    const { collaboratorId } = req.params;
    const { status, rejectedReason } = req.body;

    const collaborator = await User.findOne({ _id: collaboratorId, referrerId: agentId });
    if (!collaborator) return res.status(404).json({ message: 'Collaborator not found or unauthorized' });

    if (!['active', 'rejected'].includes(status)) {
       return res.status(400).json({ message: 'Invalid status' });
    }

    collaborator.status = status;
    if (status === 'rejected' && rejectedReason) {
       collaborator.rejectedReason = rejectedReason;
    }
    await collaborator.save();

    res.json({ message: 'Collaborator status updated successfully', collaborator });
  } catch (error) {
    console.error('Error updating collaborator status:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
