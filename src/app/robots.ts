import { MetadataRoute } from "next";
import { SITE_URL as baseUrl } from "./seo";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/", "/assistant"],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}