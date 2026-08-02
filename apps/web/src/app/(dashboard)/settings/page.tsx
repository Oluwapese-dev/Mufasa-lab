import { SettingsClient } from '@/components/settings/settings-client';
import { getSettings } from '@/app/(dashboard)/settings/actions';

export const metadata = {
  title: 'Settings | Mufasa CRM'
};


export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const initialSettings = await getSettings();
  return <SettingsClient initialSettings={initialSettings} />;
}
