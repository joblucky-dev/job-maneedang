'use client';

import { useMemo, useState } from 'react';
import './binary-r17-tree-controls.css';

type BinaryNode = {
  memberCode: string;
  displayName: string;
  position: string;
  status: string;
  parentCode?: string | null;
  side?: string | null;
  depth?: number;
};

type Props = {
  nodes: BinaryNode[];
  requestedDepth: number;
  onOpenCode: (memberCode: string) => void;
};

type TreeNode = Omit<BinaryNode, 'depth'> & {
  depth: number;
  path: string;
  x: number;
  y: number;
};

type EmptySlot = {
  path: string;
  side: 'LEFT' | 'RIGHT';
  x: number;
  y: number;
};

function pathIndex(path: string) {
  if (!path) return 0;

  return Number.parseInt(
    path.replaceAll('L', '0').replaceAll('R', '1'),
    2,
  );
}

function rankClass(position: string) {
  const normalized = position.trim().toLowerCase();

  if (['mc', 'md', 'st', 'sst'].includes(normalized)) {
    return normalized;
  }

  return 'mb';
}

export function BinaryR17Tree({
  nodes,
  requestedDepth,
  onOpenCode,
}: Props) {
  const [zoom, setZoom] = useState(1);
  const [branch, setBranch] =
    useState<'ALL' | 'LEFT' | 'RIGHT'>('ALL');
  const [fullscreen, setFullscreen] = useState(false);

  const model = useMemo(() => {
    if (!nodes.length) return null;

    const treeNodes = nodes.filter(
      (node): node is BinaryNode & { depth: number } =>
        Number.isInteger(node.depth) &&
        Number(node.depth) >= 0,
    );

    // Binary API contract requires a valid depth for every returned node.
    // Do not guess or fabricate placement when the response is incomplete.
    if (treeNodes.length !== nodes.length) return null;

    const root =
      treeNodes.find(node => node.depth === 0) ??
      treeNodes.find(node => !node.parentCode) ??
      null;

    if (!root) return null;

    const byCode = new Map(
      treeNodes.map(node => [node.memberCode, node]),
    );

    const paths = new Map<string, string>();
    paths.set(root.memberCode, '');

    const ordered = [...treeNodes].sort(
      (a, b) => a.depth - b.depth,
    );

    let changed = true;

    while (changed) {
      changed = false;

      for (const node of ordered) {
        if (paths.has(node.memberCode)) continue;
        if (!node.parentCode || !node.side) continue;

        const parentPath = paths.get(node.parentCode);
        if (parentPath === undefined) continue;

        paths.set(
          node.memberCode,
          `${parentPath}${node.side === 'LEFT' ? 'L' : 'R'}`,
        );

        changed = true;
      }
    }

    const maxDepth = Math.max(
      1,
      Math.min(5, requestedDepth),
    );

    const stageWidth = Math.max(
      980,
      190 * 2 ** Math.min(maxDepth, 5),
    );

    const rowHeight = 190;
    const top = 92;

    const positioned: TreeNode[] = [];

    for (const node of ordered) {
      const path = paths.get(node.memberCode);
      if (path === undefined) continue;
      if (node.depth > maxDepth) continue;

      if (
        branch === 'LEFT' &&
        path !== '' &&
        !path.startsWith('L')
      ) {
        continue;
      }

      if (
        branch === 'RIGHT' &&
        path !== '' &&
        !path.startsWith('R')
      ) {
        continue;
      }

      const slots = 2 ** node.depth;
      const index = pathIndex(path);

      positioned.push({
        ...node,
        path,
        x: stageWidth * ((index + 0.5) / slots),
        y: top + node.depth * rowHeight,
      });
    }

    const positionedByCode = new Map(
      positioned.map(node => [node.memberCode, node]),
    );

    const emptySlots: EmptySlot[] = [];

    for (const parent of positioned) {
      if (parent.depth >= maxDepth) continue;

      for (const side of ['LEFT', 'RIGHT'] as const) {
        const child = treeNodes.find(
          node =>
            node.parentCode === parent.memberCode &&
            node.side === side,
        );

        if (child) continue;

        const path =
          parent.path + (side === 'LEFT' ? 'L' : 'R');

        if (
          branch === 'LEFT' &&
          path !== '' &&
          !path.startsWith('L')
        ) {
          continue;
        }

        if (
          branch === 'RIGHT' &&
          path !== '' &&
          !path.startsWith('R')
        ) {
          continue;
        }

        const depth = parent.depth + 1;
        const slots = 2 ** depth;
        const index = pathIndex(path);

        emptySlots.push({
          path,
          side,
          x: stageWidth * ((index + 0.5) / slots),
          y: top + depth * rowHeight,
        });
      }
    }

    const connectors = positioned
      .filter(node => node.parentCode)
      .map(node => {
        const parent = positionedByCode.get(
          node.parentCode ?? '',
        );

        if (!parent) return null;

        const startY = parent.y + 96;
        const endY = node.y + 4;
        const midY =
          startY + (endY - startY) * 0.46;

        return {
          key: `${parent.memberCode}-${node.memberCode}`,
          side: node.side,
          d: `M${parent.x} ${startY} V${midY} H${node.x} V${endY}`,
        };
      })
      .filter(Boolean) as Array<{
        key: string;
        side?: string | null;
        d: string;
      }>;

    return {
      root,
      positioned,
      emptySlots,
      connectors,
      width: stageWidth,
      height: top + maxDepth * rowHeight + 190,
    };
  }, [nodes, requestedDepth, branch]);

  if (!model) {
    return (
      <article className="r17-tree-empty">
        ยังไม่มีข้อมูลผังไบนารี
      </article>
    );
  }

  return (
    <section
      className={`r17-tree-shell r17-responsive-controls${
        fullscreen ? ' is-fullscreen' : ''
      }`}
    >
      <div className="r17-tree-actions">
        <button
          type="button"
          className={branch === 'LEFT' ? 'active left' : 'left'}
          onClick={() => setBranch('LEFT')}
        >
          ดูปลายสายซ้าย
        </button>

        <button
          type="button"
          className={branch === 'RIGHT' ? 'active right' : 'right'}
          onClick={() => setBranch('RIGHT')}
        >
          ดูปลายสายขวา
        </button>

        <button
          type="button"
          className={branch === 'ALL' ? 'active root' : 'root'}
          onClick={() => setBranch('ALL')}
        >
          ผังหลัก
        </button>

        <button
          type="button"
          onClick={() => setFullscreen(value => !value)}
        >
          {fullscreen ? 'ออกจากเต็มผัง' : 'ดูเต็มผัง'}
        </button>
      </div>

      <div className="r17-tree-tools">
        <button
          type="button"
          aria-label="ซูมออก"
          onClick={() =>
            setZoom(value => Math.max(0.5, value - 0.25))
          }
        >
          −
        </button>

        <button
          type="button"
          onClick={() => setZoom(1)}
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          type="button"
          aria-label="ซูมเข้า"
          onClick={() =>
            setZoom(value => Math.min(1.5, value + 0.25))
          }
        >
          +
        </button>
      </div>

      <div className="r17-tree-viewport">
        <div
          className="r17-tree-stage"
          style={{
            width: model.width,
            height: model.height,
            transform: `scale(${zoom})`,
          }}
        >
          <svg
            className="r17-tree-links"
            width={model.width}
            height={model.height}
            aria-hidden="true"
          >
            {model.connectors.map(connector => (
              <path
                key={connector.key}
                className={
                  connector.side === 'LEFT'
                    ? 'left-main'
                    : connector.side === 'RIGHT'
                      ? 'right-main'
                      : ''
                }
                d={connector.d}
              />
            ))}
          </svg>

          {model.positioned.map(node => (
            <button
              type="button"
              key={node.memberCode}
              className={`r17-member ${rankClass(
                node.position,
              )}${node.depth === 0 ? ' root' : ''}`}
              style={{
                left: node.x,
                top: node.y,
              }}
              onClick={() => onOpenCode(node.memberCode)}
            >
              <span className="r17-member-circle">
                {node.depth === 0 &&
                  node.position.toUpperCase() === 'SST' && (
                    <span className="r17-crown" aria-hidden="true">
                      ♛
                    </span>
                  )}
              </span>

              <span className="r17-member-card">
                <b>{node.memberCode}</b>
                <span>{node.displayName}</span>
                <strong>{node.position}</strong>
                <small>
                  {node.status === 'ACTIVE'
                    ? 'Active'
                    : 'Inactive'}
                </small>
              </span>
            </button>
          ))}

          {model.emptySlots.map(slot => (
            <div
              key={slot.path}
              className="r17-empty"
              style={{
                left: slot.x,
                top: slot.y,
              }}
            >
              <span className="r17-empty-circle">＋</span>
              <small>
                {slot.side === 'LEFT' ? 'LEFT' : 'RIGHT'}
              </small>
            </div>
          ))}
        </div>
      </div>

      <div className="r17-tree-legend">
        <b>ความหมายสีตำแหน่ง</b>
        <span className="mb">MB</span>
        <span className="mc">MC</span>
        <span className="md">MD</span>
        <span className="st">ST</span>
        <span className="sst">SST</span>
      </div>
    </section>
  );
}
