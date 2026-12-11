rami

A points management demo with admin sign-in and public member balance lookup.

This static demo assigns member IDs and lets visitors look up balances. The roster,
IDs, and balances are included in the public page, and changes are stored only in
the current browser. They are not private or synchronized across devices. A
server-side backend is required for secure login and shared point balances.
The balance lookup accepts 5458 as a special member-ID entry (it is not a roster
account) that reveals the store link instead of a balance. This is only a
navigation option, not security.

The Class Chart button is on the admin home. The chart shows the 18 students in
six columns and three rows, with the teacher below the desks. Each student
earns one point per calendar day; points are granted at midnight while the admin
page is open and catch up when it is opened again. Mark one kind of tick during
the lesson, then review the pending ticks with Finish lesson before confirming
the deductions. Pending ticks and balances are saved in the current browser.
Open the chart from the Class Chart button on Home. Manage is for editing student
names and IDs; it does not change desk positions.

The balance page reveals a link to the sample Class Store after member ID 5458
is entered. Members can redeem listed rewards by member ID; redemptions subtract
points from the roster stored in that browser.