/**
 * Wedding travel: the room block booked through our travel agent. Shown on
 * the wedding page's Travel section.
 */
export const TRAVEL = {
  /** Our room-block booking site (from our travel agent). `null` shows "Booking opens soon". */
  bookingUrl: 'https://l.paradiseweddings.com/chad-and-veronika' as string | null,
  /** Guests enter this on the booking site. */
  bookingCode: '1111' as string | null,
  resort: 'Grand Hyatt Los Cabos' as string | null,
  /** "Book by" date for the group rate, e.g. 'August 1, 2027'. */
  bookBy: null as string | null,
  airport: { code: 'SJD', name: 'Los Cabos International' },
};
