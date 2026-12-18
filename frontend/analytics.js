/* ==========================================
   TubeGrow Advanced Analytics Engine
   Version 3.0
   ========================================== */

"use strict";

window.TubeGrowAnalytics = (() => {

    const VERSION = "3.0.0";

    function number(value) {
        const result = Number(value);

        return Number.isFinite(result)
            ? Math.max(0, result)
            : 0;
    }

    function round(value) {
        return Math.round(value * 100) / 100;
    }

    function percentage(value, total) {
        return total > 0
            ? round((value / total) * 100)
            : 0;
    }

    // ======================================
    // VIDEO PERFORMANCE
    // ======================================

    function calculatePerformance(metadata = {}) {

        const views = number(
            metadata.views ?? metadata.viewCount
        );

        const likes = number(
            metadata.likes ?? metadata.likeCount
        );

        const comments = number(metadata.commentCount);

        const engagementRate = percentage(
            likes + comments,
            views
        );

        const likeRate = percentage(likes, views);

        const commentRate = percentage(comments, views);

        const published = Date.parse(metadata.publishedAt);

        const ageInDays = Number.isFinite(published)
            ? Math.max(
                1,
                (Date.now() - published) / 86400000
            )
            : null;

        const viewsPerDay = ageInDays !== null
            ? round(views / ageInDays)
            : null;

        const score = views > 0
            ? Math.round(
                Math.min(engagementRate / 5, 1) * 50 +
                Math.min(likeRate / 4, 1) * 30 +
                Math.min(commentRate / 1, 1) * 20
            )
            : null;

        return {
            views,
            likes,
            comments,
            engagementRate,
            likeRate,
            commentRate,
            viewsPerDay,
            score,

            rating:
                score === null ? "Insufficient Data" :
                score >= 85 ? "Excellent" :
                score >= 70 ? "Good" :
                score >= 50 ? "Average" :
                "Needs Improvement",

            disclaimer:
                "Performance score uses custom engagement benchmarks, not official YouTube ratings."
        };
    }

    // ======================================
    // AUDIENCE INTELLIGENCE
    // ======================================

    function analyzeAudience(comments = []) {

        const result = {
            total: 0,
            questions: 0,
            suggestions: 0,
            complaints: 0,
            appreciation: 0,
            requests: 0,
            general: 0
        };

        if (!Array.isArray(comments)) {
            comments = [];
        }

        comments.forEach(comment => {

            const text = String(
                comment?.text ??
                comment?.textOriginal ??
                ""
            ).toLowerCase().trim();

            if (!text) return;

            result.total++;

            if (
                /\b(error|problem|broken|issue|not working|disappointed|worst)\b/i.test(text)
            ) {
                result.complaints++;

            } else if (
                /\b(please make|next video|can you make|upload more|please upload)\b/i.test(text)
            ) {
                result.requests++;

            } else if (
                /\b(should|suggest|recommend|could improve|try adding)\b/i.test(text)
            ) {
                result.suggestions++;

            } else if (
                text.includes("?") ||
                /^(how|why|what|when|where|can|does)\b/i.test(text)
            ) {
                result.questions++;

            } else if (
                /\b(amazing|excellent|awesome|great|helpful|thank you|thanks|love)\b/i.test(text)
            ) {
                result.appreciation++;

            } else {
                result.general++;
            }
        });

        return {
            ...result,

            questionRate: percentage(
                result.questions,
                result.total
            ),

            complaintRate: percentage(
                result.complaints,
                result.total
            ),

            appreciationRate: percentage(
                result.appreciation,
                result.total
            ),

            disclaimer:
                "English keyword-based classification of sampled comments."
        };
    }

    // ======================================
    // CONTENT RECOMMENDATIONS
    // ======================================

    function generateRecommendations(
        metadata = {},
        comments = []
    ) {

        const performance = calculatePerformance(metadata);

        const audience = analyzeAudience(comments);

        const recommendations = [];

        if (performance.views === 0) {

            recommendations.push({
                priority: "Info",
                category: "Performance",
                message:
                    "Collect more viewing data before evaluating performance."
            });

        } else if (performance.engagementRate < 2) {

            recommendations.push({
                priority: "High",
                category: "Engagement",
                message:
                    "Encourage viewers to share opinions and questions."
            });
        }

        if (audience.questions > 0) {

            recommendations.push({
                priority: "High",
                category: "Content",
                message:
                    "Consider creating a follow-up FAQ video."
            });
        }

        if (audience.complaints > 0) {

            recommendations.push({
                priority: "High",
                category: "Quality",
                message:
                    "Review audience complaints and address recurring problems."
            });
        }

        if (audience.requests > 0) {

            recommendations.push({
                priority: "Medium",
                category: "Planning",
                message:
                    "Use audience requests to identify future video topics."
            });
        }

        if (audience.suggestions > 0) {

            recommendations.push({
                priority: "Medium",
                category: "Improvement",
                message:
                    "Review viewer suggestions for content improvements."
            });
        }

        if (audience.appreciationRate > 30) {

            recommendations.push({
                priority: "Medium",
                category: "Audience",
                message:
                    "Review appreciated content elements and consider repeating them."
            });
        }

        if (!recommendations.length) {

            recommendations.push({
                priority: "Info",
                category: "Growth",
                message:
                    "Continue monitoring performance and collecting audience feedback."
            });
        }

        return recommendations;
    }

    // ======================================
    // COMPETITOR COMPARISON
    // ======================================

    function compareVideos(videos = []) {

        if (!Array.isArray(videos)) {
            return [];
        }

        return videos
            .filter(video =>
                video && typeof video === "object"
            )
            .slice(0, 5)
            .map(video => {

                const metadata = video.metadata ?? video;

                return {
                    videoId: metadata.videoId ?? "",
                    title: metadata.title ?? "Untitled Video",
                    channel: metadata.channelTitle ?? "",
                    ...calculatePerformance(metadata)
                };
            })
            .sort((a, b) =>
                (b.score ?? -1) - (a.score ?? -1)
            )
            .map((video, index) => ({
                ...video,
                rank: index + 1
            }));
    }

    // ======================================
    // COMMENT ACTIVITY TIMELINE
    // ======================================

    function generateTimeline(comments = []) {

        const timeline = new Map();

        if (!Array.isArray(comments)) {
            return [];
        }

        comments.forEach(comment => {

            const date = new Date(comment?.publishedAt);

            if (Number.isNaN(date.getTime())) {
                return;
            }

            const day = date.toISOString().slice(0, 10);

            timeline.set(
                day,
                (timeline.get(day) || 0) + 1
            );
        });

        return [...timeline.entries()]
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([date, count]) => ({
                date,
                count
            }));
    }

    // ======================================
    // COMPLETE ANALYTICS REPORT
    // ======================================

    function generateReport(
        metadata = {},
        comments = []
    ) {

        return {

            version: VERSION,

            video: {
                title: metadata.title || "",
                channel: metadata.channelTitle || "",
                videoId: metadata.videoId || ""
            },

            performance:
                calculatePerformance(metadata),

            audience:
                analyzeAudience(comments),

            recommendations:
                generateRecommendations(metadata, comments),

            timeline:
                generateTimeline(comments),

            generatedAt:
                new Date().toISOString()
        };
    }

    // ======================================
    // PUBLIC MODULE
    // ======================================

    return Object.freeze({

        VERSION,

        calculatePerformance,

        analyzeAudience,

        generateRecommendations,

        compareVideos,

        generateTimeline,

        generateReport

    });

})();
