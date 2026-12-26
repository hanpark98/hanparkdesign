import publishedSlugs from './.astro/project-slugs.cjs';

const campaigns = {
  upwork: { source: 'upwork' },
  linkedin: { source: 'linkedin' },
  indeed: { source: 'indeed' },
  saramin: { source: 'saramin' },
  remember: { source: 'remember' },
  email: { source: 'email' },
  behance: { source: 'behance' },
  instagram: { source: 'instagram' },
  careers: { source: 'careers' },
  hanswitch: { source: 'hanswitch' },
} as const;

const projectSlugs = new Set<string>(publishedSlugs);

const legacyProjectSlugs: Record<string, string> = {
  '260214 bazzaalbox': 'bazzaalbox',
  '260215 vt cosmetics': 'vt-cosmetics',
  '260221 relics': 'relics',
  '260322 oliveyoung': 'oliveyoung',
  '260326 kijibae': 'kijibae',
  '260331 mediheal': 'mediheal',
  '260405 social media': 'social-media',
  '260816 muguhada': 'muguhada',
  '260901 valley': 'valley',
  'olive-young': 'oliveyoung',
};

function decodeSegment(segment: string | undefined) {
  if (!segment) return '';

  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
}

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const segments = url.pathname
    .replace(/\/+$/, '')
    .split('/')
    .filter(Boolean);

  const source = decodeSegment(segments[1]).toLowerCase() as keyof typeof campaigns;
  const campaign = campaigns[source];

  if (
    (segments.length !== 2 && segments.length !== 3)
    || segments[0] !== 'go'
    || !Object.prototype.hasOwnProperty.call(campaigns, source)
  ) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
      },
    });
  }

  const requestedProjectSlug = decodeSegment(segments[2]).toLowerCase();
  const projectSlug = projectSlugs.has(requestedProjectSlug)
    ? requestedProjectSlug
    : legacyProjectSlugs[requestedProjectSlug];

  if (segments.length === 3 && !projectSlugs.has(projectSlug)) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
      },
    });
  }

  const analyticsControl = url.searchParams.get('analytics');

  url.pathname = projectSlug ? `/posts/${projectSlug}` : '/';
  url.search = '';
  url.hash = '';

  url.searchParams.set('utm_source', campaign.source);

  if (analyticsControl === 'off' || analyticsControl === 'on') {
    url.searchParams.set('analytics', analyticsControl);
  }

  return Response.redirect(url, 302);
}

export const config = {
  matcher: '/go/:path*',
  runtime: 'nodejs',
};
