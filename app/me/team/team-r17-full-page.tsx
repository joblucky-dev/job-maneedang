'use client';

import {
  type FormEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';

import Link from 'next/link';

import { BinaryR17Tree } from './binary-r17-tree';

type TeamNode = {
  memberCode: string;
  displayName: string;
  position: string;
  rank?: string;
  status: string;
  joinedAt?: string;
  avatarUrl?: string | null;
  parentCode?: string | null;
  side?: string | null;
  depth?: number;
  directCount?: number;
};

type BinaryPayload = {
  depth: number;
  nodes: TeamNode[];
  pv?: {
    left?: string | number | null;
    right?: string | number | null;
    weakLeg?: string | number | null;
    strongLeg?: string | number | null;
    carryForward?: string | number | null;
    today?: string | number | null;
  };
  readOnly?: boolean;
};


function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="m16.25 16.25 4 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function GroupIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="15" r="6.5" fill="currentColor" />
      <circle cx="11.5" cy="20" r="5" fill="currentColor" opacity=".78" />
      <circle cx="36.5" cy="20" r="5" fill="currentColor" opacity=".78" />
      <path d="M13 41c0-9 4.7-16 11-16s11 7 11 16H13Z" fill="currentColor" />
      <path d="M2.5 41c0-8 3.4-13.8 9-13.8 2 0 3.8.7 5.2 2-2.5 3.5-3.7 7.4-3.7 11.8H2.5Zm43 0c0-8-3.4-13.8-9-13.8-2 0-3.8.7-5.2 2 2.5 3.5 3.7 7.4 3.7 11.8h10.5Z" fill="currentColor" opacity=".78" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="14" r="8" fill="currentColor" />
      <path d="M8 43c0-11 6.7-19 16-19s16 8 16 19H8Z" fill="currentColor" />
    </svg>
  );
}

function BarsIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="29" width="8" height="13" rx="4" fill="currentColor" opacity=".62" />
      <rect x="20" y="20" width="8" height="22" rx="4" fill="currentColor" opacity=".82" />
      <rect x="34" y="9" width="8" height="33" rx="4" fill="currentColor" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M41 6C25 7 11 13 7 30c-1 5 1 10 5 13 2-8 7-15 16-22-6 7-10 15-12 22 12-1 22-7 25-18 2-7 1-13 0-19Z" fill="currentColor" />
      <path d="M12 43c5-10 12-17 23-25" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}

function GrowthIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M11 45 26 30l10 10 17-17" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 23h10v10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StackIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M7 12c0-5 7.6-8 17-8s17 3 17 8v24c0 5-7.6 8-17 8S7 41 7 36V12Z" fill="currentColor" />
      <ellipse cx="24" cy="12" rx="17" ry="8" fill="currentColor" opacity=".78" />
      <path d="M7 20c0 5 7.6 8 17 8s17-3 17-8M7 28c0 5 7.6 8 17 8s17-3 17-8" fill="none" stroke="#fff" strokeWidth="2.3" opacity=".7" />
    </svg>
  );
}

function displayPv(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') return '—';

  const numeric = Number(value);

  return Number.isFinite(numeric)
    ? `${numeric.toLocaleString('th-TH')} PV`
    : `${value} PV`;
}

function buildPaths(nodes: TeamNode[]) {
  const root =
    nodes.find((node) => node.depth === 0) ??
    nodes.find((node) => !node.parentCode);

  const paths = new Map<string, string>();

  if (!root) return { root: null, paths };

  paths.set(root.memberCode, '');

  const ordered = [...nodes].sort(
    (a, b) => (a.depth ?? 999) - (b.depth ?? 999),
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
        parentPath + (node.side === 'LEFT' ? 'L' : 'R'),
      );

      changed = true;
    }
  }

  return { root, paths };
}

