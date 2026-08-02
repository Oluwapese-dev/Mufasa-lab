import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Invite | Staff | Mufasa CRM'
};


export default function InvitePage() {
  redirect('/staff');
}
