import { redirect } from 'next/navigation';
import { getCurrentGuest, invitationFor } from '@/lib/guest';

export const dynamic = 'force-dynamic';

/**
 * The save-the-date was the invitation, so there's no envelope or hub any
 * more: guests land straight on their event page. Guests invited to both
 * events start on the wedding and can switch from the page header.
 */
export default async function HomePage() {
  const guest = await getCurrentGuest();
  if (!guest || guest.invitations.length === 0) redirect('/gate');

  redirect(invitationFor(guest, 'wedding') ? '/wedding' : `/${guest.invitations[0]!.event}`);
}
