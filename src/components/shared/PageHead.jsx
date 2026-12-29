import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const SITE_NAME = "Nature's Dairy";
const DEFAULT_TITLE = "Nature's Dairy | Pure, Farm-Fresh Cow Milk in Dhaka";
const DEFAULT_DESCRIPTION =
  "100% pure, unprocessed, preservative-free cow milk collected fresh every morning from healthy pasture-raised farm cattle and delivered straight to your doorstep in Dhaka.";
const DEFAULT_KEYWORDS =
  "Nature's Dairy, fresh cow milk Dhaka, pure raw milk, monthly milk subscription Bangladesh, organic dairy Dhaka, home delivery milk";
const DEFAULT_IMAGE =
  "https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png";

const getSiteUrl = () => {
  const envUrl = import.meta.env.VITE_SITE_URL;
  if (envUrl) return envUrl.replace(/\/+$/, "");
  if (typeof window !== "undefined") return window.location.origin;
  return "";
};

const toAbsoluteUrl = (url, siteUrl) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return siteUrl ? `${siteUrl}${url.startsWith("/") ? "" : "/"}${url}` : url;
};

const PageHead = ({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  image = DEFAULT_IMAGE,
  canonical,
  type = "website",
  noIndex = false,
  children,
}) => {
  const { pathname } = useLocation();
  const siteUrl = getSiteUrl();

  const fullTitle = title
    ? title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`
    : DEFAULT_TITLE;

  const pageUrl = canonical
    ? toAbsoluteUrl(canonical, siteUrl)
    : siteUrl
      ? `${siteUrl}${pathname}`
      : "";

  const ogImage = toAbsoluteUrl(image, siteUrl);

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta
        name="robots"
        content={noIndex ? "noindex, nofollow" : "index, follow"}
      />

      {pageUrl && <link rel="canonical" href={pageUrl} />}

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {pageUrl && <meta property="og:url" content={pageUrl} />}
      {ogImage && <meta property="og:image" content={ogImage} />}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {ogImage && <meta name="twitter:image" content={ogImage} />}

      {children}
    </Helmet>
  );
};

export default PageHead;