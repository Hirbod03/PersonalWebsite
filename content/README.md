# Writing a blog post

Posts live in `content/blog/` as Markdown files. Publishing a post means committing
a file to this repo, so only people who can push here can post. There is no admin
page, login or API to break into.

## New post

1. Add a file to `content/blog/`. The file name becomes the URL:
   `content/blog/my-first-post.md` is served at `/blog/my-first-post`.
2. Start it with this block, then write the post in Markdown underneath:

   ```markdown
   ---
   title: My first post
   date: 2026-12-21
   summary: One or two sentences shown on the post cards.
   tags: [testing, ios]
   draft: true
   ---

   The post starts here.
   ```

3. Run `npm run dev` and open `/blog` to preview it. Drafts only show up locally.
4. When it's ready, delete the `draft: true` line (or set it to `false`), commit
   and push to `main`. Netlify publishes it with the next deploy.

## Fields

| Field     | Required | Notes                                                  |
| --------- | -------- | ------------------------------------------------------ |
| `title`   | yes      | Post title.                                            |
| `date`    | yes      | `YYYY-MM-DD`. Posts are listed newest first.           |
| `summary` | no       | Shown on the cards on the home page and `/blog`.        |
| `tags`    | no       | A list like `[testing, ios]`.                           |
| `draft`   | no       | `true` keeps the post out of the live site.             |

A post without a `title` or `date` is skipped, with a warning in the console.

## Keep it safe

Posts are rendered as-is, including any raw HTML in them. That's fine because only
the site owner can add files here, but don't paste HTML or scripts from sources
you don't trust. Keep the GitHub account protected with two-factor authentication,
and consider turning on branch protection for `main` so every post goes through a
pull request.
