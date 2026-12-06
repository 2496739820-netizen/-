import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { access, readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test, { after, before } from "node:test";

const projectDirectory = fileURLToPath(new URL("..", import.meta.url));
const port = 3400 + (process.pid % 1000);
const baseUrl = `http://127.0.0.1:${port}`;
const metricSnapshot = JSON.parse(
  await readFile(new URL("../app/components/hupai-portfolio/xhs-metrics.json", import.meta.url), "utf8"),
);
const formatInteger = (value) => new Intl.NumberFormat("zh-CN").format(value);
let server;

before(async () => {
  const output = [];
  server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: projectDirectory,
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server.stdout.on("data", (chunk) => output.push(chunk.toString()));
  server.stderr.on("data", (chunk) => output.push(chunk.toString()));

  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js test server exited early:\n${output.join("")}`);
    }
    try {
      const response = await fetch(baseUrl);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Next.js test server did not become ready:\n${output.join("")}`);
});

after(() => {
  server?.kill("SIGTERM");
});

async function render() {
  return fetch(baseUrl, { headers: { accept: "text/html" } });
}

test("server-renders the high-end eyewear new-media portfolio", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="zh-CN">/i);
  assert.match(html, /庄澍凯｜高端眼镜门店新媒体运营作品集/);
  assert.match(html, /把线上内容/);
  assert.match(html, /接到门店成交/);
  assert.doesNotMatch(html, /把线上内容，|接到门店成交。/);
  assert.match(html, /能力处方/);
  assert.match(html, /data-character-layout="shoulder-left"/);
  assert.match(html, /data-character-variant="small-feet"/);
  assert.match(html, /src="\/zhuang-shukai-shoulder-small-feet\.png"/);
  assert.match(html, /内容策划/);
  assert.match(html, /账号运营/);
  assert.match(html, /到店转化/);
  assert.match(html, /影像制作/);
  assert.match(html, /数据复盘/);
  assert.match(html, /平台投流/);
  assert.match(html, /相对能力重心/);
  assert.match(html, /aria-label="能力点选"/);
  assert.match(html, /aria-label="影像制作 10 分"/);
  assert.match(html, /id="radar-evidence"/);
  assert.match(html, /点选一项能力/);
  assert.match(html, /查看虎派经历\s+<svg[^>]*class="action-icon"/);
  assert.match(html, /下载简历\s+<svg[^>]*class="action-icon"/);
  const radar = await readFile(new URL("../app/components/CapabilityRadar.tsx", import.meta.url), "utf8");
  const evidenceTargets = [...radar.matchAll(/href: "#([a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.equal(evidenceTargets.length, 6);
  for (const target of evidenceTargets) assert.ok(html.includes(`id="${target}"`), target);
  assert.match(html, /aria-pressed="false"/);
  assert.match(html, /高端眼镜门店/);
  assert.match(html, /粤港澳大湾区/);
  assert.match(html, /求职中/);
  assert.match(html, /虎派眼镜/);
  assert.doesNotMatch(html, /class="section-heading"/);
  assert.doesNotMatch(html, /01 \/ Flagship experience|2024\.05 — 至今|负责小红书主账号全链路运营/);

  assert.match(html, /3W\+/);
  assert.match(html, /月均到店新客 GMV/);
  assert.match(html, /8W\+/);
  assert.match(html, /月度最高 GMV/);
  assert.match(html, /60\+/);
  assert.match(html, /月均有效客资/);
  assert.match(html, /30%/);
  assert.match(html, /约贡献门店总业绩/);
  assert.doesNotMatch(html, /具体统计口径可在沟通中进一步说明/);

  assert.match(html, /种草、测评与门店探店/);
  assert.match(html, /员工账号矩阵/);
  assert.match(html, /大众点评、抖音小店与京东/);
  assert.match(html, /<ol[^>]*class="case-progress"[^>]*data-active-step="0"[^>]*aria-label="虎派运营方法步骤"/);
  assert.equal((html.match(/class="case-card(?: is-active)?"/g) ?? []).length, 3);
  assert.match(html, /class="case-card is-active"[^>]*aria-current="step"/);
  assert.match(html, /需求洞察/);
  assert.match(html, /内容生产/);
  assert.match(html, /投流测试/);
  assert.match(html, /咨询到店/);
  assert.match(html, /800\+/);
  assert.match(html, /CPC 稳定控制在 1 元以内/);

  assert.match(html, /2496739820@qq\.com/);
  assert.match(html, /<button[^>]*class="nav-cta"[^>]*aria-haspopup="dialog"/);
  assert.match(html, /aria-controls="contact-badge-modal"/);
  assert.doesNotMatch(html, /<a[^>]*class="nav-cta"[^>]*mailto:/);
  assert.match(html, /<a href="mailto:2496739820@qq\.com"/);
  assert.match(html, /href="\/zhuang-shukai-resume\.pdf"[^>]*download/);
  assert.match(html, /Zhuang Shukai/);
  assert.match(html, /class="brand-avatar"/);
  assert.match(html, /高端眼镜门店新媒体运营/);
  assert.match(html, /\/og-clean\.png/);

  assert.doesNotMatch(html, /15815347183/);
  assert.doesNotMatch(html, /把画面做成|把注意力变成增长/);
  assert.doesNotMatch(html, /Content operator \/ Visual storyteller/);
  assert.doesNotMatch(html, /src="\/zhuang-shukai-portrait\.jpg"/);
  assert.doesNotMatch(html, /class="brand-mark"[^>]*>ZS/);
  assert.doesNotMatch(html, /一条可验证的门店运营链路/);
  assert.doesNotMatch(html, /用户与产品洞察|账号与流量运营|客资与到店转化/);
  assert.doesNotMatch(html, /把眼镜内容做成信任|把线上流量带到门店/);
  assert.doesNotMatch(html, /既能做内容|也对结果负责/);
  assert.doesNotMatch(html, /基于虎派门店实操与影像履历/);
  assert.doesNotMatch(html, />既能做内容，</);
  assert.doesNotMatch(html, />也对结果负责。</);
  assert.doesNotMatch(html, /hero\.mp4|class="video-bg"/i);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|SkeletonPreview/);

  assert.ok(html.indexOf("能力处方") < html.indexOf('id="hupai"'));
});

