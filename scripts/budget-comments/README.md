# Budget comment button

"Send a comment" opens the County's Budget Comment form in a new tab:
https://www.mywaltonfl.gov/FormCenter/OMB-19/Budget-Comment-163

It appears on the 30 Board department pages, the 15 Autonomous Entities pages,
the capital project pages, and the Budget Ledgers page.

- **The form** (its questions, notices, and who gets the comments) is managed in
  the County website's Form Center. Submissions are set to go to
  budget@mywaltonfl.gov. The budget site does not receive or store comments.
- **Change or hide the button:** edit `FORM_URL` in `assets/budget-comments.js`.
  A blank address hides the button on every page. Then run
  `node scripts/bump-asset-versions.mjs` and publish.
- **Test:** `node scripts/tests/test-budget-comments.mjs`. It never contacts the
  County website, so it does not test the form or its email delivery.
