rami

A points management demo with admin sign-in and public member balance lookup.

This static demo assigns member IDs and lets visitors look up balances. The roster,
IDs, and balances are included in the public page, and changes are stored only in
the current browser. They are not private or synchronized across devices. A
server-side backend is required for secure login and shared point balances.
The balance lookup asks for code 5458 before accepting a member ID; because
this is a static site, that code is only a convenience gate, not security.

The Class Chart button is on the admin home. The chart shows the 18 students in
six columns and three rows, with the teacher below the desks. Each student
earns one point per calendar day; points are granted at midnight while the admin
page is open and catch up when it is opened again. Mark one kind of tick during
the lesson, then review the pending ticks with Finish lesson before confirming
the deductions. Pending ticks and balances are saved in the current browser.
Open the chart from the Class Chart button on Home. Manage is for editing student
names and IDs; it does not change desk positions.

The Home screen and balance page link to the sample Class Store. Members can
redeem listed rewards by member ID; redemptions subtract points from the roster
stored in that browser.