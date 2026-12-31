# Mobile Responsive QA Matrix

![CI](https://github.com/Sanwal48/mobile-responsive-qa-matrix/actions/workflows/ci.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-Multi%20Viewport-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A **multi-viewport responsive QA matrix** built with Playwright. The same checks run across **iPhone, Pixel, iPad, laptop, and desktop** breakpoints to catch horizontal overflow, missing viewport meta tags, clipped content, overlapping elements, and tap targets that are too small on touch devices.

The default target is the public [Playwright TodoMVC demo](https://demo.playwright.dev/todomvc/). Point the suite at any public page with the `TARGET_URL` environment variable.

## Viewport matrix

| Project | Device profile | Viewport | Touch |
| --- | --- | --- | --- |
| iphone-se | iPhone SE | 375 x 667 | Yes |
| pixel-7 | Pixel 7 | 412 x 839 | Yes |
| ipad | iPad (gen 7) | 810 x 1080 | Yes |
| laptop | Desktop Chrome | 1280 x 800 | No |
| desktop | Desktop Chrome | 1440 x 900 | No |

## Checks

| Check | What it catches |
| --- | --- |
| Viewport meta tag | Missing `<meta name="viewport">`, which breaks mobile scaling |
| Horizontal overflow | Page wider than the viewport (`scrollWidth > clientWidth`) |
| Elements outside viewport | Visible elements extending past the left or right edge |
| Content visibility | Primary heading and input remain visible and usable |
| Tap target size | Interactive controls smaller than 24 x 24 CSS px on touch devices (WCAG 2.2 target size minimum) |
| Core interaction | Adding a todo works on every breakpoint |

## Known responsive issue

The default TodoMVC demo target does not include a viewport meta tag. On that target the viewport-meta check records a known-responsive-issue annotation instead of failing, while every other check still applies. When you set TARGET_URL to another page, a missing or incorrect viewport meta tag fails the test.

## Architecture

```
mobile-responsive-qa-matrix/
├── playwright.config.ts        # one project per device / breakpoint
├── tests/
│   ├── responsive-helpers.ts   # overflow and tap-target detectors
│   └── responsive.spec.ts      # responsive checks run on every project
├── package.json
├── tsconfig.json
└── .github/workflows/ci.yml
```

## Getting started

```bash
npm install
npx playwright install chromium webkit

npm test                 # run the full device matrix
npm run test:mobile      # phones only
TARGET_URL=https://demo.playwright.dev/todomvc/ npm test
npm run report
```

## CI

GitHub Actions runs the full matrix inside the official Playwright container and uploads the HTML report, including screenshots of any failing viewport.

## Author

**Sanwal Farooq** — Lead SQA Engineer (Manual & Automation, AI-Powered QA)

- Portfolio: [sanwal48.github.io/qa-portfolio](https://sanwal48.github.io/qa-portfolio/)
- LinkedIn: [linkedin.com/in/sanwalfarooq](https://www.linkedin.com/in/sanwalfarooq/)
- GitHub: [github.com/Sanwal48](https://github.com/Sanwal48)

> Portfolio demo project built with public demo targets only. No company or client data is included.
