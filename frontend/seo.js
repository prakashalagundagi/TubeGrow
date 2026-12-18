/* ==========================================
   TubeGrow Advanced SEO Tools
   Version 3.0
   ========================================== */

"use strict";

window.TubeGrowSEO = (() => {

    function cleanText(value) {
        return String(value ?? "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function unique(values) {
        return [...new Set(values)];
    }

    function extractKeywords(text) {

        const stopWords = new Set([
            "the", "and", "for", "with", "this",
            "that", "from", "your", "you", "are",
            "how", "what", "will", "about", "video"
        ]);

        const words = cleanText(text)
            .toLowerCase()
            .match(/[\p{L}\p{N}]+/gu) || [];

        const counts = new Map();

        words.forEach(word => {

            if (word.length < 3 || stopWords.has(word)) {
                return;
            }

            counts.set(word, (counts.get(word) || 0) + 1);

        });

        return [...counts.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15)
            .map(([word]) => word);
    }

    function generateTitles(topic) {

        topic = cleanText(topic);

        if (!topic) return [];

        return unique([
            `${topic} | Complete Guide`,
            `${topic} Explained for Beginners`,
            `How to Get Started with ${topic}`,
            `${topic}: Step-by-Step Tutorial`,
            `Understanding ${topic}`,
            `${topic} | Tips and Best Practices`,
            `Learn ${topic}: A Practical Guide`,
            `Getting Started with ${topic}`
        ]).filter(title => [...title].length <= 100);
    }

    function generateHashtags(topic, keywords = []) {

        topic = cleanText(topic);

        if (!topic) return [];

        const values = [
            topic,
            ...keywords,
            ...extractKeywords(topic)
        ];

        return unique(
            values.map(value => {

                const tag = cleanText(value)
                    .replace(/[^\p{L}\p{N}_]/gu, "");

                return tag ? `#${tag}` : "";

            })
            .filter(Boolean)
            .filter(tag => tag.length <= 60)
            .map(tag => tag.toLowerCase())
        ).slice(0, 15);
    }

    function generateDescription(options = {}) {

        const topic = cleanText(options.topic);
        const channel = cleanText(options.channel);
        const keywords = Array.isArray(options.keywords)
            ? options.keywords
            : [];

        if (!topic) return "";

        const hashtags = generateHashtags(topic, keywords)
            .slice(0, 5)
            .join(" ");

        return [
            `Welcome${channel ? ` to ${channel}` : ""}!`,
            "",
            `Today's video is about ${topic}.`,
            "",
            "[Add a short summary of what your video covers.]",
            "",
            "Share your thoughts and questions in the comments.",
            "",
            "If you enjoyed this video:",
            "• Like the video",
            "• Subscribe to the channel",
            "• Share it with your friends",
            "",
            "Thanks for watching!",
            "",
            hashtags
        ].join("\n");
    }

    function analyzeMetadata(metadata = {}) {

        const title = cleanText(metadata.title);
        const description = cleanText(metadata.description);

        const tags = Array.isArray(metadata.tags)
            ? metadata.tags.map(cleanText).filter(Boolean)
            : [];

        const recommendations = [];

        let score = 0;

        // Title quality: 30 points

        if (title.length >= 30 && title.length <= 70) {

            score += 30;

        } else if (title.length > 0 && title.length <= 100) {

            score += 15;

            recommendations.push(
                "Consider a clear and concise video title."
            );

        } else {

            recommendations.push(
                "Add a valid title within 100 characters."
            );
        }

        // Description quality: 30 points

        if (description.length >= 200) {

            score += 30;

        } else if (description.length >= 50) {

            score += 15;

            recommendations.push(
                "Add more useful information to the description."
            );

        } else {

            recommendations.push(
                "Write a detailed video description."
            );
        }

        // Metadata tags: 15 points

        if (tags.length >= 5) {

            score += 15;

        } else if (tags.length > 0) {

            score += 8;

        } else {

            recommendations.push(
                "Consider adding relevant metadata tags."
            );
        }

        // Thumbnail availability: 15 points

        if (metadata.thumbnail) {

            score += 15;

        } else {

            recommendations.push(
                "Check thumbnail availability."
            );
        }

        // Keyword consistency: 10 points

        const titleKeywords = extractKeywords(title);

        const descriptionKeywords = new Set(
            extractKeywords(description)
        );

        if (titleKeywords.some(word =>
            descriptionKeywords.has(word)
        )) {

            score += 10;

        } else {

            recommendations.push(
                "Use relevant title keywords naturally in the description."
            );
        }

        return {
            score: Math.min(score, 100),

            rating:
                score >= 85 ? "Excellent" :
                score >= 70 ? "Good" :
                score >= 50 ? "Average" :
                "Needs Improvement",

            keywords: extractKeywords(
                `${title} ${description}`
            ),

            recommendations,

            disclaimer:
                "This is a heuristic metadata score, not an official YouTube ranking score."
        };
    }

    function generateSEOReport(metadata = {}) {

        const analysis = analyzeMetadata(metadata);

        return {
            ...analysis,

            suggestedTitles:
                generateTitles(metadata.title),

            suggestedDescription:
                generateDescription({
                    topic: metadata.title,
                    channel: metadata.channelTitle,
                    keywords: analysis.keywords
                }),

            suggestedHashtags:
                generateHashtags(
                    metadata.title,
                    analysis.keywords
                ),

            generatedAt: new Date().toISOString()
        };
    }

    return Object.freeze({
        extractKeywords,
        generateTitles,
        generateHashtags,
        generateDescription,
        analyzeMetadata,
        generateSEOReport
    });

})();
