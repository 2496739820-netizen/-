"use client";

import { useEffect, useState } from "react";
import { ActionIcon } from "./ActionIcon";

const capabilities = [
  {
    label: "内容策划", score: 8, point: [260, 102], labelPoint: [260, 42], anchor: "middle",
    summary: "把三种镜架风格做成选购指南。", href: "#hupai-work-69a16f6f0000000015038c2e", link: "查看代表作",
  },
  {
    label: "账号运营", score: 8, point: [350.1, 153], labelPoint: [392, 126], anchor: "start",
    summary: "规划主账号内容，搭建员工账号矩阵。", href: "#hupai-case-account", link: "查看案例",
  },
  {
    label: "到店转化", score: 8, point: [350.1, 257], labelPoint: [392, 288], anchor: "start",
    summary: "用选框内容承接询价与到店需求。", href: "#hupai-work-68088f68000000001c03efac", link: "查看代表作",
  },
  {
    label: "影像制作", score: 10, point: [260, 334], labelPoint: [260, 382], anchor: "middle",
    summary: "拍摄镜架细节和上脸效果，剪成竖屏短片。", href: "#hupai-work-6a4a0ea7000000001702df31", link: "查看代表作",
  },
  {
    label: "数据复盘", score: 8, point: [169.9, 257], labelPoint: [128, 288], anchor: "end",
    summary: "比较素材表现，找出需要调整的环节。", href: "#method-test", link: "查看方法",
  },
  {
    label: "平台投流", score: 9, point: [158.7, 146.5], labelPoint: [128, 126], anchor: "end",
    summary: "测试素材和活动配置，优化门店投放。", href: "#hupai-case-conversion", link: "查看案例",
  },
] as const;

type CapabilityIndex = number | null;

function toggleIndex(current: CapabilityIndex, next: number) {
  return current === next ? null : next;
}

