import { handleHome } from './handlers/home.js';
import { handleUpload } from './handlers/upload.js';
import { handleSiteUpload } from './handlers/upload-site.js';
import { handleSite } from './handlers/site.js';
import { handlePublicContent, handleView, handleVerifyPassword } from './handlers/view.js';
import {
  handleCurrentUser,
  handleLogin,
  handleLogout,
  handleRegister,
  handleListShares,
} from './handlers/auth.js';
import { handleDeleteAsset, handleListAssets, handlePublishAsset } from './handlers/assets.js';
import {
  handleGalleryPage,
  handleGalleryItem,
  handleGalleryApi,
  handleRemixPage,
} from './handlers/gallery.js';
import { handleAbusePage, handleReportSubmit } from './handlers/report.js';
import { handleContactPage, handleWechatQr } from './handlers/contact.js';
import { handleGuidesIndex, handleGuidePage } from './handlers/guides.js';
import { handleBadgeRedirect } from './handlers/badge.js';
import { handleInvitePage } from './handlers/invite.js';
import { handleBenefitsPage } from './handlers/benefits.js';
import { handleDashboardPage } from './handlers/dashboard.js';
import { handleTemplatesPage, handleTemplatePreview } from './handlers/templates.js';
import { handleToolsIndex, handleToolPage } from './handlers/tools.js';
import { handleSeoSpec, handleSeoSpecApi } from './handlers/seo-spec.js';
import { handleRobotsTxt, handleSitemap, notFoundPage } from './handlers/seo.js';
import { handleAdminPage, handleAdminReportAction, handleAdminContentAction, handleAdminPreview } from './handlers/admin.js';
import { handleLegalPage } from './handlers/legal.js';
import { handleFeed } from './handlers/feed.js';
import { handleDemo } from './handlers/demo.js';
import { handleMcpGuide } from './handlers/mcp-guide.js';
import { handleCorsProxy, handleCorsKeyApi } from './handlers/cors-proxy.js';
import {
  handleLikeApi,
  handleProfileApi,
  handleProfilePage,
  renderAvatarResponse,
} from './handlers/community.js';
import {
  handleCreatePost,
  handleDeletePost,
  handleCreateComment,
  handleDeleteComment,
  handlePostPage,
  handleDiscussionPage,
} from './handlers/posts.js';
import { purgeExpiredFiles } from './handlers/purge.js';
import { getCurrentUser } from './auth.js';
import { handleStaticAssets } from './handlers/static.js';
import { handleStats, handleReport } from './handlers/stats.js';
import { handleEditPage, handleManagePage, handleEditSave } from './handlers/manage.js';
import { handleApiCatalog } from './handlers/api-catalog.js';
import { handleAuthMd } from './handlers/auth-md.js';
import { handleLlmsTxt, handleLlmsFullTxt } from './handlers/llms-txt.js';
import { handleOAuthProtectedResource } from './handlers/oauth-metadata.js';
import { handleMcpManifest } from './handlers/mcp-manifest.js';
import { handleOAuthAuthorizationServer } from './handlers/oauth-auth-server.js';
import { handleAgentCard } from './handlers/agent-card.js';
import { handleA2a } from './handlers/a2a.js';
import { handleAgentSkillsIndex } from './handlers/agent-skills.js';
import { handleMcpServerCard } from './handlers/mcp-server-card.js';
import { handleStandardServerCard } from './handlers/mcp-server-card-standard.js';
import { handleAiCatalog } from './handlers/ai-catalog.js';
import { handleMcpRegistryAuth } from './handlers/mcp-registry-auth.js';
import { handleRenderBeacon } from './handlers/beacon.js';
import { handleSealKeeperClaim } from './handlers/sealkeeper-claim.js';
import { handleMcp } from './handlers/mcp.js';
import { handleOAuthToken, handleOAuthAuthorize, handleOAuthLogin, handleOAuthConsent, handleOAuthCallback } from './handlers/oauth-token.js';
import { handleGoogleAuth, handleGoogleCallback, handleGitHubAuth, handleGitHubCallback } from './handlers/oauth-social.js';
import { handleHttpMessageSignaturesDirectory } from './handlers/http-message-signatures.js';
import { handleLandingPage } from './handlers/landing.js';
import { applySecurityHeaders, json } from './security.js';
import { resolveLang } from './i18n.js';
import { runDailyMonitor, sweepRecentUploads } from './handlers/monitor.js';
import { recordPageView, recordBotHit, recordTrafficFlow } from './handlers/traffic.js';
import { handleToolEvent } from './handlers/tool-events.js';

