// News feed for the database repo.
//
// The client and the panel both want a small, stable JSON feed: newest first,
// one object per post. This script owns that file so the format never drifts.
//
// Usage:
//   node tools/publish-news.mjs --title "Crate spawning is back" \
//        --body "Short body text" --tag release --tag update
//
//   node tools/publish-news.mjs --file C:\build\news-post.json
//   node tools/publish-news.mjs --list
//   node tools/publish-news.mjs --remove <id>

import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { log, parseArgs, readJson, writeJson } from './lib.mjs';

const FEED = 'news/news.json';
const MAX_POSTS = 50;

const args = parseArgs(process.argv.slice(2));

/** Newest first by published timestamp, then by insertion order. */
function sortFeed(posts) {
    return posts.slice().sort((a, b) => {
        const delta = Date.parse(b.published_at) - Date.parse(a.published_at);
        return delta !== 0 ? delta : 0;
    });
}

const feed = await readJson(FEED, { schema_version: 1, posts: [] });
if (!Array.isArray(feed.posts)) feed.posts = [];

if (args.list) {
    if (feed.posts.length === 0) {
        log('news', 'feed is empty');
        process.exit(0);
    }
    for (const post of feed.posts) {
        const tags = post.tags?.length ? ` [${post.tags.join(', ')}]` : '';
        log('news', `${post.published_at}  ${post.title}${tags}`);
    }
    process.exit(0);
}

if (typeof args.remove === 'string') {
    const before = feed.posts.length;
    feed.posts = feed.posts.filter((post) => post.id !== args.remove);
    if (feed.posts.length === before) {
        throw new Error(`no post with id ${args.remove}`);
    }
    await writeJson(FEED, feed);
    log('news', `removed ${args.remove}`);
    process.exit(0);
}

let post;
if (typeof args.file === 'string') {
    post = JSON.parse(await readFile(args.file, 'utf8'));
} else {
    if (!args.title) throw new Error('--title is required');
    post = {
        title: args.title,
        body: typeof args.body === 'string' ? args.body : '',
    };
}

const tags = Array.isArray(post.tags) ? post.tags : (post.tag ? [post.tag] : []);
if (typeof args.tag === 'string') tags.push(args.tag);
if (args.tag === true) throw new Error('--tag needs a value');

const entry = {
    id: post.id || randomUUID(),
    published_at: post.published_at || new Date().toISOString(),
    title: String(post.title || '').trim(),
    body: String(post.body || '').trim(),
    tags: [...new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))],
    ...(post.url ? { url: post.url } : {}),
    ...(post.version ? { version: post.version } : {}),
};

if (!entry.title) throw new Error('post has no title');

feed.posts = sortFeed([entry, ...feed.posts.filter((item) => item.id !== entry.id)])
    .slice(0, MAX_POSTS);

await writeJson(FEED, feed);
await writeJson('news/latest.json', {
    schema_version: 1,
    post: feed.posts[0] || null,
});

log('news', `published "${entry.title}" (${feed.posts.length} posts in feed)`);
