import React from 'react';
import { ProfileMenu } from '../account/ProfileMenu';

interface Props {
  onLogout: () => void;
}

/** Ikon profil di header admin: nama, email, peran, dan aksi akun. */
export const AdminProfileMenu: React.FC<Props> = ({ onLogout }) => <ProfileMenu onLogout={onLogout} roleLabel="Administrator" />;
