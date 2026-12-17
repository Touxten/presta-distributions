import fs from 'node:fs';
const releases=JSON.parse(fs.readFileSync('manifests/releases.json'));
const repo='https://github.com/Touxten/presta-distributions';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sourceRepo=r=>r.sourceRepo || 'https://github.com/PrestaShop/PrestaShop';
const asset=(r,a)=>`${r.downloadRepo || repo}/releases/download/${r.tag}/${encodeURIComponent(a)}`;
const latest=releases.find(r=>!r.prerelease);
const releaseDate = release => Date.parse(release.date + " 12:00:00 UTC");
const security = JSON.parse(fs.readFileSync('manifests/security.json'));
const advisories = JSON.parse(fs.readFileSync('manifests/affected-core.json'));
const versionOrder = new Intl.Collator('en', {numeric: true});
const severityLabels = {low: 'Faible', medium: 'Modérée', high: 'Élevée', critical: 'Critique'};
const scoreFormat = new Intl.NumberFormat('fr-FR', {minimumFractionDigits: 1});
function securityBadge(r) {
  const version = r.sourceVersion || (['9.1.6', '9.1.7', '9.1.8'].includes(r.version) ? '9.1.5' : r.version);
  if (version.includes('-')) return '<p class="security">Exposition de la préversion non évaluée</p>';
  const backports = new Set((security[r.version] || []).map(fix => fix.source));
  const affected = advisories.filter(a => (a.affectedVersions
    ? a.affectedVersions.includes(r.version)
    : versionOrder.compare(version, a.affectedFrom) >= 0 && versionOrder.compare(version, a.fixedIn) < 0)
    && !backports.has(a.source));
  if (!affected.length) return '';
  const count = new Set(affected.map(a => a.cve).filter(Boolean)).size;
  const label = `${count ? count + ' CVE · ' : ''}${affected.length} avis au total`;
  const items = affected.map(a => {
    const record = a.cve ? `<a href="https://www.cve.org/CVERecord?id=${esc(a.cve)}">${esc(a.cve)}</a> · ` : '';
    const rating = a.cvss ? `<b>${scoreFormat.format(a.cvss.score)}/10 · ${severityLabels[a.cvss.severity]}</b> (CVSS ${esc(a.cvss.version)})<br>` : '';
    return `<li>${esc(a.title)}<br>${a.description ? esc(a.description) + "<br>" : ""}${rating}${record}<a href="${esc(a.source)}">${esc(a.sourceLabel || a.source.split('/').pop())}</a> · Corrigé en ${esc(a.fixedLabel || a.fixedIn)}</li>`;
  });
  const ref = r.notes || sourceRepo(r) + '/releases/tag/' + (r.sourceTag || r.version);
  return `<details class="security"><summary aria-label="${esc(label)} · Vulnérabilités de la ${esc(r.label || r.version)}">${esc(label)}</summary><div class="security-content"><a href="${esc(ref)}">Version sur GitHub ↗</a> · <a href="https://github.com/PrestaShop/PrestaShop/security/advisories">Avis officiels PrestaShop ↗</a><ul>${items.join('')}</ul></div></details>`;
}
const byDate = [...releases].sort((a, b) => releaseDate(b) - releaseDate(a));
function articleLinks(r) {
  if (!r.articleUrl) return '';
  const announcement = `<a class="source" href="${esc(r.articleUrl)}">Article officiel ↗</a>`;
  if (!r.installerArticleUrl) return announcement;
  return announcement + `<a class="source" href="${esc(r.installerArticleUrl)}">Article sur l’installateur ↗</a>`;
}
function releaseBadge(r) {
  if (!r.fork) return `<span class="badge ${r.prerelease ? 'preview' : ''}">${r.prerelease ? 'Préversion' : 'Stable'}</span>`;
  const message = r.version === '9.1.6'
    ? 'Tests limités à une mise à jour sur une boutique de démonstration. Cette édition n’a pas été testée en production.'
    : 'L’installation et la mise à jour de cette édition n’ont pas été testées de bout en bout.';
  const id = 'warning-' + esc(r.version);
  return `<span class="community-warning"><button type="button" class="badge" aria-describedby="${id}">Communautaire · Thomas Roux · non officielle <span aria-hidden="true">⚠️</span></button><span class="community-tip" role="tooltip" id="${id}" hidden>${message}</span></span>`;
}
const rows=byDate.map(r=>`<tr id="version-${esc(r.version)}" data-kind="${r.fork?'fork':r.prerelease?'preview':'stable'}" data-version="${esc(r.version)}" data-date="${releaseDate(r)}" data-bytes="${r.assets[0].bytes}"><td><strong>${esc(r.label || r.version)}</strong>${releaseBadge(r)}${securityBadge(r)}</td><td class="date">${new Date(r.date+' 12:00:00 UTC').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}</td><td>${(r.assets[0].bytes/1048576).toFixed(1).replace('.',',')} Mo</td><td><a class="download" href="${asset(r,r.assets[0].name)}" aria-label="Télécharger le ZIP ${esc(r.version)}">ZIP <span aria-hidden="true">↗</span></a><a href="${asset(r,r.assets[1].name)}" aria-label="Télécharger le XML ${esc(r.version)}">XML</a><a href="${asset(r,'SHA256SUMS')}" aria-label="Empreintes SHA-256 ${esc(r.version)}">SHA-256</a></td><td>${articleLinks(r)}<a class="source" href="${r.notes || sourceRepo(r)+'/releases/tag/'+(r.sourceTag || r.version)}">Notes de version ↗</a><a class="commit" href="${sourceRepo(r)}/commit/${r.sourceCommit}">${r.sourceCommit.slice(0,8)}</a></td></tr>`).join('\n');
let template=fs.readFileSync('site/template.html','utf8');
const news = [
  { date: "2026-12-17", content: `<h3>9.1.8 communautaire de Thomas Roux</h3>
<p>Cette édition reprend notre 9.1.7 et ajoute le correctif de protection des outils de debug Symfony inclus dans la 9.2.2 officielle. Il est intégré au cœur, sans override.</p>
<p>Les 509 tests unitaires ciblés passent. Les tests d’intégration sur une boutique, l’installation et la mise à jour complètes de cette édition restent à effectuer.</p>
<div class="about-links"><a href="#version-9.1.8">ZIP et XML de la 9.1.8 ↗</a><a href="https://github.com/Touxten/PrestaShop/compare/v9.1.7...v9.1.8">Voir les changements ↗</a><a href="https://github.com/Touxten/presta-distributions/blob/main/rapports/tests-9.1.8.md">Rapport de tests ↗</a></div>` },
  { date: "2026-12-17", content: `<h3>PrestaShop 9.2.2 standard</h3>
<p>Compilation du tag officiel 9.2.2, qui inclut des corrections de bugs et le durcissement de l’accès aux outils de debug Symfony. Le ZIP et son XML de mise à jour sont disponibles avec leurs empreintes SHA-256.</p>
<div class="about-links"><a href="#version-9.2.2">ZIP et XML de la 9.2.2 ↗</a><a href="https://github.com/PrestaShop/PrestaShop/releases/tag/9.2.2">Notes officielles ↗</a><a href="https://build.prestashop-project.org/news/2026/prestashop-9-2-2-upcoming-security-release/">Annonce officielle ↗</a></div>` },
  { date: "2026-12-01", content: `<h3>9.1.7 communautaire de Thomas Roux</h3>
<p>Cette édition reprend la 9.1.6 et intègre trois correctifs dans le cœur, sans override : #43419, #43525 et #43579. Les antislashs sont normalisés avant la vérification du domaine pour bloquer le contournement de redirection décrit dans cette PR.</p>
<p>Les redirections après déconnexion sont aussi limitées aux domaines autorisés et les paramètres back malformés sont neutralisés. La PR #43525 est fusionnée en amont ; #43419 et #43579 étaient encore ouvertes lors de cette compilation. Les 482 tests unitaires ciblés passent. L’installation et la mise à jour de la 9.1.7 n’ont pas été testées de bout en bout.</p>
<div class="about-links"><a href="#version-9.1.7">ZIP et XML de la 9.1.7 ↗</a><a href="https://github.com/Touxten/PrestaShop/compare/v9.1.6...v9.1.7">Voir les changements ↗</a><a href="https://github.com/PrestaShop/PrestaShop/pull/43419">PR #43419 ↗</a><a href="https://github.com/PrestaShop/PrestaShop/pull/43525">PR #43525 ↗</a><a href="https://github.com/PrestaShop/PrestaShop/pull/43579">PR #43579 ↗</a><a href="https://github.com/Touxten/presta-distributions/blob/main/rapports/tests-9.1.7.md">Rapport de tests ↗</a></div>` },
  { date: "2026-11-09", content: `<h3>PrestaShop 9.2.1 standard</h3>
<p>Cette compilation du tag officiel 9.2.1 intègre notamment des correctifs de sécurité pour les accès API et le webservice multiboutique.</p>
<div class="about-links"><a href="#version-9.2.1">ZIP et XML de la 9.2.1 ↗</a><a href="https://github.com/PrestaShop/PrestaShop/releases/tag/9.2.1">Notes officielles ↗</a><a href="${esc(releases.find(r => r.version === '9.2.1').articleUrl)}">Article officiel ↗</a></div>` },
  { date: "2026-11-09", content: `<h3>9.1.6 communautaire de Thomas Roux</h3>
<p>Cette édition du fork de Thomas Roux reprend les correctifs de sécurité de la 9.2.1 sur la base de la 9.1.5. La mise à jour depuis la 9.1.5 a été testée avec Update Assistant sur une boutique de démonstration.</p>
<div class="about-links"><a href="#version-9.1.6">ZIP et XML de la 9.1.6 ↗</a><a href="https://github.com/Touxten/PrestaShop/compare/aee413eedd5fdc5053f28fb998da4b7e286cf641...v9.1.6">Voir les changements ↗</a><a href="https://github.com/Touxten/presta-distributions/blob/main/rapports/tests-9.1.6.md">Rapport de tests 9.1.6 sur GitHub ↗</a></div>` },
];
const newsDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
const newsHtml = news.sort((a, b) => b.date.localeCompare(a.date)).map(item => {
  const id = item.id ? ` id="${esc(item.id)}"` : '';
  return `<article${id}><p><time datetime="${item.date}">${newsDate.format(new Date(item.date))}</time></p>
${item.content}</article>`;
}).join('\n');
template = template.replace('<!-- NEWS -->', newsHtml);
template=template.replace('<!-- RELEASE_ROWS -->',rows).replace('{{COUNT}}',byDate.length).replaceAll('{{LATEST}}',latest.version).replaceAll('{{LATEST_ZIP}}',asset(latest,latest.assets[0].name)).replaceAll('{{LATEST_XML}}',asset(latest,latest.assets[1].name));
fs.writeFileSync('site/index.html',template);
console.log('Built static catalogue');
