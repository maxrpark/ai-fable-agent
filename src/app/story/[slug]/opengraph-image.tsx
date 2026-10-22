import { ImageResponse } from "next/og";
import { getStoryBySlug } from "@/lib/db";

// export const runtime = "nodejs";
export const alt = "Capital Tales";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);

  const title = story?.fableTitle || "Capital Tales";
  const topic = story?.originalTopic || "Curated Bedtime Finance";
  const moral =
    story?.moral || "Market movements as timeless children's allegories.";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#f7f2e7",
        padding: "60px 70px",
        fontFamily: "serif",
      }}
    >
      {/* Inner parchment book cover with double borders */}
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          border: "3px solid #ded1b6",
          borderRadius: "24px",
          backgroundColor: "#fdfaf3",
          padding: "50px 60px",
          position: "relative",
        }}
      >
        {/* Header pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "16px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.25em",
            color: "#8c654b",
          }}
        >
          <span>Capital Tales</span>
          <span style={{ color: "#d9caba" }}>•</span>
          <span>{topic}</span>
        </div>

        {/* Central Title and Divider */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            maxWidth: "960px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: title.length > 40 ? "54px" : "66px",
              lineHeight: 1.1,
              fontWeight: 800,
              color: "#2b1f1a",
              margin: 0,
              textAlign: "center",
            }}
          >
            {title}
          </h1>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px",
              marginTop: "24px",
              color: "#bfaea0",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "#ded1b6",
              }}
            />
            <span style={{ fontSize: "20px" }}>❦</span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "#ded1b6",
              }}
            />
          </div>

          <p
            style={{
              fontSize: "22px",
              fontStyle: "italic",
              color: "#5a4639",
              marginTop: "20px",
              lineHeight: 1.4,
              maxWidth: "820px",
              textAlign: "center",
            }}
          >
            &ldquo;{moral}&rdquo;
          </p>
        </div>

        {/* Bottom Footer Details */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #ebdcc4",
            paddingTop: "20px",
            fontSize: "15px",
            color: "#9c897b",
          }}
        >
          <span style={{ fontStyle: "italic" }}>
            Classic Bedtime Tales for Curious Minds
          </span>
          <span style={{ fontWeight: 600, color: "#7a5944" }}>
            maxiruti.com
          </span>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
