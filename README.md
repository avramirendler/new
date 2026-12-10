rami

A points management demo with admin sign-in and public member balance lookup.

This static demo assigns member IDs and lets visitors look up balances. The roster,
IDs, and balances are included in the public page, and changes are stored only in
the current browser. They are not private or synchronized across devices. A
server-side backend is required for secure login and shared point balances.

The points dashboard includes a class chart with Blue and Red tick counters for each
student. Giving either color of tick subtracts one point from that student's
balance; ticks cannot reduce a balance below zero. Tick counts and balances are
saved in the current browser.