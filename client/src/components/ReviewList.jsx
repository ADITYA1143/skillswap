import { Star } from "lucide-react";
import Avatar from "./Avatar";

function ReviewList({ reviews = [], stats = null, emptyMessage = "No reviews yet." }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
          <h3 className="text-lg font-semibold text-slate-900">
            Reviews &amp; Ratings ({stats?.reviewCount ?? reviews.length})
          </h3>
        </div>

        {stats && stats.reviewCount > 0 && (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800">
              Overall: {Number(stats.averageRating).toFixed(1)} / 5
            </span>
            <span>
              Teaching: <strong>{Number(stats.avgTeachingQuality).toFixed(1)}</strong>
            </span>
            <span>
              Communication:{" "}
              <strong>{Number(stats.avgCommunication).toFixed(1)}</strong>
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
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={reviewer?.name}
                      src={reviewer?.avatar}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {reviewer?.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[review.skill, dateText].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-amber-700">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{review.rating}/5</span>
                  </div>
                </div>

                {review.comment && (
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {review.comment}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 text-[11px] text-slate-500">
                  <span>Teaching Quality: {review.teachingQuality}/5</span>
                  <span>Communication: {review.communication}/5</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      )}
    </section>
  );
}

export default ReviewList;
