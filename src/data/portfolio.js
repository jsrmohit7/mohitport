import igPosts from './igPosts.json';

const yt = (id, title, type, tags, summary) => ({
  id: `yt-${id}`,
  title,
  account: 'RoomNexa YouTube',
  handle: 'RoomNexa · YouTube',
  category: 'YouTube',
  kind: 'YouTube',
  type,
  year: '2025–26',
  w: 1280,
  h: 720,
  aspectRatio: '16 / 9',
  tags,
  url: `https://www.youtube.com/watch?v=${id}`,
  youtubeId: id,
  thumbUrl: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
  fallbackThumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  accent: '#ff3b30',
  bg: '#181a1e',
  fg: '#e7e5e1',
  caseStudy: id === 'E-mex-AF_Go',
  summary,
  deliverables: ['16:9 Editing', 'UI Zoom & Callouts', 'YouTube SEO & Packaging'],
  slides: [
    {
      kicker: 'YOUTUBE · ROOMNEXA',
      headline: title,
      sub: summary,
      youtubeId: id,
      image: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      fallbackImage: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      style: 'timeline-bars'
    }
  ],
  caseData: id === 'E-mex-AF_Go' ? {
    headline: 'Building a searchable YouTube library of product walkthroughs and tutorials for RoomNexa.',
    client: 'Roomnexa Technologies',
    role: 'YouTube Manager & Video Editor',
    timeline: 'Ongoing · 2025–2026',
    linkLabel: 'Watch on YouTube ↗',
    paragraphs: [
      'YouTube serves as the evergreen trust engine for SaaS buyers. For RoomNexa, each video is edited for clarity—trimming dead air, highlighting UI actions, and structuring chapters for hotel operators.',
      'All 10 product walkthroughs and feature tutorials on the channel follow a cohesive 16:9 visual language and thumbnail system.'
    ]
  } : undefined
});

const YT_ITEMS = [
  yt('E-mex-AF_Go', 'Simplify Hotel Management with RoomNexa', 'YouTube Feature Film', ['YouTube', '16:9', 'SaaS Promo'], 'Flagship RoomNexa YouTube overview edited for pacing, UI clarity, and hotelier conversion.'),
  yt('4CuoZjbFDM8', 'RoomNexa Channel Manager Inventory | Feature Overview', 'YouTube Overview', ['YouTube', '16:9', 'Inventory'], 'Full 16:9 feature overview of RoomNexa Channel Manager Inventory.'),
  yt('LbYDAEKiJeE', 'How to Sync Room Rates to OTAs | RoomNexa Tutorial', 'YouTube Tutorial', ['YouTube', '16:9', 'OTA Sync'], 'Step-by-step tutorial edit showing how to sync room rates to OTAs.'),
  yt('Vjnj1WfrCYE', 'How to Apply Stop Sell in RoomNexa Channel Manager', 'YouTube Tutorial', ['YouTube', '16:9', 'Stop Sell'], 'Step-by-step Stop Sell tutorial edited with clean cursor focus and callouts.'),
  yt('61es7Fr04aE', 'How to Apply Restrictions (CTA, CTD & Stay)', 'YouTube Tutorial', ['YouTube', '16:9', 'Restrictions'], 'Detailed walkthrough of CTA, CTD & Stay restrictions in RoomNexa.'),
  yt('naUGLEfNfZw', 'How to Use Channel Multiplier in Roomnexa', 'YouTube Tutorial', ['YouTube', '16:9', 'OTA Rates'], 'OTA rate management tutorial with clear screen choreography.'),
  yt('v3Pt6Ca0wQo', 'How to Update Group Room Rates in Roomnexa', 'YouTube Tutorial', ['YouTube', '16:9', 'Group Rates'], 'Complete tutorial on updating group room rates in Roomnexa.'),
  yt('9KCdw-efebA', 'How to Update Room Rates in Roomnexa', 'YouTube Tutorial', ['YouTube', '16:9', 'Rate Update'], 'Step-by-step RoomNexa rate update guide.'),
  yt('fORS-UzPDXs', 'Explore the Rates Overview in RoomNexa', 'YouTube Walkthrough', ['YouTube', '16:9', 'Rates'], 'Product walkthrough exploring the RoomNexa Rates Overview.'),
  yt('1oMdv86YW2c', 'Explore the RoomNexa Channel Manager Dashboard', 'YouTube Walkthrough', ['YouTube', '16:9', 'Dashboard'], 'Full dashboard tour edited for clarity and retention.')
];