test("server-renders verifiable Hupai Xiaohongshu work evidence", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  const noteIds = [
    "66ab4132000000002701f16e",
    "69a16f6f0000000015038c2e",
    "6a4a0ea7000000001702df31",
    "699e5ebc000000001a029468",
    "68088f68000000001c03efac",
    "6819d3b60000000021003550",
  ];

  assert.match(html, /小红书内容作品/);
  assert.match(html, /虎\.派\.眼\.镜/);
  assert.match(html, /https:\/\/www\.xiaohongshu\.com\/user\/profile\/5fed68f20000000001009f77/);
  assert.match(html, new RegExp(`<span>粉丝<\\/span><strong>${metricSnapshot.hupai.followers}粉丝<\\/strong>`));
  assert.doesNotMatch(html, new RegExp(`<span>关注<\\/span><strong>${metricSnapshot.hupai.followers}粉丝<\\/strong>`));
  assert.match(html, new RegExp(`${metricSnapshot.hupai.followers}\\s*粉丝`));
  assert.match(html, new RegExp(`${metricSnapshot.hupai.likesAndSaves.replace(" ", "\\s*")}获赞与收藏`));
  assert.doesNotMatch(html, /每日同步数据/);
  assert.doesNotMatch(html, /数据快照/);
  assert.match(html, /林德伯格 全系列干货讲解/);
  assert.match(html, /日系 美系 欧系/);
  assert.match(html, /林德伯格 6537/);
  assert.match(html, /林德伯格 \| 最新全系列干货讲解🔥/);
  assert.match(html, /日系 - 美系 - 欧系，一个多元的眼镜宇宙！/);
  assert.match(html, /客订分享！林德伯格6537\+蔡司鎏金膜~/);
  const hupaiMetrics = noteIds.flatMap((noteId) => {
    const work = metricSnapshot.hupai.works[noteId];
    return [work.likes, work.saves];
  });
  for (const metric of hupaiMetrics) {
    assert.match(html, new RegExp(`>${metric}<`));
  }
  for (const noteId of noteIds) assert.match(html, new RegExp(noteId));

  assert.doesNotMatch(html, /<video\b/i);

  const imageLinks = [...html.matchAll(/<a[^>]*class="hupai-work-image-link"[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(imageLinks.length, 6);
  for (const [index, noteId] of noteIds.entries()) {
    assert.ok(imageLinks[index].includes(noteId), `cover ${index + 1} must link to ${noteId}`);
    assert.ok(imageLinks[index].includes("xsec_token="), `cover ${index + 1} must retain its access token`);
  }
  assert.doesNotMatch(html, /上方是可核实的作品样本|下方是可复用的运营方法/);
  assert.ok(html.indexOf("小红书内容作品") < html.indexOf('class="case-list"'));
});

test("server-renders an accessible dual-account Xiaohongshu evidence module", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  const personalProfileUrl = "https://www.xiaohongshu.com/user/profile/61ffe9a000000000100092c2";

  assert.match(html, /role="tablist"[^>]*aria-label="切换运营账号"/);
  assert.match(html, /<button(?=[^>]*\bid="hupai-account-tab")(?=[^>]*\brole="tab")(?=[^>]*\baria-controls="hupai-account-panel")(?=[^>]*\baria-selected="true")[^>]*>/);
  assert.match(html, /<button(?=[^>]*\bid="personal-account-tab")(?=[^>]*\brole="tab")(?=[^>]*\baria-controls="personal-account-panel")(?=[^>]*\baria-selected="false")[^>]*>/);
  assert.match(html, /<div(?=[^>]*\bid="hupai-account-panel")(?=[^>]*\brole="tabpanel")(?=[^>]*\baria-labelledby="hupai-account-tab")[^>]*>/);
  assert.match(html, /<div(?=[^>]*\bid="personal-account-panel")(?=[^>]*\brole="tabpanel")(?=[^>]*\baria-labelledby="personal-account-tab")(?=[^>]*\bhidden)[^>]*>/);

  assert.match(html, /白夜下/);
  assert.match(html, new RegExp(personalProfileUrl));
  assert.match(html, new RegExp(`<span>粉丝<\\/span><strong>${formatInteger(metricSnapshot.personal.followers)}<\\/strong>`));
  assert.match(html, new RegExp(`<span>获赞与收藏<\\/span><strong>${metricSnapshot.personal.likesAndSaves}<\\/strong>`));
  assert.match(html, /影视后期 · 视听语言知识/);
  assert.doesNotMatch(html, /数据快照/);
  assert.match(html, new RegExp(`>${metricSnapshot.personal.publishedNotes}<`));
  const maxPersonalViews = Math.max(...Object.values(metricSnapshot.personal.works).map((work) => work.views));
  assert.ok(html.includes(`${(maxPersonalViews / 10_000).toFixed(1)}万`));
  assert.match(html, new RegExp(formatInteger(metricSnapshot.personal.works.montage.likes)));
  assert.match(html, new RegExp(formatInteger(metricSnapshot.personal.works.montage.saves)));
  assert.doesNotMatch(html, />96</);
  assert.match(html, /表现蒙太奇/);
  assert.match(html, /角度/);
  assert.match(html, /叙事蒙太奇/);
  assert.match(html, /构图/);
  assert.match(html, /色彩/);
  assert.match(html, /声音设计/);
  assert.equal((html.match(/class="personal-work-card"/g) ?? []).length, 6);
  assert.doesNotMatch(html, /系列展示 \/ 待补完整数据/);
  const personalMetrics = Object.values(metricSnapshot.personal.works)
    .flatMap((work) => [work.views, work.likes])
    .map(formatInteger);
  for (const metric of personalMetrics) {
    assert.match(html, new RegExp(`>${metric}<`));
  }
  const personalNoteIds = [
    "647db32c0000000013031980",
    "643fe1770000000013006cc9",
    "646b256600000000270020c6",
    "648be41400000000120331f6",
    "65471a96000000001e02976e",
    "654222d8000000001e022020",
  ];
  assert.equal((html.match(new RegExp(personalProfileUrl, "g")) ?? []).length, 13);
  for (const noteId of personalNoteIds) assert.match(html, new RegExp(noteId));
  assert.equal((html.match(/>查看原笔记\s+<svg[^>]*class="action-icon"/g) ?? []).length, 12);
  assert.doesNotMatch(html, /每日同步数据/);
  assert.doesNotMatch(html, /backend-note-manager\.png/);
  assert.doesNotMatch(html, /15815347183/);
});

test("ships the verified portfolio assets and removes the unrelated video experience", async () => {
  const [page, radar, layout, css, resume, portrait, avatar, og, contactQr, cardModel, lanyardTexture, cardBase] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/CapabilityRadar.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/zhuang-shukai-resume.pdf", import.meta.url)),
    readFile(new URL("../public/zhuang-shukai-portrait.jpg", import.meta.url)),
    readFile(new URL("../public/brand-avatar.png", import.meta.url)),
    readFile(new URL("../public/og-clean.png", import.meta.url)),
    readFile(new URL("../public/contact-qr.png", import.meta.url)),
    readFile(new URL("../public/contact-card.glb", import.meta.url)),
    readFile(new URL("../public/contact-lanyard.png", import.meta.url)),
    readFile(new URL("../public/contact-card-base-dark.png", import.meta.url)),
  ]);

  assert.match(page, /高端眼镜门店　新媒体运营/);
  assert.doesNotMatch(page, /高端眼镜门店 · 新媒体运营/);
  assert.match(page, /href="\/zhuang-shukai-resume\.pdf"/);
  assert.match(page, /import \{ StandingCapability \} from "\.\/components\/StandingCapability"/);
  const standing = await readFile(new URL("../app/components/StandingCapability.tsx", import.meta.url), "utf8");
  assert.match(standing, /import \{ CapabilityRadar \} from "\.\/CapabilityRadar"/);
  assert.match(standing, /<CapabilityRadar \/>/);
  assert.match(standing, /src="\/zhuang-shukai-shoulder-small-feet\.png"/);
  await access(new URL("../public/zhuang-shukai-shoulder-small-feet.png", import.meta.url));
  assert.match(radar, /export function CapabilityRadar/);
  assert.match(radar, /className="radar-chart"/);
  assert.match(radar, /className="radar-seal"[^>]*>ZSK<\/span>/);
  assert.doesNotMatch(radar, /className="radar-seal"[^>]*>ZS<\/span>/);
  assert.match(page, /className="hero-proof/);
  assert.match(page, /className="brand-avatar"/);
  assert.doesNotMatch(page, /src="\/zhuang-shukai-portrait\.jpg"/);
  assert.match(page, /\{ id: "top", label: "能力概览" \}/);
  assert.match(radar, /内容策划.{0,120}score: 8/s);
  assert.match(radar, /账号运营.{0,120}score: 8/s);
  assert.match(radar, /到店转化.{0,120}score: 8/s);
  assert.match(radar, /影像制作.{0,120}score: 10/s);
  assert.match(radar, /数据复盘.{0,120}score: 8/s);
  assert.match(radar, /平台投流.{0,120}score: 9/s);
  assert.match(radar, /points="260,102 350\.1,153 350\.1,257 260,334 169\.9,257 158\.7,146\.5"/);
  assert.match(radar, /points="260,102 350\.1,153 350\.1,257 260,334 169\.9,257 158\.7,146\.5 260,102"/);
  assert.match(radar, /内容策划八分、账号运营八分、到店转化八分、影像制作十分、数据复盘八分、平台投流九分/);
  assert.match(radar, /aria-pressed=\{selectedIndex === index\}/);
  assert.match(radar, /className="radar-axis-line" x1="260" y1="205" x2=\{x\} y2=\{y\}/);
  assert.doesNotMatch(radar, /axisEnd/);
  assert.match(radar, /window\.setTimeout\(\(\) => setPulseIndex\(3\), 1_700\)/);
  assert.match(radar, /window\.setTimeout\(\(\) => setPulseIndex\(5\), 2_350\)/);
  assert.match(page, /data-nav=/);
  assert.match(radar, /相对能力重心/);
  assert.doesNotMatch(page, /loading="lazy"/);
  assert.doesNotMatch(page, /hero\.mp4|<video\b|currentTime|\.play\(/i);
  assert.doesNotMatch(page, /15815347183/);

  assert.match(layout, /高端眼镜/);
  assert.match(layout, /眼镜店新媒体运营/);
  assert.match(layout, /小红书运营/);
  assert.match(layout, /到店转化/);
  assert.match(layout, /庄澍凯｜高端眼镜门店新媒体运营/);

  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /scroll-behavior: auto/);
  assert.match(css, /\[data-reveal\]/);
  assert.match(css, /aria-current="location"/);
  assert.match(css, /\.hero-main/);
  assert.match(css, /\.radar-card/);
  assert.match(css, /\.radar-chart/);
  assert.match(css, /max-width: 480px/);
  assert.match(css, /@keyframes radar-open/);
  assert.match(css, /\.radar-axis\[data-active\]/);
  assert.match(css, /\.radar-axis\[data-dimmed\]/);
  assert.match(css, /\.radar-pulse-ring/);
  assert.match(css, /@keyframes radar-capability-pulse/);
  assert.match(css, /\.radar-accessible-list button\s*\{[\s\S]*?min-height:\s*44px/);
  assert.match(css, /\.hero-proof/);
  assert.match(css, /\.brand-avatar/);
  assert.match(css, /url\("\/brand-avatar\.png"\)/);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /\.radar-accessible-list \{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.case-card \{ min-height: 0; border-radius: 22px/);
  assert.match(css, /\.case-card h3 \{ max-width: 11em; min-height: 4\.05em; margin: clamp\(42px, 3vw, 54px\) 0 28px/);
  assert.match(css, /\.case-progress\[data-active-step="2"\]::after \{ right: 16\.667%; \}/);
  assert.match(css, /margin: clamp\(80px, 7vw, 110px\) 0 22px/);
  assert.match(css, /@media \(max-width: 620px\)[\s\S]*?\.case-progress \{ margin: 56px 0 18px; \}/);
  assert.doesNotMatch(css, /\.data-note/);
  assert.match(css, /\.case-list \.case-card\.is-active[\s\S]*?translateY\(-7px\) scale\(1\.012\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.case-list \.case-card,[\s\S]*?transform: none !important/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?\.case-card h3 \{ min-height: 0; margin-top: 28px; \}/);
  assert.doesNotMatch(css, /\.case-card h3 \{[^}]*margin: auto 0 28px/);
  assert.match(css, /\.proof-item \{ min-height: 84px/);
  assert.match(css, /\.experience-list article > strong \{[\s\S]*?border-top: 1px solid var\(--line\)/);
  assert.match(css, /--paper: #f4f0e7/);
  assert.match(css, /--surface: #fffdf8/);
  assert.match(css, /--gold: #8a7349/);
  assert.match(css, /\.site-footer \{ background: var\(--paper-deep\)/);
  assert.doesNotMatch(css, /#dfd7c9/);
  assert.match(css, /color-scheme: light/);
  assert.match(css, /Warm optical editorial theme/);
  assert.doesNotMatch(css, /\.hero-portrait/);
  assert.doesNotMatch(css, /linear-gradient\(145deg, #090908/);
  assert.doesNotMatch(css, /\.video-bg|\.video-scrim|\.video-vignette/);

  assert.equal(resume.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.deepEqual([...portrait.subarray(0, 3)], [255, 216, 255]);
  assert.deepEqual([...avatar.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([...og.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([...contactQr.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(cardModel.subarray(0, 4).toString("ascii"), "glTF");
  assert.deepEqual([...lanyardTexture.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([...cardBase.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(og.readUInt32BE(16), 1200);
  assert.equal(og.readUInt32BE(20), 630);

  await access(new URL("../public/zhuang-shukai-resume.pdf", import.meta.url));
  await access(new URL("../public/zhuang-shukai-portrait.jpg", import.meta.url));
  await access(new URL("../public/brand-avatar.png", import.meta.url));
  await access(new URL("../public/contact-qr.png", import.meta.url));
  await access(new URL("../public/contact-card.glb", import.meta.url));
  await access(new URL("../public/contact-lanyard.png", import.meta.url));
  await access(new URL("../public/contact-card-base-dark.png", import.meta.url));
  await assert.rejects(access(new URL("../public/hero.mp4", import.meta.url)));
});

test("ships typed Hupai evidence data and complete original note covers", async () => {
  const [data, component, snapshotRaw, lindbergSeries, universeCover, videoCover, s925tCover, tavatCover, zhenguanCover] = await Promise.all([
    readFile(new URL("../app/components/hupai-portfolio/hupai-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/hupai-portfolio/HupaiPortfolio.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/hupai-portfolio/xhs-metrics.json", import.meta.url), "utf8"),
    readFile(new URL("../public/hupai/lindberg-series-cover.webp", import.meta.url)),
    readFile(new URL("../public/hupai/eyewear-universe-cover.webp", import.meta.url)),
    readFile(new URL("../public/hupai/lindberg-6537-cover.webp", import.meta.url)),
    readFile(new URL("../public/hupai/9999-s925t-cover.webp", import.meta.url)),
    readFile(new URL("../public/hupai/tavat-hardcore-cover.webp", import.meta.url)),
    readFile(new URL("../public/hupai/zhenguan-cover.webp", import.meta.url)),
  ]);

  const snapshot = JSON.parse(snapshotRaw);
  assert.equal(snapshot.schemaVersion, 1);
  assert.match(snapshot.snapshotDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(snapshot.hupai.followers > 0);
  for (const noteId of ["6a4a0ea7000000001702df31", "699e5ebc000000001a029468", "68088f68000000001c03efac", "6819d3b60000000021003550"]) {
    assert.deepEqual(Object.keys(snapshot.hupai.works[noteId]), ["likes", "saves", "comments", "shares"]);
    for (const value of Object.values(snapshot.hupai.works[noteId])) assert.ok(Number.isInteger(value) && value >= 0);
  }
  assert.match(data, /metricSnapshot\.snapshotDate/);
  assert.match(data, /id: "6a4a0ea7000000001702df31"/);
  for (const noteId of ["699e5ebc000000001a029468", "68088f68000000001c03efac", "6819d3b60000000021003550"]) {
    assert.match(data, new RegExp(`id: "${noteId}"`));
  }
  const hupaiWorksData = data.slice(data.indexOf("export const hupaiWorks"), data.indexOf("export type PersonalWorkMetric"));
  assert.equal((hupaiWorksData.match(/kind: "(?:image|video)"/g) ?? []).length, 6);
  assert.equal((hupaiWorksData.match(/noteUrl: "https:\/\/www\.xiaohongshu\.com\//g) ?? []).length, 6);
  assert.equal((hupaiWorksData.match(/xsec_token=/g) ?? []).length, 6);
  assert.doesNotMatch(hupaiWorksData, /noteUrl: "https:\/\/www\.xiaohongshu\.com\/(?:explore|user\/profile\/[^"?]+\/[^"?]+)"/);
  assert.doesNotMatch(component, /<video/);
  assert.match(component, /loading="lazy"/);
  assert.match(component, /sizes=\{work\.image\.sizes\}/);
  assert.match(component, /<dl/);
  assert.match(component, /hupai-work-image-link/);
  assert.match(component, /metric\.label === "点赞" \|\| metric\.label === "收藏"/);
  assert.match(data, /\(max-width: 620px\) calc\(100vw - 24px\)/);

  for (const cover of [lindbergSeries, universeCover, videoCover, s925tCover, tavatCover, zhenguanCover]) {
    assert.equal(cover.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(cover.subarray(8, 12).toString("ascii"), "WEBP");
  }
});

test("ships six verified personal Xiaohongshu cards, covers, and tab behavior", async () => {
  const [data, component, css, snapshotRaw, montage, angle, narrativeMontage, composition, color, sound] = await Promise.all([
    readFile(new URL("../app/components/hupai-portfolio/hupai-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/hupai-portfolio/HupaiPortfolio.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/components/hupai-portfolio/xhs-metrics.json", import.meta.url), "utf8"),
    readFile(new URL("../public/personal-xhs/01-montage.webp", import.meta.url)),
    readFile(new URL("../public/personal-xhs/02-angle.webp", import.meta.url)),
    readFile(new URL("../public/personal-xhs/03-narrative-montage.webp", import.meta.url)),
    readFile(new URL("../public/personal-xhs/04-composition.webp", import.meta.url)),
    readFile(new URL("../public/personal-xhs/05-color.webp", import.meta.url)),
    readFile(new URL("../public/personal-xhs/06-sound.webp", import.meta.url)),
  ]);

  const snapshot = JSON.parse(snapshotRaw);
  assert.equal(snapshot.personal.publishedNotes, 21);
  assert.notEqual(snapshot.personal.publishedNotes, 96);
  assert.ok(snapshot.personal.works.montage.views > 0);
  assert.ok(snapshot.personal.works.montage.likes > 0);
  assert.match(data, /formatCompactWan/);
  assert.match(data, /maxLikes: formatInteger/);
  assert.match(data, /maxSaves: formatInteger/);
  assert.match(data, /"观看"/);
  assert.match(data, /"评论"/);
  assert.match(data, /"点赞"/);
  assert.match(data, /"收藏"/);
  assert.match(data, /"分享"/);
  assert.match(data, /metrics: personalMetrics\("montage"\)/);
  assert.match(data, /metrics: personalMetrics\("sound"\)/);
  for (const asset of ["01-montage.webp", "02-angle.webp", "03-narrative-montage.webp"]) {
    assert.match(data, new RegExp(`/personal-xhs/${asset.replace(".", "\\.")}`));
  }
  for (const asset of ["04-composition.webp", "05-color.webp", "06-sound.webp"]) {
    assert.match(data, new RegExp(`/personal-xhs/${asset.replace(".", "\\.")}`));
  }
  const personalWorksData = data.slice(data.indexOf("export const personalWorks"));
  assert.equal((personalWorksData.match(/kind: "verified"/g) ?? []).length, 6);
  assert.equal((personalWorksData.match(/kind: "series"/g) ?? []).length, 0);
  assert.equal((personalWorksData.match(/noteUrl: "https:\/\/www\.xiaohongshu\.com\//g) ?? []).length, 6);
  for (const noteId of ["648be41400000000120331f6", "65471a96000000001e02976e", "654222d8000000001e022020"]) {
    assert.match(personalWorksData, new RegExp(noteId));
  }
  assert.equal((personalWorksData.match(/xsec_source=pc_user/g) ?? []).length, 6);
  assert.doesNotMatch(personalWorksData, /系列展示 \/ 待补完整数据/);
  assert.match(component, /personal-work-metric-icon/);
  assert.match(component, /ViewMetricIcon/);
  assert.match(component, /useState\("hupai"\)/);
  assert.match(component, /event\.key === "ArrowRight"/);
  assert.match(component, /event\.key === "ArrowLeft"/);
  assert.match(component, /event\.key === "Home"/);
  assert.match(component, /event\.key === "End"/);
  assert.match(component, /selectTab\(nextIndex\)/);
  assert.match(component, /tabRefs\.current\[index\]\?\.focus\(\)/);
  assert.match(component, /inert=/);
  assert.doesNotMatch(`${data}${component}`, /backend-note-manager\.png|15815347183/);

  for (const cover of [montage, angle, narrativeMontage, composition, color, sound]) {
    assert.equal(cover.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(cover.subarray(8, 12).toString("ascii"), "WEBP");
  }
  assert.match(css, /\.account-tabs\s*\{[\s\S]*?display:\s*grid;[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.account-tab\s*\{[\s\S]*?min-height:\s*44px/);
  assert.match(css, /\.personal-work-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.personal-work-metrics dt\s*\{[\s\S]*?display:\s*flex;[\s\S]*?justify-content:\s*flex-start/);
  assert.match(css, /\.personal-work-metric-icon\s*\{[\s\S]*?width:\s*14px;[\s\S]*?height:\s*14px;[\s\S]*?opacity:\s*0\.7/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.personal-work-grid\s*\{[\s\S]*?grid-template-columns:\s*1fr/);
});

test("styles Hupai work evidence as a responsive editorial proof module", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.hupai-evidence\s*\{[\s\S]*?margin-top:\s*clamp\(52px,\s*6vw,\s*88px\)/);
  assert.match(css, /\.flagship-section\s+\.hupai-evidence\s*\{[\s\S]*?margin-top:\s*0/);
  assert.match(css, /\.hupai-account-evidence\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1\.15fr\)\s+repeat\(2,\s*minmax\(0,\s*0\.82fr\)\)\s+minmax\(0,\s*1\.45fr\)/);
  assert.match(css, /\.hupai-work-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.hupai-work-grid\s*\{[\s\S]*?align-items:\s*stretch/);
  assert.match(css, /\.hupai-work-card,[\s\S]*?\.personal-work-card\s*\{[\s\S]*?display:\s*flex;[\s\S]*?flex-direction:\s*column/);
  assert.match(css, /\.hupai-work-card,[\s\S]*?\.personal-work-card\s*\{[\s\S]*?transition:[^;}]*transform[^;}]*box-shadow[^;}]*border-color/);
  assert.match(css, /@media \(hover:\s*hover\) and \(pointer:\s*fine\)\s*\{[\s\S]*?\.hupai-work-card:hover,[\s\S]*?\.hupai-work-card:focus-within,[\s\S]*?\.personal-work-card:hover,[\s\S]*?\.personal-work-card:focus-within\s*\{[\s\S]*?transform:\s*translateY\(-4px\)\s+scale\(1\.01\)/);
  assert.match(css, /@media \(hover:\s*hover\) and \(pointer:\s*fine\)\s*\{[\s\S]*?\.hupai-work-card:focus-within,[\s\S]*?\.personal-work-card:focus-within\s*\{[\s\S]*?box-shadow:/);
  assert.match(css, /@media \(hover:\s*none\),\s*\(pointer:\s*coarse\)\s*\{[\s\S]*?\.hupai-work-card:hover,[\s\S]*?\.personal-work-card:focus-within\s*\{[\s\S]*?box-shadow:\s*none;[\s\S]*?transform:\s*none/);
  assert.match(css, /\.hupai-work-card:active,[\s\S]*?\.personal-work-card:active\s*\{[\s\S]*?transform:\s*translateY\(-1px\)\s+scale\(1\.005\)/);
  assert.match(css, /:is\(\.hupai-work-content, \.personal-work-content\)\s*>\s*a \.action-icon\s*\{[^}]*transition:\s*transform/);
  assert.match(css, /\.hupai-work-content\s*\{[\s\S]*?display:\s*flex;[\s\S]*?flex:\s*1;[\s\S]*?flex-direction:\s*column/);
  assert.match(css, /\.hupai-work-content\s*>\s*a\s*\{[\s\S]*?width:\s*fit-content;[\s\S]*?margin-top:\s*auto;[\s\S]*?padding-top:\s*10px/);
  assert.match(css, /\.hupai-work-image-link\s*\{[\s\S]*?aspect-ratio:\s*3\s*\/\s*4/);
  assert.match(css, /\.hupai-work-image-link img\s*\{[\s\S]*?width:\s*100%;[\s\S]*?height:\s*100%;[\s\S]*?object-fit:\s*contain/);
  assert.match(css, /@media \(max-width: 900px\)\s*\{[\s\S]*?\.hupai-work-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-work-grid\s*\{[\s\S]*?grid-template-columns:\s*1fr/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-account-evidence\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-account-evidence\s*>\s\*:nth-child\(2\)\s*\{[\s\S]*?border-left:\s*0/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-account-evidence\s*>\s\*:nth-child\(3\)\s*\{[\s\S]*?border-left:\s*1px\s+solid\s+var\(--line\)/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-account-evidence\s*>\s\*:nth-child\(4\)\s*\{[\s\S]*?grid-column:\s*1\s*\/\s*-1;[\s\S]*?border-left:\s*0/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.hupai-account-evidence\s*>\s\*:nth-child\(n \+ 2\)\s*\{[\s\S]*?border-top:\s*1px\s+solid\s+var\(--line\)/);
  assert.match(css, /\.hupai-evidence\s+a\s*\{[\s\S]*?min-height:\s*44px/);
  assert.match(css, /\.hupai-account-evidence span\s*\{[\s\S]*?(?:font(?:-size)?:[^;}]*?)0\.75rem/);
  assert.match(css, /\.hupai-work-format-tag\s*\{[\s\S]*?font:[^;}]*?0\.61rem/);
  assert.match(css, /\.hupai-work-content\s*>\s*p:first-child\s*\{[\s\S]*?font:[^;}]*?0\.66rem/);
  assert.match(css, /\.hupai-work-metrics\s*\{[\s\S]*?align-content:\s*start;[\s\S]*?min-height:\s*0;[\s\S]*?gap:\s*8px/);
  assert.match(css, /\.hupai-work-metrics dt\s*\{[\s\S]*?font-size:\s*0\.65rem;[\s\S]*?letter-spacing:\s*0\.04em/);
  assert.match(css, /\.hupai-work-metric-icon\s*\{[\s\S]*?width:\s*14px;[\s\S]*?height:\s*14px;[\s\S]*?opacity:\s*0\.7/);
  assert.match(css, /\.hupai-work-metrics div\s*\{[\s\S]*?display:\s*flex;[\s\S]*?flex-direction:\s*column;[\s\S]*?align-items:\s*flex-start;[\s\S]*?justify-content:\s*flex-start/);
  assert.match(css, /\.hupai-work-metrics dt\s*\{[\s\S]*?display:\s*flex;[\s\S]*?justify-content:\s*flex-start;[\s\S]*?gap:\s*4px/);
  assert.match(css, /\.hupai-work-metrics dd\s*\{[\s\S]*?font:\s*600\s+0\.98rem[\s\S]*?letter-spacing:\s*-0\.03em;[\s\S]*?text-align:\s*left;[\s\S]*?font-variant-numeric:\s*tabular-nums/);
  assert.doesNotMatch(css, /\.hupai-evidence-note\s*\{/);
  assert.doesNotMatch(css, /\.hupai-case-bridge/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.hupai-work-image-link:hover\s+img\s*\{[\s\S]*?transform:\s*none/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.hupai-work-card:hover,[\s\S]*?\.personal-work-card:focus-within[\s\S]*?transform:\s*none/);
  assert.doesNotMatch(css, /#ff2442/i);
});

test("gives the four operating method cards the restrained work-card interaction", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(css, /\.process-list li\s*\{[\s\S]*?border:\s*1px solid transparent;[\s\S]*?transition:[^;}]*transform[^;}]*box-shadow[^;}]*border-color[^;}]*background-color/);
  assert.match(css, /@media \(hover:\s*hover\) and \(pointer:\s*fine\)\s*\{[\s\S]*?\.process-list li:hover\s*\{[\s\S]*?transform:\s*translateY\(-4px\)\s+scale\(1\.01\)/);
  assert.match(css, /\.process-list li:active\s*\{[\s\S]*?transform:\s*translateY\(-1px\)\s+scale\(1\.005\)/);
  assert.match(css, /@media \(hover:\s*none\),\s*\(pointer:\s*coarse\)\s*\{[\s\S]*?\.process-list li:hover\s*\{[\s\S]*?box-shadow:\s*none;[\s\S]*?transform:\s*none/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.process-list li:hover,[\s\S]*?\.process-list li:active\s*\{[\s\S]*?transform:\s*none !important/);
});

test("applies the selected interaction icons to every Hupai work metric", async () => {
  const iconDirectory = new URL("../design/icon-previews/hupai-interaction-editorial/", import.meta.url);
  const selectedDirectory = new URL("../design/icon-previews/hupai-interaction-editorial-selected/", import.meta.url);
  const iconFiles = (await readdir(iconDirectory)).filter((file) => file.endsWith(".png")).sort();
  const component = await readFile(new URL("../app/components/hupai-portfolio/HupaiPortfolio.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.deepEqual(iconFiles, Array.from({ length: 16 }, (_, index) => `${String(index + 1).padStart(2, "0")}.png`));

  const selectedSources = {
    like: "03.png",
    save: "07.png",
    comment: "11.png",
    share: "15.png",
  };
  for (const [name, source] of Object.entries(selectedSources)) {
    const sourcePng = await readFile(new URL(source, iconDirectory));
    const selectedPng = await readFile(new URL(`${name}.png`, selectedDirectory));
    const publicPng = await readFile(new URL(`../public/hupai/interaction-${name}.png`, import.meta.url));
    assert.equal(sourcePng[25], 6, `${source} must use RGBA PNG color type`);
    assert.ok(sourcePng.equals(selectedPng), `${name}.png must match ${source}`);
    assert.ok(selectedPng.equals(publicPng), `interaction-${name}.png must match the selected icon`);
  }

  assert.match(component, /const metricIconSources/);
  assert.match(component, /"点赞": "\/hupai\/interaction-like\.png"/);
  assert.match(component, /"收藏": "\/hupai\/interaction-save\.png"/);
  assert.match(component, /"评论": "\/hupai\/interaction-comment\.png"/);
  assert.match(component, /"分享": "\/hupai\/interaction-share\.png"/);
  assert.match(component, /className="hupai-work-metric-icon"/);
  assert.match(component, /<span>\{metric\.label\}<\/span>[\s\S]*?<Image[\s\S]*?className="hupai-work-metric-icon"/);
  assert.match(component, /alt=""/);
  assert.match(component, /aria-hidden="true"/);
  assert.match(css, /\.hupai-work-metric-icon/);
});

test("implements the accessible, lazy-loaded physical contact badge", async () => {
  const [page, modal, scene, card, fallback, focusTrap, data, css, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/ContactBadgeModal.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/ContactBadgeScene.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/BadgeCard.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/StaticBadgeFallback.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/useFocusTrap.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/components/contact-badge/contact-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<button[\s\S]*?className="nav-cta"/);
  assert.match(page, /aria-haspopup="dialog"/);
  assert.match(page, /<ContactBadgeModal/);
  assert.match(page, /<a href="mailto:2496739820@qq\.com"/);

  assert.match(modal, /role="dialog"/);
  assert.match(modal, /aria-modal="true"/);
  assert.match(modal, /aria-pressed=\{isFlipped\}/);
  assert.match(modal, /查看联系方式/);
  assert.match(modal, /返回个人简介/);
  assert.match(modal, /import\("\.\/ContactBadgeScene"\)/);
  assert.doesNotMatch(modal, /from "\.\/ContactBadgeScene"/);
  assert.match(modal, /prefers-reduced-motion: reduce/);
  assert.match(modal, /supportsWebGL/);
  assert.match(modal, /isLowPerformanceMobile/);
  assert.doesNotMatch(modal, /getBoundingClientRect\(\)/);
  assert.match(modal, /viewportWidth < 768 \? 0\.5 : 0\.68/);
  assert.match(modal, /const y = -Math\.max\(18, viewportHeight \* 0\.025\)/);
  assert.match(modal, /--contact-anchor-x/);
  assert.match(modal, /data-contact-mode=\{mode\}/);
  assert.match(modal, /anchorXRatio/);
  assert.match(modal, /markSceneReady/);
  assert.match(modal, /className=\{`contact-scene-layer \$\{sceneReady \? "is-ready" : ""\}`\}/);
  assert.match(modal, /aria-hidden=\{!sceneReady\}/);
  assert.match(modal, /\{mode === "static" && \([\s\S]*?<StaticBadgeFallback isFlipped=\{isFlipped\} \/>/);
  assert.match(modal, /\{mode !== "static" && !sceneReady && \([\s\S]*?className="badge-loading"[\s\S]*?3D 工牌加载中/);
  assert.doesNotMatch(modal, /mode === "static" \|\| mode === "checking" \|\| mode === "loading" \|\| !sceneReady/);
  assert.match(modal, /3D 工牌加载中/);
  assert.doesNotMatch(modal, /disabled=\{mode === "checking"/);
  assert.match(modal, /onDismiss=\{handleClose\}/);

  assert.match(scene, /useRopeJoint/);
  assert.match(scene, /useSphericalJoint/);
  assert.match(scene, /<RigidBody/);
  assert.equal(scene.match(/useRopeJoint\(/g)?.length, 3);
  assert.doesNotMatch(scene, /node4/);
  assert.match(scene, /angularDamping: 4/);
  assert.match(scene, /linearDamping: 4/);
  assert.match(scene, /canSleep: true/);
  assert.match(scene, /dpr=\{\[1, isMobile \? 1\.5 : 2\]\}/);
  assert.match(scene, /camera=\{\{ position: \[0, 0, 20\], fov: 20/);
  assert.match(scene, /gravity=\{\[0, -22, 0\]\}/);
  assert.match(scene, /timeStep=\{isMobile \? 1 \/ 30 : 1 \/ 60\}/);
  assert.match(scene, /MeshLineGeometry/);
  assert.match(scene, /setPointerCapture/);
  assert.match(scene, /setNextKinematicTranslation/);
  assert.match(scene, /state\.pointer\.x/);
  assert.match(scene, /unproject\(state\.camera\)/);
  assert.match(scene, /state\.camera\.position\.length\(\)/);
  assert.match(scene, /performance\.now\(\) - lastDragAt\.current > 450/);
  assert.match(scene, /window\.setTimeout\(onSceneError, 45000\)/);
  assert.match(scene, /onReady\(\)/);
  assert.match(scene, /anchorXRatio/);
  assert.match(scene, /CatmullRomCurve3/);
  assert.match(scene, /curve\.getPoints/);
  assert.match(scene, /cardQuaternion\.set\(cardRotation\.x, cardRotation\.y, cardRotation\.z, cardRotation\.w\)/);
  assert.match(scene, /attachmentOffset\.set\(0, 1\.45, 0\)\.applyQuaternion\(cardQuaternion\)/);
  assert.match(scene, /\.add\(attachmentOffset\)/);
  assert.match(scene, /targets\[1\]\.lerpVectors\(targets\[0\], targets\[3\], 0\.34\)/);
  assert.match(scene, /readiness\.current\.card\s*&&\s*readiness\.current\.band/);
  assert.match(scene, /onTextureReady=\{markCardReady\}/);
  assert.match(scene, /<LanyardLine anchor=\{anchor\} card=\{card\} onTextureReady=\{markBandReady\} \/>/);
  assert.match(scene, /lineWidth: 0\.48/);
  assert.match(scene, /createPersonalBandTexture/);
  assert.match(scene, /ZHUANG SHUKAI/);
  assert.doesNotMatch(scene, /useTexture\("\/contact-lanyard\.png"\)/);
  assert.match(scene, /THREE\.RepeatWrapping/);
  assert.match(scene, /useMap: bandTexture \? 1 : 0/);
  assert.match(scene, /repeat: new THREE\.Vector2\(-2\.8, 1\)/);
  assert.equal(scene.match(/\[0, 0, 0\], 1\]\);/g)?.length, 3);
  assert.match(scene, /useSphericalJoint\(node3, card, \[\[0, 0, 0\], \[0, 1\.45, 0\]\]\)/);
  assert.match(scene, /rotation\.y \* 0\.25/);
  assert.match(scene, /swingDirection \* 0\.04/);
  assert.match(scene, /swingDirection \* 0\.2/);
  assert.match(scene, /swingDirection \* 0\.32/);
  assert.match(scene, /const initialCardY = anchorY - 4/);
  assert.match(scene, /position=\{\[initialCardX, initialCardY, 0\]\}/);
  assert.match(scene, /<Physics gravity=\{\[0, -22, 0\]\}/);
  assert.match(scene, /curve\.getPoints\(size\.width < 768 \? 16 : 32\)/);
  assert.match(scene, /CuboidCollider args=\{\[0\.8, 1\.125, 0\.01\]\}/);
  assert.match(scene, /<Environment blur=\{0\.75\}>/);
  assert.equal(scene.match(/<Lightformer/g)?.length, 4);

  assert.match(card, /waitForFontsWithoutBlockingTexture/);
  assert.match(card, /FONT_WAIT_MS = 1200/);
  assert.match(card, /ASSET_TIMEOUT_MS = 30000/);
  assert.match(card, /onTextureReady/);
  assert.match(card, /key=\{texture\?\.uuid \?\? "badge-texture-loading"\}/);
  assert.match(card, /map=\{texture \?\? undefined\}/);
  assert.match(card, /CanvasTexture/);
  assert.match(card, /rotation\.y/);
  assert.match(card, /dispose\(\)/);
  assert.match(card, /CONTACT_AVATAR_SOURCE/);
  assert.match(card, /drawCoverImage/);
  assert.match(card, /useGLTF\(CARD_MODEL_SOURCE\)/);
  assert.match(card, /CARD_MODEL_SOURCE = "\/contact-card\.glb"/);
  assert.match(card, /CARD_BASE_SOURCE = "\/contact-card-base-dark\.png"/);
  assert.match(card, /scale=\{isMobile \? 2\.6 : 2\.35\}/);
  assert.match(card, /position=\{\[0, -1\.2, -0\.05\]\}/);
  assert.match(card, /model\.nodes\.card\.geometry/);
  assert.match(card, /model\.nodes\.clip\.geometry/);
  assert.match(card, /model\.nodes\.clamp\.geometry/);
  assert.match(card, /clearcoat=\{isMobile \? 0 : 0\.65\}/);
  assert.match(card, /clearcoatRoughness=\{0\.22\}/);
  assert.match(card, /roughness=\{0\.72\}/);
  assert.match(card, /metalness=\{0\.04\}/);
  assert.match(card, /created\.anisotropy = 16/);
  assert.match(card, /CONTACT_PHONE/);
  assert.match(card, /CONTACT_QR_SOURCE/);
  assert.match(card, /Reserve the top-center attachment zone/);
  assert.match(card, /drawCoverImage\(context, avatar, 48, 142, 168, 224, 14\)/);
  assert.match(card, /context\.fillText\("高端眼镜门店", 244, 170\)/);
  assert.match(card, /context\.fillText\("新媒体运营", 244, 202\)/);
  assert.match(card, /context\.fillText\("庄澍凯", 244, 260\)/);
  assert.doesNotMatch(card, /RoundedBox|ringTarget|boxGeometry|torusGeometry|map-anisotropy/);
  assert.doesNotMatch(card, /CONTACT_RESULTS|虎派结果/);

  assert.match(fallback, /data-contact-badge="static"/);
  assert.match(fallback, /className="badge-avatar"/);
  assert.match(fallback, /alt="庄澍凯个人照片"/);
  assert.match(fallback, /className="badge-role"/);
  assert.match(fallback, /高端眼镜门店<br \/>新媒体运营/);
  assert.match(fallback, /className="badge-name"/);
  assert.match(fallback, /className="badge-name-en"/);
  assert.match(fallback, /className="badge-region"/);
  assert.match(fallback, /className="badge-divider"/);
  assert.match(fallback, /CONTACT_PHONE/);
  assert.match(fallback, /CONTACT_TEL/);
  assert.match(fallback, /ZHUANG SHUKAI · ZHUANG SHUKAI/);
  assert.doesNotMatch(fallback, /CONTACT_RESULTS|badge-results|虎派结果/);
  assert.match(data, /CONTACT_QR_SOURCE = "\/contact-qr\.png"/);
  assert.match(data, /CONTACT_AVATAR_SOURCE = "\/zhuang-shukai-portrait\.jpg"/);
  assert.match(data, /CONTACT_PHONE = "158 1534 7183"/);
  assert.match(data, /CONTACT_TEL = "tel:15815347183"/);
  assert.match(data, /CONTACT_QR_FALLBACK_VALUE = CONTACT_MAILTO/);
  assert.match(data, /width: 768/);
  assert.doesNotMatch(data, /CONTACT_RESULTS|月均有效客资|月均到店新客 GMV|月度最高 GMV|约贡献门店总业绩/);
  assert.match(`${data}${card}${fallback}`, /15815347183/);

  assert.match(focusTrap, /event\.key === "Escape"/);
  assert.match(focusTrap, /event\.key !== "Tab"/);
  assert.match(focusTrap, /document\.body\.style\.overflow = "hidden"/);
  assert.match(focusTrap, /returnFocusElement\?\.focus\(\)/);
  assert.match(css, /\.contact-modal-backdrop/);
  assert.match(css, /\.contact-scene-layer \{[^}]*opacity: 0;[^}]*pointer-events: none;[^}]*transition: opacity/);
  assert.match(css, /\.contact-scene-layer\.is-ready \{[^}]*opacity: 1;[^}]*pointer-events: auto/);
  assert.match(css, /\.badge-loading \{[^}]*left: var\(--contact-card-x\);[^}]*transform: translate\(-50%, -50%\)/);
  assert.match(css, /\.badge-loading span \{[^}]*width: 8px;[^}]*height: 8px;[^}]*border-radius: 50%/);
  assert.match(css, /min-height: 50px/);
  assert.match(css, /background: rgba\(38, 35, 30, 0\.48\)/);
  assert.match(css, /\.badge-flip-button \{ min-width: min\(220px, 100%\); min-height: 52px/);
  assert.match(css, /\.badge-capabilities \{ grid-template-columns: repeat\(2, 1fr\)/);
  assert.match(css, /touch-action: none/);
  assert.match(css, /background: rgba\(46, 42, 35, 0\.1\)/);
  assert.match(css, /left: var\(--contact-card-x\)/);
  assert.match(css, /var\(--contact-anchor-x\) - var\(--contact-card-x\)/);
  assert.match(css, /\.static-lanyard em/);
  assert.match(css, /writing-mode: vertical-rl/);
  assert.doesNotMatch(css, /url\("\/contact-lanyard\.png"\)/);
  assert.match(css, /\.badge-contact-grid/);
  assert.match(css, /width: min\(28vw, 330px, 48vh\)/);
  assert.match(css, /@media \(min-width: 901px\)\s*\{[\s\S]*?--static-card-width: min\(13\.8vw, 212px, 28vh\)/);
  assert.match(css, /@media \(min-width: 901px\)\s*\{[\s\S]*?\.static-badge \{[\s\S]*?width: var\(--static-card-width\)/);
  assert.match(css, /@media \(min-width: 901px\)\s*\{[\s\S]*?\.static-lanyard \{[\s\S]*?width: max\(40px/);
  assert.match(css, /@media \(min-width: 901px\)\s*\{[\s\S]*?\[data-contact-mode="static"\] \.contact-modal-controls/);
  assert.match(css, /@media \(max-width: 900px\)\s*\{[\s\S]*?\.static-badge \{ width: min\(76vw, 320px, 46vh\)/);
  assert.match(css, /\.badge-contact-grid \{[^}]*grid-template-columns: 1fr/);
  assert.match(css, /\.badge-avatar \{[^}]*aspect-ratio: 3 \/ 4/);
  assert.match(css, /\.badge-role \{[^}]*color: #d1b681/);
  assert.match(css, /\.badge-contact-grid strong \{[^}]*font: 600 1\.18rem/);
  assert.match(css, /\.badge-capabilities \{[^}]*grid-template-columns: repeat\(2, 1fr\)/);
  assert.match(css, /\.badge-capabilities span \{[^}]*font-size: 0\.68rem/);
  assert.match(css, /\.badge-face \{[^}]*background: #050505/);
  assert.match(css, /@keyframes static-badge-drop/);
  assert.match(css, /\.badge-drag-hint\.is-hidden/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.contact-scene-layer,[\s\S]*?transition: none !important/);

  const dependencies = JSON.parse(packageJson).dependencies;
  for (const dependency of ["three", "@react-three/fiber", "@react-three/drei", "@react-three/rapier", "meshline", "qrcode"]) {
    assert.ok(dependencies[dependency], `${dependency} should be installed`);
  }
  const packageData = JSON.parse(packageJson);
  assert.equal(packageData.scripts.build, "next build");
  assert.equal(packageData.scripts.dev, "next dev");
  assert.equal(packageData.scripts.start, "next start");
  assert.equal(packageData.devDependencies.vinext, undefined);
  assert.equal(packageData.devDependencies.wrangler, undefined);
});