const LEGACY_REDIRECTS = {
  '/share-ai-generated-html': '/guides/share-ai-generated-html',
  '/publish': '/ai-html-publish',
  '/research': '/guides',
  '/tools/open-graph-preview': '/html-viewer',
  '/tools/utm-builder': '/tools',
  '/tools/color-contrast-checker': '/tools',
  '/tools/unix-timestamp-converter': '/tools',
  '/tools/hash-generator': '/tools',
  '/tools/uuid-generator': '/tools',
  '/tools/url-encoder': '/tools',
  '/tools/markdown-to-html': '/tools',
  '/tools/url-encode-decode': '/tools',
};

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#a34d2c"/>
<path d="M20 15h20l9 9v25H20z" fill="none" stroke="#fbf7ee" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M40 15v9h9" fill="none" stroke="#fbf7ee" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M27 34h14M27 41h9" stroke="#fbf7ee" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

export default {
  // Cron entry point.
  //
  //   0 1 * * *   daily analytics + SEO snapshot (09:00 CST)
  //   0 * * * *   hourly re-scan of recent uploads, so a credential kit is not
  //               left live until the next morning (GSC found 41861a7713 first)
  async scheduled(event, env, ctx) {
    const cron = String((event && event.cron) || '');
    if (cron !== '0 1 * * *') {
      ctx.waitUntil(
        sweepRecentUploads(env).catch((error) => console.error('[Sweep] fatal:', error))
      );
      return;
    }
    ctx.waitUntil(runDailyMonitor(env).catch((error) => console.error('[Monitor] fatal:', error)));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let response;

    // Canonicalise production URLs: www and plain HTTP both redirect to
    // https://openanthropic.com so search engines only ever see one origin.
    // Local dev (wrangler dev on http://localhost) is left alone.
    const isProdHost =
      url.hostname === 'openanthropic.com' || url.hostname === 'www.openanthropic.com';
    if (isProdHost && (url.hostname === 'www.openanthropic.com' || url.protocol === 'http:')) {
      const target = new URL(request.url);
      target.protocol = 'https:';
      if (url.hostname === 'www.openanthropic.com') {
        target.hostname = 'openanthropic.com';
      }
      const status = request.method === 'GET' || request.method === 'HEAD' ? 301 : 308;
      return Response.redirect(target.toString(), status);
    }

    // Trailing-slash variants used to fall through to the 404 handler, so
    // /html-viewer/ and /guides/<slug>/ 404'd while the real page lived one
    // slash away. Collapse them onto the canonical URL instead. Multi-file site
    // uploads (/s/<id>/) and the API are intentionally left alone.
    if (
      (request.method === 'GET' || request.method === 'HEAD') &&
      url.pathname.length > 1 &&
      url.pathname.endsWith('/') &&
      !url.pathname.startsWith('/s/') &&
      !url.pathname.startsWith('/api/') &&
      !url.pathname.startsWith('/.well-known/')
    ) {
      const target = new URL(request.url);
      target.pathname = url.pathname.replace(/\/+$/, '');
      return Response.redirect(target.toString(), 301);
    }

    // HEAD must behave like GET (same status + headers, no body). Routers
    // gate HTML/API routes on GET, which used to make every HEAD 404.
    const isHead = request.method === 'HEAD';
    if (isHead) {
      request = new Request(request.url, { method: 'GET', headers: request.headers });
    }

    try {
      const legacyTarget =
        request.method === 'GET' && Object.prototype.hasOwnProperty.call(LEGACY_REDIRECTS, url.pathname)
          ? LEGACY_REDIRECTS[url.pathname]
          : null;
      if (legacyTarget) {
        response = new Response(null, {
          status: 301,
          headers: {
            Location: `${legacyTarget}${url.search}`,
            'Cache-Control': 'public, max-age=86400',
          },
        });
      } else if (url.pathname === '/seo-spec') {
        response = handleSeoSpec(request);
      } else if (url.pathname === '/api/tool-event' && request.method === 'POST') {
        response = await handleToolEvent(request, env);
      } else if (url.pathname === '/api/seo-spec') {
        response = handleSeoSpecApi(request);
      } else if (url.pathname === '/dashboard') {
        response = await handleDashboardPage(request, env);
      } else if (url.pathname === '/tools') {
        response = await handleToolsIndex(request, env);
      } else if (url.pathname.startsWith('/tools/') && request.method === 'GET') {
        response = await handleToolPage(request, env, url.pathname.slice('/tools/'.length));
      } else if (url.pathname === '/templates') {
        response = await handleTemplatesPage(request, env);
      } else if (url.pathname.startsWith('/templates/') && request.method === 'GET') {
        response = handleTemplatePreview(url.pathname.slice('/templates/'.length));
      } else if (url.pathname === '/benefits') {
        response = await handleBenefitsPage(request, env);
      } else if (url.pathname === '/invite') {
        response = await handleInvitePage(request, env);
      } else if (url.pathname === '/badge') {
        response = await handleBadgeRedirect(request, env, ctx);
      } else if (url.pathname === '/.well-known/api-catalog') {
        response = handleApiCatalog(request);
      } else if (url.pathname === '/.well-known/oauth-protected-resource') {
        response = handleOAuthProtectedResource(request);
      } else if (url.pathname === '/.well-known/oauth-protected-resource/mcp') {
        // Primary RFC 9728 location for an endpoint at /mcp; clients try this
        // before the origin-level fallback.
        response = handleOAuthProtectedResource(request);
      } else if (url.pathname === '/.well-known/mcp.json') {
        response = handleMcpManifest();
      } else if (url.pathname === '/.well-known/oauth-authorization-server') {
        response = handleOAuthAuthorizationServer(request);
      } else if (url.pathname === '/.well-known/agent-card.json') {
        response = handleAgentCard(request);
      } else if (url.pathname === '/a2a') {
        response = await handleA2a(request, env);
      } else if (url.pathname === '/.well-known/agent-skills/index.json') {
        response = await handleAgentSkillsIndex(request, env);
      } else if (url.pathname === '/.well-known/mcp/server-card.json') {
        response = handleMcpServerCard(request);
      } else if (url.pathname === '/.well-known/ai-catalog.json') {
        response = handleAiCatalog(request);
      } else if (url.pathname === '/mcp/server-card') {
        // SEP-2127 reserves <streamable-http-url>/server-card, so the card for
        // /mcp lives here rather than under /.well-known.
        response = handleStandardServerCard(request);
      } else if (url.pathname === '/.well-known/mcp-registry-auth') {
        response = handleMcpRegistryAuth();
      } else if (url.pathname === '/api/beacon') {
        response = await handleRenderBeacon(request, env);
      } else if (url.pathname === '/.well-known/sealkeeper-claim.txt') {
        response = handleSealKeeperClaim();
      } else if (url.pathname === '/mcp') {
        response = await handleMcp(request, env);
      } else if (url.pathname === '/oauth/token') {
        response = await handleOAuthToken(request, env);
      } else if (url.pathname === '/oauth/authorize') {
        response = await handleOAuthAuthorize(request, env);
      } else if (url.pathname === '/oauth/login') {
        response = await handleOAuthLogin(request, env);
      } else if (url.pathname === '/oauth/consent') {
        response = await handleOAuthConsent(request, env);
      } else if (url.pathname === '/oauth/callback') {
        response = await handleOAuthCallback(request, env);
      } else if (url.pathname === '/oauth/google') {
        response = await handleGoogleAuth(request, env);
      } else if (url.pathname === '/oauth/google/callback') {
        response = await handleGoogleCallback(request, env);
      } else if (url.pathname === '/oauth/github') {
        response = await handleGitHubAuth(request, env);
      } else if (url.pathname === '/oauth/github/callback') {
        response = await handleGitHubCallback(request, env);
      } else if (url.pathname === '/.well-known/http-message-signatures-directory') {
        response = await handleHttpMessageSignaturesDirectory(request);
      } else if (url.pathname === '/auth.md') {
        response = handleAuthMd(request);
      } else if (url.pathname === '/llms.txt') {
        response = handleLlmsTxt(request);
      } else if (url.pathname === '/llms-full.txt') {
        response = handleLlmsFullTxt(request);
      } else if (url.pathname === '/terms') {
        response = handleLegalPage('terms', request);
      } else if (url.pathname === '/privacy') {
        response = handleLegalPage('privacy', request);
      } else if (url.pathname === '/feed.xml') {
        response = await handleFeed(request, env);
      } else if (url.pathname === '/demo') {
        response = await handleDemo(request, env);
        // Opportunistic housekeeping: expired shares are purged from D1 + R2.
        if (ctx && typeof ctx.waitUntil === 'function') {
          ctx.waitUntil(purgeExpiredFiles(env, 50));
        }
      } else if (url.pathname === '/mcp-guide') {
        response = handleMcpGuide(request);
      } else if (url.pathname === '/contact') {
        response = await handleContactPage(request, env);
      } else if (url.pathname.startsWith('/admin/preview/')) {
        const previewId = url.pathname.slice('/admin/preview/'.length);
        response = await handleAdminPreview(request, env, previewId);
      } else if (url.pathname === '/admin') {
        response = await handleAdminPage(request, env);
      } else if (url.pathname === '/api/admin/reports' && request.method === 'POST') {
        response = await handleAdminReportAction(request, env);
      } else if (url.pathname === '/api/admin/content' && request.method === 'POST') {
        response = await handleAdminContentAction(request, env);
      } else if (url.pathname === '/guides') {
        response = await handleGuidesIndex(request, env);
      } else if (url.pathname.startsWith('/guides/')) {
        response = await handleGuidePage(
          request,
          env,
          decodeURIComponent(url.pathname.slice('/guides/'.length))
        );
      } else if (url.pathname === '/wechat-qrcode.jpg') {
        response = await handleWechatQr(request, env);
      } else if (url.pathname === '/corsproxy') {
        response = await handleCorsProxy(request, env);
      } else if (['/html-viewer', '/code-share', '/codepen-alternative', '/ai-html-publish', '/chatgpt-html-share'].includes(url.pathname)) {
        response = await handleLandingPage(request, env, url.pathname, resolveLang(request));
      } else if (url.pathname === '/dab46c9c750b7c083d5723b8ed9653a5.txt') {
        response = new Response('dab46c9c750b7c083d5723b8ed9653a5', {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      } else if (url.pathname === '/robots.txt') {
        response = handleRobotsTxt();
      } else if (url.pathname === '/sitemap.xml') {
        response = await handleSitemap(env);
      } else if (url.pathname === '/extension.zip') {
        response = await env.MY_BUCKET.get('extension.zip');
        if (!response) {
          response = new Response('Not Found', { status: 404 });
        } else {
          response = new Response(response.body, {
            headers: {
              'Content-Type': 'application/zip',
              'Content-Disposition': 'attachment; filename="oh-my-share-extension.zip"',
            },
          });
        }
      } else if (url.pathname === '/icon.svg') {
        response = new Response(ICON_SVG, {
          headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' },
        });
      } else if (url.pathname === '/favicon.ico') {
        response = new Response(ICON_SVG, {
          headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' },
        });
      } else if (url.pathname === '/og-image.png') {
        response = await handleStaticAssets(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/upload-site') {
        response = await handleSiteUpload(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/upload') {
        response = await handleUpload(request, env);
      } else if (request.method === 'POST' && url.pathname.startsWith('/api/edit/')) {
        response = await handleEditSave(request, env);
      } else if (request.method === 'POST' && url.pathname.startsWith('/api/verify-password/')) {
        response = await handleVerifyPassword(request, env);
      } else if (request.method === 'GET' && url.pathname.startsWith('/api/stats/')) {
        response = await handleStats(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/auth/register') {
        response = await handleRegister(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/auth/login') {
        response = await handleLogin(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/auth/logout') {
        response = await handleLogout(request, env);
      } else if (request.method === 'GET' && url.pathname === '/api/auth/me') {
        response = await handleCurrentUser(request, env);
      } else if (request.method === 'GET' && url.pathname === '/api/assets') {
        response = await handleListAssets(request, env);
      } else if (request.method === 'POST' && url.pathname.startsWith('/api/assets/') && url.pathname.endsWith('/publish')) {
        const rawId = url.pathname.slice('/api/assets/'.length, -'/publish'.length);
        let id = rawId;
        try {
          id = decodeURIComponent(rawId);
        } catch {
          id = '';
        }
        try {
          response = await handlePublishAsset(request, env, id);
        } catch (error) {
          console.error('Publish asset route error:', error);
          response = json({ error: 'Publish failed', code: 'errPublishFailed' }, 503, {
            'Cache-Control': 'no-store',
          });
        }
      } else if (request.method === 'GET' && url.pathname === '/gallery') {
        response = await handleGalleryPage(request, env);
      } else if (request.method === 'GET' && url.pathname.startsWith('/gallery/')) {
        response = await handleGalleryItem(request, env, url.pathname.slice('/gallery/'.length));
      } else if (request.method === 'GET' && url.pathname === '/community') {
        response = await handleDiscussionPage(request, env);
      } else if (request.method === 'GET' && url.pathname.startsWith('/post/')) {
        const postId = url.pathname.slice(6);
        response = /^[A-Za-z0-9-]{1,64}$/.test(postId)
          ? await handlePostPage(request, env, postId)
          : new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      } else if (request.method === 'GET' && url.pathname.startsWith('/u/')) {
        const profileId = url.pathname.slice(3);
        response = /^[A-Za-z0-9-]{1,64}$/.test(profileId)
          ? await handleProfilePage(request, env, profileId)
          : new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      } else if (request.method === 'GET' && url.pathname.startsWith('/avatar/')) {
        const avatarMatch = url.pathname.match(/^\/avatar\/([A-Za-z0-9-]{1,64})\.svg$/);
        response = avatarMatch
          ? renderAvatarResponse(avatarMatch[1])
          : new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      } else if (request.method === 'GET' && url.pathname.startsWith('/remix/')) {
        response = await handleRemixPage(request, env, url.pathname.slice('/remix/'.length));
      } else if (request.method === 'GET' && url.pathname === '/api/gallery') {
        response = await handleGalleryApi(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/report') {
        response = await handleReportSubmit(request, env);
      } else if (request.method === 'GET' && url.pathname === '/abuse') {
        response = await handleAbusePage(request, env);
      } else if (request.method === 'GET' && url.pathname === '/api/shares') {
        response = await handleListShares(request, env);
      } else if (url.pathname === '/api/cors-key') {
        response = await handleCorsKeyApi(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/likes') {
        response = await handleLikeApi(request, env);
      } else if (request.method === 'POST' && url.pathname === '/api/posts') {
        response = await handleCreatePost(request, env);
      } else if (request.method === 'DELETE' && url.pathname.startsWith('/api/posts/')) {
        const rawPostId = url.pathname.slice('/api/posts/'.length);
        let postId = rawPostId;
        try {
          postId = decodeURIComponent(rawPostId);
        } catch {
          postId = '';
        }
        response = await handleDeletePost(request, env, postId);
      } else if (request.method === 'POST' && url.pathname === '/api/comments') {
        response = await handleCreateComment(request, env);
      } else if (request.method === 'DELETE' && url.pathname.startsWith('/api/comments/')) {
        const rawCommentId = url.pathname.slice('/api/comments/'.length);
        let commentId = rawCommentId;
        try {
          commentId = decodeURIComponent(rawCommentId);
        } catch {
          commentId = '';
        }
        response = await handleDeleteComment(request, env, commentId);
      } else if (request.method === 'POST' && url.pathname === '/api/profile') {
        response = await handleProfileApi(request, env);
      } else if (request.method === 'DELETE' && url.pathname.startsWith('/api/assets/')) {
        const rawId = url.pathname.slice('/api/assets/'.length);
        let id = rawId;
        try {
          id = decodeURIComponent(rawId);
        } catch {
          id = '';
        }
        try {
          response = await handleDeleteAsset(request, env, id);
        } catch (error) {
          console.error('Delete asset route error:', error);
          response = json({ error: 'Delete failed', code: 'errDeleteFailed' }, 503, {
            'Cache-Control': 'no-store',
          });
        }
      } else if (request.method === 'GET' && url.pathname.startsWith('/api/content/')) {
        response = await handlePublicContent(request, env);
      } else if (url.pathname.startsWith('/edit/')) {
        response = await handleEditPage(request, env);
      } else if (url.pathname.startsWith('/manage/')) {
        response = await handleManagePage(request, env);
      } else if (url.pathname === '/report') {
        response = await handleReport(request, env);
      } else if ((request.method === 'GET' || request.method === 'HEAD') && /^\/s\/[a-z0-9-]+/i.test(url.pathname)) {
        response = await handleSite(request, env);
      } else if (request.method === 'GET' && url.pathname.startsWith('/view/')) {
        response = await handleView(request, env);
      } else if (request.method === 'GET' && url.pathname === '/') {
        response = await handleHome(request, env);
      } else {
        response = new Response(notFoundPage(resolveLang(request), await getCurrentUser(request, env)), {
          status: 404,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag': 'noindex',
          },
        });
      }
    } catch (error) {
      console.error('Unhandled error:', error);
      response = json({ error: 'Internal error', code: 'errInternal' }, 500);
    }

    // Persist explicit language choices (?lang=) so every page stays in sync
    const langParam = url.searchParams.get('lang');
    if (langParam === 'zh' || langParam === 'en') {
      try {
        response.headers.append(
          'Set-Cookie',
          `osh_lang=${langParam}; Path=/; Max-Age=31536000; SameSite=Lax`
        );
      } catch {
        // immutable response headers (e.g. Response.redirect) — skip
      }
    }

    const finalResponse = applySecurityHeaders(response);

    if (isHead) {
      return new Response(null, {
        status: finalResponse.status,
        statusText: finalResponse.statusText,
        headers: finalResponse.headers,
      });
    }

    const tracked = recordPageView(request, env, finalResponse);
    if (tracked && ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(tracked);
    }

    const botTracked = recordBotHit(request, env, finalResponse);
    if (botTracked && ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(botTracked);
    }

    // Counts every HTML request, including the ones recordPageView discards,
    // so the daily report can state how much traffic was invalid.
    const flowTracked = recordTrafficFlow(request, env, finalResponse);
    if (flowTracked && ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(flowTracked);
    }

    return finalResponse;
  },
};