const IG_ITEMS = igPosts.map((p, index) => {
  const isLM = p.account === '@listenmindfully';
  const ratioLabel = `${p.w}×${p.h}`;
  const isHero = (isLM && index === 0) || (!isLM && p.shortcode === 'DgH4pbvA-6g');
  return {
    id: p.id,
    title: p.title,
    account: p.account,
    handle: p.account,
    category: isLM ? '@listenmindfully' : '@roomnexa__official',
    kind: p.kind,
    type: `${p.kind} · ${p.account}`,
    year: '2026',
    w: p.w,
    h: p.h,
    aspectRatio: p.aspectRatio,
    tags: [p.account, p.kind, ratioLabel],
    url: p.url,
    instagramPostUrl: p.url,
    thumbUrl: p.thumb,
    accent: '#c6ff00',
    bg: '#181a1e',
    fg: '#e7e5e1',
    caseStudy: isHero,
    summary: p.caption || `${p.kind} created and published for ${p.account}.`,
    deliverables: p.kind === 'Reel'
      ? ['Video Editing', 'Pacing & Sound Design', 'Captions & Publishing']
      : ['Visual Design', 'Copy & Hook', 'Instagram Feed Curation'],
    slides: [
      {
        kicker: `${p.account.toUpperCase()} · ${p.kind.toUpperCase()}`,
        headline: p.title,
        sub: p.caption,
        image: p.thumb,
        instagramPostUrl: p.url
      }
    ],
    caseData: isHero ? {
      headline: isLM
        ? 'Curating 37+ soulful Reels, AI visual series, and editorial posts for @listenmindfully.'
        : 'Building @roomnexa__official into a high-clarity B2B hospitality SaaS Instagram presence across 68+ posts & Reels.',
      client: isLM ? 'Listen Mindfully' : 'Roomnexa Technologies',
      role: isLM ? 'Creator, Video Editor & IG Handler' : 'Instagram Profile Handler & Motion Editor',
      timeline: '2025–2026 · Ongoing',
      linkLabel: `Visit ${p.account} ↗`,
      paragraphs: isLM ? [
        '@listenmindfully blends music-driven visual storytelling, AI travel/narrative series, and poetic edits tailored for high emotional retention.',
        'Every Reel and post is framed in its native aspect ratio—from 9:16 vertical edits to 3:4 & 4:5 photography.'
      ] : [
        '@roomnexa__official translates complex hotel PMS, channel manager, and AI check-in workflows into punchy, readable Reels and crisp carousels.',
        'Across 68+ Instagram posts and Reels paired with 10 YouTube walkthroughs, every asset follows a unified visual system.'
      ]
    } : undefined
  };
});

// Interleave accounts nicely so Grid & 3D look visually diverse while keeping all 115 real posts!
const lmList = IG_ITEMS.filter((x) => x.account === '@listenmindfully');
const rnList = IG_ITEMS.filter((x) => x.account === '@roomnexa__official');
export const PORTFOLIO_ITEMS = [];
const maxLen = Math.max(lmList.length, rnList.length, YT_ITEMS.length);
for (let i = 0; i < maxLen; i++) {
  if (lmList[i]) PORTFOLIO_ITEMS.push(lmList[i]);
  if (rnList[i * 2]) PORTFOLIO_ITEMS.push(rnList[i * 2]);
  if (rnList[i * 2 + 1]) PORTFOLIO_ITEMS.push(rnList[i * 2 + 1]);
  if (YT_ITEMS[i]) PORTFOLIO_ITEMS.push(YT_ITEMS[i]);
}

export const ACCOUNT_STATS = {
  listenmindfully: lmList.length,
  roomnexaIg: rnList.length,
  roomnexaYt: YT_ITEMS.length,
  total: PORTFOLIO_ITEMS.length
};

export const ABOUT_DATA = {
  clients: [
    `Listen Mindfully (@listenmindfully) · ${lmList.length} posts`,
    `Roomnexa (@roomnexa__official) · ${rnList.length} posts`,
    `Roomnexa YouTube · ${YT_ITEMS.length} videos`,
    'Creators & Founders',
    'B2B SaaS Teams'
  ],
  tools: [
    'Adobe Premiere Pro',
    'After Effects',
    'DaVinci Resolve',
    'AI Visual & Motion Workflows',
    'YouTube Studio & SEO',
    'Instagram Insights & Meta Suite'
  ],
  services: [
    { num: '01', name: 'Short-form Video Editing (Reels / Shorts)', tag: 'Editing' },
    { num: '02', name: 'Instagram Profile Handling & Content Ops', tag: 'Instagram' },
    { num: '03', name: 'YouTube Channel Management & 16:9 Edits', tag: 'YouTube' },
    { num: '04', name: 'SaaS Product Demos & UI Motion', tag: 'Motion' },
    { num: '05', name: 'AI Narrative Series & Visual Storytelling', tag: 'Creative' }
  ]
};
