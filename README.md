# Out of Zarate

Static personal blog. Open [the homepage](docs/index.html) directly; there is no runtime server or database.

## Publish an essay

1. Pull the latest main branch so you have all published snapshots.
2. Add a uniquely named Markdown file to [posts](posts), such as `the-price-of-attention.md`. Its filename is its permanent slug. Copy the header from an existing essay: title, date (YYYY-MM-DD), and topic (Money, Society, or Power). Write trusted Markdown below the second delimiter.
3. Push to main. The GitHub Actions workflow builds unseen posts, commits their HTML snapshots back to main, and deploys the docs directory. Locally, use Node 22, run `npm ci` and `npm run build`. You may also upload the contents of docs to any static host.

For first deployment, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The workflow needs permission to write to main. Re-run it after enabling Pages if needed.

Existing essay HTML and its published metadata are never regenerated during normal builds. Editing or deleting the Markdown source does not change a published essay. To deliberately issue a correction, remove just its generated HTML locally and rebuild before committing. Keep docs under version control. Archive, topic, search, and home pages refresh when their content changes. The front page displays the three newest essays by publication date, not file modification time.

## Media and profiles

Set the three profile URLs and video destinations in [site.json](site.json). Until configured, the footer shows unlinked icons and video cards lead to sample case notes. The first video listed is the featured video. Social links in existing immutable essay snapshots reflect their original build; set profiles before publishing production essays. Artwork is extracted from the supplied reference.
