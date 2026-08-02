import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Roles | Staff | Mufasa CRM'
};


export default function RolesPage() {
  redirect('/staff');
}