export function TeamR17FullPage() {
  const [payload, setPayload] = useState<BinaryPayload | null>(null);
  const [selected, setSelected] = useState<TeamNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState('');

  useEffect(() => {
    const abort = new AbortController();

    setLoading(true);
    setError(false);

    void fetch('/api/v1/member/team/binary?depth=3', {
      credentials: 'include',
      signal: abort.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('binary request failed');

        const result = (await response.json()) as BinaryPayload;

        setPayload(result);

        const root =
          result.nodes.find((node) => node.depth === 0) ??
          result.nodes.find((node) => !node.parentCode) ??
          null;

        setSelected(root);
        setLoading(false);
      })
      .catch((reason: unknown) => {
        if (
          reason instanceof Error &&
          reason.name === 'AbortError'
        ) {
          return;
        }

        setError(true);
        setLoading(false);
      });

    return () => abort.abort();
  }, []);

  const nodes = payload?.nodes ?? [];

  const validBinaryNodes = useMemo(
    () =>
      nodes.filter(
        (node) =>
          Number.isInteger(node.depth) &&
          Number(node.depth) >= 0,
      ),
    [nodes],
  );

  const tree = useMemo(() => buildPaths(validBinaryNodes), [
    validBinaryNodes,
  ]);

  const leftCount = useMemo(
    () =>
      [...tree.paths.values()].filter((path) =>
        path.startsWith('L'),
      ).length,
    [tree.paths],
  );

  const rightCount = useMemo(
    () =>
      [...tree.paths.values()].filter((path) =>
        path.startsWith('R'),
      ).length,
    [tree.paths],
  );

  async function searchMember(event: FormEvent) {
    event.preventDefault();

    const memberCode = query.trim().toUpperCase();

    if (!memberCode) return;

    setSearching(true);
    setSearchMessage('');

    try {
      const response = await fetch(
        `/api/v1/member/team/search?memberCode=${encodeURIComponent(
          memberCode,
        )}`,
        { credentials: 'include' },
      );

      if (!response.ok) {
        setSearchMessage('ไม่สามารถค้นหาสมาชิกได้');
        return;
      }

      const result = (await response.json()) as {
        item?: TeamNode | null;
      };

      if (!result.item) {
        setSearchMessage('ไม่พบสมาชิกในขอบเขตที่ได้รับอนุญาต');
        return;
      }

      const binaryMatch = validBinaryNodes.find(
        (node) => node.memberCode === result.item?.memberCode,
      );

      setSelected(
        binaryMatch
          ? { ...result.item, ...binaryMatch }
          : result.item,
      );

      setSearchOpen(false);
      setQuery('');
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="r17-full-page">
      <section className="r17-full-title">
        <div className="r17-full-heading">
          <Link
            href="/me"
            className="r17-full-back"
            aria-label="กลับหน้าหลักของฉัน"
          >
            <BackIcon />
          </Link>

          <div>
            <h1>ทีมของฉัน</h1>
            <p>
              ดูสายงานทีมซ้าย - ขวา และสถานะสมาชิกในองค์กร
            </p>
          </div>
        </div>

        <button
          type="button"
          className="r17-full-search-button"
          onClick={() => setSearchOpen((value) => !value)}
        >
          <SearchIcon />
          <span>ค้นหาสมาชิก</span>
        </button>
      </section>

      {searchOpen && (
        <section className="r17-full-search-panel">
          <form onSubmit={searchMember}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="กรอกรหัสสมาชิก เช่น MDGC004"
              autoComplete="off"
              aria-label="รหัสสมาชิก"
            />
            <button type="submit" disabled={searching}>
              {searching ? 'กำลังค้นหา...' : 'ค้นหา'}
            </button>
          </form>

          {searchMessage && <p>{searchMessage}</p>}
        </section>
      )}

      <section className="r17-full-summary">
        <article className="left">
          <div className="icon"><PersonIcon /></div>
          <div>
            <span>ทีมซ้าย</span>
            <b>{leftCount} คน</b>
            <em>{displayPv(payload?.pv?.left)}</em>
          </div>
        </article>

        <article className="right">
          <div className="icon"><PersonIcon /></div>
          <div>
            <span>ทีมขวา</span>
            <b>{rightCount} คน</b>
            <em>{displayPv(payload?.pv?.right)}</em>
          </div>
        </article>

        <article>
          <div className="icon neutral"><GroupIcon /></div>
          <div>
            <span>จำนวนทีมทั้งหมด</span>
            <b>{validBinaryNodes.length} คน</b>
          </div>
        </article>

        <article className="total">
          <div className="icon"><BarsIcon /></div>
          <div>
            <span>PV รวมทั้งหมด</span>
            <b>
              {payload?.pv?.left !== null &&
              payload?.pv?.left !== undefined &&
              payload?.pv?.right !== null &&
              payload?.pv?.right !== undefined
                ? displayPv(
                    Number(payload.pv.left) +
                      Number(payload.pv.right),
                  )
                : '—'}
            </b>
          </div>
        </article>
      </section>

      <section className="r17-full-scoreboard">
        <header>
          <h2>
            <BarsIcon />
            <span>คะแนนไบนารี่ของฉัน</span>
          </h2>
          <span>แสดงเฉพาะข้อมูลที่ระบบยืนยันแล้ว</span>
        </header>

        <div className="r17-full-score-grid">
          <article className="weak">
            <div className="r17-score-icon"><LeafIcon /></div>
            <div>
              <span>PV ข้างอ่อนวันนี้</span>
              <b>—</b>
            </div>
          </article>

          <article className="strong">
            <div className="r17-score-icon"><GrowthIcon /></div>
            <div>
              <span>PV ข้างแข็งวันนี้</span>
              <b>—</b>
            </div>
          </article>

          <article className="weak">
            <div className="r17-score-icon"><StackIcon /></div>
            <div>
              <span>PV ข้างอ่อนสะสมทั้งหมด</span>
              <b>{displayPv(payload?.pv?.weakLeg)}</b>
            </div>
          </article>

          <article className="strong">
            <div className="r17-score-icon"><StackIcon /></div>
            <div>
              <span>PV ข้างแข็งคงเหลือ</span>
              <b>{displayPv(payload?.pv?.strongLeg)}</b>
            </div>
          </article>
        </div>

        <div className="r17-full-score-note">
          ระบบจะไม่แสดง PV หรือคะแนนจำลอง
          หากยังไม่มีข้อมูลจริงจากระบบคอมมิชชัน
        </div>
      </section>

      {error ? (
        <section className="r17-full-state error">
          ไม่สามารถโหลดข้อมูลผังไบนารี่ได้ กรุณาลองใหม่
        </section>
      ) : loading ? (
        <section className="r17-full-state">
          กำลังโหลดข้อมูลผังไบนารี่...
        </section>
      ) : (
        <section className="r17-full-workspace">
          <div className="r17-full-tree-column">
            <BinaryR17Tree
              nodes={validBinaryNodes}
              requestedDepth={payload?.depth ?? 3}
              onOpenCode={(memberCode) => {
                setSelected(
                  validBinaryNodes.find(
                    (node) => node.memberCode === memberCode,
                  ) ?? null,
                );
              }}
            />
          </div>

          <aside className="r17-full-details">
            <h2>ข้อมูลสมาชิก</h2>

            {selected ? (
              <>
                <div className="r17-full-person">
                  <div className="avatar">
                    {selected.position || 'MB'}
                  </div>

                  <div>
                    <h3>{selected.memberCode}</h3>
                    <span
                      className={
                        selected.status === 'ACTIVE'
                          ? 'status active'
                          : 'status inactive'
                      }
                    >
                      {selected.status === 'ACTIVE'
                        ? 'Active'
                        : 'Inactive'}
                    </span>
                    <p>{selected.displayName}</p>
                  </div>
                </div>

                <dl>
                  <div>
                    <dt>ตำแหน่ง</dt>
                    <dd>{selected.position || '—'}</dd>
                  </div>

                  <div>
                    <dt>วันที่สมัคร</dt>
                    <dd>
                      {selected.joinedAt
                        ? new Date(
                            selected.joinedAt,
                          ).toLocaleDateString('th-TH')
                        : '—'}
                    </dd>
                  </div>

                  <div>
                    <dt>Binary Parent</dt>
                    <dd>{selected.parentCode ?? 'ROOT'}</dd>
                  </div>

                  <div>
                    <dt>Placement Side</dt>
                    <dd>{selected.side ?? '—'}</dd>
                  </div>

                  <div>
                    <dt>แนะนำโดยตรง</dt>
                    <dd>{selected.directCount ?? 0}</dd>
                  </div>
                </dl>
              </>
            ) : (
              <p>เลือกสมาชิกจากผังเพื่อดูรายละเอียด</p>
            )}
          </aside>
        </section>
      )}
    </main>
  );
}
