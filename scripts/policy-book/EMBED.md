# Putting the Financial Policy Book on the County website

The policy book on the budget site can be embedded in any page of the County
website (mywaltonfl.gov). In embed mode it shows only the book: the contents,
search, and the policies. It leaves out the budget site's header, its
introduction, and its footer. Links between policies stay inside the embed.
PDFs and outside links open in a new tab.

## Option 1: auto-height (recommended)

Paste this into the page's HTML (source) view:

```html
<div data-walton-policy-book></div>
<script src="https://final2027.budget-waltoncountyfl.com/assets/policy-book-embed.js" async></script>
```

The frame grows to fit each page, so visitors scroll the County page normally.

To open a single policy instead of the contents, add `data-policy`:

```html
<div data-walton-policy-book data-policy="travel"></div>
```

These are the policy ids:
- `budget`
- `budget-transfers`
- `reserve`
- `investment`
- `cash-handling`
- `capital-asset`
- `grants`
- `indirect-cost-allocation`
- `library-donation`
- `anti-fraud`
- `whistleblower`
- `pii`
- `travel`
- `public-purpose-expenditures`

## Option 2: plain iframe

Use this if the page editor strips `<script>` tags:

```html
<iframe src="https://final2027.budget-waltoncountyfl.com/pages/financial-policies.html?embed=policy-book"
        title="Walton County Financial Policy Book"
        style="width:100%;height:1400px;border:0"></iframe>
```

The frame keeps the fixed height you set and scrolls inside itself.

## Direct links

Every policy also has its own page on the budget site, for example
`https://final2027.budget-waltoncountyfl.com/pages/policy-travel.html`.
On the budget site, these pages open in the site's page viewer like any other page.

## Updating

To update a policy:
1. Edit its file in `scripts/policy-book/policies/`.
2. Run `python3 scripts/policy-book/build_policy_book.py`.
3. Publish the site.

The County page needs no change, because the embed always shows the live book.
