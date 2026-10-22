import { Metadata } from "next";
import { BASE_IMAGE, WEBSITE_URL } from "./const";

interface MetadataInput {
  title: string;
  description: string;
  slug: string;
  tags?: string[];
  imageUrl?: string;
}

export function generateStoryMetaData({
  title,
  description,
  slug,
  tags = [],
  imageUrl,
}: MetadataInput): Metadata {
  const ogImage = imageUrl || BASE_IMAGE;

  return {
    metadataBase: new URL(WEBSITE_URL),
    title: `${title} | Capital Tales`,
    description,
    authors: [{ name: "Capital Tales" }],
    creator: "Capital Tales",
    category: "Finance & Stories",
    keywords: [
      "Financial Fables",
      "Market Allegories",
      "Finance for Kids",
      "Bedtime Finance",
      "Economics Fables",
      ...tags,
    ],
    openGraph: {
      title,
      description,
      url: `${WEBSITE_URL}/story/${slug}`,
      siteName: "Capital Tales",
      type: "article",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
