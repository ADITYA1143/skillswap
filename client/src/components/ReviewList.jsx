import { Star } from "lucide-react";
import Avatar from "./Avatar";
import Badge from "./Badge";

function ReviewList({ reviews = [], stats = null, emptyMessage = "No reviews yet." }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-card space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amberwarm-500 fill-amberwarm-400" />
          <h3 className="font-display text-lg font-semibold text-ink">
            Reviews &amp; Ratings ({stats?.reviewCount ?? reviews.length})
          </h3>
        </div>

        {stats && stats.reviewCount > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
            <Badge variant="amber" size="md" className="font-mono tabular-nums">
              Overall: {Number(stats.averageRating).toFixed(1)} / 5
            </Badge>
            <span className="font-mono tabular-nums">
              Teaching:{" "}
              <strong className="text-ink">
                {Number(stats.avgTeachingQuality).toFixed(1)}
              </strong>
            </span>
            <span className="font-mono tabular-nums">
              Communication:{" "}
              <strong className="text-ink">
                {Number(stats.avgCommunication).toFixed(1)}
              </strong>
            </span>
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((review) => {
            const reviewer = review.reviewer;
            const dateText = review.createdAt
              ? new Date(review.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "";

            return (
              <article
                key={review.id}
                className="rounded-xl border border-line bg-canvas p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={reviewer?.name}
                      src={reviewer?.avatar}
                      size="sm"
                    />
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">
                        {reviewer?.name}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {[review.skill, dateText].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amberwarm-700 dark:text-amberwarm-400 tabular-nums">
                    <Star className="h-4 w-4 fill-amberwarm-400 text-amberwarm-400" />
                    <span>{review.rating}/5</span>
                  </div>
                </div>

                {review.comment && (
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {review.comment}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 font-mono text-[11px] text-ink-muted tabular-nums">
                  <span>Teaching Quality: {review.teachingQuality}/5</span>
                  <span>Communication: {review.communication}/5</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-ink-secondary">{emptyMessage}</p>
      )}
    </section>
  );
}

export default ReviewList;
