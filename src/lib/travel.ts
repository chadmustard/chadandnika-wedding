/**
 * Wedding travel: the room block booked through our travel agent. Shown on
 * the wedding page's Travel section.
 */
export const TRAVEL = {
  agent: 'Paradise Weddings',
  // TODO: paste the booking link Paradise Weddings sent. Until then the
  // button reads "Booking opens soon" and does nothing.
  bookingUrl: null as string | null,
  /** Resort name, once it's public. */
  resort: null as string | null,
  /** "Book by" date for the group rate, e.g. 'August 1, 2027'. */
  bookBy: null as string | null,
  airport: { code: 'SJD', name: 'Los Cabos International' },
};