export function CapabilityRadar() {
  const [selectedIndex, setSelectedIndex] = useState<CapabilityIndex>(null);
  const [hoveredIndex, setHoveredIndex] = useState<CapabilityIndex>(null);
  const [focusedIndex, setFocusedIndex] = useState<CapabilityIndex>(null);
  const [pulseIndex, setPulseIndex] = useState<CapabilityIndex>(null);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) return undefined;

    const imagePulse = window.setTimeout(() => setPulseIndex(3), 1_700);
    const paidTrafficPulse = window.setTimeout(() => setPulseIndex(5), 2_350);
    const clearPulse = window.setTimeout(() => setPulseIndex(null), 2_920);

    return () => {
      window.clearTimeout(imagePulse);
      window.clearTimeout(paidTrafficPulse);
      window.clearTimeout(clearPulse);
    };
  }, []);

  const activeIndex = selectedIndex ?? focusedIndex ?? hoveredIndex ?? pulseIndex;
  const selected = selectedIndex === null ? null : capabilities[selectedIndex];

  const selectCapability = (index: number) => {
    setSelectedIndex((current) => toggleIndex(current, index));
  };

  return (
    <figure className="radar-card" aria-labelledby="radar-title">
      <figcaption className="radar-heading">
        <div>
          <span>Capability prescription</span>
          <h2 id="radar-title">能力处方</h2>
        </div>
      </figcaption>

      <div className="radar-visual">
        <svg
          className="radar-chart"
          viewBox="0 0 520 410"
          role="group"
          aria-label="庄澍凯新媒体运营能力雷达图，可聚焦或点击能力点查看对应能力。"
        >
          <title>庄澍凯新媒体运营能力雷达图</title>
          <desc>内容策划八分、账号运营八分、到店转化八分、影像制作十分、数据复盘八分、平台投流九分。</desc>
          <g className="radar-plot" aria-hidden="true">
            <g className="radar-grid">
              <polygon points="260,162 297,183.5 297,226.5 260,248 223,226.5 223,183.5" />
              <polygon points="260,119 334.5,162 334.5,248 260,291 185.5,248 185.5,162" />
              <polygon points="260,76 372.6,140 372.6,270 260,334 147.4,270 147.4,140" />
              <line x1="260" y1="205" x2="260" y2="76" />
              <line x1="260" y1="205" x2="372.6" y2="140" />
              <line x1="260" y1="205" x2="372.6" y2="270" />
              <line x1="260" y1="205" x2="260" y2="334" />
              <line x1="260" y1="205" x2="147.4" y2="270" />
              <line x1="260" y1="205" x2="147.4" y2="140" />
            </g>
            <polygon className="radar-area" points="260,102 350.1,153 350.1,257 260,334 169.9,257 158.7,146.5" />
            <polyline className="radar-stroke" points="260,102 350.1,153 350.1,257 260,334 169.9,257 158.7,146.5 260,102" />
          </g>
          <g className="radar-axes">
            {capabilities.map((capability, index) => {
              const isActive = activeIndex === index;
              const isDimmed = activeIndex !== null && !isActive;
              const isPulsing = selectedIndex === null && pulseIndex === index;
              const [x, y] = capability.point;
              const [labelX, labelY] = capability.labelPoint;

              return (
                <g
                  className="radar-axis"
                  data-active={isActive || undefined}
                  data-dimmed={isDimmed || undefined}
                  data-pulsing={isPulsing || undefined}
                  key={capability.label}
                  onPointerEnter={() => setHoveredIndex(index)}
                  onPointerLeave={() => setHoveredIndex(null)}
                >
                  <line className="radar-axis-line" x1="260" y1="205" x2={x} y2={y} />
                  <circle className="radar-point" cx={x} cy={y} r="5" />
                  <circle className="radar-pulse-ring" cx={x} cy={y} r="8" aria-hidden="true" />
                  <text className="radar-axis-label" x={labelX} y={labelY} textAnchor={capability.anchor} onClick={() => selectCapability(index)}>
                    <tspan>{capability.label}</tspan>
                    <tspan className="radar-score" dx="6">{capability.score}</tspan>
                  </text>
                  <circle
                    className="radar-axis-target"
                    cx={x}
                    cy={y}
                    r="26"
                    role="button"
                    tabIndex={0}
                    aria-label={`${capability.label} ${capability.score} 分`}
                    aria-pressed={selectedIndex === index}
                    aria-controls="radar-evidence"
                    onClick={() => selectCapability(index)}
                    onFocus={() => setFocusedIndex(index)}
                    onBlur={() => setFocusedIndex(null)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      selectCapability(index);
                    }}
                  />
                </g>
              );
            })}
          </g>
        </svg>
        <span className="radar-seal" aria-hidden="true">ZSK</span>
      </div>

      <ul className="radar-accessible-list" aria-label="能力点选">
        {capabilities.map((capability, index) => (
          <li key={capability.label}>
            <button
              type="button"
              aria-pressed={selectedIndex === index}
              aria-controls="radar-evidence"
              onClick={() => selectCapability(index)}
            >
              <span>{capability.label}</span>
              <strong>{capability.score}/10</strong>
            </button>
          </li>
        ))}
      </ul>
      <div className="radar-evidence" id="radar-evidence">
        <div className="radar-evidence-copy" aria-live="polite" aria-atomic="true">
          <p className="radar-evidence-heading">
            {selected ? <>{selected.label} <span>{selected.score}/10</span></> : "点选一项能力"}
          </p>
          <p>{selected?.summary ?? "查看对应的作品与运营实践。"}</p>
        </div>
        {selected && (
          <a className="radar-evidence-link" href={selected.href} aria-label={`${selected.link} · ${selected.label}`}>
            {selected.link} <ActionIcon name="jump" />
          </a>
        )}
      </div>
      <p className="radar-note">分值表示与目标岗位相关的相对能力重心，不代表标准化测评。</p>
    </figure>
  );
}
