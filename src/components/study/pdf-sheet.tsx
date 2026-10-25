import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { PageMark } from "@/lib/study/types";

export type PageRect = { x: number; y: number; w: number; h: number };

function lineRects(list: DOMRect[], box: DOMRect): PageRect[] {
  const raw: PageRect[] = [];
  for (const rect of list) {
    const x = (rect.left - box.left) / box.width;
    const y = (rect.top - box.top) / box.height;
    const w = rect.width / box.width;
    const h = rect.height / box.height;
    if (w < 0.004 || h < 0.004 || x > 1.02 || y > 1.02 || x + w < -0.02 || y + h < -0.02) continue;
    raw.push({
      x: Math.max(0, x),
      y: Math.max(0, y),
      w: Math.min(1 - Math.max(0, x), w),
      h: Math.min(1 - Math.max(0, y), h),
    });
  }
  raw.sort((a, b) => a.y - b.y || a.x - b.x);
  const lines: PageRect[] = [];
  for (const rect of raw) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - rect.y) < 0.015) {
      const right = Math.max(last.x + last.w, rect.x + rect.w);
      last.x = Math.min(last.x, rect.x);
      last.w = right - last.x;
      last.h = Math.max(last.h, rect.h);
    } else {
      lines.push({ ...rect });
    }
  }
  return lines.slice(0, 10);
}

export function PdfSheet({
  doc,
  page,
  marks,
  onPage,
  onTextMenu,
  onMarkMenu,
  onSwipe,
  onLiveText,
}: {
  doc: PDFDocumentProxy;
  page: number;
  marks: PageMark[];
  onPage: (page: number) => void;
  onTextMenu: (payload: { text: string; rects: PageRect[]; x: number; y: number }) => void;
  onMarkMenu: (payload: { id: string; x: number; y: number }) => void;
  onSwipe: (dir: -1 | 1) => void;
  onLiveText: (text: string) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<{ currentPageNumber: number; currentScaleValue: string; scrollMode: number; setDocument: (doc: PDFDocumentProxy | null) => void; cleanup: () => void } | null>(null);
  const pageRef = useRef(page);
  const swipe = useRef({ x: 0, y: 0 });
  const [pageEl, setPageEl] = useState<HTMLElement | null>(null);
  const [failed, setFailed] = useState(false);
  pageRef.current = page;

  useEffect(() => {
    const host = hostRef.current;
    const viewerEl = host?.querySelector(".pdfViewer");
    if (!host || !(viewerEl instanceof HTMLDivElement)) return;
    let cancelled = false;
    const pdfViewer = import("pdfjs-dist/web/pdf_viewer.mjs");
    void pdfViewer
      .then((lib) => {
        if (cancelled) return;
        const eventBus = new lib.EventBus();
        const linkService = new lib.PDFLinkService({ eventBus });
        const viewer = new lib.PDFViewer({
          container: host,
          viewer: viewerEl,
          eventBus,
          linkService,
          removePageBorders: true,
          textLayerMode: 1,
        });
        linkService.setViewer(viewer);
        const syncPage = () => {
          const el = host.querySelector<HTMLElement>(`.page[data-page-number="${pageRef.current}"]`);
          setPageEl(el);
        };
        eventBus.on("pagesinit", () => {
          viewer.currentScaleValue = "page-width";
          viewer.scrollMode = lib.ScrollMode.PAGE;
          viewer.currentPageNumber = pageRef.current;
          syncPage();
        });
        eventBus.on("pagerendered", syncPage);
        eventBus.on("pagechanging", (evt: { pageNumber: number }) => {
          if (evt.pageNumber !== pageRef.current) onPage(evt.pageNumber);
          syncPage();
        });
        viewer.setDocument(doc);
        linkService.setDocument(doc);
        viewerRef.current = viewer;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      try {
        viewerRef.current?.setDocument(null);
        viewerRef.current?.cleanup();
      } catch {
        /* viewer already gone */
      }
      viewerRef.current = null;
      setPageEl(null);
    };
  }, [doc, onPage]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.currentPageNumber === page) return;
    viewer.currentPageNumber = page;
  }, [page]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const read = () => {
      const sel = window.getSelection();
      const anchor = sel?.anchorNode;
      if (!sel || !anchor || !host.contains(anchor)) return;
      onLiveText(sel.toString().replace(/\s+/g, " ").trim());
    };
    document.addEventListener("selectionchange", read);
    return () => document.removeEventListener("selectionchange", read);
  }, [onLiveText]);

  function onContextMenu(event: React.MouseEvent) {
    const sel = window.getSelection();
    const text = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
    const box = pageEl?.getBoundingClientRect();
    if (!text || !sel || sel.rangeCount === 0 || !box || !pageEl?.contains(sel.anchorNode)) return;
    event.preventDefault();
    const rects = lineRects([...sel.getRangeAt(0).getClientRects()], box);
    if (!rects.length) return;
    onTextMenu({ text: text.slice(0, 500), rects, x: event.clientX, y: event.clientY });
  }

  return (
    <div
      ref={hostRef}
      className="k-pdf-host"
      onContextMenu={onContextMenu}
      onPointerDown={(event) => {
        swipe.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={(event) => {
        const dx = event.clientX - swipe.current.x;
        const dy = event.clientY - swipe.current.y;
        const selected = window.getSelection()?.toString().trim() ?? "";
        if (selected || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        onSwipe(dx < 0 ? 1 : -1);
      }}
    >
      <div className="pdfViewer" />
      {pageEl
        ? createPortal(
            <div className="pointer-events-none absolute inset-0 z-[4]">
              {marks.map((mark) =>
                mark.rects.map((rect, index) =>
                  mark.kind === "circle" ? (
                    <svg
                      key={`${mark.id}-${index}`}
                      className="pointer-events-auto absolute text-fg"
                      style={{ left: `${(rect.x - 0.01) * 100}%`, top: `${(rect.y - 0.01) * 100}%`, width: `${(rect.w + 0.02) * 100}%`, height: `${(rect.h + 0.04) * 100}%` }}
                      viewBox="0 0 100 40"
                      aria-label="دايرة"
                      onContextMenu={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onMarkMenu({ id: mark.id, x: event.clientX, y: event.clientY });
                      }}
                    >
                      <rect width="100" height="40" fill="transparent" />
                      <path d="M8 22 C10 6, 90 4, 94 20 C98 36, 12 38, 7 22" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  ) : (
                    <button
                      key={`${mark.id}-${index}`}
                      type="button"
                      aria-label={mark.kind === "marker" ? "ماركر" : "خط"}
                      className={"pointer-events-auto absolute border-0 p-0 " + (mark.kind === "marker" ? "page-marker" : "page-underline")}
                      style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` }}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onMarkMenu({ id: mark.id, x: event.clientX, y: event.clientY });
                      }}
                    />
                  ),
                ),
              )}
            </div>,
            pageEl,
          )
        : null}
      {failed ? <p className="absolute inset-x-0 bottom-2 text-center text-xs text-muted">الملف متعطل. جرّب تفتحه تاني.</p> : null}
    </div>
  );
}
