"use client";

import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  ADMIN_COMPACT_INPUT_CLASS,
  ADMIN_FOCUS_RING,
  AdminEmptyState,
  AdminPanel,
} from "@/features/admin/presentation/AdminUi";
import { BLOG_CATEGORY_LABELS } from "@/features/blog/domain/blog-rules";
import type { BlogPostItem } from "@/shared/domain/entities";
import { formatUtcDate } from "@/shared/lib/format";

interface PostsLedgerListProps {
  posts: BlogPostItem[];
  searchQuery: string;
  busyId: string | null;
  onChangeSearch: (query: string) => void;
  onToggleStatus: (post: BlogPostItem) => void;
  onEdit: (post: BlogPostItem) => void;
  onDelete: (post: BlogPostItem) => void;
}

export function PostsLedgerList({
  posts,
  searchQuery,
  busyId,
  onChangeSearch,
  onToggleStatus,
  onEdit,
  onDelete,
}: PostsLedgerListProps) {
  return (
    <AdminPanel>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-sacred text-xl font-bold text-[#F4EFE4]">
          المقالات المسجلة (
          <span className="font-latin tabular-nums">{posts.length}</span>)
        </h3>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-[#92A49B]" />
          <input
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="بحث بالعنوان أو Slug..."
            className={`${ADMIN_COMPACT_INPUT_CLASS} w-full ps-9`}
          />
        </div>
      </div>

      {posts.length === 0 ? (
        <AdminEmptyState
          title="لا توجد مقالات مطابقة"
          description="لا توجد مقالات محفوظة تطابق البحث الحالي، أو يمكنك استيراد المقالات التأسيسية الـ 4 بالأعلى."
        />
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const busy = busyId === post.id;
            return (
              <div
                key={post.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D8B467]/18 bg-[#07100D] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`rounded-sm px-2 py-0.5 font-bold ${
                        post.status === "published"
                          ? "bg-[#2A8772]/25 text-[#8CD9C3]"
                          : "bg-white/10 text-[#CBD5CE]"
                      }`}
                    >
                      {post.status === "published" ? "منشور" : "مسودة"}
                    </span>
                    {post.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-[#D8B467]/20 px-2 py-0.5 font-bold text-[#F5DFA4]">
                        <Star className="h-3 w-3" />
                        <span>مميز</span>
                      </span>
                    )}
                    <span className="rounded-sm border border-[#D8B467]/25 px-2 py-0.5 text-[#D8B467]">
                      {BLOG_CATEGORY_LABELS[post.category]}
                    </span>
                    <span className="font-latin text-[#92A49B]">
                      /{post.slug}
                    </span>
                    {post.published_at && (
                      <span className="font-latin tabular-nums text-[#92A49B]">
                        {formatUtcDate(post.published_at, "ar")}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1.5 text-sm font-bold text-[#F4EFE4]">
                    {post.title_ar}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-[11px] text-[#CBD5CE] hover:border-[#D8B467] hover:text-[#F5DFA4] ${ADMIN_FOCUS_RING}`}
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>معاينة</span>
                  </a>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onToggleStatus(post)}
                    className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#D8B467]/30 px-2.5 text-[11px] font-semibold text-[#E5C67E] hover:bg-white/5 ${ADMIN_FOCUS_RING}`}
                  >
                    {post.status === "published" ? (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>إخفاء</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" />
                        <span>نشر</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onEdit(post)}
                    className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#2A8772]/40 bg-[#14372E]/50 px-2.5 text-[11px] font-semibold text-[#8CD9C3] hover:brightness-110 ${ADMIN_FOCUS_RING}`}
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDelete(post)}
                    aria-label="حذف المقال"
                    className={`inline-flex min-h-9 items-center justify-center rounded-lg border border-[#EF4444]/35 px-2.5 text-[11px] text-[#FCA5A5] hover:bg-[#EF4444]/10 ${ADMIN_FOCUS_RING}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminPanel>
  );
}
