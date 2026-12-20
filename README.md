avrami

A points management demo with a separate admin sign-in page and public member
balance lookup.
Open `signin.html` to sign in; the admin home at `index.html` redirects there when
you are signed out.
On the balance and Class Store pages, Home asks for the admin password before
opening the dashboard.
Home shows the class roster as three columns of names; select a name to view the
member's balance, ID, and purchase history. The dashboard also opens member
details when you select a name. Manage and Class Chart are separate admin pages
linked from the left-edge menu.
A left-edge menu on admin pages links to the app pages; it is not shown on the
sign-in, balance, or store pages. Log out is at the bottom of that menu.

This static demo assigns seven-digit member IDs and lets visitors look up balances. The roster,
IDs, and balances are included in the public page, and changes are stored only in
the current browser. They are not private or synchronized across devices. A
server-side backend is required for secure login and shared point balances.
The Class Chart page shows the 18 students in
six columns and three rows, with the teacher below the desks. Each student
earns one point per calendar day; points are granted at midnight while the admin
page is open and catch up when it is opened again. Mark one kind of tick during
the lesson, then review the pending ticks with Finish lesson before confirming
the deductions. Pending ticks and balances are saved in the current browser.
Open the chart from the Class Chart link on Home. Manage is for editing student
names and IDs; it does not change desk positions.
The Class Chart also lets you enter percentage grades for Math, Science, Grammar,
and Reading across four terms. The Report Cards page shows all terms for a selected
student and supports printing or saving as a PDF. Grades are stored with the roster
in the current browser.

Entering 5458 on the balance page opens the Class Store. Members can add rewards to a cart and confirm
the purchase; points are deducted and purchase history is saved per member in that browser. History appears
in the admin dashboard's member details. Phone numbers and addresses are not collected.

Use the Keepers page in the admin menu to select members who should see an Open Class Store option after
checking their balance. The store identifies the keeper who opened it. Keeper selections are stored with
the roster in the current browser. Use Edit Prizes in the admin menu to change the store catalog; custom
prizes are stored in the current browser.