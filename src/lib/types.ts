import type { Timestamp } from 'firebase/firestore';

export type Complaint = {
  id: string;
  userId: string;
  date: string; // Keep as string for simplicity, can be ISO string
  description: string;
  status: 'Pending' | 'Resolved' | 'In Progress';
  category: string;
  severity: string;
  raisedBy: string;
  location?: string;
  imageUrl?: string;
};

export type DonationItem = {
  id: string;
  title: string;
  description:string;
  imageUrl: string;
  donatedBy: string;
  userId: string;
  roadNumber: string;
  street: string;
  city: string;
  pincode: string;
  createdAt: Date;
};

export type FirestoreDonationItem = Omit<DonationItem, 'id' | 'createdAt'> & {
  createdAt: Timestamp;
}

export type EducationalVideo = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageHint: string;
  type: 'adult' | 'child';
};

export type Facility = {
  id: string;
  name: string;
  type: 'Biogas Plant' | 'Recycling Center' | 'Disposal Site';
  address: string;
  distance: string;
};

export type ScheduledPickup = {
  id: string;
  userId: string;
  date: Date;
  timeSlot: string;
  address: string;
  occasion?: string;
  username: string;
};

export type FirestoreScheduledPickup = Omit<ScheduledPickup, 'id' | 'date'> & {
  date: Timestamp;
};

export type UserProfile = {
  uid: string;
  email: string;
  fullName: string;
  role: 'user';
  houseNumber: string;
  roadNumber: string;
  street: string;
  city: string;
  pincode: string;
  state: string;
  mobileNumber: string;
  points?: number;
};

export type EmployeeProfile = {
  uid: string;
  email: string;
  fullName: string;
  role: 'employee';
  employeeId: string;
  joiningDate: string;
  assignedRoute: string;
  mobileNumber: string;
}

export type AdminProfile = {
    uid: string;
    email: string;
    fullName: string;
    role: 'admin';
}
