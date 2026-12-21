---
title: Example post
date: 2026-12-21
summary: A draft that shows every kind of formatting a post can use. It only appears with npm run dev, never on the live site.
tags: [example, markdown]
draft: true
---

This is a draft, so it only shows up when you run the site locally with `npm run dev`.
Use it to check how posts look, then delete it or copy it for your first real post.

## A heading

Regular paragraphs, **bold**, *italic* and [links](https://github.com/Hirbod03) all work.

- Bulleted lists
- With a few items

1. Numbered lists
2. Work too

> Block quotes look like this.

### Code

Inline `code` and fenced blocks:

```swift
func testLoginShowsAccountSummary() throws {
    let app = XCUIApplication()
    app.launch()
    XCTAssertTrue(app.staticTexts["Accounts"].waitForExistence(timeout: 5))
}
```

---

That line above is a divider.
