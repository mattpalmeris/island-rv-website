/* RV rental companies shown under "Need an RV?".
 * The first one gets the big spot. Add more to the list and they appear below it, each marked as sponsored.
 * Links carry utm tags, so a partner can see in their own analytics what came from this site.
 *   { name, line, url, sponsored: true, about: 'optional disclosure', kinds: [{ name, sleeps: [min, max], line, url }] }
 */
window.PARTNERS = [
  {
    name: 'Island RV', url: 'https://islandrv.ca/', sponsored: true, delivers: 'https://islandrv.ca/travel-trailers/',
    line: 'Local rentals from the Nanaimo area. Pick one up, or have a trailer delivered and set up at many campgrounds.',
    about: 'Vancouver Island Bound and Island RV share an owner.',
    kinds: [
      { name: 'Campervans', sleeps: [1, 4], line: 'Easy to drive and park. Best for couples and lots of moving around.', url: 'https://islandrv.ca/vans/', photo: 'photos/ucluelet-coast.webp' },
      { name: 'Motorhomes', sleeps: [2, 8], line: 'Bathroom, kitchen and beds in one vehicle. Good for families on the road.', url: 'https://islandrv.ca/motorhomes/', photo: 'photos/campbell-river-shore-road.webp' },
      { name: 'Travel trailers', sleeps: [2, 9], line: 'The most room. Tow it, or ask for delivery and stay in one place.', url: 'https://islandrv.ca/travel-trailers/', photo: 'photos/parksville-rathtrevor.webp' }
    ]
  }
];
// Set this to show "List your rental company here". Leave it empty to hide the invitation.
window.PARTNER_EMAIL = '';
window.partnerLink = function (url, spot) { return url + (url.indexOf('?') < 0 ? '?' : '&') + 'utm_source=island-bound&utm_medium=referral&utm_campaign=' + spot; };
